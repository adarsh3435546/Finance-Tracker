import api from './api.js'

async function getAllTransactions() {
  const response = await api.get('/transactions')
  return response.data
}

async function getTransactionsByMonth(month, year) {
  const response = await api.get('/transactions?month=' + month + '&year=' + year)
  return response.data
}

async function getTransactionsByCategory(categoryId) {
  const response = await api.get('/transactions?categoryId=' + categoryId)
  return response.data
}

async function searchTransactions(keyword) {
  const response = await api.get('/transactions?keyword=' + keyword)
  return response.data
}

async function createTransaction(data) {
  const response = await api.post('/transactions', data)
  return response.data
}

async function updateTransaction(id, data) {
  const response = await api.put('/transactions/' + id, data)
  return response.data
}

async function deleteTransaction(id) {
  const response = await api.delete('/transactions/' + id)
  return response.data
}

const transactionService = {
  getAllTransactions: getAllTransactions,
  getTransactionsByMonth: getTransactionsByMonth,
  getTransactionsByCategory: getTransactionsByCategory,
  searchTransactions: searchTransactions,
  createTransaction: createTransaction,
  updateTransaction: updateTransaction,
  deleteTransaction: deleteTransaction
}

export default transactionService