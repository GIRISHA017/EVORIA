package com.evoria.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.evoria.dto.request.LoginRequest;
import com.evoria.dto.request.SignupRequest;
import com.evoria.dto.response.UserResponse;
import com.evoria.entity.User;
import com.evoria.exception.DuplicateResourceException;
import com.evoria.exception.ResourceNotFoundException;
import com.evoria.mapper.UserMapper;
import com.evoria.repository.UserRepository;
import com.evoria.service.UserService;
import com.evoria.dto.response.LoginResponse;
import com.evoria.security.jwt.JwtUtil;
import com.evoria.enums.RoleType;
@Service
public class UserServiceImpl implements UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtUtil jwtUtil;

	public UserServiceImpl(UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {

this.userRepository = userRepository;
this.passwordEncoder = passwordEncoder;
this.jwtUtil = jwtUtil;
}

	@Override
	public UserResponse register(SignupRequest request) {

	    if (userRepository.existsByEmail(request.getEmail())) {
	        throw new DuplicateResourceException("Email already exists");
	    }

	    User user = UserMapper.toEntity(request);

	    // Default role is USER
	    if (request.getRole() == null) {
	        user.setRole(RoleType.USER);
	    } else {
	        user.setRole(request.getRole());
	    }

	    user.setPassword(passwordEncoder.encode(request.getPassword()));

	    User savedUser = userRepository.save(user);

	    return UserMapper.toResponse(savedUser);
	}

    @Override
    public LoginResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Invalid email"));

        if (!passwordEncoder.matches(request.getPassword(),
                user.getPassword())) {

            throw new ResourceNotFoundException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail());

        return new LoginResponse(
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
    @Override
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(UserMapper::toResponse)
                .collect(Collectors.toList());

    }

    @Override
    public UserResponse getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return UserMapper.toResponse(user);
    }

    @Override
    public UserResponse updateUser(Long id, SignupRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());

        if (request.getRole() != null) {
            user.setRole(request.getRole());
        }

        if (request.getPassword() != null &&
                !request.getPassword().isBlank()) {

            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User updatedUser = userRepository.save(user);

        return UserMapper.toResponse(updatedUser);
    }

    @Override
    public void deleteUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        userRepository.delete(user);
    }

}
