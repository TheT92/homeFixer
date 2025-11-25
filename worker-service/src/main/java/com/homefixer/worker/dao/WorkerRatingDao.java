package com.homefixer.worker.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.worker.entity.WorkerRatingEntity;

@Repository
public interface WorkerRatingDao extends JpaRepository<WorkerRatingEntity, Integer> {
    
    /**
     * 根据工人ID查找评分记录
     * 
     * Find rating record by worker ID
     */
    Optional<WorkerRatingEntity> findByWorkerId(Integer workerId);
}
