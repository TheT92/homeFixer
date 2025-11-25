package com.homefixer.order.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import java.util.HashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.Constants;
import com.homefixer.common.utils.JwtUtils;
import com.homefixer.order.dao.ImageDao;
import com.homefixer.order.dao.MessageDao;
import com.homefixer.order.dao.OrderCategoryDao;
import com.homefixer.order.dao.OrderDao;
import com.homefixer.order.dao.OrderStateLogDao;
import com.homefixer.order.dto.OrderListItemDTO;
import com.homefixer.order.entity.ImageEntity;
import com.homefixer.order.entity.MessageEntity;
import com.homefixer.order.entity.OrderCategoryEntity;
import com.homefixer.order.entity.OrderEntity;
import com.homefixer.order.entity.OrderFactory;
import com.homefixer.order.entity.OrderStateLogEntity;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.homefixer.common.component.KafkaRetryService;
import com.homefixer.common.enums.OrderState;
import com.homefixer.common.model.Order;
import com.homefixer.common.model.OrderCategory;
import com.homefixer.common.model.OrderListItem;
import com.homefixer.common.model.OrderStateLog;
import com.homefixer.common.dto.WorkerOrderDTO;
import com.homefixer.common.model.Worker;
import com.homefixer.order.feign.WorkerClient;
import com.homefixer.order.service.MessageService;

import io.jsonwebtoken.Jwt;
import lombok.extern.slf4j.Slf4j;

// 使用Slf4j注解可以使用log.error输出错误日志
// Using Slf4j annotation allows using log.error to output error logs
@Slf4j
@Service
public class OrderService {
    @Autowired
    private OrderDao orderDao;
    @Autowired
    private OrderStateLogDao orderStateLogDao;
    @Autowired
    private OrderCategoryDao orderCategoryDao;
    @Autowired
    private ImageDao imageDao;
    @Autowired
    private RedisTemplate<String, Object> redisTemplate;
    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;
    @Autowired
    private KafkaRetryService kafkaRetryService;
    @Autowired
    private WorkerClient workerClient;
    @Autowired
    private MessageService messageService;
    @Autowired
    private FileService fileService;
    @Autowired 
    ObjectMapper objectMapper;

