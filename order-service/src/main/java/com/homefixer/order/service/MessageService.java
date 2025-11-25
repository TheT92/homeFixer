package com.homefixer.order.service;

import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.Constants;
import com.homefixer.common.utils.JwtUtils;
import com.homefixer.order.dao.MessageDao;
import com.homefixer.order.entity.MessageEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MessageService {

    @Autowired
    private MessageDao messageDao;

    /**
     * 发送消息
     * 
     * Send message
     */
    @Transactional
    public void sendMessage(Integer orderId, Integer toId, String message, Integer messageType, Integer isWorker) {
        MessageEntity messageEntity = new MessageEntity();
        messageEntity.setOrderId(orderId);
        messageEntity.setToId(toId);
        messageEntity.setMessage(message);
        messageEntity.setMessageType(messageType);
        messageEntity.setIsWorker(isWorker);
        messageEntity.setIsRead(0); // 默认未读
        // Default unread

        messageDao.save(messageEntity);
    }

    /**
     * 发送系统消息（无订单ID）
     * 
     * Send system message (no order ID)
     */
    @Transactional
    public void sendSystemMessage(Integer toId, String message, Integer messageType, Integer isWorker) {
        sendMessage(null, toId, message, messageType, isWorker);
    }

    /**
     * 获取用户消息列表
     * 
     * Get user message list
     */
    public ApiResponse<List<MessageEntity>> getUserMessages(String token) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            Integer isWorker = JwtUtils.getUserRoleFromToken(token).equals(Constants.ROLE_WORKER) ? 1 : 0;
            return ApiResponse.success(messageDao.findByToIdAndIsWorkerOrderByCreateTimeDesc(userId, isWorker));
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }

    }

    /**
     * 获取未读消息
     * 
     * Get unread messages
     */
    public List<MessageEntity> getUnreadMessages(Integer userId, Integer isWorker) {
        return messageDao.findByToIdAndIsWorkerAndIsReadOrderByCreateTimeDesc(userId, isWorker, 0);
    }

    // 获取未读消息数量
    // Get unread message count
    public Long getUnreadMessageCount(Integer userId, Integer isWorker) {
        return messageDao.countUnreadMessages(userId, isWorker);
    }

    // 标记消息为已读
    // Mark message as read
    // jpql中的modifying必须在事务中执行
    // @Modifying in JPQL must be executed in a transaction
    @Transactional
    public void markMessageAsRead(Integer messageId) {
        messageDao.markAsRead(messageId);
    }

    // 标记所有消息为已读
    // Mark all messages as read
    @Transactional
    public void markAllMessagesAsRead(Integer userId, Integer isWorker) {
        List<MessageEntity> unreadMessages = getUnreadMessages(userId, isWorker);
        for (MessageEntity message : unreadMessages) {
            message.setIsRead(1);
            messageDao.save(message);
        }
    }
}

















