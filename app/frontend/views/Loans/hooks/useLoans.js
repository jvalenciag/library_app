import { useState, useEffect, useCallback } from 'react'
import { loansService } from '../services'

export default function useLoans() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchLoans = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await loansService.getAll()
      setLoans(data)
    } catch (e) {
      setError('Failed to load loans')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchLoans()
  }, [fetchLoans])

  const activeLoans = loans.filter(l => !l.returned_at)
  const returnedLoans = loans.filter(l => l.returned_at)

  return { loans, activeLoans, returnedLoans, loading, error, refetch: fetchLoans }
}
