package com.homefixer.admin.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.homefixer.admin.dao.MessageAdminDao;
import com.homefixer.admin.entity.MessageEntity;

@Service
public class MessageAdminService {
    
    @Autowired
    private MessageAdminDao messageAdminDao;
    
    /**
     * 发送工人被block的消息
     * Send message that worker is blocked
     */
    @Transactional
    public void sendWorkerBlockedMessage(Integer workerId, String blockUntil) {
        try {
            String messageContent = "Your account has been blocked until " + blockUntil + ". Please contact support for more information.";
            
            MessageEntity messageEntity = new MessageEntity();
            messageEntity.setOrderId(null);
            messageEntity.setToId(workerId);
            messageEntity.setMessage(messageContent);
            messageEntity.setMessageType(3); // 系统消息类型
            // System message type
            messageEntity.setIsWorker(1); // 发送给工人
            // Send to worker
            messageEntity.setIsRead(0); // 默认未读
            // Default unread
            
            messageAdminDao.save(messageEntity);
            
        } catch (Exception e) {
            // 消息发送失败不影响block操作，只记录日志
            // Message sending failure does not affect block operation, only log
            System.err.println("Failed to send worker blocked message: " + e.getMessage());
        }
    }
    
    /**
     * 发送工人被unblock的消息
     * Send message that worker is unblocked
     */
    @Transactional
    public void sendWorkerUnblockedMessage(Integer workerId) {
        try {
            String messageContent = "Your account has been unblocked. You can now work normally.";
            
            MessageEntity messageEntity = new MessageEntity();
            messageEntity.setOrderId(null);
            messageEntity.setToId(workerId);
            messageEntity.setMessage(messageContent);
            messageEntity.setMessageType(3); // 系统消息类型
            // System message type
            messageEntity.setIsWorker(1); // 发送给工人
            // Send to worker
            messageEntity.setIsRead(0); // 默认未读
            // Default unread
            
            messageAdminDao.save(messageEntity);
            
        } catch (Exception e) {
            // 消息发送失败不影响unblock操作，只记录日志
            // Message sending failure does not affect unblock operation, only log
            System.err.println("Failed to send worker unblocked message: " + e.getMessage());
        }
    }
}
