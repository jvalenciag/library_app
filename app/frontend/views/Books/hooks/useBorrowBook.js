import { useState } from 'react'
import { loansService } from '../../Loans/services'

export default function useBorrowBook(onSuccess) {
  const [borrowLoading, setBorrowLoading] = useState({})
  const [error, setError] = useState('')

  const borrowBook = async (bookId) => {
    setBorrowLoading(prev => ({ ...prev, [bookId]: true }))
    setError('')
    try {
      await loansService.create(bookId)
      onSuccess?.()
      return true
    } catch (e) {
      const errorMsg = e.response?.data?.errors?.[0] || 'Failed to borrow book'
      setError(errorMsg)
      return false
    } finally {
      setBorrowLoading(prev => ({ ...prev, [bookId]: false }))
    }
  }

  return { borrowBook, borrowLoading, error, setError }
}
