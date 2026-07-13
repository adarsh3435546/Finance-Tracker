package com.adarsh.financetracker.service;

import com.adarsh.financetracker.dto.request.LoginRequest;
import com.adarsh.financetracker.dto.request.RegisterRequest;
import com.adarsh.financetracker.dto.response.AuthResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest registerRequest);

    AuthResponse login(LoginRequest loginRequest);

}