import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import authService from '../services/authService.js'
import '../css/auth.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await authService.login(email, password)
      login({ fullName: data.fullName, email: data.email }, data.token)
      navigate('/dashboard')
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message)
      } else {
        setError('Invalid email or password')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='auth-container'>
      <div className='auth-card'>

        <div className='auth-logo'>
          <span className='logo-icon'>💰</span>
          <h1>FinTracker</h1>
          <p>Your personal finance manager</p>
        </div>

        {error && <div className='auth-error'>{error}</div>}

        <form className='auth-form' onSubmit={handleSubmit}>
          <h2>Welcome Back</h2>

          <div className='form-group'>
            <label>Email Address</label>
            <input
              type='email'
              placeholder='Enter your email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className='form-group'>
            <label>Password</label>
            <input
              type='password'
              placeholder='Enter your password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type='submit'
            className='auth-submit-btn'
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div className='auth-footer'>
            <p>Don't have an account? <Link to='/register'>Register</Link></p>
          </div>

        </form>
      </div>
    </div>
  )
}

export default Login