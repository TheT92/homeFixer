package com.homefixer.user.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.homefixer.common.dto.UserAddressDto;
import com.homefixer.user.entity.UserAddressEntity;

@Repository
public interface UserAddressDao extends JpaRepository<UserAddressEntity, Integer> {
    public List<UserAddressEntity> findByUserIdAndDelFlag(Integer userId, Boolean delFlag);
    public List<UserAddressEntity> findByUserIdAndDelFlagFalse(Integer userId);
    public Optional<UserAddressEntity> findByIdAndUserIdAndDelFlagFalse(Integer addressId, Integer userId);
}
