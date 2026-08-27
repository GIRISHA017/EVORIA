package com.evoria.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.evoria.entity.User;
import com.evoria.enums.RoleType;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByRole(RoleType role);

}