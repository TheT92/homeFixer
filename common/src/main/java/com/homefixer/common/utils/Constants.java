package com.homefixer.common.utils;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class Constants {
    public static final List<String> PUBLIC_APIS = new ArrayList<>(
            Arrays.asList("/user/login", "/user/signup", "/worker/login", "/worker/signup", "/admin/login"));
    public static final String WORKER_ORDER_COUNTS_PREFIX = "worker:active:count:";
    public static final String ONLINE_WORKERS = "online-workers";
    public static final String AVAILABLE_WORKERS = "available-workers";
    public static final String ADMIN_ACCOUNT = "admin@test.com";
    public static final String ADMIN_PASSWORD = "123456";
    public static final String ROLE_ADMIN = "admin";
    public static final String ROLE_USER = "user";
    public static final String ROLE_WORKER = "worker";
    public static final String RETRY_KEY = "order:retry:queue";
    public static final String KAFKA_TOPIC_ORDER_CREATED = "order-created";
    public static final String KAFKA_TOPIC_WORKER_ONLINE = "worker-online";
    public static final String KAFKA_TOPIC_WORKER_OFFLINE = "worker-offline";
    public static final String KAFKA_TOPIC_WORKER_REJECT_ORDER = "worker-reject-order";
    public static final int KAFKA_MAX_RESEND_COUNT = 5;
    public static final long KAFKA_RESEND_INTERVAL = 60000; // 1min
    // 订单详情
    // Order details
    public static final String REDIS_ORDER_DETAIL_PREFIX = "order:";
    // 订单类别
    // Order categories
    public static final String REDIS_ORDER_CATEGORIES_PREFIX = "categories";
    public static final int WORKER_DAILY_MAX_ORDER_NUMBER = 3;

    // 订单状态常量
    // Order state constants
    public static final int ORDER_STATE_CANCELLED = -1;
    public static final int ORDER_STATE_CREATED = 0;
    public static final int ORDER_STATE_ASSIGNED = 1;
    public static final int ORDER_STATE_REJECTED = 2;
    public static final int ORDER_STATE_ARRIVED = 3;
    public static final int ORDER_STATE_WORKER_COMPLETED = 4;
    public static final int ORDER_STATE_USER_ACCEPTED = 5;
    public static final int ORDER_STATE_CONTROVERSIAL = 6;
    public static final int ORDER_STATE_FINISHED = 100;

    // 错误信息
    // Error messages
    public static final String ERROR_MSG_EMAIL_EXISTS = "Email already exists";
    public static final String ERROR_MSG_USER_NOT_EXISTS = "User doesn't exist or password is incorrect";

    public static final String ERROR_MSG_ORDER_NOT_EXISTS = "Order doesn't exist";
    public static final String ERROR_MSG_ORDER_NOT_FOUND = "Order not found";
    public static final String ERROR_MSG_ORDER_NOT_ASSIGNED = "Order is not in assigned state";
    public static final String ERROR_MSG_ORDER_WORKER_MISMATCH = "Order is not assigned to this worker";

    public static final String ERROR_MSG_USER_NOT_FOUND = "User doesn't exist or password is incorrect";
    public static final String ERROR_MSG_USER_ADDRESS_NOT_EXISTS = "User address does not exist or has been deleted";

    // worker相关错误信息
    // Worker related error messages
    public static final String ERROR_MSG_WORKER_NOT_FOUND = "Worker doesn't exist";
    public static final String ERROR_MSG_WORKER_EMAIL_EXISTS = "Worker email already exists";
    public static final String ERROR_MSG_WORKER_ALREADY_ONLINE = "Already online";
    public static final String ERROR_MSG_WORKER_ALREADY_OFFLINE = "Already offline";
    public static final String ERROR_MSG_WORKER_NOT_EXISTS = "Worker doesn't exist";
    public static final String ERROR_MSG_WORKER_ADDRESS_MISSING = "Please add your address in the profile";
    public static final String ERROR_MSG_WORKER_CATEGORY_MISSING = "Please select your service categories";

    public static final String ERROR_MSG_INVALID_TOKEN = "Invalid token";

    public static final String ERROR_MSG_INVALID_CURRENT_PASSWORD = "Current password is incorrect";
    public static final String ERROR_MSG_NEW_PASSWORD_SAME = "New password must be different from current password";

    public static final String ERROR_MSG_DEFAULT = "An unexpected error occurred";

    // 消息类型常量
    // Message type constants
    public static final int MESSAGE_TYPE_ORDER_STATE_CHANGE = 1;  // 订单状态变化消息
    // Order state change message
    public static final int MESSAGE_TYPE_USER_COMMENT = 2;        // 用户评论消息
    // User comment message
    public static final int MESSAGE_TYPE_SYSTEM = 3;             // 系统消息（如账户被block等）
    // System message (such as account being blocked)
    public static final int MESSAGE_TYPE_NOTIFICATION = 4;       // 通知消息
    // Notification message

}
