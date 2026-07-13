package com.adarsh.financetracker.controller;

import com.adarsh.financetracker.dto.request.BudgetRequest;
import com.adarsh.financetracker.dto.response.BudgetResponse;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.BudgetService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;
    private final UserRepository userRepository;

    public BudgetController(BudgetService budgetService, UserRepository userRepository) {
        this.budgetService = budgetService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return user.getId();
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getBudgets(@RequestParam int month,
                                                           @RequestParam int year,
                                                           Authentication authentication) {
        Long userId = getUserId(authentication);
        List<BudgetResponse> budgets = budgetService.getBudgetsByMonthAndYear(month, year, userId);
        return ResponseEntity.ok(budgets);
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(@Valid @RequestBody BudgetRequest budgetRequest,
                                                       Authentication authentication) {
        Long userId = getUserId(authentication);
        BudgetResponse budgetResponse = budgetService.createBudget(budgetRequest, userId);
        return ResponseEntity.ok(budgetResponse);
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetResponse> updateBudget(@PathVariable Long id,
                                                       @Valid @RequestBody BudgetRequest budgetRequest,
                                                       Authentication authentication) {
        Long userId = getUserId(authentication);
        BudgetResponse budgetResponse = budgetService.updateBudget(id, budgetRequest, userId);
        return ResponseEntity.ok(budgetResponse);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBudget(@PathVariable Long id, Authentication authentication) {
        Long userId = getUserId(authentication);
        budgetService.deleteBudget(id, userId);
        return ResponseEntity.ok("Budget deleted successfully");
    }

}