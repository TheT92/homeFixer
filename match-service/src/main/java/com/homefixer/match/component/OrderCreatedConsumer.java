package com.homefixer.match.component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.homefixer.common.enums.OrderState;
import com.homefixer.common.model.Order;
import com.homefixer.common.model.Worker;
import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.Constants;
import com.homefixer.match.dao.MatchServiceDao;
import com.homefixer.match.dao.WorkerCalendarDao;
import com.homefixer.match.entity.OrderWorkerEntity;
import com.homefixer.match.entity.WorkerCalendarEntity;
import com.homefixer.match.feign.OrderClient;
import com.homefixer.match.feign.WorkerClient;
import com.homefixer.match.config.MatchConfig;

import jakarta.annotation.PostConstruct;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Optional;
import org.springframework.scheduling.annotation.Scheduled;

@Component
public class OrderCreatedConsumer {
    // 地球半径（米）
    // Earth radius (meters)
    private static final double EARTH_RADIUS = 6371000;
    @Autowired
    private RedisTemplate<String, String> redisTemplate;
    @Autowired
    @Qualifier("stringObjectredisTemplate")
    private RedisTemplate<String, Object> orderRedisTemplate;
    @Autowired
    private MatchServiceDao matchServiceDao;
    @Autowired
    private WorkerCalendarDao workerCalendarDao;
    @Autowired
    private OrderClient orderClient;
    @Autowired
    private WorkerClient workerClient;
    @Autowired
    private MatchConfig matchConfig;

    private Map<Integer, Integer> orderRetryCountMap = new HashMap<>();

