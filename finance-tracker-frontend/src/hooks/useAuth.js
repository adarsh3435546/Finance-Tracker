import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext.jsx'

function useAuth() {
  const context = useContext(AuthContext)
  return context
}

export default useAuth