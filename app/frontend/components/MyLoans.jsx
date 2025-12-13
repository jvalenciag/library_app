import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import ActiveLoans from './ActiveLoans'
import formatDate from '../utils/formatDate'
import useReturnLoan from '../hooks/useReturnLoan'

export default function MyLoans() {
  const { user } = useAuth()
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  const { handleReturn, returnLoading, error: returnError } = useReturnLoan(fetchLoans)

  useEffect(() => {
    fetchLoans()
  }, [])

  const isLibrarian = user?.role === 'librarian' 
  const activeLoans = loans.filter(l => !l.returned_at)
  const returnedLoans = loans.filter(l => l.returned_at)


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          {isLibrarian ? 'All Loans' : 'My Loans'}
        </h2>
      </div>

      {(error || returnError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error || returnError}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading loans...</p>
        </div>
      ) : (
        <>
          {/* Active Loans - only shown for librarians */}
          {isLibrarian && (
            <ActiveLoans
              loans={activeLoans}
              isLibrarian={isLibrarian}
              returnLoading={returnLoading}
              onReturn={handleReturn}
            />
          )}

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
