package com.homefixer.order.entity;

import java.util.UUID;

public class OrderFactory {
    public static void setDefaultFields(OrderEntity order) {
        if(order.getUuid() == null) {
            order.setUuid(UUID.randomUUID());
        }
        order.setDelFlag(false);
    }
}
