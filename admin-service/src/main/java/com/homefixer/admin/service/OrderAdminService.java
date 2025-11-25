package com.homefixer.admin.service;

import java.lang.StackWalker.Option;
import java.math.BigDecimal;
import java.nio.ByteBuffer;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.homefixer.admin.dao.ImageDao;
import com.homefixer.admin.dao.OrderAdminDao;
import com.homefixer.admin.dao.UserAdminDao;
import com.homefixer.admin.dao.WorkerAdminDao;
import com.homefixer.admin.dto.OrderWithUserWorkerDTO;
import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.entity.ImageEntity;
import com.homefixer.admin.entity.OrderEntity;
import com.homefixer.admin.entity.UserEntity;
import com.homefixer.admin.entity.WorkerEntity;

@Service
public class OrderAdminService {

    @Autowired
    private OrderAdminDao orderAdminDao;
    @Autowired
    private WorkerAdminDao workerAdminDao;
    @Autowired
    private UserAdminDao userAdminDao;
    @Autowired
    private ImageDao imageDao;

    public PageResult<OrderWithUserWorkerDTO> getOrders(int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<Object[]> results = orderAdminDao.findAllActiveOrdersWithNames(pageable);
        long total = orderAdminDao.countAllActiveOrders();

        List<OrderWithUserWorkerDTO> orderDTOs = results.stream()
                .map(this::convertFromNativeQuery)
                .collect(Collectors.toList());

        return PageResult.of(orderDTOs, total, page, size);
    }

    public PageResult<OrderWithUserWorkerDTO> searchOrders(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<Object[]> results = orderAdminDao.findOrdersByTitleContainingWithNames(keyword, pageable);
        long total = orderAdminDao.countOrdersByTitleContaining(keyword);

        List<OrderWithUserWorkerDTO> orderDTOs = results.stream()
                .map(this::convertFromNativeQuery)
                .collect(Collectors.toList());

        return PageResult.of(orderDTOs, total, page, size);
    }

    public PageResult<OrderWithUserWorkerDTO> getOrdersByState(Integer state, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<Object[]> results = orderAdminDao.findOrdersByStateWithNames(state, pageable);
        long total = orderAdminDao.countOrdersByState(state);

        List<OrderWithUserWorkerDTO> orderDTOs = results.stream()
                .map(this::convertFromNativeQuery)
                .collect(Collectors.toList());

        return PageResult.of(orderDTOs, total, page, size);
    }

    public OrderWithUserWorkerDTO getOrderById(Integer orderId) {
        Optional<OrderEntity> entityOpt = orderAdminDao.findById(orderId);
        if (!entityOpt.isPresent())
            throw new RuntimeException("Order not found with id: " + orderId);
        OrderEntity entity = entityOpt.get();
        OrderWithUserWorkerDTO dto = new OrderWithUserWorkerDTO(orderId, entity.getUuid(), entity.getUserId(),
                entity.getWorkerId(), entity.getState(), entity.getTitle(), entity.getDescription(),
                entity.getVisitDate(),
                entity.getCreateTime(), entity.getCompleteTime(), entity.getCategories(), entity.getAddress(),
                entity.getHouseNumber(), entity.getLatitude(), entity.getLongitude(), entity.getDelFlag(),
                entity.getBlackList(), entity.getComment(), entity.getRating(), null, null, null,
                null, null, null, null);
        if (entity.getWorkerId() != null) {
            Optional<WorkerEntity> workerOpt = workerAdminDao.findById(entity.getWorkerId());
            if (workerOpt.isPresent()) {
                WorkerEntity worker = workerOpt.get();
                dto.setWorkerFirstName(worker.getFirstName());
                dto.setWorkerLastName(worker.getLastName());
            }
        }
        if (entity.getUserId() != null) {
            Optional<UserEntity> userOpt = userAdminDao.findById(entity.getUserId());
            UserEntity user = userOpt.get();
            dto.setUserFirstName(user.getFirstName());
            dto.setUserLastName(user.getLastName());
        }
        // 获取图片
        // Get images
        List<String> images = imageDao.findByOrderId(orderId).stream()
                .map(item -> item.getUrl())
                .collect(Collectors.toList());
        dto.setImages(images);
        return dto;
    }

