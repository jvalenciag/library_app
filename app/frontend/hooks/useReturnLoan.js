import { useState } from 'react'
import api from '../services/api'

export default function useReturnLoan(onSuccess) {
  const [returnLoading, setReturnLoading] = useState({})
  const [error, setError] = useState('')

  const handleReturn = async (loanId) => {
    if (!confirm('Return this book?')) return
    setReturnLoading(prev => ({ ...prev, [loanId]: true }))
    setError('')
    try {
      await api.put(`/loans/${loanId}`)
      onSuccess?.()
    } catch (e) {
      setError('Failed to return book')
    } finally {
      setReturnLoading(prev => ({ ...prev, [loanId]: false }))
    }
  }

  return { handleReturn, returnLoading, error, setError }
}
