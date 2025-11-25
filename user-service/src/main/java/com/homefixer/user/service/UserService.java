package com.homefixer.user.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.homefixer.common.dto.UserAddressDto;
import com.homefixer.common.dto.UserInfoDto;
import com.homefixer.common.model.User;
import com.homefixer.common.model.UserAddress;
import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.Constants;
import com.homefixer.common.utils.JwtUtils;
import com.homefixer.user.dao.UserAddressDao;
import com.homefixer.user.dao.UserDao;
import com.homefixer.user.entity.UserAddressEntity;
import com.homefixer.user.entity.UserEntity;
import com.homefixer.user.entity.UserFactory;

@Service
public class UserService {
    @Autowired
    private UserDao userDao;
    @Autowired
    private UserAddressDao userAddressDao;

    // 注册接口
    // Registration interface
    public ApiResponse<String> signUp(User user) {
        try {
            boolean exists = userDao.existsByEmail(user.getEmail());
            if (exists) {
                return ApiResponse.error(HttpStatus.CONFLICT.value(), Constants.ERROR_MSG_EMAIL_EXISTS);
            }
            UserEntity userEntity = this.modelToEntity(user);
            UserFactory.setDefaultFields(userEntity);
            userDao.save(userEntity);
            return ApiResponse.success("OK");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 登录接口
    // Login interface
    public ApiResponse<String> login(User user) {
        try {
            Optional<UserEntity> userEntityOpt = userDao.findByEmailAndPasswordAndDelFlagFalse(user.getEmail(),
                    user.getPassword());
            if (!userEntityOpt.isPresent())
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_USER_NOT_FOUND);
            String token = JwtUtils.generateToken(userEntityOpt.get().getId().toString(), Constants.ROLE_USER);
            return ApiResponse.success(token);
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 根据TOKEN查询用户信息
    // Query user information by TOKEN
    public ApiResponse<UserInfoDto> getUserInfo(String token) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            Optional<UserEntity> userOpt = userDao.findUserInfoByIdAndDelFlagFalse(userId);
            if (!userOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_WORKER_NOT_EXISTS);
            }
            UserInfoDto dto = entityToDto(userOpt.get());
            return ApiResponse.success(dto);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 更新用户信息
    // Update user information
    public ApiResponse<String> updateUserInfo(User user, String token) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            Optional<UserEntity> userEntityOpt = userDao.findByIdAndDelFlagFalse(userId);
            if (!userEntityOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_USER_NOT_EXISTS);
            }
            UserEntity entity = userEntityOpt.get();
            entity.setLastName(user.getLastName());
            entity.setFirstName(user.getFirstName());
            userDao.save(entity);
            return ApiResponse.success("OK");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 获取用户所有地址列表
    // Get all user address list
    public ApiResponse<List<UserAddressDto>> getUserAddresses(String token) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            List<UserAddressDto> list = userAddressDao.findByUserIdAndDelFlagFalse(userId).stream()
            .map(this::addressEntityToDto)
            .collect(Collectors.toList());
            return ApiResponse.success(list);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 创建用户地址
    // Create user address
    public ApiResponse<String> createAddress(String token, UserAddress address) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            UserAddressEntity entity = userAddressModelToEntity(address);
            entity.setUserId(userId);
            entity.setCreateTime(null);
            entity.setDelFlag(false);
            UserAddressEntity result = userAddressDao.save(entity);
            if (result != null)
                return ApiResponse.success("OK");
            throw new Exception(Constants.ERROR_MSG_DEFAULT);
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 删除用户地址
    // Delete user address
    public ApiResponse<String> deleteAddress(Integer addressId, String token) {
        try {
            Integer userId = JwtUtils.getUserIdFromToken(token);
            Optional<UserAddressEntity> addressOpt = userAddressDao.findByIdAndUserIdAndDelFlagFalse(addressId, userId);
            if (!addressOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_USER_ADDRESS_NOT_EXISTS);
            }
            UserAddressEntity entity = addressOpt.get();
            entity.setDelFlag(true);
            userAddressDao.save(entity);
            return ApiResponse.success("OK");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    // 修改用户密码
    // Change user password
    public ApiResponse<String> changePassword(String token, Map<String, Object> passwordData) {
        try {
            // 校验必需字段
            // Validate required fields
            if (passwordData.get("currentPassword") == null || passwordData.get("newPassword") == null) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Missing required fields: currentPassword or newPassword");
            }
            
            // 获取密码值并进行类型检查
            // Get password values and perform type checking
            Object currentPasswordObj = passwordData.get("currentPassword");
            Object newPasswordObj = passwordData.get("newPassword");
            
            // 检查是否为字符串类型
            // Check if they are string types
            if (!(currentPasswordObj instanceof String) || !(newPasswordObj instanceof String)) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Password fields must be strings");
            }
            
            String currentPassword = (String) currentPasswordObj;
            String newPassword = (String) newPasswordObj;
            
            // 验证字段不为空
            // Validate fields are not empty
            if (currentPassword.trim().isEmpty() || newPassword.trim().isEmpty()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Password fields cannot be empty");
            }
            
            Integer userId = JwtUtils.getUserIdFromToken(token);
            Optional<UserEntity> userOpt = userDao.findByIdAndDelFlagFalse(userId);
            if (!userOpt.isPresent()) {
                return ApiResponse.error(HttpStatus.NOT_FOUND.value(), Constants.ERROR_MSG_USER_NOT_EXISTS);
            }
            
            UserEntity userEntity = userOpt.get();
            
            // 验证当前密码
            // Validate current password
            if (!userEntity.getPassword().equals(currentPassword)) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_INVALID_CURRENT_PASSWORD);
            }
            
            // 检查新密码是否与当前密码相同
            // Check if new password is the same as current password
            if (currentPassword.equals(newPassword)) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), Constants.ERROR_MSG_NEW_PASSWORD_SAME);
            }
            
            // 更新密码
            // Update password
            userEntity.setPassword(newPassword);
            userDao.save(userEntity);
            
            return ApiResponse.success("Password changed successfully");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    private UserAddressEntity userAddressModelToEntity(UserAddress address) {
        return new UserAddressEntity(address.getId(), address.getUserId(), address.getName(), address.getAddress(),
                address.getHouseNumber(), address.getLatitude(), address.getLongitude(), address.getDelFlag(),
                address.getCreateTime());
    }

    private UserEntity modelToEntity(User user) {
        return new UserEntity(user.getId(), user.getUuid(), user.getPassword(), user.getFirstName(), user.getLastName(),
                user.getEmail(), user.getDelFlag(), null);
    }

    private UserInfoDto entityToDto(UserEntity userEntity) {
        return new UserInfoDto(userEntity.getFirstName(), userEntity.getLastName(), userEntity.getEmail());
    }

    private UserAddressDto addressEntityToDto(UserAddressEntity entity) {
        return new UserAddressDto(entity.getId(), entity.getName(), entity.getAddress(), entity.getHouseNumber(), entity.getLatitude(), entity.getLongitude());
    }
}
