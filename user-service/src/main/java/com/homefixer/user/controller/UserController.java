package com.homefixer.user.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.homefixer.common.dto.UserAddressDto;
import com.homefixer.common.dto.UserInfoDto;
import com.homefixer.common.model.Order;
import com.homefixer.common.model.User;
import com.homefixer.common.model.UserAddress;
import com.homefixer.common.utils.ApiResponse;
import com.homefixer.user.service.UserService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@RestController
@RequestMapping("/user")
public class UserController {
    @Autowired
    private UserService userService;

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<String>> signUp(@RequestBody User user) {
        ApiResponse<String> response = userService.signUp(user);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<String>> login(@RequestBody User user) {
        ApiResponse<String> response = userService.login(user);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/userInfo")
    public ResponseEntity<ApiResponse<UserInfoDto>> getUserInfo(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<UserInfoDto> response = userService.getUserInfo(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @PostMapping("/userInfo")
    public ResponseEntity<ApiResponse<String>> updateUserInfo(@RequestBody User user,
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<String> response = userService.updateUserInfo(user, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @GetMapping("/myAddresses")
    public ResponseEntity<ApiResponse<List<UserAddressDto>>> getUserAddresses(
            @RequestHeader(value = "Authorization", required = true) String token) {
        ApiResponse<List<UserAddressDto>> response = userService.getUserAddresses(token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @PostMapping("/createAddress")
    public ResponseEntity<ApiResponse<String>> createAddress(
            @RequestHeader(value = "Authorization", required = true) String token, @RequestBody UserAddress address) {
        ApiResponse<String> response = userService.createAddress(token, address);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @DeleteMapping("/deleteAddress/{addressId}")
    public ResponseEntity<ApiResponse<String>> deleteAddress(
            @RequestHeader(value = "Authorization", required = true) String token,
            @PathVariable("addressId") Integer addressId) {
        ApiResponse<String> response = userService.deleteAddress(addressId, token);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

    @PostMapping("/changePassword")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @RequestHeader(value = "Authorization", required = true) String token,
            @RequestBody Map<String, Object> passwordData) {
        ApiResponse<String> response = userService.changePassword(token, passwordData);
        return new ResponseEntity<>(response, HttpStatus.valueOf(response.getStatus()));
    }

}
