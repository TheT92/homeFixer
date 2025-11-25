package com.homefixer.admin.dao;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.admin.entity.WorkerEntity;

@Repository
public interface WorkerAdminDao extends JpaRepository<WorkerEntity, Integer> {
    
    @Query("SELECT w FROM WorkerEntity w WHERE w.delFlag = false")
    List<WorkerEntity> findAllActiveWorkers(Pageable pageable);
    
    @Query("SELECT COUNT(w) FROM WorkerEntity w WHERE w.delFlag = false")
    long countAllActiveWorkers();
    
    @Query("SELECT w FROM WorkerEntity w WHERE w.delFlag = false AND " +
           "(w.firstName LIKE %:keyword% OR w.lastName LIKE %:keyword% OR w.email LIKE %:keyword%)")
    List<WorkerEntity> findWorkersByKeyword(@Param("keyword") String keyword, Pageable pageable);
    
    @Query("SELECT COUNT(w) FROM WorkerEntity w WHERE w.delFlag = false AND " +
           "(w.firstName LIKE %:keyword% OR w.lastName LIKE %:keyword% OR w.email LIKE %:keyword%)")
    long countWorkersByKeyword(@Param("keyword") String keyword);
    
    @Query("SELECT w FROM WorkerEntity w WHERE w.delFlag = false AND w.categories LIKE %:category%")
    List<WorkerEntity> findWorkersByCategory(@Param("category") String category, Pageable pageable);
    
    @Query("SELECT COUNT(w) FROM WorkerEntity w WHERE w.delFlag = false AND w.categories LIKE %:category%")
    long countWorkersByCategory(@Param("category") String category);

    Long countByDelFlagFalse();
}
