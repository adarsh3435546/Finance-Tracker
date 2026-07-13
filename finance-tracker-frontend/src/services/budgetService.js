import api from './api.js'

async function getBudgets(month, year) {
  const response = await api.get('/budgets?month=' + month + '&year=' + year)
  return response.data
}

async function createBudget(data) {
  const response = await api.post('/budgets', data)
  return response.data
}

async function updateBudget(id, data) {
  const response = await api.put('/budgets/' + id, data)
  return response.data
}

async function deleteBudget(id) {
  const response = await api.delete('/budgets/' + id)
  return response.data
}

const budgetService = {
  getBudgets: getBudgets,
  createBudget: createBudget,
  updateBudget: updateBudget,
  deleteBudget: deleteBudget
}

export default budgetService