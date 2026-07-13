import api from './api.js'

async function register(fullName, email, password) {
  const response = await api.post('/auth/register', {
    fullName: fullName,
    email: email,
    password: password
  })
  return response.data
}

async function login(email, password) {
  const response = await api.post('/auth/login', {
    email: email,
    password: password
  })
  return response.data
}

const authService = {
  register: register,
  login: login
}

export default authService