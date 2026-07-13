import React, { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import categoryService from '../services/categoryService.js'
import '../css/categories.css'

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editCategory, setEditCategory] = useState(null)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [color, setColor] = useState('#6c63ff')
  const [icon, setIcon] = useState('💰')
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  const iconOptions = ['💰', '🍔', '🚗', '🏠', '🎮', '👕', '💊', '✈️', '📚', '💼', '🎵', '🏋️', '🛒', '💡', '📱']

  useEffect(() => {
    loadCategories()
  }, [])

  async function loadCategories() {
    try {
      setLoading(true)
      const data = await categoryService.getAllCategories()
      setCategories(data)
    } catch (err) {
      setError('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  function openAddModal() {
    setEditCategory(null)
    setName('')
    setColor('#6c63ff')
    setIcon('💰')
    setFormError('')
    setShowModal(true)
  }

  function openEditModal(category) {
    setEditCategory(category)
    setName(category.name)
    setColor(category.color || '#6c63ff')
    setIcon(category.icon || '💰')
    setFormError('')
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditCategory(null)
    setFormError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)

    try {
      if (editCategory) {
        await categoryService.updateCategory(editCategory.id, name, color, icon)
      } else {
        await categoryService.createCategory(name, color, icon)
      }
      closeModal()
      loadCategories()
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
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await categoryService.deleteCategory(id)
        loadCategories()
      } catch (err) {
        setError('Failed to delete category')
      }
    }
  }

  return (
    <div className='app-layout'>
      <Sidebar />
      <div className='main-content'>

        <div className='page-header'>
          <h1>Categories</h1>
          <p>Organize your transactions with categories</p>
        </div>

        {error && <div className='auth-error'>{error}</div>}

        <div className='card'>
          <div className='table-header'>
            <h3>All Categories</h3>
            <button className='btn btn-primary' onClick={openAddModal}>+ Add Category</button>
          </div>

          {loading ? (
            <div className='loader-container'>
              <div className='loader'></div>
            </div>
          ) : categories.length === 0 ? (
            <div className='empty-state'>
              <div className='empty-icon'>🏷️</div>
              <p>No categories found. Add your first category!</p>
            </div>
          ) : (
            <div className='categories-grid'>
              {categories.map(function (category) {
                return (
                  <div key={category.id} className='category-card'>
                    <div className='category-icon-wrapper' style={{ background: category.color + '22' }}>
                      <span className='category-icon-big'>{category.icon}</span>
                    </div>
                    <div className='category-details'>
                      <h4 className='category-name'>{category.name}</h4>
                      <div className='category-color-dot' style={{ background: category.color }}></div>
                    </div>
                    <div className='category-actions'>
                      <button className='btn-edit' onClick={() => openEditModal(category)}>✏️</button>
                      <button className='btn-delete' onClick={() => handleDelete(category.id)}>🗑️</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {showModal && (
          <div className='modal-overlay'>
            <div className='modal'>
              <div className='modal-header'>
                <h2>{editCategory ? 'Edit Category' : 'Add Category'}</h2>
                <button className='modal-close' onClick={closeModal}>✕</button>
              </div>

              {formError && <div className='auth-error'>{formError}</div>}

              <form onSubmit={handleSubmit}>
                <div className='form-group'>
                  <label>Category Name</label>
                  <input
                    type='text'
                    placeholder='e.g. Food, Transport'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className='form-group'>
                  <label>Color</label>
                  <div className='color-picker-row'>
                    <input
                      type='color'
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className='color-picker'
                    />
                    <span className='color-value'>{color}</span>
                  </div>
                </div>

                <div className='form-group'>
                  <label>Icon</label>
                  <div className='icon-grid'>
                    {iconOptions.map(function (iconOption) {
                      return (
                        <button
                          key={iconOption}
                          type='button'
                          className={icon === iconOption ? 'icon-btn selected' : 'icon-btn'}
                          onClick={() => setIcon(iconOption)}
                        >
                          {iconOption}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className='modal-footer'>
                  <button type='button' className='btn btn-secondary' onClick={closeModal}>Cancel</button>
                  <button type='submit' className='btn btn-primary' disabled={formLoading}>
                    {formLoading ? 'Saving...' : editCategory ? 'Update' : 'Add Category'}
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

export default Categories