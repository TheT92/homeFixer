package com.homefixer.admin.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import com.homefixer.admin.dao.OrderCategoryAdminDao;
import com.homefixer.admin.entity.OrderCategoryEntity;
import com.homefixer.admin.dto.PageResult;
import com.homefixer.common.utils.Constants;

@Service
public class OrderCategoryAdminService {
    
    @Autowired
    private OrderCategoryAdminDao orderCategoryAdminDao;
    
    @Autowired
    private RedisTemplate<String, Object> redisTemplate;
    
    public PageResult<OrderCategoryEntity> getCategories(int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<OrderCategoryEntity> categories = orderCategoryAdminDao.findAllActiveCategories(pageable);
        long total = orderCategoryAdminDao.countAllActiveCategories();
        
        return PageResult.of(categories, total, page, size);
    }
    
    public PageResult<OrderCategoryEntity> searchCategories(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        List<OrderCategoryEntity> categories = orderCategoryAdminDao.findCategoriesByNameContaining(keyword, pageable);
        long total = orderCategoryAdminDao.countCategoriesByNameContaining(keyword);
        
        return PageResult.of(categories, total, page, size);
    }
    
    public OrderCategoryEntity createCategory(String name) {
        OrderCategoryEntity category = new OrderCategoryEntity();
        category.setName(name);
        category.setDelFlag(false);
        OrderCategoryEntity savedCategory = orderCategoryAdminDao.save(category);
        
        // 清除Redis缓存
        // Clear Redis cache
        redisTemplate.delete(Constants.REDIS_ORDER_CATEGORIES_PREFIX);
        
        return savedCategory;
    }
    
    public boolean deleteCategory(Integer id) {
        try {
            OrderCategoryEntity category = orderCategoryAdminDao.findById(id).orElse(null);
            if (category != null) {
                category.setDelFlag(true);
                orderCategoryAdminDao.save(category);
                
                // 清除Redis缓存
                // Clear Redis cache
                redisTemplate.delete(Constants.REDIS_ORDER_CATEGORIES_PREFIX);
                
                return true;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }
    
    public OrderCategoryEntity getCategoryById(Integer id) {
        return orderCategoryAdminDao.findById(id).orElse(null);
    }
}
