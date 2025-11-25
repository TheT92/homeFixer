package com.homefixer.worker.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.homefixer.common.dto.OrderCategoryDto;
import com.homefixer.worker.entity.WorkerEntity;

@Repository
public interface WorkerDao extends JpaRepository<WorkerEntity, Integer> {
    public WorkerEntity findByEmailAndPassword(String email, String password);
    public boolean existsByIdAndDelFlagFalse(Integer id);
    public boolean existsByEmail(String email);
    public Optional<WorkerEntity> findByEmailAndPasswordAndDelFlagFalse(String email, String password);
    public Optional<WorkerEntity> findWorkerInfoByIdAndDelFlagFalse(Integer workerId);
    public Optional<WorkerEntity> findByIdAndDelFlagFalse(Integer workerId);
}
