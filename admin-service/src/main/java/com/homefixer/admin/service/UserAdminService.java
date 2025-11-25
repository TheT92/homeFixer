package com.homefixer.admin.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.homefixer.admin.dao.OrderAdminDao;
import com.homefixer.admin.dao.UserAdminDao;
import com.homefixer.admin.dao.WorkerAdminDao;
import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.entity.UserEntity;
import com.homefixer.common.model.User;
import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.Constants;
import com.homefixer.common.utils.JwtUtils;

@Service
public class UserAdminService {

    @Autowired
    private UserAdminDao userAdminDao;
    @Autowired
    private WorkerAdminDao workerAdminDao;
    @Autowired
    private OrderAdminDao orderAdminDao;

    public PageResult<UserEntity> getUsers(int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<UserEntity> users = userAdminDao.findAllActiveUsers(pageable);
        long total = userAdminDao.countAllActiveUsers();

        return PageResult.of(users, total, page, size);
    }

    public UserEntity getUserById(Integer userId) {
        return userAdminDao.findById(userId).orElse(null);
    }

    public PageResult<UserEntity> searchUsers(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<UserEntity> users = userAdminDao.findUsersByKeyword(keyword, pageable);
        long total = userAdminDao.countUsersByKeyword(keyword);

        return PageResult.of(users, total, page, size);
    }

    public void blockUser(Integer userId, String blockUntil) {
        // 由于UserEntity没有blockUntil字段，这里暂时不实现
        // Since UserEntity doesn't have blockUntil field, this is not implemented temporarily
        // 可以根据需要扩展UserEntity或使用其他方式实现封禁功能
        // Can extend UserEntity or use other methods to implement blocking functionality as needed
        throw new UnsupportedOperationException("User blocking is not supported in current implementation");
    }

    public void unblockUser(Integer userId) {
        // 由于UserEntity没有blockUntil字段，这里暂时不实现
        // Since UserEntity doesn't have blockUntil field, this is not implemented temporarily
        throw new UnsupportedOperationException("User unblocking is not supported in current implementation");
    }

    public ApiResponse<String> login(User user) {
        try {
            if (user.getEmail().equals(Constants.ADMIN_ACCOUNT)
                    && user.getPassword().equals(Constants.ADMIN_PASSWORD)) {
                String token = JwtUtils.generateToken("0", Constants.ROLE_ADMIN);
                return ApiResponse.success(token);
            } else {
                return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Can not find user");
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(), "Exception");
        }
    }

    //
    public Map<String, Object> getDashboardData() {
        // total users
        Long totalUsers = userAdminDao.countByDelFlagFalse();
        // total workers
        Long totalWorkers = workerAdminDao.countByDelFlagFalse();
        // total orders
        Long totalOrders = orderAdminDao.countByDelFlagFalse();
        // today's order
        Long todayOrders = orderAdminDao.countTodayNewOrders();
        
        // 获取过去30天每天订单创建数据
        // Get daily order creation data for the past 30 days
        List<Object[]> dailyOrderCreationData = orderAdminDao.findDailyOrderCreationData();
        // 获取过去30天每天订单完成数据
        // Get daily order completion data for the past 30 days
        List<Object[]> dailyOrderCompletionData = orderAdminDao.findDailyOrderCompletionData();
        
        Map<String, Object> map = new HashMap<>();
        map.put("users", totalUsers);
        map.put("workers", totalWorkers);
        map.put("orders", totalOrders);
        map.put("todayOrders", todayOrders);
        map.put("dailyOrderCreation", formatDailyData(dailyOrderCreationData, "order_date", "order_count"));
        map.put("dailyOrderCompletion", formatDailyData(dailyOrderCompletionData, "complete_date", "complete_count"));
        return map;
    }
    
    // 格式化每日数据，确保30天都有数据（没有数据的日期填充0）
    // Format daily data, ensure 30 days of data (fill missing dates with 0)
    private List<Map<String, Object>> formatDailyData(List<Object[]> rawData, String dateField, String countField) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        // 创建过去30天的日期列表
        // Create date list for the past 30 days
        List<String> last30Days = new ArrayList<>();
        for (int i = 29; i >= 0; i--) {
            java.time.LocalDate date = java.time.LocalDate.now().minusDays(i);
            last30Days.add(date.toString());
        }
        
        // 将原始数据转换为Map，以日期为key
        // Convert raw data to Map with date as key
        Map<String, Long> dataMap = new HashMap<>();
        for (Object[] row : rawData) {
            String date = row[0].toString();
            Long count = ((Number) row[1]).longValue();
            dataMap.put(date, count);
        }
        
        // 为每个日期创建数据项，没有数据的日期填充0
        // Create data item for each date, fill missing dates with 0
        for (String date : last30Days) {
            Map<String, Object> item = new HashMap<>();
            item.put("date", formatDateForChart(date));
            item.put("count", dataMap.getOrDefault(date, 0L));
            result.add(item);
        }
        
        return result;
    }
    
    // 格式化日期为图表显示格式
    // Format date for chart display
    private String formatDateForChart(String dateStr) {
        try {
            java.time.LocalDate date = java.time.LocalDate.parse(dateStr);
            return date.format(java.time.format.DateTimeFormatter.ofPattern("MMM d", java.util.Locale.ENGLISH));
        } catch (Exception e) {
            return dateStr;
        }
    }
}
