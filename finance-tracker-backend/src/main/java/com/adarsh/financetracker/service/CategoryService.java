package com.adarsh.financetracker.service;

import com.adarsh.financetracker.dto.request.CategoryRequest;
import com.adarsh.financetracker.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {

    CategoryResponse createCategory(CategoryRequest categoryRequest, Long userId);

    CategoryResponse updateCategory(Long categoryId, CategoryRequest categoryRequest, Long userId);

    void deleteCategory(Long categoryId, Long userId);

    List<CategoryResponse> getAllCategories(Long userId);

}