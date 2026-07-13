package com.adarsh.financetracker.controller;

import com.adarsh.financetracker.dto.request.CategoryRequest;
import com.adarsh.financetracker.dto.response.CategoryResponse;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;
    private final UserRepository userRepository;

    public CategoryController(CategoryService categoryService, UserRepository userRepository) {
        this.categoryService = categoryService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return user.getId();
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllCategories(Authentication authentication) {
        Long userId = getUserId(authentication);
        List<CategoryResponse> categories = categoryService.getAllCategories(userId);
        return ResponseEntity.ok(categories);
    }

    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest categoryRequest,
                                                           Authentication authentication) {
        Long userId = getUserId(authentication);
        CategoryResponse categoryResponse = categoryService.createCategory(categoryRequest, userId);
        return ResponseEntity.ok(categoryResponse);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(@PathVariable Long id,
                                                           @Valid @RequestBody CategoryRequest categoryRequest,
                                                           Authentication authentication) {
        Long userId = getUserId(authentication);
        CategoryResponse categoryResponse = categoryService.updateCategory(id, categoryRequest, userId);
        return ResponseEntity.ok(categoryResponse);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCategory(@PathVariable Long id, Authentication authentication) {
        Long userId = getUserId(authentication);
        categoryService.deleteCategory(id, userId);
        return ResponseEntity.ok("Category deleted successfully");
    }

}