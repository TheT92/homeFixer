package com.homefixer.common.enums;

public enum OrderState {
    CANCELLED(-1, "Cancelled"),
    CREATED(0, "created"),
    ASSIGNED(1, "Assigned"),
    REJECTED(2, "Worker Rejected"),
    ARRIVED(3, "Worker Arrived"),
    WORKER_COMPLETED(4, "Worker Completed"),
    USER_ACCEPTED(5, "User Accepted"),
    CONTROVERSIAL(6, "Controversial"),
    FINISHED(100, "Finished");

    private final Integer code;
    private final String name;

    OrderState(int code, String name) {
        this.code = code;
        this.name = name;
    }

    public Integer getCode() {
        return this.code;
    }

    public static String getNameByCode(Integer code) {
        for (OrderState state : OrderState.values()) {
            if (state.getCode().equals(code)) {
                return state.name;
            }
        }
        return "/";
    }
}
