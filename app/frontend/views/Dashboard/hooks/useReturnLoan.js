import { useState } from 'react'
import { loansService } from '../services'

export default function useReturnLoan(onSuccess) {
  const [returnLoading, setReturnLoading] = useState({})
  const [error, setError] = useState('')

  const handleReturn = async (loanId) => {
    setReturnLoading(prev => ({ ...prev, [loanId]: true }))
    setError('')
    try {
      await loansService.returnLoan(loanId)
      onSuccess?.()
    } catch (e) {
      setError('Failed to return book')
    } finally {
      setReturnLoading(prev => ({ ...prev, [loanId]: false }))
    }
  }

  return { handleReturn, returnLoading, error, setError }
}
