
import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import transactionService from '../services/transactionService.js'
import categoryService from '../services/categoryService.js'
import '../css/transactions.css'

function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTransaction, setEditTransaction] = useState(null)
  const [error, setError] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [filterYear, setFilterYear] = useState('')
  const [filterCategory, setFilterCategory] = useState('')

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('EXPENSE')
  const [note, setNote] = useState('')
  const [transactionDate, setTransactionDate] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      setLoading(true)
      const transactionData = await transactionService.getAllTransactions()
      const categoryData = await categoryService.getAllCategories()
      setTransactions(transactionData)
      setCategories(categoryData)
    } catch (err) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch() {
    try {
      setLoading(true)
      if (searchKeyword.trim() !== '') {
        const data = await transactionService.searchTransactions(searchKeyword)
        setTransactions(data)
      } else if (filterMonth !== '' && filterYear !== '') {
        const data = await transactionService.getTransactionsByMonth(filterMonth, filterYear)
        setTransactions(data)
      } else if (filterCategory !== '') {
        const data = await transactionService.getTransactionsByCategory(filterCategory)
        setTransactions(data)
      } else {
        const data = await transactionService.getAllTransactions()
        setTransactions(data)
      }
    } catch (err) {
      setError('Failed to filter transactions')
    } finally {
      setLoading(false)
    }
  }

  async function handleReset() {
    setSearchKeyword('')
    setFilterMonth('')
    setFilterYear('')
    setFilterCategory('')
    const data = await transactionService.getAllTransactions()
    setTransactions(data)
  }

  function openAddModal() {
    setEditTransaction(null)
    setTitle('')
    setAmount('')
    setType('EXPENSE')
    setNote('')
    setTransactionDate('')
    setCategoryId('')
    setFormError('')
    setShowModal(true)
  }

  function openEditModal(transaction) {
    setEditTransaction(transaction)
    setTitle(transaction.title)
    setAmount(transaction.amount)
    setType(transaction.type)
    setNote(transaction.note || '')
    setTransactionDate(transaction.transactionDate)
    setCategoryId(transaction.categoryId)
    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditTransaction(null)
    setFormError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)

    const transactionData = {
      title: title,
      amount: parseFloat(amount),
      type: type,
      note: note,
      transactionDate: transactionDate,
      categoryId: parseInt(categoryId)
    }

    try {
      if (editTransaction) {
        await transactionService.updateTransaction(editTransaction.id, transactionData)
      } else {
        await transactionService.createTransaction(transactionData)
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
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await transactionService.deleteTransaction(id)
        loadData()
      } catch (err) {
        setError('Failed to delete transaction')
      }
    }
  }

  return (
    <div className='app-layout'>
      <Sidebar />
      <div className='main-content'>

        <div className='page-header'>
          <h1>Transactions</h1>
          <p>Manage your income and expenses</p>
        </div>

        <div className='card filter-card'>
          <div className='filter-row'>
            <input
              type='text'
              placeholder='Search transactions...'
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className='filter-input'
            />
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className='filter-input'
            >
              <option value=''>Select Month</option>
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
              placeholder='Year e.g. 2024'
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className='filter-input'
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className='filter-input'
            >
              <option value=''>All Categories</option>
              {categories.map(function (cat) {
                return <option key={cat.id} value={cat.id}>{cat.name}</option>
              })}
            </select>
            <button className='btn btn-primary' onClick={handleSearch}>Filter</button>
            <button className='btn btn-secondary' onClick={handleReset}>Reset</button>
          </div>
        </div>

        <div className='card'>
          <div className='table-header'>
            <h3>All Transactions</h3>
            <button className='btn btn-primary' onClick={openAddModal}>+ Add Transaction</button>
          </div>

          {error && <div className='auth-error'>{error}</div>}

          {loading ? (
            <div className='loader-container'>
              <div className='loader'></div>
            </div>
          ) : transactions.length === 0 ? (
            <div className='empty-state'>
              <div className='empty-icon'>💳</div>
              <p>No transactions found</p>
            </div>
          ) : (
            <div className='table-wrapper'>
              <table className='data-table'>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Note</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(function (transaction) {
                    return (
                      <tr key={transaction.id}>
                        <td className='td-title'>{transaction.title}</td>
                        <td>
                          <span className='category-badge' style={{ background: transaction.categoryColor + '22', color: transaction.categoryColor }}>
                            {transaction.categoryIcon} {transaction.categoryName}
                          </span>
                        </td>
                        <td>
                          <span className={transaction.type === 'INCOME' ? 'badge-income' : 'badge-expense'}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className={transaction.type === 'INCOME' ? 'amount-income' : 'amount-expense'}>
                          {transaction.type === 'INCOME' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                        </td>
                        <td>{transaction.transactionDate}</td>
                        <td className='td-note'>{transaction.note || '-'}</td>
                        <td>
                          <div className='action-btns'>
                            <button className='btn-edit' onClick={() => openEditModal(transaction)}>✏️</button>
                            <button className='btn-delete' onClick={() => handleDelete(transaction.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showModal && (
          <div className='modal-overlay'>
            <div className='modal'>
              <div className='modal-header'>
                <h2>{editTransaction ? 'Edit Transaction' : 'Add Transaction'}</h2>
                <button className='modal-close' onClick={closeModal}>✕</button>
              </div>

              {formError && <div className='auth-error'>{formError}</div>}

              <form onSubmit={handleSubmit}>
                <div className='form-group'>
                  <label>Title</label>
                  <input
                    type='text'
                    placeholder='Transaction title'
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className='form-row'>
                  <div className='form-group'>
                    <label>Amount</label>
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

                  <div className='form-group'>
                    <label>Type</label>
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                      <option value='EXPENSE'>Expense</option>
                      <option value='INCOME'>Income</option>
                    </select>
                  </div>
                </div>

                <div className='form-row'>
                  <div className='form-group'>
                    <label>Category</label>
                    <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                      <option value=''>Select Category</option>
                      {categories.map(function (cat) {
                        return <option key={cat.id} value={cat.id}>{cat.name}</option>
                      })}
                    </select>
                  </div>

                  <div className='form-group'>
                    <label>Date</label>
                    <input
                      type='date'
                      value={transactionDate}
                      onChange={(e) => setTransactionDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className='form-group'>
                  <label>Note (Optional)</label>
                  <textarea
                    placeholder='Add a note...'
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows='3'
                  />
                </div>

                <div className='modal-footer'>
                  <button type='button' className='btn btn-secondary' onClick={closeModal}>Cancel</button>
                  <button type='submit' className='btn btn-primary' disabled={formLoading}>
                    {formLoading ? 'Saving...' : editTransaction ? 'Update' : 'Add Transaction'}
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

export default Transactions