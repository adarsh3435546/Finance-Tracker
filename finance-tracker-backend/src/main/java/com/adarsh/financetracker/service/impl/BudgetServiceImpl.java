package com.adarsh.financetracker.service.impl;

import com.adarsh.financetracker.dto.request.BudgetRequest;
import com.adarsh.financetracker.dto.response.BudgetResponse;
import com.adarsh.financetracker.entity.Budget;
import com.adarsh.financetracker.entity.Category;
import com.adarsh.financetracker.entity.Transaction;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.exception.BadRequestException;
import com.adarsh.financetracker.exception.ResourceNotFoundException;
import com.adarsh.financetracker.repository.BudgetRepository;
import com.adarsh.financetracker.repository.CategoryRepository;
import com.adarsh.financetracker.repository.TransactionRepository;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.BudgetService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    public BudgetServiceImpl(BudgetRepository budgetRepository,
                             UserRepository userRepository,
                             CategoryRepository categoryRepository,
                             TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    public BudgetResponse createBudget(BudgetRequest budgetRequest, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Category category = categoryRepository.findByIdAndUserId(budgetRequest.getCategoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Optional<Budget> existingBudget = budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
                userId,
                budgetRequest.getCategoryId(),
                budgetRequest.getMonth(),
                budgetRequest.getYear()
        );

        if (existingBudget.isPresent()) {
            throw new BadRequestException("Budget already exists for this category and month");
        }

        Budget budget = new Budget();
        budget.setAmount(budgetRequest.getAmount());
        budget.setMonth(budgetRequest.getMonth());
        budget.setYear(budgetRequest.getYear());
        budget.setUser(user);
        budget.setCategory(category);
        budget.setCreatedAt(LocalDateTime.now());

        budgetRepository.save(budget);

        return mapToResponse(budget, userId);
    }

    @Override
    public BudgetResponse updateBudget(Long budgetId, BudgetRequest budgetRequest, Long userId) {

        Budget budget = budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        Category category = categoryRepository.findByIdAndUserId(budgetRequest.getCategoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        budget.setAmount(budgetRequest.getAmount());
        budget.setMonth(budgetRequest.getMonth());
        budget.setYear(budgetRequest.getYear());
        budget.setCategory(category);

        budgetRepository.save(budget);

        return mapToResponse(budget, userId);
    }

    @Override
    public void deleteBudget(Long budgetId, Long userId) {

        Budget budget = budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        budgetRepository.delete(budget);
    }

    @Override
    public List<BudgetResponse> getBudgetsByMonthAndYear(int month, int year, Long userId) {

        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year);

        List<BudgetResponse> budgetResponses = new ArrayList<>();

        for (Budget budget : budgets) {
            BudgetResponse budgetResponse = mapToResponse(budget, userId);
            budgetResponses.add(budgetResponse);
        }

        return budgetResponses;
    }

    private BigDecimal calculateSpentAmount(Long userId, Long categoryId, int month, int year) {

        List<Transaction> transactions = transactionRepository.findByUserIdAndMonthAndYearOrderByTransactionDateDesc(
                userId, month, year
        );

        BigDecimal spent = BigDecimal.ZERO;

        for (Transaction transaction : transactions) {
            boolean isSameCategory = transaction.getCategory().getId().equals(categoryId);
            boolean isExpense = transaction.getType() == Transaction.TransactionType.EXPENSE;

            if (isSameCategory && isExpense) {
                spent = spent.add(transaction.getAmount());
            }
        }

        return spent;
    }

    private BudgetResponse mapToResponse(Budget budget, Long userId) {

        BigDecimal spent = calculateSpentAmount(
                userId,
                budget.getCategory().getId(),
                budget.getMonth(),
                budget.getYear()
        );

        BigDecimal remaining = budget.getAmount().subtract(spent);
        boolean exceeded = spent.compareTo(budget.getAmount()) > 0;

        BudgetResponse budgetResponse = new BudgetResponse();
        budgetResponse.setId(budget.getId());
        budgetResponse.setAmount(budget.getAmount());
        budgetResponse.setSpent(spent);
        budgetResponse.setRemaining(remaining);
        budgetResponse.setExceeded(exceeded);
        budgetResponse.setMonth(budget.getMonth());
        budgetResponse.setYear(budget.getYear());
        budgetResponse.setCategoryId(budget.getCategory().getId());
        budgetResponse.setCategoryName(budget.getCategory().getName());
        budgetResponse.setCategoryColor(budget.getCategory().getColor());
        budgetResponse.setCategoryIcon(budget.getCategory().getIcon());
        budgetResponse.setCreatedAt(budget.getCreatedAt());

        return budgetResponse;
    }

}