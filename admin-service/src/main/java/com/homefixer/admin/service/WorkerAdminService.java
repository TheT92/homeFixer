package com.homefixer.admin.service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.homefixer.admin.dao.WorkerAdminDao;
import com.homefixer.admin.dto.PageResult;
import com.homefixer.admin.entity.WorkerEntity;

@Service
public class WorkerAdminService {
    
    @Autowired
    private WorkerAdminDao workerAdminDao;
    @Autowired
    private MessageAdminService messageAdminService;
    
    public PageResult<WorkerEntity> getWorkers(int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<WorkerEntity> workers = workerAdminDao.findAllActiveWorkers(pageable);
        long total = workerAdminDao.countAllActiveWorkers();
        
        return PageResult.of(workers, total, page, size);
    }
    
    public WorkerEntity getWorkerById(Integer workerId) {
        return workerAdminDao.findById(workerId).orElse(null);
    }
    
    public PageResult<WorkerEntity> searchWorkers(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<WorkerEntity> workers = workerAdminDao.findWorkersByKeyword(keyword, pageable);
        long total = workerAdminDao.countWorkersByKeyword(keyword);
        
        return PageResult.of(workers, total, page, size);
    }
    
    public PageResult<WorkerEntity> getWorkersByCategory(String category, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<WorkerEntity> workers = workerAdminDao.findWorkersByCategory(category, pageable);
        long total = workerAdminDao.countWorkersByCategory(category);
        
        return PageResult.of(workers, total, page, size);
    }
    
    public void blockWorker(Integer workerId, String blockUntil) {
        WorkerEntity worker = workerAdminDao.findById(workerId)
            .orElseThrow(() -> new RuntimeException("Worker not found with id: " + workerId));
        
        worker.setIsBlocked(true);
        // 将ISO字符串转换为Instant
        // Convert ISO string to Instant
        Instant blockUntilInstant = LocalDateTime.parse(blockUntil.replace("Z", ""))
            .atZone(ZoneId.systemDefault())
            .toInstant();
        worker.setBlockUntil(blockUntilInstant);
        workerAdminDao.save(worker);
        
        // 发送工人被block的消息
        // Send message that worker is blocked
        messageAdminService.sendWorkerBlockedMessage(workerId, blockUntil);
    }
    
    public void unblockWorker(Integer workerId) {
        WorkerEntity worker = workerAdminDao.findById(workerId)
            .orElseThrow(() -> new RuntimeException("Worker not found with id: " + workerId));
        
        worker.setIsBlocked(false);
        worker.setBlockUntil(null);
        workerAdminDao.save(worker);
        
        // 发送工人被unblock的消息
        // Send message that worker is unblocked
        messageAdminService.sendWorkerUnblockedMessage(workerId);
    }
}
