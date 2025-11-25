package com.homefixer.worker.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.HashMap;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.homefixer.common.dto.OrderCategoryDto;
import com.homefixer.common.dto.UserInfoDto;
import com.homefixer.common.dto.WorkerInfoDto;
import com.homefixer.common.dto.WorkerOrderDTO;
import com.homefixer.common.model.Order;
import com.homefixer.common.model.OrderCategory;
import com.homefixer.common.model.Worker;
import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.JwtUtils;
import com.homefixer.common.utils.Constants;
import com.homefixer.worker.dao.WorkerDao;
import com.homefixer.worker.dao.WorkerOnlineLogDao;
import com.homefixer.worker.dao.WorkerRatingDao;

import com.homefixer.worker.entity.WorkerEntity;
import com.homefixer.worker.entity.WorkerFactory;
import com.homefixer.worker.entity.WorkerOnlineLogEntity;
import com.homefixer.worker.feign.OrderClient;
import com.homefixer.worker.entity.WorkerRatingEntity;

import com.homefixer.common.enums.OrderState;
import java.time.LocalDate;

@Service
public class WorkerService {
    @Autowired
    private WorkerDao workerDao;
    @Autowired
    private WorkerOnlineLogDao workerOnlineLogDao;
    @Autowired
    private WorkerRatingDao workerRatingDao;

    // @Autowired
    // private KafkaWorkerProducer kafkaWorkerProducer;

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    @Autowired
    private OrderClient orderClient;

