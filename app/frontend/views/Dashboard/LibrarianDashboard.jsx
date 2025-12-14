import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import useReturnLoan from '../../hooks/useReturnLoan'

export default function LibrarianDashboard({ user }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    try {
      const res = await api.get('/stats')
      setStats(res.data.stats)
    } catch (e) {
      setError('Failed to load stats')
    } finally {
      setLoading(false)
    }
  }

  const { handleReturn, returnLoading, error: returnError } = useReturnLoan(fetchStats)

  useEffect(() => {
    fetchStats()
  }, [])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  }

  if (loading) return <div className="text-center py-12 text-gray-500">Loading dashboard...</div>
  if (error || returnError) return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error || returnError}</div>

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Librarian Dashboard</h2>
        <p className="text-gray-600">Welcome back, {user?.username}. Here's your library overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-3xl font-bold text-indigo-600">{stats?.total_books || 0}</div>
          <div className="text-sm text-gray-600">Total Book Titles</div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-3xl font-bold text-indigo-600">{stats?.total_copies || 0}</div>
          <div className="text-sm text-gray-600">Total Copies</div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-3xl font-bold text-green-600">{stats?.active_loans || 0}</div>
          <div className="text-sm text-gray-600">Books Borrowed</div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-3xl font-bold text-red-600">{stats?.overdue_loans?.length || 0}</div>
          <div className="text-sm text-gray-600">Overdue</div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/books" className="flex-1 bg-indigo-50 p-4 rounded-lg hover:bg-indigo-100 transition">
          <h3 className="font-semibold text-indigo-900">📚 Manage Books</h3>
          <p className="text-sm text-indigo-700">Add, edit, or delete books</p>
        </Link>
        <Link to="/loans" className="flex-1 bg-purple-50 p-4 rounded-lg hover:bg-purple-100 transition">
          <h3 className="font-semibold text-purple-900">📋 All Loans</h3>
          <p className="text-sm text-purple-700">View and manage all loans</p>
        </Link>
      </div>

      {/* Books Due Today */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-semibold">📅 Books Due Today ({stats?.books_due_today?.length || 0})</h3>
        </div>
        <div className="p-6">
          {stats?.books_due_today?.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No books due today</p>
          ) : (
            <div className="space-y-3">
              {stats.books_due_today.map((loan) => (
                <div key={loan.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-yellow-50">
                  <div>
                    <h4 className="font-semibold text-gray-900">{loan.book.title}</h4>
                    <p className="text-sm text-gray-600">{loan.book.author}</p>
                  </div>
                  <div className="mt-2 sm:mt-0 flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="sm:text-right">
                      <p className="font-medium text-gray-900">{loan.user.username}</p>
                      <p className="text-xs text-gray-500">{loan.user.email}</p>
                    </div>
                    <button
                      onClick={() => handleReturn(loan.id)}
                      disabled={returnLoading[loan.id]}
                      className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {returnLoading[loan.id] ? 'Returning...' : 'Return'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Overdue Books */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-red-700">⚠️ Overdue Books ({stats?.overdue_loans?.length || 0})</h3>
        </div>
        <div className="p-6">
          {stats?.overdue_loans?.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No overdue books 🎉</p>
          ) : (
            <div className="space-y-3">
              {stats.overdue_loans.map((loan) => (
                <div key={loan.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
                  <div>
                    <h4 className="font-semibold text-gray-900">{loan.book.title}</h4>
                    <p className="text-sm text-gray-600">{loan.book.author}</p>
                    <p className="text-xs text-red-600 mt-1">Due: {formatDate(loan.due_date)}</p>
                  </div>
                  <div className="mt-2 sm:mt-0 flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="sm:text-right">
                      <p className="font-medium text-gray-900">{loan.user.username}</p>
                      <p className="text-xs text-gray-500">{loan.user.email}</p>
                    </div>
                    <button
                      onClick={() => handleReturn(loan.id)}
                      disabled={returnLoading[loan.id]}
                      className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {returnLoading[loan.id] ? 'Returning...' : 'Return'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
