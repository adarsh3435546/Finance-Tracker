import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import dashboardService from '../services/dashboardService.js'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import '../css/dashboard.css'

function Dashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      setLoading(true)
      const data = await dashboardService.getDashboard()
      setDashboard(data)
    } catch (err) {
      setError('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  function getChartData() {
    if (!dashboard || !dashboard.expenseByCategory) {
      return []
    }
    const chartData = []
    const categories = Object.keys(dashboard.expenseByCategory)
    for (let i = 0; i < categories.length; i++) {
      chartData.push({
        name: categories[i],
        value: parseFloat(dashboard.expenseByCategory[categories[i]])
      })
    }
    return chartData
  }

  const COLORS = ['#6c63ff', '#a855f7', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899']

  if (loading) {
    return (
      <div className='app-layout'>
        <Sidebar />
        <div className='main-content'>
          <div className='loader-container'>
            <div className='loader'></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='app-layout'>
      <Sidebar />
      <div className='main-content'>

        <div className='page-header'>
          <h1>Dashboard</h1>
          <p>Welcome back! Here is your financial summary.</p>
        </div>

        {error && <div className='auth-error'>{error}</div>}

        <div className='stats-grid'>

          <div className='stat-card balance'>
            <div className='stat-icon balance-icon'>
              <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'/>
              </svg>
            </div>
            <div className='stat-info'>
              <p className='stat-label'>Total Balance</p>
              <h2 className='stat-value'>₹{dashboard ? Number(dashboard.totalBalance).toFixed(2) : '0.00'}</h2>
            </div>
          </div>

          <div className='stat-card income'>
            <div className='stat-icon income-icon'>
              <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <polyline points='23 6 13.5 15.5 8.5 10.5 1 18'/>
                <polyline points='17 6 23 6 23 12'/>
              </svg>
            </div>
            <div className='stat-info'>
              <p className='stat-label'>Total Income</p>
              <h2 className='stat-value'>₹{dashboard ? Number(dashboard.totalIncome).toFixed(2) : '0.00'}</h2>
            </div>
          </div>

          <div className='stat-card expense'>
            <div className='stat-icon expense-icon'>
              <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <polyline points='23 18 13.5 8.5 8.5 13.5 1 6'/>
                <polyline points='17 18 23 18 23 12'/>
              </svg>
            </div>
            <div className='stat-info'>
              <p className='stat-label'>Total Expense</p>
              <h2 className='stat-value'>₹{dashboard ? Number(dashboard.totalExpense).toFixed(2) : '0.00'}</h2>
            </div>
          </div>

          <div className='stat-card monthly'>
            <div className='stat-icon monthly-icon'>
              <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <rect x='3' y='4' width='18' height='18' rx='2' ry='2'/>
                <line x1='16' y1='2' x2='16' y2='6'/>
                <line x1='8' y1='2' x2='8' y2='6'/>
                <line x1='3' y1='10' x2='21' y2='10'/>
              </svg>
            </div>
            <div className='stat-info'>
              <p className='stat-label'>This Month Expense</p>
              <h2 className='stat-value'>₹{dashboard ? Number(dashboard.monthlyExpense).toFixed(2) : '0.00'}</h2>
            </div>
          </div>

        </div>

        <div className='dashboard-grid'>

          <div className='card chart-card'>
            <h3 className='card-title'>Expense By Category</h3>
            {getChartData().length > 0 ? (
              <ResponsiveContainer width='100%' height={280}>
                <PieChart>
                  <Pie
                    data={getChartData()}
                    cx='50%'
                    cy='50%'
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey='value'
                  >
                    {getChartData().map(function (entry, index) {
                      return <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    })}
                  </Pie>
                  <Tooltip formatter={(value) => '₹' + Number(value).toFixed(2)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className='empty-state'>
                <div className='empty-icon'>
                  <svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='#d1d5db' strokeWidth='1.5'>
                    <path d='M21.21 15.89A10 10 0 118 2.83'/>
                    <path d='M22 12A10 10 0 0012 2v10z'/>
                  </svg>
                </div>
                <p>No expense data available</p>
              </div>
            )}
          </div>

          <div className='card recent-card'>
            <h3 className='card-title'>Recent Transactions</h3>
            {dashboard && dashboard.recentTransactions && dashboard.recentTransactions.length > 0 ? (
              <div className='recent-list'>
                {dashboard.recentTransactions.map(function (transaction) {
                  return (
                    <div key={transaction.id} className='recent-item'>
                      <div className='recent-left'>
                        <div className='recent-icon' style={{ background: transaction.categoryColor || '#6c63ff' }}>
                          {transaction.type === 'INCOME' ? (
                            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                              <polyline points='23 6 13.5 15.5 8.5 10.5 1 18'/>
                              <polyline points='17 6 23 6 23 12'/>
                            </svg>
                          ) : (
                            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                              <polyline points='23 18 13.5 8.5 8.5 13.5 1 6'/>
                              <polyline points='17 18 23 18 23 12'/>
                            </svg>
                          )}
                        </div>
                        <div className='recent-info'>
                          <p className='recent-title'>{transaction.title}</p>
                          <p className='recent-category'>{transaction.categoryName}</p>
                          <p className='recent-date'>{transaction.transactionDate}</p>
                        </div>
                      </div>
                      <div className={transaction.type === 'INCOME' ? 'recent-amount income' : 'recent-amount expense'}>
                        {transaction.type === 'INCOME' ? '+' : '-'}₹{Number(transaction.amount).toFixed(2)}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className='empty-state'>
                <div className='empty-icon'>
                  <svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='#d1d5db' strokeWidth='1.5'>
                    <path d='M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'/>
                  </svg>
                </div>
                <p>No recent transactions</p>
              </div>
            )}
          </div>

        </div>

        <div className='monthly-summary card'>
          <h3 className='card-title'>This Month Summary</h3>
          <div className='summary-grid'>
            <div className='summary-item income-summary'>
              <div className='summary-icon'>
                <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#22c55e' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                  <polyline points='23 6 13.5 15.5 8.5 10.5 1 18'/>
                  <polyline points='17 6 23 6 23 12'/>
                </svg>
              </div>
              <p className='summary-label'>Monthly Income</p>
              <p className='summary-value income'>+₹{dashboard ? Number(dashboard.monthlyIncome).toFixed(2) : '0.00'}</p>
            </div>
            <div className='summary-item expense-summary'>
              <div className='summary-icon'>
                <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#ef4444' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                  <polyline points='23 18 13.5 8.5 8.5 13.5 1 6'/>
                  <polyline points='17 18 23 18 23 12'/>
                </svg>
              </div>
              <p className='summary-label'>Monthly Expense</p>
              <p className='summary-value expense'>-₹{dashboard ? Number(dashboard.monthlyExpense).toFixed(2) : '0.00'}</p>
            </div>
            <div className='summary-item savings-summary'>
              <div className='summary-icon'>
                <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#6c63ff' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                  <path d='M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'/>
                </svg>
              </div>
              <p className='summary-label'>Monthly Savings</p>
              <p className='summary-value balance'>
                ₹{dashboard ? (Number(dashboard.monthlyIncome) - Number(dashboard.monthlyExpense)).toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard