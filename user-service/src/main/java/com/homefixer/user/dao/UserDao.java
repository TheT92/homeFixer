package com.homefixer.user.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.user.entity.UserEntity;

@Repository
public interface UserDao extends JpaRepository<UserEntity, Integer> {
    public Optional<UserEntity> findByIdAndDelFlagFalse(Integer userId);
    public Optional<UserEntity> findByEmailAndPasswordAndDelFlagFalse(String email, String password);
    public boolean existsByEmail(String email);
    public Optional<UserEntity> findUserInfoByIdAndDelFlagFalse(Integer userId);
}
