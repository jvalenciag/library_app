import React from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { ActiveLoans } from '../Dashboard/components'
import { LoanHistory } from './components'
import { useReturnLoan, useLoans } from './hooks'

export default function Loans() {
  const { user } = useAuth()
  const { activeLoans, returnedLoans, loading, error, refetch } = useLoans()
  const { handleReturn, returnLoading, error: returnError } = useReturnLoan(refetch)

  const isLibrarian = user?.role === 'librarian'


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
          <LoanHistory loans={returnedLoans} isLibrarian={isLibrarian} />
        </>
      )}
    </div>
  )
}
