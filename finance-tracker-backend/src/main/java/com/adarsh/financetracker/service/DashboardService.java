package com.adarsh.financetracker.service;

import com.adarsh.financetracker.dto.response.DashboardResponse;

public interface DashboardService {

    DashboardResponse getDashboard(Long userId);

}