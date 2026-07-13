package com.adarsh.financetracker.controller;

import com.adarsh.financetracker.dto.request.TransactionRequest;
import com.adarsh.financetracker.dto.response.TransactionResponse;
import com.adarsh.financetracker.entity.User;
import com.adarsh.financetracker.repository.UserRepository;
import com.adarsh.financetracker.service.TransactionService;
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
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserRepository userRepository;

    public TransactionController(TransactionService transactionService, UserRepository userRepository) {
        this.transactionService = transactionService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElseThrow();
        return user.getId();
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAllTransactions(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword,
            Authentication authentication) {

        Long userId = getUserId(authentication);

        if (keyword != null && !keyword.isEmpty()) {
            return ResponseEntity.ok(transactionService.searchTransactions(keyword, userId));
        }

        if (month != null && year != null) {
            return ResponseEntity.ok(transactionService.getTransactionsByMonthAndYear(month, year, userId));
        }

        if (categoryId != null) {
            return ResponseEntity.ok(transactionService.getTransactionsByCategory(categoryId, userId));
        }

        return ResponseEntity.ok(transactionService.getAllTransactions(userId));
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(@Valid @RequestBody TransactionRequest transactionRequest,
                                                                 Authentication authentication) {
        Long userId = getUserId(authentication);
        TransactionResponse transactionResponse = transactionService.createTransaction(transactionRequest, userId);
        return ResponseEntity.ok(transactionResponse);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(@PathVariable Long id,
                                                                 @Valid @RequestBody TransactionRequest transactionRequest,
                                                                 Authentication authentication) {
        Long userId = getUserId(authentication);
        TransactionResponse transactionResponse = transactionService.updateTransaction(id, transactionRequest, userId);
        return ResponseEntity.ok(transactionResponse);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTransaction(@PathVariable Long id, Authentication authentication) {
        Long userId = getUserId(authentication);
        transactionService.deleteTransaction(id, userId);
        return ResponseEntity.ok("Transaction deleted successfully");
    }

}