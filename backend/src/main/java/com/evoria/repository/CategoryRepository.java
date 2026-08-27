package com.evoria.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.evoria.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

}