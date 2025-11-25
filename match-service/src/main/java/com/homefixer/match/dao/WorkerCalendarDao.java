package com.homefixer.match.dao;

import java.time.LocalDate;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.common.utils.Constants;
import com.homefixer.match.entity.WorkerCalendarEntity;

@Repository
public interface WorkerCalendarDao extends JpaRepository<WorkerCalendarEntity, Integer> {
    
    @Query("SELECT wc FROM WorkerCalendarEntity wc WHERE wc.workerId = :workerId AND wc.workDate = :workDate AND wc.delFlag = false")
    Optional<WorkerCalendarEntity> findByWorkerIdAndWorkDate(@Param("workerId") Integer workerId, @Param("workDate") LocalDate workDate);
    
    @Query("SELECT wc FROM WorkerCalendarEntity wc WHERE wc.workerId = :workerId AND wc.workDate = :workDate AND wc.orderCount < " + Constants.WORKER_DAILY_MAX_ORDER_NUMBER + " AND wc.delFlag = false")
    Optional<WorkerCalendarEntity> findAvailableWorkerCalendar(@Param("workerId") Integer workerId, @Param("workDate") LocalDate workDate);
}

