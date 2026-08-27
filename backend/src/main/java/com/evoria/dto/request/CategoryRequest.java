package com.evoria.dto.request;

public class CategoryRequest {

    private String categoryName;
    private String description;

    public CategoryRequest() {
        super();
    }

    public CategoryRequest(String categoryName, String description) {
        super();
        this.categoryName = categoryName;
        this.description = description;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}