    private OrderWithUserWorkerDTO convertFromNativeQuery(Object[] result) {
        OrderWithUserWorkerDTO dto = new OrderWithUserWorkerDTO();

        try {
            // 调试日志
            // Debug log
            System.out.println("Converting order data, result array length: " + result.length);

            // Native query result structure:
            // [0] = id, [1] = uuid (BINARY(16)), [2] = user_id, [3] = worker_id, [4] =
            // state, [5] = title,
            // [6] = description, [7] = visit_date, [8] = create_time, [9] = complete_time,
            // [10] = categories, [11] = address, [12] = house_number, [13] = latitude,
            // [14] = longitude, [15] = del_flag, [16] = black_list,
            // [17] = user_first_name, [18] = user_last_name,
            // [19] = worker_first_name, [20] = worker_last_name

            if (result.length >= 21) {
                // Safe type conversions with null checks
                dto.setId(safeCastToInteger(result[0]));
                dto.setUuid(safeCastToUUID(result[1]));
                dto.setUserId(safeCastToInteger(result[2]));
                dto.setWorkerId(safeCastToInteger(result[3]));
                dto.setState(safeCastToInteger(result[4]));
                dto.setTitle(safeCastToString(result[5]));
                dto.setDescription(safeCastToString(result[6]));
                dto.setVisitDate(safeCastToLocalDate(result[7]));
                dto.setCreateTime(safeCastToInstant(result[8]));
                dto.setCompleteTime(safeCastToInstant(result[9]));
                dto.setCategories(safeCastToString(result[10]));
                dto.setAddress(safeCastToString(result[11]));
                dto.setHouseNumber(safeCastToString(result[12]));
                dto.setLatitude(safeCastToBigDecimal(result[13]));
                dto.setLongitude(safeCastToBigDecimal(result[14]));
                dto.setDelFlag(safeCastToBoolean(result[15]));
                dto.setBlackList(safeCastToString(result[16]));

                // User names
                String userFirstName = safeCastToString(result[17]);
                String userLastName = safeCastToString(result[18]);
                dto.setUserFirstName(userFirstName);
                dto.setUserLastName(userLastName);
                dto.setUserFullName(formatFullName(userFirstName, userLastName));

                // Worker names
                String workerFirstName = safeCastToString(result[19]);
                String workerLastName = safeCastToString(result[20]);
                dto.setWorkerFirstName(workerFirstName);
                dto.setWorkerLastName(workerLastName);
                dto.setWorkerFullName(formatFullName(workerFirstName, workerLastName));
            }
        } catch (Exception e) {
            // Log error and return basic DTO
            System.err.println("Error converting order data: " + e.getMessage());
            e.printStackTrace();
        }

        return dto;
    }

    // Safe type conversion methods
    private Integer safeCastToInteger(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof Integer)
            return (Integer) obj;
        if (obj instanceof Number)
            return ((Number) obj).intValue();
        try {
            return Integer.valueOf(obj.toString());
        } catch (Exception e) {
            return null;
        }
    }

    private String safeCastToString(Object obj) {
        if (obj == null)
            return null;
        return obj.toString();
    }

    private Boolean safeCastToBoolean(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof Boolean)
            return (Boolean) obj;
        if (obj instanceof Number)
            return ((Number) obj).intValue() != 0;
        if (obj instanceof String) {
            String str = ((String) obj).toLowerCase();
            return "true".equals(str) || "1".equals(str) || "yes".equals(str);
        }
        return false;
    }

    private UUID safeCastToUUID(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof UUID)
            return (UUID) obj;
        if (obj instanceof byte[]) {
            byte[] uuidBytes = (byte[]) obj;
            if (uuidBytes.length == 16) {
                try {
                    ByteBuffer bb = ByteBuffer.wrap(uuidBytes);
                    long mostSigBits = bb.getLong();
                    long leastSigBits = bb.getLong();
                    return new UUID(mostSigBits, leastSigBits);
                } catch (Exception e) {
                    return null;
                }
            }
        }
        try {
            return UUID.fromString(obj.toString());
        } catch (Exception e) {
            return null;
        }
    }

    private LocalDate safeCastToLocalDate(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof LocalDate)
            return (LocalDate) obj;
        if (obj instanceof java.sql.Date)
            return ((java.sql.Date) obj).toLocalDate();
        if (obj instanceof java.util.Date)
            return ((java.util.Date) obj).toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
        try {
            return LocalDate.parse(obj.toString());
        } catch (Exception e) {
            return null;
        }
    }

    private Instant safeCastToInstant(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof Instant)
            return (Instant) obj;
        if (obj instanceof java.sql.Timestamp)
            return ((java.sql.Timestamp) obj).toInstant();
        if (obj instanceof java.util.Date)
            return ((java.util.Date) obj).toInstant();
        try {
            return Instant.parse(obj.toString());
        } catch (Exception e) {
            return null;
        }
    }

    private BigDecimal safeCastToBigDecimal(Object obj) {
        if (obj == null)
            return null;
        if (obj instanceof BigDecimal)
            return (BigDecimal) obj;
        if (obj instanceof Number)
            return BigDecimal.valueOf(((Number) obj).doubleValue());
        try {
            return new BigDecimal(obj.toString());
        } catch (Exception e) {
            return null;
        }
    }

    private String formatFullName(String firstName, String lastName) {
        if (firstName == null && lastName == null) {
            return "Unknown";
        }
        if (firstName == null) {
            return lastName;
        }
        if (lastName == null) {
            return firstName;
        }
        return firstName + " " + lastName;
    }
}
