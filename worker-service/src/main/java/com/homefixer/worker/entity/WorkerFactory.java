package com.homefixer.worker.entity;

import java.util.UUID;

public class WorkerFactory {
    public static void setDefaultFields(WorkerEntity worker) {
        if(worker.getUuid() == null) {
            worker.setUuid(UUID.randomUUID());
        }
        worker.setDelFlag(false);
        worker.setIsBlocked(false);
    }
}
