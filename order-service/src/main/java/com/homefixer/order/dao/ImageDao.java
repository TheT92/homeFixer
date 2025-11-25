package com.homefixer.order.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.order.entity.ImageEntity;


@Repository
public interface ImageDao extends JpaRepository<ImageEntity, Integer> {
    List<ImageEntity> findByOrderIdAndDelFlagFalse(Integer orderId);

    List<ImageEntity> findByOrderId(Integer orderId);
}
