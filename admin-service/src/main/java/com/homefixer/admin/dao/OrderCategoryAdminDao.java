package com.homefixer.admin.dao;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.admin.entity.OrderCategoryEntity;

@Repository
public interface OrderCategoryAdminDao extends JpaRepository<OrderCategoryEntity, Integer> {
    
    @Query("SELECT c FROM OrderCategoryEntity c WHERE c.delFlag = false")
    List<OrderCategoryEntity> findAllActiveCategories(Pageable pageable);
    
    @Query("SELECT COUNT(c) FROM OrderCategoryEntity c WHERE c.delFlag = false")
    long countAllActiveCategories();
    
    @Query("SELECT c FROM OrderCategoryEntity c WHERE c.delFlag = false AND c.name LIKE %:keyword%")
    List<OrderCategoryEntity> findCategoriesByNameContaining(@Param("keyword") String keyword, Pageable pageable);
    
    @Query("SELECT COUNT(c) FROM OrderCategoryEntity c WHERE c.delFlag = false AND c.name LIKE %:keyword%")
    long countCategoriesByNameContaining(@Param("keyword") String keyword);
}
