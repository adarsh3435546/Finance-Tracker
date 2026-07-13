package com.adarsh.financetracker.service.impl;

import com.adarsh.financetracker.dto.response.DashboardResponse;
import com.adarsh.financetracker.dto.response.TransactionResponse;
import com.adarsh.financetracker.entity.Transaction;
import com.adarsh.financetracker.repository.TransactionRepository;
import com.adarsh.financetracker.service.DashboardService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardServiceImpl implements DashboardService {

    private final TransactionRepository transactionRepository;

    public DashboardServiceImpl(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Override
    public DashboardResponse getDashboard(Long userId) {

        List<Transaction> allTransactions = transactionRepository.findByUserIdOrderByTransactionDateDesc(userId);

        int currentMonth = LocalDate.now().getMonthValue();
        int currentYear = LocalDate.now().getYear();

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        BigDecimal monthlyIncome = BigDecimal.ZERO;
        BigDecimal monthlyExpense = BigDecimal.ZERO;

        Map<String, BigDecimal> expenseByCategory = new HashMap<>();

        List<TransactionResponse> recentTransactions = new ArrayList<>();
        int recentCount = 0;

        for (Transaction transaction : allTransactions) {

            if (transaction.getType() == Transaction.TransactionType.INCOME) {
                totalIncome = totalIncome.add(transaction.getAmount());
            } else {
                totalExpense = totalExpense.add(transaction.getAmount());
            }

            int transactionMonth = transaction.getTransactionDate().getMonthValue();
            int transactionYear = transaction.getTransactionDate().getYear();

            if (transactionMonth == currentMonth && transactionYear == currentYear) {
                if (transaction.getType() == Transaction.TransactionType.INCOME) {
                    monthlyIncome = monthlyIncome.add(transaction.getAmount());
                } else {
                    monthlyExpense = monthlyExpense.add(transaction.getAmount());
                }
            }

            if (transaction.getType() == Transaction.TransactionType.EXPENSE) {
                String categoryName = transaction.getCategory().getName();
                BigDecimal currentAmount = expenseByCategory.get(categoryName);
                if (currentAmount == null) {
                    expenseByCategory.put(categoryName, transaction.getAmount());
                } else {
                    expenseByCategory.put(categoryName, currentAmount.add(transaction.getAmount()));
                }
            }

            if (recentCount < 5) {
                TransactionResponse transactionResponse = mapToTransactionResponse(transaction);
                recentTransactions.add(transactionResponse);
                recentCount++;
            }
        }

        BigDecimal totalBalance = totalIncome.subtract(totalExpense);

        DashboardResponse dashboardResponse = new DashboardResponse();
        dashboardResponse.setTotalBalance(totalBalance);
        dashboardResponse.setTotalIncome(totalIncome);
        dashboardResponse.setTotalExpense(totalExpense);
        dashboardResponse.setMonthlyIncome(monthlyIncome);
        dashboardResponse.setMonthlyExpense(monthlyExpense);
        dashboardResponse.setRecentTransactions(recentTransactions);
        dashboardResponse.setExpenseByCategory(expenseByCategory);

        return dashboardResponse;
    }

    private TransactionResponse mapToTransactionResponse(Transaction transaction) {
        TransactionResponse transactionResponse = new TransactionResponse();
        transactionResponse.setId(transaction.getId());
        transactionResponse.setTitle(transaction.getTitle());
        transactionResponse.setAmount(transaction.getAmount());
        transactionResponse.setType(transaction.getType().name());
        transactionResponse.setNote(transaction.getNote());
        transactionResponse.setTransactionDate(transaction.getTransactionDate());
        transactionResponse.setCreatedAt(transaction.getCreatedAt());
        transactionResponse.setCategoryId(transaction.getCategory().getId());
        transactionResponse.setCategoryName(transaction.getCategory().getName());
        transactionResponse.setCategoryColor(transaction.getCategory().getColor());
        transactionResponse.setCategoryIcon(transaction.getCategory().getIcon());
        return transactionResponse;
    }

}