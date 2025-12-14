import React from 'react'
import { Link } from 'react-router-dom'
import ActiveLoans from './ActiveLoans'
import { useLoans } from '../hooks'

export default function MemberDashboard({ user }) {
  const { activeLoans, loading, error } = useLoans()

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome, {user?.username}!</h2>
        <p className="text-gray-600">Here are your current book loans.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/books" className="flex-1 bg-indigo-50 p-4 rounded-lg hover:bg-indigo-100 transition">
          <div className="text-2xl mb-1">📚</div>
          <h3 className="font-semibold text-indigo-900">Browse Books</h3>
          <p className="text-sm text-indigo-700">Find and borrow new books</p>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading your loans...</div>
      ) : (
        <ActiveLoans
          loans={activeLoans}
          isLibrarian={false}
          returnLoading={{}}
          onReturn={() => {}}
        />
      )}
    </div>
  )
}
