import React, { useEffect, useState } from 'react'
import api from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

export default function BooksList({ onEdit, version = 0 }) {
  const { user } = useAuth()
  const [books, setBooks] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [borrowLoading, setBorrowLoading] = useState({})

  const fetchBooks = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/books', { params: query ? { query } : {} })
      setBooks(res.data.books || [])
    } catch (e) {
      setError('Failed to load books')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBooks() }, [version])

  const isLibrarian = user?.role === 'librarian'

  const handleDelete = async (book) => {
    if (!confirm(`Delete book: ${book.title}?`)) return
    try {
      await api.delete(`/books/${book.id}`)
      fetchBooks()
    } catch (e) {
      setError('Delete failed')
    }
  }

  const handleBorrow = async (bookId) => {
    setBorrowLoading(prev => ({ ...prev, [bookId]: true }))
    setError('')
    try {
      await api.post('/loans', { book_id: bookId })
      fetchBooks() // Refresh to update available_copies
      alert('Book borrowed successfully!')
    } catch (e) {
      const errorMsg = e.response?.data?.errors?.[0] || 'Failed to borrow book'
      setError(errorMsg)
    } finally {
      setBorrowLoading(prev => ({ ...prev, [bookId]: false }))
    }
  }

  const canBorrow = (book) => {
    return (user?.role === 'member') && book.available_copies > 0
  }

  return (
    <div className="bg-white shadow rounded-lg p-4">
      {/* Header with search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold">Books</h3>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchBooks()}
            placeholder="Search by title/author/genre"
            className="border rounded px-3 py-2 text-sm w-full sm:w-64"
          />
          <button onClick={fetchBooks} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700">
            Search
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : (
        <>
          {/* Desktop table - hidden on mobile */}
          <div className="hidden md:block overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left border-b bg-gray-50">
                  <th className="py-3 px-2">Title</th>
                  <th className="py-3 px-2">Author</th>
                  <th className="py-3 px-2">Genre</th>
                  <th className="py-3 px-2">ISBN</th>
                  <th className="py-3 px-2">Available</th>
                  <th className="py-3 px-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-2 font-medium">{b.title}</td>
                    <td className="py-3 px-2">{b.author}</td>
                    <td className="py-3 px-2">{b.genre}</td>
                    <td className="py-3 px-2 font-mono text-xs">{b.isbn}</td>
                    <td className="py-3 px-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        b.available_copies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {b.available_copies}/{b.total_copies}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex gap-2">
                        {canBorrow(b) && (
                          <button 
                            onClick={() => handleBorrow(b.id)} 
                            disabled={borrowLoading[b.id]}
                            className="px-2 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {borrowLoading[b.id] ? 'Borrowing...' : 'Borrow'}
                          </button>
                        )}
                        {isLibrarian && (
                          <>
                            <button onClick={() => onEdit(b)} className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300">Edit</button>
                            <button onClick={() => handleDelete(b)} className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards - shown only on mobile */}
          <div className="md:hidden space-y-4">
            {books.map((b) => (
              <div key={b.id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-900">{b.title}</h4>
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">{b.genre}</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">by {b.author}</p>
                <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                  <span className="font-mono">{b.isbn}</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    b.available_copies > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {b.available_copies}/{b.total_copies} available
                  </span>
                </div>
                <div className="flex gap-2 pt-2 border-t">
                  {canBorrow(b) && (
                    <button 
                      onClick={() => handleBorrow(b.id)} 
                      disabled={borrowLoading[b.id]}
                      className="flex-1 px-3 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {borrowLoading[b.id] ? 'Borrowing...' : 'Borrow'}
                    </button>
                  )}
                  {isLibrarian && (
                    <>
                      <button onClick={() => onEdit(b)} className="flex-1 px-3 py-2 text-sm bg-gray-200 rounded hover:bg-gray-300">Edit</button>
                      <button onClick={() => handleDelete(b)} className="flex-1 px-3 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {books.length === 0 && (
            <p className="text-center text-gray-500 py-8">No books found</p>
          )}
        </>
      )}
    </div>
  )
}
