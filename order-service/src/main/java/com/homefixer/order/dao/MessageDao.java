package com.homefixer.order.dao;

import com.homefixer.order.entity.MessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageDao extends JpaRepository<MessageEntity, Integer> {
    
    /**
     * 根据接收者ID和是否为工人查询消息
     * 
     * Query messages by receiver ID and whether it's a worker
     */
    @Query("SELECT m FROM MessageEntity m WHERE m.toId = :toId AND m.isWorker = :isWorker ORDER BY m.createTime DESC")
    List<MessageEntity> findByToIdAndIsWorkerOrderByCreateTimeDesc(@Param("toId") Integer toId, @Param("isWorker") Integer isWorker);
    
    /**
     * 根据接收者ID、是否为工人和是否已读查询消息
     * 
     * Query messages by receiver ID, whether it's a worker, and read status
     */
    @Query("SELECT m FROM MessageEntity m WHERE m.toId = :toId AND m.isWorker = :isWorker AND m.isRead = :isRead ORDER BY m.createTime DESC")
    List<MessageEntity> findByToIdAndIsWorkerAndIsReadOrderByCreateTimeDesc(@Param("toId") Integer toId, @Param("isWorker") Integer isWorker, @Param("isRead") Integer isRead);
    
    /**
     * 统计未读消息数量
     * 
     * Count unread messages
     */
    @Query("SELECT COUNT(m) FROM MessageEntity m WHERE m.toId = :toId AND m.isWorker = :isWorker AND m.isRead = 0")
    Long countUnreadMessages(@Param("toId") Integer toId, @Param("isWorker") Integer isWorker);
    
    /**
     * 标记消息为已读
     * 
     * Mark message as read
     */
    @Modifying
    @Query("UPDATE MessageEntity m SET m.isRead = 1 WHERE m.id = :messageId")
    void markAsRead(@Param("messageId") Integer messageId);

    MessageEntity findByOrderId(Integer id);
}




















