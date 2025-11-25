package com.homefixer.admin.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.admin.entity.MessageEntity;

@Repository
public interface MessageAdminDao extends JpaRepository<MessageEntity, Integer> {
}