    /**
     * 服务启动后的预热机制
     * 扫描所有待匹配的订单，重新启动匹配流程
     * 预热在线工人数据到Redis
     * PostConstruct 表示该方法在依赖的对象等加载完之后会自动执行一次，可以理解为初始化方法或者启动方法
     * 
     * Warm-up mechanism after service startup
     * Scan all pending orders and restart the matching process
     * Warm up online worker data to Redis
     * PostConstruct means this method will be automatically executed once after dependent objects are loaded, can be understood as initialization method or startup method
     */
    @PostConstruct
    public void warmUpMatching() {
        System.out.println("Starting warm-up matching process...");
        try {
            // 启动时清除redis中的缓存数据，重新加载缓存
            // Clear cached data in Redis at startup and reload cache
            if (redisTemplate.hasKey(Constants.ONLINE_WORKERS)) {
                redisTemplate.delete(Constants.ONLINE_WORKERS);
            }
            if(redisTemplate.hasKey(Constants.AVAILABLE_WORKERS)) {
                redisTemplate.delete(Constants.AVAILABLE_WORKERS);
            }
            // step1: 预热在线工人数据到Redis
            // step1: Warm up online worker data to Redis
            warmUpOnlineWorkers();

            // step2: 扫描所有待匹配的订单，重新启动匹配流程
            // step2: Scan all pending orders and restart the matching process
            List<Order> pendingOrders = findPendingOrders();
            System.out.println("Found " + pendingOrders.size() + " pending orders to process");

            for (Order order : pendingOrders) {
                System.out.println("Processing pending order: " + order.getId());
                assignWorkerToOrder(order);
            }

            System.out.println("Warm-up matching process completed");
        } catch (Exception e) {
            System.out.println("Error during warm-up matching: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * 预热在线工人数据到Redis
     * 确保服务重启后不会漏掉已在线的工人
     * 
     * Warm up online worker data to Redis
     * Ensure that online workers are not missed after service restart
     */
    private void warmUpOnlineWorkers() {
        try {
            System.out.println("Starting to warm up online workers data...");

            // 从数据库获取所有在线工人信息
            // Get all online worker information from database
            List<Worker> onlineWorkers = workerClient.getOnlineWorkers();
            System.out.println(onlineWorkers.size() + " =======================================");
            for (Worker w : onlineWorkers) {
                System.out.println(w.getLastName() + "---------------------------------");
            }

            if (onlineWorkers != null && !onlineWorkers.isEmpty()) {
                System.out.println("Found " + onlineWorkers.size() + " online workers to warm up");

                long timestamp = System.currentTimeMillis();

                // 将在线工人添加到Redis
                // Add online workers to Redis
                for (Worker worker : onlineWorkers) {
                    // 添加到在线工人集合
                    // Add to online workers set
                    redisTemplate.opsForZSet().add(Constants.ONLINE_WORKERS, worker.getId().toString(), timestamp);

                    // 添加到可用工人池
                    // Add to available workers pool
                    redisTemplate.opsForZSet().add(Constants.AVAILABLE_WORKERS, worker.getId().toString(), timestamp);

                    // 存储工人详细信息到Redis
                    // Store worker detailed information to Redis
                    String workerDetailsKey = "worker:details:" + worker.getId();
                    Map<String, String> workerDetails = new HashMap<>();
                    workerDetails.put("uuid", worker.getUuid() != null ? worker.getUuid().toString() : "");
                    workerDetails.put("password", worker.getPassword() != null ? worker.getPassword() : "");
                    workerDetails.put("firstName", worker.getFirstName() != null ? worker.getFirstName() : "");
                    workerDetails.put("lastName", worker.getLastName() != null ? worker.getLastName() : "");
                    workerDetails.put("email", worker.getEmail() != null ? worker.getEmail() : "");
                    workerDetails.put("address", worker.getAddress() != null ? worker.getAddress() : "");
                    workerDetails.put("houseNumber", worker.getHouseNumber() != null ? worker.getHouseNumber() : "");
                    workerDetails.put("lattitude",
                            worker.getLatitude() != null ? worker.getLatitude().toString() : "0");
                    workerDetails.put("longitude",
                            worker.getLongitude() != null ? worker.getLongitude().toString() : "0");
                    workerDetails.put("categories", worker.getCategories() != null ? worker.getCategories() : "");
                    workerDetails.put("delFlag",
                            worker.getDelFlag() != null ? worker.getDelFlag().toString() : "false");

                    redisTemplate.opsForHash().putAll(workerDetailsKey, workerDetails);

                    System.out.println("Warmed up worker: " + worker.getId());
                }

                System.out.println("Online workers warm-up completed successfully");
            } else {
                System.out.println("No online workers found to warm up");
            }

        } catch (Exception e) {
            System.out.println("Error during online workers warm-up: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * 定时扫描新增的待匹配订单
     * 每5分钟执行一次
     * 
     * Scheduled scan for new pending orders
     * Executes every 5 minutes
     */
    @Scheduled(fixedRate = 300000) // 5分钟 = 300,000毫秒
    public void scanPendingOrders() {
        System.out.println("start scanning pending orders");
        try {
            // 每隔五分钟全量搜索待分配订单
            // Search for all pending orders every five minutes
            List<Order> newPendingOrders = findPendingOrders();
            if (!newPendingOrders.isEmpty()) {
                System.out.println("Found " + newPendingOrders.size() + " new pending orders");
                for (Order order : newPendingOrders) {
                    assignWorkerToOrder(order);
                }
            }
        } catch (Exception e) {
            System.out.println("Error during scheduled scan: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // 本地开发环境docker中kafka的配置文件在C盘kafka文件夹中的docker-compose.yml文件中
    // Local development environment docker kafka configuration file is in C:\kafka\docker-compose.yml
    @KafkaListener(topics = Constants.KAFKA_TOPIC_ORDER_CREATED, groupId = "match-service")
    public void handleOrderCreated(Order order) {
        System.out.println("Received new order and start matching worker:" + order);

        // step2 尝试匹配工人
        // step2 Try to match workers
        orderRetryCountMap.put(order.getId(), 0);
        assignWorkerToOrder(order);
    }

    public void assignWorkerToOrder(Order order) {
        boolean result = tryDispatch(order);
        // if (!result) {
        //     pushToRetryQueue(order);
        // }
    }

    public boolean tryDispatch(Order order) {
        // 查找符合条件的工人
        // Find qualified workers
        List<Worker> matchingWorkers = findMatchingWorkers(order);
        if (matchingWorkers.isEmpty()) {
            System.out.println("No matching workers found for order: " + order.getId());
            return false;
        }

        // 选择第一个匹配的工人（可以后续优化为选择最优工人）
        // Select the first matching worker (can be optimized later to select the best worker)
        Worker selectedWorker = matchingWorkers.get(0);

        // 计算实际匹配半径（用于统计）
        // Calculate actual matching radius (for statistics)
        double actualMatchRadius = calculateDistance(
                selectedWorker.getLatitude().doubleValue(), selectedWorker.getLongitude().doubleValue(),
                order.getLatitude().doubleValue(), order.getLongitude().doubleValue());

        // 保存订单-工人匹配关系
        // Save order-worker matching relationship
        OrderWorkerEntity orderWorkerEntity = new OrderWorkerEntity(null, order.getId(), selectedWorker.getId(), null,
                true, false); // isActive=true, delFlag=false
        matchServiceDao.save(orderWorkerEntity);

        // 更新工人日历，增加订单数量
        // Update worker calendar, increase order count
        LocalDate visitDate = order.getVisitDate();
        updateWorkerCalendar(selectedWorker.getId(), visitDate);

        // 更新订单状态为已分配
        // Update order status to assigned
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", order.getId());
        data.put("workerId", selectedWorker.getId());
        data.put("nextState", OrderState.ASSIGNED.getCode());
        data.put("description",
                "Order assigned to worker: " + selectedWorker.getFirstName() + " " + selectedWorker.getLastName());
        boolean response = orderClient.updateOrderState(data);
        System.out.println(response + " order status modification result");

        System.out.println(
                "Order has dispatched successfully. " + order.getId() + " -> worker " + selectedWorker.getId() +
                        " at " + Math.round(actualMatchRadius / 1000.0 * 100.0) / 100.0 + "km radius");
        return true;
    }

    // public void pushToRetryQueue(Order order) {
    //     // 1min后重试
    //     // Retry after 1min
    //     long delayTime = System.currentTimeMillis() + Constants.KAFKA_RESEND_INTERVAL;
    //     orderRedisTemplate.opsForZSet().add(Constants.RETRY_KEY, order, delayTime);
    // }

    /**
     * 查找匹配的工人
     * 
     * Find matching workers
     */
    private List<Worker> findMatchingWorkers(Order order) {
        // 1. 获取所有在线工人
        // 1. Get all online workers
        List<Worker> onlineWorkers = getOnlineWorkers(1, 1000); // 获取足够多的工人进行匹配
        // Get enough workers for matching
        if (onlineWorkers.isEmpty()) {
            return new ArrayList<>();
        }

        // 2. 渐进式范围扩展匹配
        // 2. Progressive range expansion matching
        double initialRadius = matchConfig.getInitialRadius();
        int expansionAttempt = orderRetryCountMap.getOrDefault(order.getId(), 0);
        double currentRadius = initialRadius * (expansionAttempt + 1);
        System.out.println("Trying to match workers within " + (currentRadius / 1000) + "km radius for order: "
                    + order.getId());

        // 在当前半径范围内查找匹配的工人
        // Find matching workers within current radius
        // 创建final变量供lambda使用
        // Create final variable for lambda use
        final double radius = currentRadius;
        List<Worker> matchingWorkers = onlineWorkers.stream()
                .filter(worker -> isWorkerAvailable(worker, order))
                .filter(worker -> isWithinRadius(worker, order, radius))
                .filter(worker -> hasMatchingCategories(worker, order))
                .filter(worker -> !isWorkerInBlackList(worker, order))
                .collect(Collectors.toList());

        if (!matchingWorkers.isEmpty()) {
            System.out.println("Found " + matchingWorkers.size() + " matching workers within "
                    + (currentRadius / 1000) + "km radius");
            orderRetryCountMap.remove(order.getId());
            return matchingWorkers;
        }

        // 扩大搜索范围
        // Expand search range
        currentRadius += matchConfig.getExpansionStep();
        if(expansionAttempt < matchConfig.getMaxExpansionAttempts()) {
            expansionAttempt++;
            orderRetryCountMap.put(order.getId(), expansionAttempt);
        }
        return new ArrayList<>();
    }

    /**
     * 检查工人是否可用（在指定日期内订单数量少于3个）
     * 
     * Check if worker is available (less than 3 orders on specified date)
     */
    private boolean isWorkerAvailable(Worker worker, Order order) {
        try {
            LocalDate visitDate = order.getVisitDate();
            Optional<WorkerCalendarEntity> calendar = workerCalendarDao.findAvailableWorkerCalendar(worker.getId(),
                    visitDate);

            if (calendar.isPresent()) {
                return calendar.get().getOrderCount() < Constants.WORKER_DAILY_MAX_ORDER_NUMBER;
            } else {
                // 如果日历记录不存在，说明工人在该日期还没有订单，可以分配
                // If calendar record doesn't exist, worker has no orders on that date, can be assigned
                return true;
            }
        } catch (Exception e) {
            System.out.println(
                    "Error checking worker availability for worker: " + worker.getId() + ", error: " + e.getMessage());
            return false;
        }
    }

    /**
     * 检查工人是否在订单指定半径范围内
     * 
     * Check if worker is within the specified radius of the order
     */
    private boolean isWithinRadius(Worker worker, Order order, double radius) {
        if (worker.getLatitude() == null || worker.getLongitude() == null ||
                order.getLatitude() == null || order.getLongitude() == null) {
            return false;
        }

        double distance = calculateDistance(
                worker.getLatitude().doubleValue(), worker.getLongitude().doubleValue(),
                order.getLatitude().doubleValue(), order.getLongitude().doubleValue());

        return distance <= radius;
    }

    /**
     * 计算两点间的距离（米）
     * 使用Haversine公式
     * 
     * Calculate distance between two points (meters)
     * Using Haversine formula
     */
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return EARTH_RADIUS * c;
    }

    /**
     * 检查工人的技能类别是否与订单匹配
     * 
     * Check if worker's skill categories match the order
     */
    private boolean hasMatchingCategories(Worker worker, Order order) {
        if (worker.getCategories() == null || order.getCategories() == null) {
            return false;
        }

        // 解析工人的技能类别
        // Parse worker's skill categories
        Set<String> workerCategories = parseCategories(worker.getCategories());

        // 解析订单需要的类别
        // Parse categories required by the order
        Set<String> orderCategories = parseCategories(order.getCategories());

        // 检查是否有交集
        // Check if there is intersection
        workerCategories.retainAll(orderCategories);
        return !workerCategories.isEmpty();
    }

    /**
     * 检查工人是否在订单的blackList中
     * 
     * Check if worker is in the order's blackList
     */
    private boolean isWorkerInBlackList(Worker worker, Order order) {
        if (order.getBlackList() == null || order.getBlackList().trim().isEmpty()) {
            return false;
        }

        String workerId = worker.getId().toString();
        String[] blackListIds = order.getBlackList().split(",");

        for (String blackListId : blackListIds) {
            if (blackListId.trim().equals(workerId)) {
                System.out.println(
                        "Worker " + workerId + " is in blackList for order " + order.getId() + ", skipping...");
                return true;
            }
        }

        return false;
    }

    /**
     * 解析类别字符串（逗号分隔）
     * 
     * Parse category string (comma separated)
     */
    private Set<String> parseCategories(String categories) {
        if (categories == null || categories.trim().isEmpty()) {
            return new HashSet<>();
        }

        return java.util.Arrays.stream(categories.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
    }

    /**
     * 更新工人日历，增加订单数量
     * 
     * Update worker calendar, increase order count
     */
    private void updateWorkerCalendar(Integer workerId, LocalDate workDate) {
        try {
            Optional<WorkerCalendarEntity> existingCalendar = workerCalendarDao.findByWorkerIdAndWorkDate(workerId,
                    workDate);

            if (existingCalendar.isPresent()) {
                WorkerCalendarEntity calendar = existingCalendar.get();
                calendar.setOrderCount(calendar.getOrderCount() + 1);
                workerCalendarDao.save(calendar);
            } else {
                // 创建新的日历记录
                // Create new calendar record
                WorkerCalendarEntity newCalendar = new WorkerCalendarEntity();
                newCalendar.setWorkerId(workerId);
                newCalendar.setWorkDate(workDate);
                newCalendar.setOrderCount(1);
                newCalendar.setDelFlag(false);
                workerCalendarDao.save(newCalendar);
            }
        } catch (Exception e) {
            System.out.println("Failed to update worker calendar for worker: " + workerId + " on date: " + workDate
                    + ", error: " + e.getMessage());
        }
    }

    public List<Worker> getOnlineWorkers(int page, int size) {
        long start = (page - 1) * size;
        long end = start + size - 1;
        Set<String> workerIds = redisTemplate.opsForZSet().range(Constants.ONLINE_WORKERS, start, end);

        return workerIds.stream()
                .map(id -> {
                    Map<Object, Object> details = redisTemplate.opsForHash().entries("worker:details:" + id);

                    // 检查必要字段是否存在且不为空
                    // Check if required fields exist and are not empty
                    String uuidStr = (String) details.get("uuid");
                    if (uuidStr == null || uuidStr.trim().isEmpty()) {
                        System.out.println("Warning: Worker " + id + " has null or empty UUID, skipping...");
                        return null;
                    }

                    try {
                        return new Worker(
                                Integer.parseInt(id),
                                UUID.fromString(uuidStr),
                                (String) details.get("password"),
                                (String) details.get("firstName"),
                                (String) details.get("lastName"),
                                (String) details.get("email"),
                                (String) details.get("address"),
                                (String) details.get("houseNumber"),
                                details.get("lattitude") != null ? new BigDecimal((String) details.get("lattitude"))
                                        : null,
                                details.get("longitude") != null ? new BigDecimal((String) details.get("longitude"))
                                        : null,
                                (String) details.get("categories"),
                                details.get("delFlag") != null ? Boolean.parseBoolean((String) details.get("delFlag"))
                                        : false,
                                null, null);
                    } catch (Exception e) {
                        System.out.println("Error creating Worker object for ID " + id + ": " + e.getMessage());
                        return null;
                    }
                })
                .filter(worker -> worker != null) // 过滤掉null值
                // Filter out null values
                .collect(Collectors.toList());
    }

    // 工人上线时发送通知，采用异步重试+事件驱动结合模式，使两次重试之间也有机会匹配到刚上线的司机
    // Send notification when worker comes online, using async retry + event-driven combined mode, allowing matching opportunities between retries for newly online drivers
    @KafkaListener(topics = Constants.KAFKA_TOPIC_WORKER_ONLINE, groupId = "match-service")
    public void listenWorkerOnline(Worker worker) {
        System.out.println("Worker Online event trigger --------------------------------------");
        // 将工人添加到在线工人集合
        // Add worker to online workers set
        long timestamp = System.currentTimeMillis();
        redisTemplate.opsForZSet().add(Constants.ONLINE_WORKERS, worker.getId().toString(), timestamp);

        // 将工人添加到可用工人池（用于订单匹配）
        // Add worker to available workers pool (for order matching)
        redisTemplate.opsForZSet().add(Constants.AVAILABLE_WORKERS, worker.getId().toString(), timestamp);

        // 存储工人详细信息到Redis
        String workerDetailsKey = "worker:details:" + worker.getId();
        Map<String, String> workerDetails = new HashMap<>();
        workerDetails.put("uuid", worker.getUuid() != null ? worker.getUuid().toString() : "");
        workerDetails.put("password", worker.getPassword() != null ? worker.getPassword() : "");
        workerDetails.put("firstName", worker.getFirstName() != null ? worker.getFirstName() : "");
        workerDetails.put("lastName", worker.getLastName() != null ? worker.getLastName() : "");
        workerDetails.put("email", worker.getEmail() != null ? worker.getEmail() : "");
        workerDetails.put("address", worker.getAddress() != null ? worker.getAddress() : "");
        workerDetails.put("houseNumber", worker.getHouseNumber() != null ? worker.getHouseNumber() : "");
        workerDetails.put("lattitude", worker.getLatitude() != null ? worker.getLatitude().toString() : "0");
        workerDetails.put("longitude", worker.getLongitude() != null ? worker.getLongitude().toString() : "0");
        workerDetails.put("categories", worker.getCategories() != null ? worker.getCategories() : "");
        workerDetails.put("delFlag", worker.getDelFlag() != null ? worker.getDelFlag().toString() : "false");

        redisTemplate.opsForHash().putAll(workerDetailsKey, workerDetails);

        // 工人上线事件
        // Worker online event
        tryMatchPendingOrders(worker);
    }

    // 司机下线事件，从匹配池中去掉工人
    // Driver offline event, remove worker from matching pool
    @KafkaListener(topics = Constants.KAFKA_TOPIC_WORKER_OFFLINE, groupId = "match-service")
    public void listenWorkerOffline(Worker worker) {
        System.out.println("Worker offline event trigger --------------------------------------");
        try {
            // 从在线工人集合中移除
            // Remove from online workers set
            redisTemplate.opsForZSet().remove(Constants.ONLINE_WORKERS, worker.getId().toString());

            // 从可用工人池中移除
            // Remove from available workers pool
            redisTemplate.opsForZSet().remove(Constants.AVAILABLE_WORKERS, worker.getId().toString());

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    // 司机reject订单事件
    // Driver reject order event
    @KafkaListener(topics = Constants.KAFKA_TOPIC_WORKER_REJECT_ORDER, groupId = "match-service")
    public void listenWorkerReject(Map<String, Object> map) {
        System.out.println("Worker reject event trigger --------------------------------------");
        Integer orderId = (Integer) map.get("orderId");
        Integer workerId = (Integer) map.get("workerId");
        try {
            // 1) 拉取订单详情，获取visitDate
            // 1) Pull order details, get visitDate
            ApiResponse<Order> orderRes = orderClient.getOrderDetail(orderId);
            Order order = orderRes != null ? orderRes.getData() : null;
            if (order == null) {
                System.out.println("Order not found when handling worker reject: " + orderId);
                return;
            }

            // 2) 将该工人当日的订单数量 -1（如果有记录）
            // 2) Decrease the worker's daily order count by 1 (if record exists)
            LocalDate visitDate = order.getVisitDate();
            if (visitDate != null) {
                Optional<WorkerCalendarEntity> calendarOpt = workerCalendarDao.findByWorkerIdAndWorkDate(workerId,
                        visitDate);
                if (calendarOpt.isPresent()) {
                    WorkerCalendarEntity calendar = calendarOpt.get();
                    Integer count = calendar.getOrderCount() != null ? calendar.getOrderCount() : 0;
                    calendar.setOrderCount(Math.max(0, count - 1));
                    workerCalendarDao.save(calendar);
                }
            }

            // 3) 让该订单重新匹配（利用已有逻辑：retry队列/立即尝试一次）
            // 3) Let the order re-match (using existing logic: retry queue/immediate attempt)
            // 这里直接尝试一次分配，如果失败则进入重试队列
            // Here directly try assignment once, if fails then enter retry queue
            boolean dispatched = tryDispatch(order);
            // if (!dispatched) {
            //     pushToRetryQueue(order);
            // }
        } catch (Exception e) {
            System.out.println("Error handling worker reject: " + e.getMessage());
        }
    }

    public void tryMatchPendingOrders(Worker worker) {
        List<Order> pendingOrders = getPendingOrders();
        for (Order order : pendingOrders) {
            if (isMatch(worker, order)) {
                System.out.println(
                        "Worker has been assigned order successfully when he comes online, order id " + order.getId());
                break;
            }
        }
    }

    public List<Order> getPendingOrders() {
        return new ArrayList<>();
    }

    private boolean isMatch(Worker worker, Order order) {
        // 简化匹配逻辑
        // Simplified matching logic
        return true;
    }

    /**
     * 查找所有待匹配的订单
     * 状态为"已创建"但还没有分配工人的订单
     * 
     * Find all pending orders
     * Orders with status "created" but not yet assigned to workers
     */
    private List<Order> findPendingOrders() {
        try {
            // 通过Feign客户端调用order-service查询待匹配订单
            // Call order-service through Feign client to query pending orders
            return orderClient.findPendingOrders();
        } catch (Exception e) {
            System.out.println("Error finding pending orders: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    /**
     * 查找新增的待匹配订单
     * 这里可以添加时间过滤逻辑，只处理最近一段时间内的订单
     * 
     * Find new pending orders
     * Time filtering logic can be added here to only process orders from recent period
     */
    private List<Order> findNewPendingOrders() {
        try {
            // 可以通过时间范围过滤，避免重复处理
            // Can filter by time range to avoid duplicate processing
            return orderClient.findNewPendingOrders();
        } catch (Exception e) {
            System.out.println("Error finding new pending orders: " + e.getMessage());
            return new ArrayList<>();
        }
    }
}
