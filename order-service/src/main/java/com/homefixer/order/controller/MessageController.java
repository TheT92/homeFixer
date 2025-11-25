package com.homefixer.order.controller;

import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.JwtUtils;
import com.homefixer.common.utils.Constants;
import com.homefixer.order.entity.MessageEntity;
import com.homefixer.order.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/message")
public class MessageController {

    @Autowired
    private MessageService messageService;

    /**
     * 获取用户消息列表
     * 
     * Get user message list
     */
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<MessageEntity>>> getMessages(
            @RequestHeader(value = "Authorization", required = true) String token) {
        // 从tokn获取用户id和身份
        // Get user ID and identity from token
        ApiResponse<List<MessageEntity>> response = messageService.getUserMessages(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    /**
     * 获取未读消息数量
     * 
     * Get unread message count
     */
    @GetMapping("/unread/count")
    public ResponseEntity<ApiResponse<Long>> getUnreadMessageCount(
            @RequestHeader(value = "Authorization", required = true) String token,
            @RequestParam Integer isWorker) {
        try {
            // 根据isWorker确定角色，从token中获取用户ID
            // Determine role based on isWorker, get user ID from token
            String role = isWorker == 1 ? Constants.ROLE_WORKER : Constants.ROLE_USER;
            Integer userId = JwtUtils.getUserIdFromToken(token);

            Long count = messageService.getUnreadMessageCount(userId, isWorker);
            return new ResponseEntity<>(ApiResponse.success(count), HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(
                    ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to get unread message count"),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * 标记消息为已读
     * 
     * Mark message as read
     */
    @PostMapping("/read/{messageId}")
    public ResponseEntity<ApiResponse<String>> markMessageAsRead(
            @RequestHeader(value = "Authorization", required = true) String token,
            @PathVariable Integer messageId) {
        try {
            messageService.markMessageAsRead(messageId);
            return new ResponseEntity<>(ApiResponse.success("Message marked as read"), HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(
                    ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to mark message as read"),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * 标记所有消息为已读
     * 
     * Mark all messages as read
     */
    @PostMapping("/read/all")
    public ResponseEntity<ApiResponse<String>> markAllMessagesAsRead(
            @RequestHeader(value = "Authorization", required = true) String token,
            @RequestParam Integer isWorker) {
        try {
            // 根据isWorker确定角色，从token中获取用户ID
            // Determine role based on isWorker, get user ID from token
            String role = isWorker == 1 ? Constants.ROLE_WORKER : Constants.ROLE_USER;
            Integer userId = JwtUtils.getUserIdFromToken(token);

            messageService.markAllMessagesAsRead(userId, isWorker);
            return new ResponseEntity<>(ApiResponse.success("All messages marked as read"), HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(
                    ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to mark all messages as read"),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
