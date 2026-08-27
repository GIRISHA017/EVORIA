package com.evoria.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.evoria.dto.request.UserProfileRequest;
import com.evoria.dto.response.UserProfileResponse;
import com.evoria.entity.User;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.repository.UserRepository;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // List all users for admin and organizer management
    @GetMapping
    public List<UserProfileResponse> getAllUsers() {
        return userRepository.findAll().stream().map(user -> {
            UserProfileResponse response = new UserProfileResponse();
            response.setId(user.getId());
            response.setFullName(user.getFullName());
            response.setEmail(user.getEmail());
            response.setPhone(user.getPhone());
            response.setProfileImage(user.getProfileImage());
            response.setRole(user.getRole() != null ? user.getRole().name() : "USER");
            return response;
        }).collect(Collectors.toList());
    }

    @GetMapping("/profile")
    public UserProfileResponse getProfile(@RequestParam(required = false) String email) {
        String searchEmail = email;
        if (searchEmail == null || searchEmail.isBlank()) {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getName() != null && !"anonymousUser".equals(authentication.getName())) {
                searchEmail = authentication.getName();
            }
        }

        User user = null;
        if (searchEmail != null && !searchEmail.isBlank()) {
            user = userRepository.findByEmail(searchEmail).orElse(null);
        }

        if (user == null) {
            user = userRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("User profile not found"));
        }

        UserProfileResponse response = new UserProfileResponse();
        response.setId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(user.getPhone());
        response.setProfileImage(user.getProfileImage());
        response.setRole(user.getRole() != null ? user.getRole().name() : "USER");

        return response;
    }

    @PutMapping("/profile")
    public UserProfileResponse updateProfile(@RequestBody UserProfileRequest request) {
        String searchEmail = request.getEmail();
        if (searchEmail == null || searchEmail.isBlank()) {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.getName() != null && !"anonymousUser".equals(authentication.getName())) {
                searchEmail = authentication.getName();
            }
        }

        User user = null;
        if (searchEmail != null && !searchEmail.isBlank()) {
            user = userRepository.findByEmail(searchEmail).orElse(null);
        }

        if (user == null) {
            user = userRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException("User profile not found"));
        }

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            user.setEmail(request.getEmail());
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            user.setPhone(request.getPhone());
        }
        if (request.getProfileImage() != null) {
            user.setProfileImage(request.getProfileImage());
        }

        User updatedUser = userRepository.save(user);

        UserProfileResponse response = new UserProfileResponse();
        response.setId(updatedUser.getId());
        response.setFullName(updatedUser.getFullName());
        response.setEmail(updatedUser.getEmail());
        response.setPhone(updatedUser.getPhone());
        response.setProfileImage(updatedUser.getProfileImage());
        response.setRole(updatedUser.getRole() != null ? updatedUser.getRole().name() : "USER");

        return response;
    }

    @PutMapping("/{id}")
    public UserProfileResponse updateUserById(@PathVariable Long id, @RequestBody UserProfileRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getFullName() != null && !request.getFullName().isBlank()) {
            user.setFullName(request.getFullName());
        }
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            user.setPhone(request.getPhone());
        }

        User updatedUser = userRepository.save(user);

        UserProfileResponse response = new UserProfileResponse();
        response.setId(updatedUser.getId());
        response.setFullName(updatedUser.getFullName());
        response.setEmail(updatedUser.getEmail());
        response.setPhone(updatedUser.getPhone());
        response.setRole(updatedUser.getRole() != null ? updatedUser.getRole().name() : "USER");
        return response;
    }

    @DeleteMapping("/{id}")
    public String deleteUserById(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        userRepository.delete(user);
        return "User deleted successfully";
    }
}
