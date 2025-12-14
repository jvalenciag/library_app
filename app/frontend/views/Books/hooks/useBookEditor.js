import { useState } from 'react'
import { booksService } from '../services'

export default function useBookEditor(onSuccess) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const saveBook = async (form) => {
    setSaving(true)
    setError('')
    try {
      if (form.id) {
        await booksService.update(form.id, form)
      } else {
        await booksService.create(form)
      }
      onSuccess?.()
      return true
    } catch (err) {
      const msg = err.response?.data?.errors?.join(', ') || 'Save failed'
      setError(msg)
      return false
    } finally {
      setSaving(false)
    }
  }

  const deleteBook = async (bookId) => {
    try {
      await booksService.delete(bookId)
      onSuccess?.()
      return true
    } catch (e) {
      setError('Delete failed')
      return false
    }
  }

  return { saveBook, deleteBook, saving, error, setError }
}
