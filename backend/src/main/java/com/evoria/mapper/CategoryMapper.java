
package com.evoria.mapper;

import com.evoria.dto.request.CategoryRequest;
import com.evoria.dto.response.CategoryResponse;
import com.evoria.entity.Category;

public class CategoryMapper {

    private CategoryMapper() {
    }

    public static Category toEntity(CategoryRequest request) {

        Category category = new Category();

        category.setCategoryName(request.getCategoryName());
        category.setDescription(request.getDescription());

        return category;
    }

    public static CategoryResponse toResponse(Category category) {

        CategoryResponse response = new CategoryResponse();

        response.setCategoryId(category.getId());
        response.setCategoryName(category.getCategoryName());
        response.setDescription(category.getDescription());

        return response;
    }
}