import api from './api.js'

async function getAllCategories() {
  const response = await api.get('/categories')
  return response.data
}

async function createCategory(name, color, icon) {
  const response = await api.post('/categories', {
    name: name,
    color: color,
    icon: icon
  })
  return response.data
}

async function updateCategory(id, name, color, icon) {
  const response = await api.put('/categories/' + id, {
    name: name,
    color: color,
    icon: icon
  })
  return response.data
}

async function deleteCategory(id) {
  const response = await api.delete('/categories/' + id)
  return response.data
}

const categoryService = {
  getAllCategories: getAllCategories,
  createCategory: createCategory,
  updateCategory: updateCategory,
  deleteCategory: deleteCategory
}

export default categoryService