import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function MyLoans() {
  const { user } = useAuth()
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [returnLoading, setReturnLoading] = useState({})

  const fetchLoans = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/loans')
      setLoans(res.data.loans || [])
    } catch (e) {
      setError('Failed to load loans')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLoans()
  }, [])

  const handleReturn = async (loanId) => {
    if (!confirm('Return this book?')) return
    
    setReturnLoading(prev => ({ ...prev, [loanId]: true }))
    try {
      await api.put(`/loans/${loanId}`)
      fetchLoans()
    } catch (e) {
      setError('Failed to return book')
    } finally {
      setReturnLoading(prev => ({ ...prev, [loanId]: false }))
    }
  }

  const isLibrarian = user?.role === 'librarian' || user?.role === 'admin'
  const activeLoans = loans.filter(l => !l.returned_at)
  const returnedLoans = loans.filter(l => l.returned_at)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isOverdue = (dueDate, returnedAt) => {
    if (returnedAt) return false
    return new Date(dueDate) < new Date()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          {isLibrarian ? 'All Loans' : 'My Loans'}
        </h2>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading loans...</p>
        </div>
      ) : (
        <>
          {/* Active Loans */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Active Loans ({activeLoans.length})
              </h3>
            </div>
            <div className="p-6">
              {activeLoans.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No active loans</p>
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left border-b bg-gray-50">
                          <th className="py-3 px-4">Book</th>
                          {isLibrarian && <th className="py-3 px-4">Borrower</th>}
                          <th className="py-3 px-4">Borrowed</th>
                          <th className="py-3 px-4">Due Date</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeLoans.map((loan) => (
                          <tr key={loan.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-gray-900">{loan.book.title}</p>
                                <p className="text-xs text-gray-500">{loan.book.author}</p>
                              </div>
                            </td>
                            {isLibrarian && (
                              <td className="py-3 px-4">
                                <div>
                                  <p className="text-gray-900">{loan.user.username}</p>
                                  <p className="text-xs text-gray-500">{loan.user.email}</p>
                                </div>
                              </td>
                            )}
                            <td className="py-3 px-4 text-gray-700">
                              {formatDate(loan.created_at)}
                            </td>
                            <td className="py-3 px-4 text-gray-700">
                              {formatDate(loan.due_date)}
                            </td>
                            <td className="py-3 px-4">
                              {loan.overdue ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  Overdue
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Active
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <button
                                onClick={() => handleReturn(loan.id)}
                                disabled={returnLoading[loan.id]}
                                className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {returnLoading[loan.id] ? 'Returning...' : 'Return'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile cards */}
                  <div className="md:hidden space-y-4">
                    {activeLoans.map((loan) => (
                      <div key={loan.id} className="border rounded-lg p-4 bg-gray-50">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{loan.book.title}</h4>
                            <p className="text-sm text-gray-600">{loan.book.author}</p>
                          </div>
                          {loan.overdue ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Overdue
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Active
                            </span>
                          )}
                        </div>
                        {isLibrarian && (
                          <div className="mb-2 text-sm">
                            <p className="text-gray-700 font-medium">{loan.user.username}</p>
                            <p className="text-gray-500 text-xs">{loan.user.email}</p>
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                          <div>
                            <span className="text-gray-500">Borrowed:</span>
                            <p className="text-gray-900">{formatDate(loan.created_at)}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Due:</span>
                            <p className="text-gray-900">{formatDate(loan.due_date)}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleReturn(loan.id)}
                          disabled={returnLoading[loan.id]}
                          className="w-full px-4 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {returnLoading[loan.id] ? 'Returning...' : 'Return Book'}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Returned Loans */}
          {returnedLoans.length > 0 && (
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Loan History ({returnedLoans.length})
                </h3>
              </div>
              <div className="p-6">
                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-left border-b bg-gray-50">
                        <th className="py-3 px-4">Book</th>
                        {isLibrarian && <th className="py-3 px-4">Borrower</th>}
                        <th className="py-3 px-4">Borrowed</th>
                        <th className="py-3 px-4">Returned</th>
                      </tr>
                    </thead>
                    <tbody>
                      {returnedLoans.map((loan) => (
                        <tr key={loan.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{loan.book.title}</p>
                              <p className="text-xs text-gray-500">{loan.book.author}</p>
                            </div>
                          </td>
                          {isLibrarian && (
                            <td className="py-3 px-4">
                              <div>
                                <p className="text-gray-900">{loan.user.username}</p>
                                <p className="text-xs text-gray-500">{loan.user.email}</p>
                              </div>
                            </td>
                          )}
                          <td className="py-3 px-4 text-gray-700">
                            {formatDate(loan.created_at)}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {formatDate(loan.returned_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden space-y-4">
                  {returnedLoans.map((loan) => (
                    <div key={loan.id} className="border rounded-lg p-4 bg-gray-50">
                      <h4 className="font-semibold text-gray-900 mb-1">{loan.book.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{loan.book.author}</p>
                      {isLibrarian && (
                        <div className="mb-2 text-sm">
                          <p className="text-gray-700">{loan.user.username}</p>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-500">Borrowed:</span>
                          <p className="text-gray-900">{formatDate(loan.created_at)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Returned:</span>
                          <p className="text-gray-900">{formatDate(loan.returned_at)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
