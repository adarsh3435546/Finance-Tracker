import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import budgetService from '../services/budgetService.js'
import categoryService from '../services/categoryService.js'
import '../css/budget.css'

function Budget() {
  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editBudget, setEditBudget] = useState(null)
  const [error, setError] = useState('')

  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())

  const [amount, setAmount] = useState('')
  const [month, setMonth] = useState(currentDate.getMonth() + 1)
  const [year, setYear] = useState(currentDate.getFullYear())
  const [categoryId, setCategoryId] = useState('')
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [selectedMonth, selectedYear])

  async function loadData() {
    try {
      setLoading(true)
      const budgetData = await budgetService.getBudgets(selectedMonth, selectedYear)
      const categoryData = await categoryService.getAllCategories()
      setBudgets(budgetData)
      setCategories(categoryData)
    } catch (err) {
      setError('Failed to load budgets')
    } finally {
      setLoading(false)
    }
  }

  function openAddModal() {
    setEditBudget(null)
    setAmount('')
    setMonth(selectedMonth)
    setYear(selectedYear)
    setCategoryId('')
    setFormError('')
    setShowModal(true)
  }

  function openEditModal(budget) {
    setEditBudget(budget)
    setAmount(budget.amount)
    setMonth(budget.month)
    setYear(budget.year)
    setCategoryId(budget.categoryId)
    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditBudget(null)
    setFormError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)

    const budgetData = {
      amount: parseFloat(amount),
      month: parseInt(month),
      year: parseInt(year),
      categoryId: parseInt(categoryId)
    }

    try {
      if (editBudget) {
        await budgetService.updateBudget(editBudget.id, budgetData)
      } else {
        await budgetService.createBudget(budgetData)
      }
      closeModal()
      loadData()
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setFormError(err.response.data.message)
      } else {
        setFormError('Something went wrong')
      }
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDelete(id) {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetService.deleteBudget(id)
        loadData()
      } catch (err) {
        setError('Failed to delete budget')
      }
    }
  }

  function getProgressPercent(spent, total) {
    if (total === 0) return 0
    const percent = (spent / total) * 100
    if (percent > 100) return 100
    return percent
  }

  return (
    <div className='app-layout'>
      <Sidebar />
      <div className='main-content'>

        <div className='page-header'>
          <h1>Budget</h1>
          <p>Set and track your monthly budgets</p>
        </div>

        {error && <div className='auth-error'>{error}</div>}

        <div className='card filter-card'>
          <div className='filter-row'>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className='filter-input'
            >
              <option value='1'>January</option>
              <option value='2'>February</option>
              <option value='3'>March</option>
              <option value='4'>April</option>
              <option value='5'>May</option>
              <option value='6'>June</option>
              <option value='7'>July</option>
              <option value='8'>August</option>
              <option value='9'>September</option>
              <option value='10'>October</option>
              <option value='11'>November</option>
              <option value='12'>December</option>
            </select>
            <input
              type='number'
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className='filter-input'
              placeholder='Year'
            />
            <button className='btn btn-primary' onClick={openAddModal}>+ Add Budget</button>
          </div>
        </div>

        {loading ? (
          <div className='loader-container'>
            <div className='loader'></div>
          </div>
        ) : budgets.length === 0 ? (
          <div className='card'>
            <div className='empty-state'>
              <div className='empty-icon'>🎯</div>
              <p>No budgets found for this month. Add one!</p>
            </div>
          </div>
        ) : (
          <div className='budget-grid'>
            {budgets.map(function (budget) {
              const progressPercent = getProgressPercent(budget.spent, budget.amount)
              return (
                <div key={budget.id} className={budget.exceeded ? 'budget-card exceeded' : 'budget-card'}>
                  <div className='budget-card-header'>
                    <div className='budget-icon-wrapper' style={{ background: budget.categoryColor + '22' }}>
                      <span>{budget.categoryIcon}</span>
                    </div>
                    <div className='budget-info'>
                      <h4 className='budget-category'>{budget.categoryName}</h4>
                      <p className='budget-period'>
                        {budget.month}/{budget.year}
                      </p>
                    </div>
                    {budget.exceeded && (
                      <span className='exceeded-badge'>Exceeded</span>
                    )}
                  </div>

                  <div className='budget-amounts'>
                    <div className='budget-amount-item'>
                      <p className='amount-label'>Budget</p>
                      <p className='amount-value'>₹{budget.amount.toFixed(2)}</p>
                    </div>
                    <div className='budget-amount-item'>
                      <p className='amount-label'>Spent</p>
                      <p className='amount-value expense'>₹{budget.spent.toFixed(2)}</p>
                    </div>
                    <div className='budget-amount-item'>
                      <p className='amount-label'>Remaining</p>
                      <p className={budget.exceeded ? 'amount-value expense' : 'amount-value income'}>
                        ₹{budget.remaining.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className='progress-bar-wrapper'>
                    <div className='progress-bar'>
                      <div
                        className={budget.exceeded ? 'progress-fill exceeded' : 'progress-fill'}
                        style={{ width: progressPercent + '%' }}
                      ></div>
                    </div>
                    <span className='progress-label'>{progressPercent.toFixed(0)}%</span>
                  </div>

                  <div className='budget-actions'>
                    <button className='btn-edit' onClick={() => openEditModal(budget)}>✏️ Edit</button>
                    <button className='btn-delete' onClick={() => handleDelete(budget.id)}>🗑️ Delete</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {showModal && (
          <div className='modal-overlay'>
            <div className='modal'>
              <div className='modal-header'>
                <h2>{editBudget ? 'Edit Budget' : 'Add Budget'}</h2>
                <button className='modal-close' onClick={closeModal}>✕</button>
              </div>

              {formError && <div className='auth-error'>{formError}</div>}

              <form onSubmit={handleSubmit}>
                <div className='form-group'>
                  <label>Category</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                    <option value=''>Select Category</option>
                    {categories.map(function (cat) {
                      return <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                    })}
                  </select>
                </div>

                <div className='form-group'>
                  <label>Budget Amount</label>
                  <input
                    type='number'
                    placeholder='0.00'
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    min='0'
                    step='0.01'
                  />
                </div>

                <div className='form-row'>
                  <div className='form-group'>
                    <label>Month</label>
                    <select value={month} onChange={(e) => setMonth(e.target.value)}>
                      <option value='1'>January</option>
                      <option value='2'>February</option>
                      <option value='3'>March</option>
                      <option value='4'>April</option>
                      <option value='5'>May</option>
                      <option value='6'>June</option>
                      <option value='7'>July</option>
                      <option value='8'>August</option>
                      <option value='9'>September</option>
                      <option value='10'>October</option>
                      <option value='11'>November</option>
                      <option value='12'>December</option>
                    </select>
                  </div>

                  <div className='form-group'>
                    <label>Year</label>
                    <input
                      type='number'
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className='modal-footer'>
                  <button type='button' className='btn btn-secondary' onClick={closeModal}>Cancel</button>
                  <button type='submit' className='btn btn-primary' disabled={formLoading}>
                    {formLoading ? 'Saving...' : editBudget ? 'Update' : 'Add Budget'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default Budget