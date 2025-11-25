package com.homefixer.order.dao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.order.entity.OrderCategoryEntity;
import java.util.List;


@Repository
public interface OrderCategoryDao extends JpaRepository<OrderCategoryEntity, Integer> {
    public List<OrderCategoryEntity> findByDelFlag(Boolean delFlag);
}
