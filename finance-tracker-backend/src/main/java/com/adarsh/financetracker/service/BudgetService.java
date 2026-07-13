package com.adarsh.financetracker.service;

import com.adarsh.financetracker.dto.request.BudgetRequest;
import com.adarsh.financetracker.dto.response.BudgetResponse;

import java.util.List;

public interface BudgetService {

    BudgetResponse createBudget(BudgetRequest budgetRequest, Long userId);

    BudgetResponse updateBudget(Long budgetId, BudgetRequest budgetRequest, Long userId);

    void deleteBudget(Long budgetId, Long userId);

    List<BudgetResponse> getBudgetsByMonthAndYear(int month, int year, Long userId);

}