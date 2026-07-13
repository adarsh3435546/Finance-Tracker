package com.adarsh.financetracker.service;

import com.adarsh.financetracker.dto.request.TransactionRequest;
import com.adarsh.financetracker.dto.response.TransactionResponse;

import java.util.List;

public interface TransactionService {

    TransactionResponse createTransaction(TransactionRequest transactionRequest, Long userId);

    TransactionResponse updateTransaction(Long transactionId, TransactionRequest transactionRequest, Long userId);

    void deleteTransaction(Long transactionId, Long userId);

    List<TransactionResponse> getAllTransactions(Long userId);

    List<TransactionResponse> getTransactionsByCategory(Long categoryId, Long userId);

    List<TransactionResponse> getTransactionsByMonthAndYear(int month, int year, Long userId);

    List<TransactionResponse> searchTransactions(String keyword, Long userId);

}