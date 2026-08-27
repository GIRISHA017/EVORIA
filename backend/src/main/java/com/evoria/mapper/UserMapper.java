package com.evoria.mapper;

import com.evoria.dto.request.SignupRequest;
import com.evoria.dto.response.UserResponse;
import com.evoria.entity.User;
import com.evoria.enums.RoleType;

public class UserMapper {

    private UserMapper() {
    }

    // Convert SignupRequest -> User Entity
    public static User toEntity(SignupRequest request) {

        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setPhone(request.getPhone());

        // Copy the role from the request
        if (request.getRole() != null) {
            user.setRole(request.getRole());
        } else {
            user.setRole(RoleType.USER);
        }

        user.setActive(true);

        return user;
    }

    // Convert User Entity -> UserResponse
    public static UserResponse toResponse(User user) {

        UserResponse response = new UserResponse();

        response.setId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setRole(user.getRole() != null ? user.getRole().name() : "USER");

        return response;
    }
}