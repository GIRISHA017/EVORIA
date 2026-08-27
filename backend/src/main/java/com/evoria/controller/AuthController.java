package com.evoria.controller;

import java.util.List;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.LoginRequest;
import com.evoria.dto.request.SignupRequest;
import com.evoria.dto.response.LoginResponse;
import com.evoria.dto.response.UserResponse;
import com.evoria.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
@Validated
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    // Register User
    @PostMapping("/register")
    public UserResponse register(@Valid @RequestBody SignupRequest request) {
        return userService.register(request);
    }

    // Login User
    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return userService.login(request);
    }

    // Get All Users
    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get User By Id
    @GetMapping("/users/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Update User
    @PutMapping("/users/{id}")
    public UserResponse updateUser(@PathVariable Long id,
                                   @Valid @RequestBody SignupRequest request) {
        return userService.updateUser(id, request);
    }

    // Delete User
    @DeleteMapping("/users/{id}")
    public String deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return "User deleted successfully";
    }
}