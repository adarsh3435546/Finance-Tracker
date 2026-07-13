package com.adarsh.financetracker.service.impl;

import com.adarsh.financetracker.dto.request.TransactionRequest;
import com.adarsh.financetracker.dto.response.TransactionResponse;
import com.adarsh.financetracker.entity.Category;
import com.adarsh.financetracker.entity.Transaction;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.exception.BadRequestException;
import com.adarsh.financetracker.exception.ResourceNotFoundException;
import com.adarsh.financetracker.repository.CategoryRepository;
import com.adarsh.financetracker.repository.TransactionRepository;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.TransactionService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    public TransactionServiceImpl(TransactionRepository transactionRepository,
                                  UserRepository userRepository,
                                  CategoryRepository categoryRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public TransactionResponse createTransaction(TransactionRequest transactionRequest, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Category category = categoryRepository.findByIdAndUserId(transactionRequest.getCategoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Transaction transaction = new Transaction();
        transaction.setTitle(transactionRequest.getTitle());
        transaction.setAmount(transactionRequest.getAmount());
        transaction.setNote(transactionRequest.getNote());
        transaction.setTransactionDate(transactionRequest.getTransactionDate());
        transaction.setCreatedAt(LocalDateTime.now());
        transaction.setUser(user);
        transaction.setCategory(category);

        String type = transactionRequest.getType().toUpperCase();

        if (type.equals("INCOME")) {
            transaction.setType(Transaction.TransactionType.INCOME);
        } else if (type.equals("EXPENSE")) {
            transaction.setType(Transaction.TransactionType.EXPENSE);
        } else {
            throw new BadRequestException("Invalid transaction type. Use INCOME or EXPENSE");
        }

        transactionRepository.save(transaction);

        return mapToResponse(transaction);
    }

    @Override
    public TransactionResponse updateTransaction(Long transactionId, TransactionRequest transactionRequest, Long userId) {

        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        Category category = categoryRepository.findByIdAndUserId(transactionRequest.getCategoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        transaction.setTitle(transactionRequest.getTitle());
        transaction.setAmount(transactionRequest.getAmount());
        transaction.setNote(transactionRequest.getNote());
        transaction.setTransactionDate(transactionRequest.getTransactionDate());
        transaction.setCategory(category);

        String type = transactionRequest.getType().toUpperCase();

        if (type.equals("INCOME")) {
            transaction.setType(Transaction.TransactionType.INCOME);
        } else if (type.equals("EXPENSE")) {
            transaction.setType(Transaction.TransactionType.EXPENSE);
        } else {
            throw new BadRequestException("Invalid transaction type. Use INCOME or EXPENSE");
        }

        transactionRepository.save(transaction);

        return mapToResponse(transaction);
    }

    @Override
    public void deleteTransaction(Long transactionId, Long userId) {

        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        transactionRepository.delete(transaction);
    }

    @Override
    public List<TransactionResponse> getAllTransactions(Long userId) {

        List<Transaction> transactions = transactionRepository.findByUserIdOrderByTransactionDateDesc(userId);

        List<TransactionResponse> transactionResponses = new ArrayList<>();

        for (Transaction transaction : transactions) {
            TransactionResponse transactionResponse = mapToResponse(transaction);
            transactionResponses.add(transactionResponse);
        }

        return transactionResponses;
    }

    @Override
    public List<TransactionResponse> getTransactionsByCategory(Long categoryId, Long userId) {

        List<Transaction> transactions = transactionRepository.findByUserIdAndCategoryIdOrderByTransactionDateDesc(userId, categoryId);

        List<TransactionResponse> transactionResponses = new ArrayList<>();

        for (Transaction transaction : transactions) {
            TransactionResponse transactionResponse = mapToResponse(transaction);
            transactionResponses.add(transactionResponse);
        }

        return transactionResponses;
    }

    @Override
    public List<TransactionResponse> getTransactionsByMonthAndYear(int month, int year, Long userId) {

        List<Transaction> transactions = transactionRepository.findByUserIdAndMonthAndYearOrderByTransactionDateDesc(userId, month, year);

        List<TransactionResponse> transactionResponses = new ArrayList<>();

        for (Transaction transaction : transactions) {
            TransactionResponse transactionResponse = mapToResponse(transaction);
            transactionResponses.add(transactionResponse);
        }

        return transactionResponses;
    }

    @Override
    public List<TransactionResponse> searchTransactions(String keyword, Long userId) {

        List<Transaction> transactions = transactionRepository.findByUserIdOrderByTransactionDateDesc(userId);

        List<TransactionResponse> transactionResponses = new ArrayList<>();

        for (Transaction transaction : transactions) {
            if (transaction.getTitle().toLowerCase().contains(keyword.toLowerCase())) {
                TransactionResponse transactionResponse = mapToResponse(transaction);
                transactionResponses.add(transactionResponse);
            }
        }

        return transactionResponses;
    }

    private TransactionResponse mapToResponse(Transaction transaction) {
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