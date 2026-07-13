package com.adarsh.financetracker.service.impl;

import com.adarsh.financetracker.dto.request.CategoryRequest;
import com.adarsh.financetracker.dto.response.CategoryResponse;
import com.adarsh.financetracker.entity.Category;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.exception.BadRequestException;
import com.adarsh.financetracker.exception.ResourceNotFoundException;
import com.adarsh.financetracker.repository.CategoryRepository;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.CategoryService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository,
                               UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    public CategoryResponse createCategory(CategoryRequest categoryRequest, Long userId) {

        boolean categoryExists = categoryRepository.existsByNameAndUserId(categoryRequest.getName(), userId);

        if (categoryExists) {
            throw new BadRequestException("Category with this name already exists");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Category category = new Category();
        category.setName(categoryRequest.getName());
        category.setColor(categoryRequest.getColor());
        category.setIcon(categoryRequest.getIcon());
        category.setCreatedAt(LocalDateTime.now());
        category.setUser(user);

        categoryRepository.save(category);

        return mapToResponse(category);
    }

    @Override
    public CategoryResponse updateCategory(Long categoryId, CategoryRequest categoryRequest, Long userId) {

        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        category.setName(categoryRequest.getName());
        category.setColor(categoryRequest.getColor());
        category.setIcon(categoryRequest.getIcon());

        categoryRepository.save(category);

        return mapToResponse(category);
    }

    @Override
    public void deleteCategory(Long categoryId, Long userId) {

        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        categoryRepository.delete(category);
    }

    @Override
    public List<CategoryResponse> getAllCategories(Long userId) {

        List<Category> categories = categoryRepository.findByUserId(userId);

        List<CategoryResponse> categoryResponses = new ArrayList<>();

        for (Category category : categories) {
            CategoryResponse categoryResponse = mapToResponse(category);
            categoryResponses.add(categoryResponse);
        }

        return categoryResponses;
    }

    private CategoryResponse mapToResponse(Category category) {
        CategoryResponse categoryResponse = new CategoryResponse();
        categoryResponse.setId(category.getId());
        categoryResponse.setName(category.getName());
        categoryResponse.setColor(category.getColor());
        categoryResponse.setIcon(category.getIcon());
        categoryResponse.setCreatedAt(category.getCreatedAt());
        return categoryResponse;
    }

}