    // 新建订单一定要先写 MySQL，再写 Redis,因为redis不是持久数据库，宕机断电等情况可能丢失数据，
    // 订单属于核心数据， 不应该发生丢失情况
    // When creating new orders, must write to MySQL first, then Redis, because Redis is not a persistent database, data may be lost in case of downtime/power failure,
    // Orders are core data and should not be lost
    /**
     * 创建订单（使用事务管理）
     * 
     * @Transactional 默认只在抛出RuntimeException时回滚
     *                这里我们指定所有Exception都回滚
     */
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Integer> createOrder(String orderData, List<MultipartFile> images, String token) {
        try {
            // 0. 先校验角色
            // 0. First validate role
            String role = JwtUtils.getUserRoleFromToken(token);
            if (!role.equals(Constants.ROLE_USER))
                throw new Exception("Illegal operation");

            // 将json字符串转为order对象
            // Convert JSON string to order object
            Order order = objectMapper.readValue(orderData, Order.class);
            // 1. 创建订单主表记录
            // 1. Create order main table record
            order.setUserId(JwtUtils.getUserIdFromToken(token));
            order.setState(OrderState.CREATED.getCode()); // 设置初始状态
            // Set initial state
            OrderEntity orderEntity = this.modelToEntity(order);
            OrderFactory.setDefaultFields(orderEntity);
            OrderEntity res = orderDao.save(orderEntity);

            // 0. 上传附件
            // 0. Upload attachments
            if (images != null && images.size() > 0) {
                fileService.batchUploadImage(images, res.getId());
            }

            // 2. 创建订单状态日志
            // 2. Create order state log
            OrderStateLogEntity orderStateLogEntity = new OrderStateLogEntity();
            orderStateLogEntity.setOrderId(res.getId());
            orderStateLogEntity.setOrderState(OrderState.CREATED.getCode());
            orderStateLogEntity.setDescription("Order created successfully");
            orderStateLogDao.save(orderStateLogEntity);

            // 3. 发送消息通知用户订单已创建
            // 3. Send message to notify user that order has been created
            try {
                messageService.sendMessage(
                        res.getId(),
                        order.getUserId(),
                        "Your order has been created successfully. We will assign a worker soon.",
                        Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, // 订单状态变化消息
                        // Order state change message
                        0 // 发送给用户
                        // Send to user
                );
            } catch (Exception e) {
                log.warn("Failed to send order creation message to user: {}", order.getUserId(), e);
                // 消息发送失败不影响订单创建流程
                // Message sending failure does not affect order creation process
            }

            // TODO 4. 发送kafka消息，由match-service接收并进行redis缓存操作，以此提升接口响应速度
            // TODO 4. Send kafka message, received by match-service and perform redis cache operations to improve interface response speed
            // 注意：Redis操作不在事务范围内，因为Redis不支持Spring事务
            // Note: Redis operations are not within transaction scope, because Redis does not support Spring transactions
            try {
                // Kafka 消息发送（事务成功后）
                // Kafka message sending (after transaction success)
                order.setId(res.getId());
                order = this.entityToModel(res);
                SendResult<String, Object> result = kafkaTemplate.send(Constants.KAFKA_TOPIC_ORDER_CREATED, order)
                        .get();
                log.info("Kafka message sent successfully: topic={}, offset={}",
                        result.getRecordMetadata().topic(),
                        result.getRecordMetadata().offset());

            } catch (ExecutionException e) {
                // Redis操作异常不应影响主流程，只记录日志
                // Redis operation exception should not affect main process, only log
                e.printStackTrace();

                // Kafka 发送失败（如网络故障、主题不存在、broker 异常等）
                // Kafka sending failed (such as network failure, topic doesn't exist, broker exception, etc.)
                log.error("Kafka message send failed due to execution error", e);
                // 进入补偿机制：记录失败任务，或保存到重试队列
                // Enter compensation mechanism: record failed tasks or save to retry queue
                kafkaRetryService.addRetryTask(Constants.KAFKA_TOPIC_ORDER_CREATED,
                        order.getId().toString(), order);

            } catch (InterruptedException e) {
                // 当前线程被中断
                // Current thread was interrupted
                Thread.currentThread().interrupt();
                log.error("Kafka message send interrupted", e);
            }

            return ApiResponse.success(res.getId());
        } catch (Exception e) {
            // 异常会被@Transactional捕获并回滚
            // Exception will be caught by @Transactional and rolled back
            log.error("Failed to create order", e);
            // 这里抛出异常让事务回滚，同时返回错误信息
            // Throw exception here to rollback transaction and return error message
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 根据ID获取订单详情
    // Get order details by ID
    public ApiResponse<Order> getOrderDetail(Integer orderId) {
        try {
           Order cachedOrder = (Order) redisTemplate.opsForValue().get(Constants.REDIS_ORDER_DETAIL_PREFIX + orderId);
           if (cachedOrder != null) {
            return ApiResponse.success(cachedOrder);
           }
            // 1. 基本信息
            // 1. Basic information
            Optional<OrderEntity> orderOpt = orderDao.findById(orderId);
            if (!orderOpt.isPresent())
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_ORDER_NOT_EXISTS);
            OrderEntity res = orderOpt.get();
            // 2. orderStateLog记录
            // 2. orderStateLog records
            List<OrderStateLog> stateLogList = orderStateLogDao.findByOrderIdOrderByCreateTimeDesc(orderId).stream()
                    .map(item -> logEntityToModel(item))
                    .collect(Collectors.toList());
            OrderCategoryEntity category = orderCategoryDao.findById(Integer.parseInt(res.getCategories()))
                    .orElse(null);
            Order result = entityToModel(res);
            if (category != null) {
                result.setCategoryText(category.getName());
            }
            result.setStateLogs(stateLogList);
            // 3. 设置状态文本（直接从订单表获取状态）
            // 3. Set status text (get status directly from order table)
            if (result.getState() != null) {
                result.setStateText(OrderState.getNameByCode(result.getState()));
            }

            // 4. 获取工人信息（如果订单已分配）
            // 4. Get worker information (if order is assigned)
            if (result.getWorkerId() != null && result.getState() != null
                    && result.getState() >= OrderState.ASSIGNED.getCode()) {
                Worker worker = getWorkerById(result.getWorkerId());
                if (worker != null) {
                    result.setWorker(worker);
                }
            }
            // 5. 获取图片
            // 5. Get images
            List<String> images = imageDao.findByOrderId(orderId).stream()
                    .map(item -> item.getUrl())
                    .collect(Collectors.toList());
            result.setImages(images);

            return ApiResponse.success(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    /**
     * 根据订单ID获取工人信息
     */
    private Worker getWorkerById(Integer workerId) {
        try {
            // 通过Feign客户端调用match-service获取工人信息
            return workerClient.clientGetWorkerById(workerId);
        } catch (Exception e) {
            log.error("Failed to get worker info for order: {}", workerId, e);
            return null;
        }
    }

    // 客户取消订单
    // Customer cancel order
    public ApiResponse<String> cancelOrder(Integer orderId, String token) {
        try {
            // step1 更新订单状态为已取消
            // step1 Update order status to cancelled
            String description = "Order has been cancelled by user";
            ApiResponse<Boolean> res = this.updateOrderState(orderId, OrderState.CANCELLED.getCode(), description,
                    null);
            if (res.getData()) {
                // TODO step2 向kafka发送一条消息，从匹配队列中删除掉该订单，如果已匹配则更新t_order_worker中的数据
                // TODO step2 Send a kafka message to remove the order from matching queue, if already matched then update t_order_worker data
                return ApiResponse.success("OK");
            } else {
                throw new Error("Update failed");
            }
        } catch (Exception e) {
            // 这里抛出异常让事务回滚，同时返回错误信息
            // Throw exception here to rollback transaction and return error message
            log.error("Failed to cancel order: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    // 工人点击完工后，客户验收订单
    // After worker clicks completion, customer accepts order
    public ApiResponse<String> orderAcceptance(Integer orderId, String token) {
        return ApiResponse.success("OK");
    }

    // 获取当前登录用户所有订单
    // Get all orders for current logged-in user
    public ApiResponse<List<Order>> getUserOrders(String token) {
        Integer id = JwtUtils.getUserIdFromToken(token);

        String role = JwtUtils.getUserRoleFromToken(token);
        List<Order> result;
        if (role.equals(Constants.ROLE_USER)) {
            // 用户
            // User
            result = orderDao.findByUserIdAndDelFlagFalseOrderByCreateTimeDesc(id).stream()
                    .map(item -> entityToModel(item))
                    .collect(Collectors.toList());

        } else {
            // 工人
            // Worker
            result = orderDao.findByWorkerIdAndDelFlagFalseOrderByCreateTimeDesc(id).stream()
                    .map(item -> entityToModel(item))
                    .collect(Collectors.toList());
        }
        return ApiResponse.success(result);
    }

    /**
     * 获取工人的订单列表
     * 首页日历表用
     */
    public ApiResponse<List<WorkerOrderDTO>> getWorkerOrdersCalendar(String token) {
        try {
            // 从token中获取工人ID
            // Get worker ID from token
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            log.info("Getting worker orders for worker ID: {}", workerId);

            // 查找分配给该工人的订单（状态为已分配、进行中等）
            // Find orders assigned to this worker (status is assigned, in progress, etc.)
            List<OrderEntity> orderEntities = orderDao.getWorkerOrdersCalendar(workerId);
            log.info("Found {} orders from database for worker ID: {}", orderEntities.size(), workerId);

            // 转换为DTO
            // Convert to DTO
            List<WorkerOrderDTO> workerOrders = orderEntities.stream()
                    .map(this::orderEntityToWorkerOrderDTO)
                    .filter(dto -> dto != null) // 过滤掉null值
                    // Filter out null values
                    .collect(Collectors.toList());

            log.info("Successfully converted {} orders to DTO for worker ID: {}", workerOrders.size(), workerId);
            return ApiResponse.success(workerOrders);

        } catch (Exception e) {
            log.error("Failed to get worker orders for worker ID: {}",
                    JwtUtils.getUserIdFromToken(token), e);
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to get worker orders");
        }
    }

    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Boolean> updateOrderState(Integer orderId, Integer nextState, String description,
            Integer workerId) {
        try {
            // step1. 更新订单表中的状态
            // step1. Update status in order table
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity != null) {
                orderEntity.setState(nextState);
                if (workerId != null) {
                    // 如果有工人ID，设置工人ID
                    // If there is worker ID, set worker ID
                    orderEntity.setWorkerId(workerId);
                }
                if(nextState.equals(Constants.ORDER_STATE_USER_ACCEPTED) || nextState.equals(Constants.ORDER_STATE_CONTROVERSIAL)) {
                    // 用户验收或投诉则视为完工
                    // User acceptance or complaint is considered completion
                    orderEntity.setCompleteTime(Instant.now());
                }
                orderDao.save(orderEntity);
            }

            // step2. 创建订单状态日志记录
            OrderStateLogEntity orderStateLogEntity = new OrderStateLogEntity();
            orderStateLogEntity.setOrderId(orderId);
            orderStateLogEntity.setOrderState(nextState);
            orderStateLogEntity.setDescription(description);
            orderStateLogDao.save(orderStateLogEntity);

            // step3. 清除订单详情redis缓存
            redisTemplate.delete(Constants.REDIS_ORDER_DETAIL_PREFIX + orderId);

            // step4. 发送消息通知相关用户
            try {
                if (orderEntity != null) {
                    String messageContent = "";
                    Integer messageType = 1; // Order state change message

                    // 根据订单状态生成相应的消息内容
                    switch (nextState) {
                        case 1: // ASSIGNED - 订单已分配
                            messageContent = "Your order has been assigned to a worker. The worker will contact you soon.";
                            // 发送给用户
                            messageService.sendMessage(orderId, orderEntity.getUserId(), messageContent,
                                    Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 0);
                            // 也发送给工人
                            if (workerId != null) {
                                messageContent = "You got a new order, please connect customer as soon.";
                                messageService.sendMessage(orderId, workerId, messageContent,
                                        Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 1);
                            }

                            break;
                        case 2: // REJECTED - 工人拒绝订单
                            messageContent = "A worker has rejected your order. We will reassign it to another worker.";
                            // 发送给用户
                            messageService.sendMessage(orderId, orderEntity.getUserId(), messageContent,
                                    Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 0);
                            break;
                        case 3: // ARRIVED - 工人已到达
                            messageContent = "The worker has arrived at your location. Please provide access.";
                            // 发送给用户
                            messageService.sendMessage(orderId, orderEntity.getUserId(), messageContent,
                                    Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 0);
                            break;
                        case 4: // WORKER_COMPLETED - 工人已完成工作
                            messageContent = "The worker has completed the work. Please review and accept the quality.";
                            // 发送给用户
                            messageService.sendMessage(orderId, orderEntity.getUserId(), messageContent,
                                    Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 0);
                            break;
                        case 5: // USER_ACCEPTED - 用户已验收
                            messageContent = "Order completed successfully. Thank you for using our service!";
                            // 发送给用户
                            messageService.sendMessage(orderId, orderEntity.getUserId(), messageContent,
                                    Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 0);
                            // 如果有工人，也通知工人
                            if (orderEntity.getWorkerId() != null) {
                                messageService.sendMessage(orderId, orderEntity.getWorkerId(),
                                        "The user has accepted your work. Order completed successfully!",
                                        Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 1);
                            }
                            break;
                        case 6: // CONTROVERSIAL - 用户拒绝质量
                            messageContent = "The user has rejected the work quality. Please contact the user to resolve the issue.";
                            // 发送给工人
                            if (orderEntity.getWorkerId() != null) {
                                messageService.sendMessage(orderId, orderEntity.getWorkerId(), messageContent,
                                        Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 1);
                            }
                            break;
                        case -1: // CANCELLED - 订单已取消
                            messageContent = "Your order has been cancelled.";
                            // 发送给用户
                            messageService.sendMessage(orderId, orderEntity.getUserId(), messageContent,
                                    Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 0);
                            // 如果有工人，也通知工人
                            if (orderEntity.getWorkerId() != null) {
                                messageService.sendMessage(orderId, orderEntity.getWorkerId(),
                                        "The order has been cancelled by the user.",
                                        Constants.MESSAGE_TYPE_ORDER_STATE_CHANGE, 1);
                            }
                            break;
                    }
                }
            } catch (Exception e) {
                log.warn("Failed to send order state change message for order: {}", orderId, e);
                // 消息发送失败不影响订单状态更新流程
            }

            return ApiResponse.success(true);
        } catch (Exception e) {
            log.error("Failed to update order state for order ID: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    // 获取用户正在进行中的订单，放在首页展示
    public ApiResponse<OrderListItem> getUserPendingOrder(String token) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            Optional<OrderListItemDTO> orderOpt = orderDao.getUserPendingOrder(userId);
            if (!orderOpt.isPresent())
                return ApiResponse.success(null);
            OrderListItem res = dtoToModel(orderOpt.get());
            return ApiResponse.success(res);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    // 获取所有工作/订单 类别，创建订单、匹配订单时使用
    public ApiResponse<List<OrderCategory>> getOrderCategories() {
        try {
            Object cachedObject = redisTemplate.opsForValue().get(Constants.REDIS_ORDER_CATEGORIES_PREFIX);
            List<OrderCategory> cachedList = null;
            
            // 类型安全的转换
            if (cachedObject instanceof List<?>) {
                List<?> rawList = (List<?>) cachedObject;
                if (!rawList.isEmpty() && rawList.get(0) instanceof OrderCategory) {
                    @SuppressWarnings("unchecked")
                    List<OrderCategory> typedList = (List<OrderCategory>) rawList;
                    cachedList = typedList;
                }
            }
            
            if (cachedList != null) {
                System.out.println("data from redis: -----------------------------");
                return ApiResponse.success(cachedList);
            }
            List<OrderCategory> list = orderCategoryDao.findByDelFlag(false).stream()
                    .map(item -> orderCategoryEntityToModel(item))
                    .collect(Collectors.toList());
            redisTemplate.opsForValue().set(Constants.REDIS_ORDER_CATEGORIES_PREFIX, list, 12, TimeUnit.HOURS);
            return ApiResponse.success(list);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    /**
     * 查找所有待匹配的订单
     * 状态为"已创建"但还没有分配工人的订单
     */
    public ApiResponse<List<Order>> findPendingOrders() {
        try {
            // 查找状态为"已创建"但还没有分配工人的订单
            List<OrderEntity> pendingOrders = orderDao.findPendingOrders();
            List<Order> result = pendingOrders.stream()
                    .map(this::entityToModel)
                    .collect(Collectors.toList());
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("Error finding pending orders", e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    /**
     * 查找新增的待匹配订单
     * 供match-service调用，用于定时扫描
     */
    public ApiResponse<List<Order>> findNewPendingOrders() {
        try {
            List<OrderEntity> entities = orderDao.findNewPendingOrders();
            List<Order> orders = entities.stream()
                    .map(this::entityToModel)
                    .collect(Collectors.toList());
            return ApiResponse.success(orders);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    private OrderEntity modelToEntity(Order order) {
        return new OrderEntity(order.getId(), order.getUuid(), order.getUserId(), order.getWorkerId(),
                order.getState(), order.getTitle(), order.getDescription(), order.getVisitDate(),
                order.getCategories(), order.getAddress(), order.getHouseNumber(),
                order.getLatitude(), order.getLongitude(), order.getCreateTime(), order.getCompleteTime(),
                order.getDelFlag(), order.getBlackList(), order.getComment(), order.getRating());
    }

    private Order entityToModel(OrderEntity entity) {
        return new Order(entity.getId(), entity.getUuid(), entity.getUserId(), entity.getWorkerId(),
                entity.getState(), entity.getTitle(), entity.getDescription(), entity.getVisitDate(),
                entity.getCreateTime(), entity.getCompleteTime(), entity.getCategories(),
                entity.getAddress(), entity.getHouseNumber(), entity.getLatitude(), entity.getLongitude(),
                entity.getDelFlag(), OrderState.getNameByCode(entity.getState()), null, null, entity.getBlackList(),
                null, entity.getComment(),
                entity.getRating(), null);
    }

    private OrderStateLog logEntityToModel(OrderStateLogEntity entity) {
        return new OrderStateLog(entity.getId(), entity.getOrderId(), entity.getCreateTime(), entity.getOrderState(),
                OrderState.getNameByCode(entity.getOrderState()), entity.getDescription());
    }

    private OrderListItem dtoToModel(OrderListItemDTO dto) {
        return new OrderListItem(dto.getId(), dto.getUuid(), dto.getTitle(), dto.getVisitDate(), dto.getDescription(),
                dto.getCreateTime(), dto.getCompleteTime(), dto.getState(), OrderState.getNameByCode(dto.getState()));
    }

    private OrderCategory orderCategoryEntityToModel(OrderCategoryEntity entity) {
        return new OrderCategory(entity.getId(), entity.getName(), entity.getDelFlag());
    }

    /**
     * 将OrderEntity转换为WorkerOrderDTO
     */
    private WorkerOrderDTO orderEntityToWorkerOrderDTO(OrderEntity entity) {
        try {
            if (entity == null) {
                return null;
            }

            // 转换visitDate为字符串格式
            String visitDateStr = entity.getVisitDate() != null ? entity.getVisitDate().toString() : "";

            return new WorkerOrderDTO(
                    entity.getId(),
                    entity.getUuid(),
                    entity.getTitle(),
                    entity.getDescription(),
                    entity.getAddress(),
                    entity.getHouseNumber(),
                    entity.getLatitude(),
                    entity.getLongitude(),
                    visitDateStr,
                    null, // visitTime - 暂时设为null，后续可以扩展
                    entity.getState(),
                    entity.getState() != null ? OrderState.getNameByCode(entity.getState()) : null, // stateText
                    entity.getCreateTime());
        } catch (Exception e) {
            log.error("Error converting OrderEntity to WorkerOrderDTO: {}", e.getMessage(), e);
            return null;
        }
    }

    // 工人点击到达按钮，到达用户家中
    // Worker clicks arrive button, arrives at user's home
    public ApiResponse<String> workerArrive(Integer orderId, String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            // 检查订单状态是否为已分配
            // Check if order status is assigned
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity == null || orderEntity.getState() < OrderState.ASSIGNED.getCode()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Inoperable order");
            }
            // 检查是否是该工人的订单
            // Check if this is the worker's order
            if (orderEntity.getWorkerId() == null || orderEntity.getWorkerId() != workerId) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "This order is not assigned to you");
            }
            // 更新订单状态为已到达
            String description = "Worker has arrived at user's home";
            ApiResponse<Boolean> updateResponse = updateOrderState(orderId, OrderState.ARRIVED.getCode(), description,
                    workerId);
            if (!updateResponse.getData()) {
                return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to update order state");
            }
            return ApiResponse.success("Order marked as arrived");
        } catch (Exception e) {
            log.error("Failed to get order detail for order ID: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    // 工人点击完工按钮
    // Worker clicks completion button
    public ApiResponse<String> workerComplete(Integer orderId, String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            // 检查订单状态是否为已到达
            // Check if order status is arrived
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity == null || orderEntity.getState() < OrderState.ARRIVED.getCode()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Order not arrived at user's home");
            }
            // 检查是否是该工人的订单
            // Check if this is the worker's order
            if (orderEntity.getWorkerId() == null || orderEntity.getWorkerId() != workerId) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "This order is not assigned to you");
            }
            // 更新订单状态为已完成
            String description = "Worker has completed the order";
            ApiResponse<Boolean> updateResponse = updateOrderState(orderId, OrderState.WORKER_COMPLETED.getCode(),
                    description, workerId);
            if (!updateResponse.getData()) {
                return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to update order state");
            }
            return ApiResponse.success("Order marked as completed");
        } catch (Exception e) {
            log.error("Failed to complete order for order ID: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    // 用户验收订单
    // User accepts order
    public ApiResponse<String> acceptQuality(Integer orderId, String token) {
        try {
            // 检查订单状态是否为工人已完成
            // Check if order status is worker completed
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity == null || orderEntity.getState() < OrderState.WORKER_COMPLETED.getCode()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Order not completed by worker");
            }
            // 更新订单状态为已验收
            String description = "User has accepted the quality of the work";
            ApiResponse<Boolean> updateResponse = updateOrderState(orderId, OrderState.USER_ACCEPTED.getCode(),
                    description, null);
            if (!updateResponse.getData()) {
                return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to update order state");
            }
            return ApiResponse.success("Order marked as accepted");
        } catch (Exception e) {
            log.error("Failed to accept quality for order ID: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    public ApiResponse<String> rejectQuality(Integer orderId, String token) {
        try {
            // 检查订单状态是否为工人已完成
            // Check if order status is worker completed
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity == null || orderEntity.getState() < OrderState.WORKER_COMPLETED.getCode()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Order not completed by worker");
            }
            // 更新订单状态为已拒绝
            String description = "User has rejected the quality of the work";
            ApiResponse<Boolean> updateResponse = updateOrderState(orderId, OrderState.CONTROVERSIAL.getCode(),
                    description, null);
            if (!updateResponse.getData()) {
                return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to update order state");
            }
            return ApiResponse.success("Order marked as rejected");
        } catch (Exception e) {
            log.error("Failed to reject quality for order ID: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> commentOrder(Integer orderId, String token, Map<String, Object> commentData) {
        try {
            // 检查订单状态是否为已验收
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity == null || orderEntity.getState() < OrderState.USER_ACCEPTED.getCode()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Order not accepted by user");
            }

            // 检查订单是否已分配工人
            if (orderEntity.getWorkerId() == null) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Order not assigned to any worker");
            }

            // 保存评论
            if (commentData.get("rating") == null)
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Missing parameters");
            Integer rating = Integer.valueOf(commentData.get("rating").toString());

            orderEntity.setComment((String) commentData.get("comment"));
            orderEntity.setRating(rating);
            orderDao.save(orderEntity);

            // 处理评分
            Object ratingObj = commentData.get("rating");
            try {
                // 验证评分范围 (1-5)
                if (rating >= 1 && rating <= 5) {
                    // 调用worker-service更新工人评分
                    Map<String, Object> ratingData = new HashMap<>();
                    ratingData.put("workerId", orderEntity.getWorkerId());
                    ratingData.put("rating", rating);

                    try {
                        Boolean ratingUpdated = workerClient.updateWorkerRating(ratingData);
                        if (ratingUpdated != null && ratingUpdated) {
                            log.info("Worker rating updated successfully for worker ID: {}, rating: {}",
                                    orderEntity.getWorkerId(), rating);
                        } else {
                            log.warn("Failed to update worker rating for worker ID: {}", orderEntity.getWorkerId());
                        }
                    } catch (Exception e) {
                        log.error("Error updating worker rating for worker ID: {}", orderEntity.getWorkerId(), e);
                        // 评分更新失败不影响评论保存，只记录日志
                    }
                } else {
                    log.warn("Invalid rating value: {}, should be between 1-5", rating);
                }
            } catch (NumberFormatException e) {
                log.warn("Invalid rating format: {}", ratingObj, e);
            }

            // 评论成功后，将订单状态修改为已完成
            String finishDescription = "Order completed with user comment and rating";
            ApiResponse<Boolean> updateResponse = updateOrderState(orderId, Constants.ORDER_STATE_FINISHED,
                    finishDescription, null);
            if (!updateResponse.getData()) {
                log.warn("Failed to update order state to FINISHED for order ID: {}", orderId);
                // 状态更新失败不影响评论保存，只记录警告日志
            } else {
                log.info("Order state updated to FINISHED successfully for order ID: {}", orderId);
            }

            // 发送消息通知工人用户已评论
            // try {
            //     String messageContent = "User has commented on your work with rating: " + rating + "/5";
            //     if (commentData.get("comment") != null && !commentData.get("comment").toString().trim().isEmpty()) {
            //         messageContent += ". Comment: " + commentData.get("comment");
            //     }
            //     messageService.sendMessage(orderId, orderEntity.getWorkerId(), messageContent,
            //             Constants.MESSAGE_TYPE_USER_COMMENT, 1); // 评论消息类型
            // } catch (Exception e) {
            //     log.warn("Failed to send comment notification message to worker: {}", orderEntity.getWorkerId(), e);
            //     // 消息发送失败不影响评论保存流程
            // }

            return ApiResponse.success("Order comment saved successfully and order marked as finished");
        } catch (Exception e) {
            log.error("Failed to comment order ID: {}", orderId, e);
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    public ApiResponse<String> workerReject(Integer orderId, String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);

            // 获取订单信息
            OrderEntity orderEntity = orderDao.findById(orderId).orElse(null);
            if (orderEntity == null) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), "Order not found");
            }

            // 检查订单状态是否为已分配
            // Check if order status is assigned状态
            if (orderEntity.getState() != OrderState.ASSIGNED.getCode()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_ORDER_NOT_ASSIGNED);
            }

            // 检查订单是否分配给当前工人
            if (!workerId.equals(orderEntity.getWorkerId())) {
                return ApiResponse.error(HttpStatus.FORBIDDEN.value(), Constants.ERROR_MSG_ORDER_WORKER_MISMATCH);
            }

            // 更新订单状态为工人拒绝
            String description = "Order rejected by worker, start looking for new workers.";

            ApiResponse<Boolean> updateResponse = updateOrderState(orderId, OrderState.REJECTED.getCode(), description,
                    null);
            if (!updateResponse.getData()) {
                return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Failed to update order state");
            }

            // 将工人ID添加到blackList中
            String currentBlackList = orderEntity.getBlackList();
            String newBlackList;
            if (currentBlackList == null || currentBlackList.trim().isEmpty()) {
                newBlackList = workerId.toString();
            } else {
                newBlackList = currentBlackList + "," + workerId;
            }

            // 将t_order表中订单的workerId置为空
            orderEntity.setWorkerId(null);
            // 更新订单的blackList字段
            orderEntity.setBlackList(newBlackList);
            orderDao.save(orderEntity);

            // step2 将工人id加入该订单的黑名单
            Map<String, Object> map = new HashMap<>();
            map.put("orderId", orderId);
            map.put("workerId", workerId);

            // step3: 将工人那一天的日历上的日程数-1，让订单重新开始匹配并过滤掉该工人
            System.out.println("Sending worker reject order message: " + " for order: " + orderId);
            kafkaTemplate.send(Constants.KAFKA_TOPIC_WORKER_REJECT_ORDER, map);

            return ApiResponse.success("Worker rejected order successfully");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Exception: " + e.getMessage());
        }
    }
}
