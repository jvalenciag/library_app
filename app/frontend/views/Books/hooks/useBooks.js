import { useState, useEffect, useCallback } from 'react'
import { booksService } from '../services'

export default function useBooks(version = 0) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchBooks = useCallback(async (query = '') => {
    setLoading(true)
    setError('')
    try {
      const data = await booksService.getAll(query)
      setBooks(data)
    } catch (e) {
      setError('Failed to load books')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [version, fetchBooks])

  return { books, loading, error, refetch: fetchBooks, setError }
}
