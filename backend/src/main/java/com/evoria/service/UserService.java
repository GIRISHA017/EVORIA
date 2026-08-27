package com.evoria.service;

import java.util.List;

import com.evoria.dto.request.LoginRequest;
import com.evoria.dto.request.SignupRequest;
import com.evoria.dto.response.LoginResponse;
import com.evoria.dto.response.UserResponse;

public interface UserService {

    UserResponse register(SignupRequest request);

    LoginResponse login(LoginRequest request);

    List<UserResponse> getAllUsers();

    UserResponse getUserById(Long id);

    UserResponse updateUser(Long id, SignupRequest request);

    void deleteUser(Long id);
}