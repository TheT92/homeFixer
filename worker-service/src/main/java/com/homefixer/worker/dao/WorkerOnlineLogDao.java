package com.homefixer.worker.dao;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.worker.entity.WorkerOnlineLogEntity;

@Repository
public interface WorkerOnlineLogDao extends JpaRepository<WorkerOnlineLogEntity, Integer> {
    boolean existsByWorkerIdAndIsOnlineTrue(Integer workerId);
    
    /**
     * 查找工人最新的在线记录
     * 
     * Find worker's latest online record
     */
    @Query("SELECT w FROM WorkerOnlineLogEntity w WHERE w.workerId = :workerId AND w.isOnline = true ORDER BY w.id DESC")
    Optional<WorkerOnlineLogEntity> findLatestByWorkerIdAndIsOnlineTrue(@Param("workerId") Integer workerId);
    
    /**
     * 查找所有在线状态的工人记录
     * 
     * Find all worker records in online status
     */
    List<WorkerOnlineLogEntity> findByIsOnlineTrue();
}