    // 注册接口
    // Registration interface
    public ApiResponse<String> signUp(Worker worker) {
        try {
            boolean exists = workerDao.existsByEmail(worker.getEmail());
            if (exists) {
                return ApiResponse.error(HttpStatus.CONFLICT.value(), Constants.ERROR_MSG_EMAIL_EXISTS);
            }
            WorkerEntity workerEntity = this.modelToEntity(worker);
            WorkerFactory.setDefaultFields(workerEntity);
            workerDao.save(workerEntity);
            return ApiResponse.success("OK");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 登录接口
    // Login interface
    public ApiResponse<String> login(Worker worker) {
        try {
            Optional<WorkerEntity> workerEntityOpt = workerDao.findByEmailAndPasswordAndDelFlagFalse(worker.getEmail(),
                    worker.getPassword());
            if (!workerEntityOpt.isPresent())
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_USER_NOT_FOUND);
            String token = JwtUtils.generateToken(workerEntityOpt.get().getId().toString(), Constants.ROLE_WORKER);
            return ApiResponse.success(token);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 根据TOKEN查询用户信息
    // Query user information by TOKEN
    public ApiResponse<WorkerInfoDto> getWorkerInfo(String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            Optional<WorkerEntity> workerOpt = workerDao.findWorkerInfoByIdAndDelFlagFalse(workerId);
            if (!workerOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }
            // 获取并计算工人评分，计分小于5次的不计算
            // Get and calculate worker rating, don't calculate if less than 5 scores
            WorkerRatingEntity entity = workerRatingDao.findByWorkerId(workerId).orElse(null);
            Double averageRating = 5.0D;
            if (entity != null && entity.getTotalRateCounts() >= 5)
                averageRating = (double) entity.getTotalRating() / entity.getTotalRateCounts();

            WorkerInfoDto dto = entityToDto(workerOpt.get());
            dto.setAverageRating(averageRating);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 更新工人信息
    // Update worker information
    public ApiResponse<String> updateWorkerInfo(Worker worker, String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            Optional<WorkerEntity> workerEntityOpt = workerDao.findByIdAndDelFlagFalse(workerId);
            if (!workerEntityOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }
            WorkerEntity entity = workerEntityOpt.get();
            entity.setLastName(worker.getLastName());
            entity.setFirstName(worker.getFirstName());
            entity.setAddress(worker.getAddress());
            entity.setLatitude(worker.getLatitude());
            entity.setLongitude(worker.getLongitude());
            entity.setHouseNumber(worker.getHouseNumber());
            workerDao.save(entity);
            return ApiResponse.success("OK");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    /**
     * 根据工人ID获取工人信息
     * 供其他服务调用
     * 
     * Get worker information by worker ID
     * For other services to call
     */
    public Worker getWorkerById(Integer workerId) {
        try {
            Optional<WorkerEntity> optionalEntity = workerDao.findById(workerId);
            if (optionalEntity.isPresent()) {
                return this.entityToModel(optionalEntity.get());
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    // 查询工人在线状态
    // Query worker online status
    public ApiResponse<Boolean> getWorkerOnlineState(String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            return ApiResponse.success(workerOnlineLogDao.existsByWorkerIdAndIsOnlineTrue(workerId));
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 工人上线
    // Worker online
    public ApiResponse<String> handleOnline(String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);

            // 检查工人是否存在
            // Check if worker exists
            Optional<WorkerEntity> workerEntityOpt = workerDao.findByIdAndDelFlagFalse(workerId);
            if (!workerEntityOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }
            // 检查工人地址是否已设置
            // Check if worker address is set
            WorkerEntity workerEntity = workerEntityOpt.get();
            if(workerEntity.getAddress() == null || workerEntity.getAddress().isEmpty()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_WORKER_ADDRESS_MISSING);
            }
            // 检查工人是否选择了服务类别
            // Check if worker has selected service categories
            if(workerEntity.getCategories() == null || workerEntity.getCategories().isEmpty()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_WORKER_CATEGORY_MISSING);
            }
            // 检查工人是否已经在线
            // Check if worker is already online
            if (workerOnlineLogDao.existsByWorkerIdAndIsOnlineTrue(workerId)) {
                return ApiResponse.error(HttpStatus.CONFLICT.value(), Constants.ERROR_MSG_WORKER_ALREADY_ONLINE);
            }
            // step1: 在 t_worker_online_log表新增数据
            // step1: Add new data to t_worker_online_log table
            WorkerOnlineLogEntity entity = new WorkerOnlineLogEntity(null, workerId, null, null, true, null, true,
                    false);
            workerOnlineLogDao.save(entity);

            // step2: 发送kafka消息，消费者会处理Redis更新和匹配逻辑
            // step2: Send kafka message, consumer will handle Redis update and matching logic
            // 发送工人上线消息
            // Send worker online message
            Worker worker = entityToModel(workerEntity);
            System.out.println("Sending worker online message: " + worker.getId());
            kafkaTemplate.send(Constants.KAFKA_TOPIC_WORKER_ONLINE, worker);

            return ApiResponse.success("Worker is now online");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 工人下线
    // Worker offline
    public ApiResponse<String> handleOffline(String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);

            // 检查工人是否已经离线
            // Check if worker is already offline
            // Check if worker is already offline
            if (!workerOnlineLogDao.existsByWorkerIdAndIsOnlineTrue(workerId)) {
                return ApiResponse.error(HttpStatus.CONFLICT.value(), Constants.ERROR_MSG_WORKER_ALREADY_OFFLINE);
            }
            // 检查工人是否存在
            // Check if worker exists
            Optional<WorkerEntity> workerEntityOpt = workerDao.findByIdAndDelFlagFalse(workerId);
            if (!workerEntityOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }

            // step1: 更新 t_worker_online_log表，将最新记录标记为离线
            // step1: Update t_worker_online_log table, mark latest record as offline
            Optional<WorkerOnlineLogEntity> latestOnlineLogOpt = workerOnlineLogDao
                    .findLatestByWorkerIdAndIsOnlineTrue(workerId);
            if (latestOnlineLogOpt.isPresent()) {
                WorkerOnlineLogEntity latestOnlineLog = latestOnlineLogOpt.get();
                latestOnlineLog.setIsOnline(false);
                latestOnlineLog.setOfflineTime(Instant.now());
                long durationInSeconds = Duration
                        .between(latestOnlineLog.getOnlineTime(), latestOnlineLog.getOfflineTime()).getSeconds();
                latestOnlineLog.setDuration(durationInSeconds);
                workerOnlineLogDao.save(latestOnlineLog);
            }

            // step2: 发送kafka消息，消费者会处理Redis清理逻辑
            // step2: Send kafka message, consumer will handle Redis cleanup logic
            Worker worker = entityToModel(workerEntityOpt.get());
            System.out.println("Sending worker offline message: " + worker.getId());
            kafkaTemplate.send(Constants.KAFKA_TOPIC_WORKER_OFFLINE, worker);

            return ApiResponse.success("Worker is now offline");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    /**
     * 更新工人的技能类别
     * 
     * @param categoryIds 类别ID字符串，用逗号分隔
     * @param token       工人token
     * @return
     * 
     * Update worker's skill categories
     * 
     * @param categoryIds Category ID string, comma separated
     * @param token       Worker token
     * @return
     */
    public ApiResponse<Boolean> updateWorkerCategories(Map<String, Object> params, String token) {
        try {
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            String categoryIds = (String) params.get("categoryIds");
            // 检查工人是否存在
            Optional<WorkerEntity> workerEntityOpt = workerDao.findByIdAndDelFlagFalse(workerId);
            if (!workerEntityOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }
            // 更新工人的categories字段
            WorkerEntity workerEntity = workerEntityOpt.get();
            workerEntity.setCategories(categoryIds);
            workerDao.save(workerEntity);
            return ApiResponse.success(true);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    /**
     * 获取所有在线工人信息
     * 供match-service调用，用于服务重启后的数据预热
     * 
     * Get all online worker information
     * For match-service to call, used for data warm-up after service restart
     */
    public ApiResponse<List<Worker>> getOnlineWorkers() {
        try {
            // 查找所有在线状态的工人
            // Find all workers in online status
            List<WorkerOnlineLogEntity> onlineLogs = workerOnlineLogDao.findByIsOnlineTrue();

            // 获取工人详细信息并转换为Worker模型
            // Get worker detailed information and convert to Worker model
            List<Worker> onlineWorkers = onlineLogs.stream()
                    .<Worker>map(log -> {
                        Optional<WorkerEntity> workerEntity = workerDao.findById(log.getWorkerId());
                        return workerEntity.map(this::entityToModel).orElse(null);
                    })
                    .filter(worker -> worker != null)
                    .collect(Collectors.toList());
            return ApiResponse.success(onlineWorkers);

        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    private WorkerEntity modelToEntity(Worker worker) {
        return new WorkerEntity(null, worker.getUuid(), worker.getPassword(), worker.getFirstName(),
                worker.getLastName(), worker.getEmail(), worker.getAddress(), worker.getHouseNumber(),
                worker.getLatitude(), worker.getLongitude(), worker.getCategories(), worker.getDelFlag(),
                worker.getCreateTime(), null, null);
    }

    private Worker entityToModel(WorkerEntity entity) {
        return new Worker(entity.getId(), entity.getUuid(),
                entity.getPassword(), entity.getFirstName(), entity.getLastName(),
                entity.getEmail(), entity.getAddress(), entity.getHouseNumber(), entity.getLatitude(),
                entity.getLongitude(), entity.getCategories(), entity.getDelFlag(), entity.getCreateTime(), entity.getIsBlocked());
    }

    private OrderCategory dtoToOrderCategory(OrderCategoryDto dto) {
        return new OrderCategory(dto.getId(), dto.getName(), dto.getDelFlag());
    }

    private WorkerInfoDto entityToDto(WorkerEntity entity) {
        return new WorkerInfoDto(entity.getFirstName(), entity.getLastName(), entity.getEmail(), entity.getCategories(),
                entity.getAddress(), entity.getHouseNumber(), entity.getLatitude(), entity.getLongitude(), null, entity.getIsBlocked());
    }

    /**
     * 更新工人评分
     * 供其他服务调用
     * 
     * Update worker rating
     * For other services to call
     */
    public ApiResponse<Boolean> updateWorkerRating(Map<String, Object> ratingData) {
        try {
            Integer workerId = (Integer) ratingData.get("workerId");
            Integer rating = (Integer) ratingData.get("rating");

            if (workerId == null || rating == null) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Missing required fields: workerId or rating");
            }

            // 验证评分范围
            // Validate rating range
            if (rating < 1 || rating > 5) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Rating must be between 1 and 5");
            }

            // 查找或创建工人评分记录
            // Find or create worker rating record
            Optional<WorkerRatingEntity> workerRaingOpt = workerRatingDao.findByWorkerId(workerId);
            WorkerRatingEntity entity;
            if (!workerRaingOpt.isPresent()) {
                // 如果不存在，创建新记录
                // If not exists, create new record
                entity = new WorkerRatingEntity();
                entity.setWorkerId(workerId);
                entity.setTotalRating(rating);
                entity.setTotalRateCounts(1);
            } else {
                // 如果存在，累加评分和计数
                // If exists, accumulate rating and count
                entity = workerRaingOpt.get();
                entity.setTotalRating(entity.getTotalRating() + rating);
                entity.setTotalRateCounts(entity.getTotalRateCounts() + 1);
            }
            // 保存更新
            // Save update
            workerRatingDao.save(entity);

            return ApiResponse.success(true);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(),
                    "Failed to update worker rating: " + e.getMessage());
        }
    }

    // 修改工人密码
    // Change worker password
    public ApiResponse<String> changePassword(String token, Map<String, Object> passwordData) {
        try {
            // 校验必需字段
            // Validate required fields
            if (passwordData.get("currentPassword") == null || passwordData.get("newPassword") == null) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Missing required fields: currentPassword or newPassword");
            }
            
            // 获取密码值并进行类型检查
            // Get password values and perform type checking
            Object currentPasswordObj = passwordData.get("currentPassword");
            Object newPasswordObj = passwordData.get("newPassword");
            
            // 检查是否为字符串类型
            // Check if they are string types
            if (!(currentPasswordObj instanceof String) || !(newPasswordObj instanceof String)) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Password fields must be strings");
            }
            
            String currentPassword = (String) currentPasswordObj;
            String newPassword = (String) newPasswordObj;
            
            // 验证字段不为空
            // Validate fields are not empty
            if (currentPassword.trim().isEmpty() || newPassword.trim().isEmpty()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Password fields cannot be empty");
            }
            
            Integer workerId = JwtUtils.getUserIdFromToken(token);
            Optional<WorkerEntity> workerOpt = workerDao.findByIdAndDelFlagFalse(workerId);
            if (!workerOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }
            
            WorkerEntity workerEntity = workerOpt.get();
            
            // 验证当前密码
            // Validate current password
            if (!workerEntity.getPassword().equals(currentPassword)) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_INVALID_CURRENT_PASSWORD);
            }
            
            // 检查新密码是否与当前密码相同
            // Check if new password is the same as current password
            if (currentPassword.equals(newPassword)) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_NEW_PASSWORD_SAME);
            }
            
            // 更新密码
            // Update password
            workerEntity.setPassword(newPassword);
            workerDao.save(workerEntity);
            
            return ApiResponse.success("Password changed successfully");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }
}
