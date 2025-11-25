package com.homefixer.admin.dao;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.homefixer.admin.entity.UserEntity;

@Repository
public interface UserAdminDao extends JpaRepository<UserEntity, Integer> {
    
    @Query("SELECT u FROM UserEntity u WHERE u.delFlag = false")
    List<UserEntity> findAllActiveUsers(Pageable pageable);
    
    @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.delFlag = false")
    long countAllActiveUsers();
    
    @Query("SELECT u FROM UserEntity u WHERE u.delFlag = false AND " +
           "(u.firstName LIKE %:keyword% OR u.lastName LIKE %:keyword% OR u.email LIKE %:keyword%)")
    List<UserEntity> findUsersByKeyword(@Param("keyword") String keyword, Pageable pageable);
    
    @Query("SELECT COUNT(u) FROM UserEntity u WHERE u.delFlag = false AND " +
           "(u.firstName LIKE %:keyword% OR u.lastName LIKE %:keyword% OR u.email LIKE %:keyword%)")
    long countUsersByKeyword(@Param("keyword") String keyword);

    @Query("SELECT u FROM UserEntity u WHERE u.email = :email AND u.password = :password")
    UserEntity findByEmailAndPassword(@Param("email") String email, @Param("password") String password);

    Long countByDelFlagFalse();
}
