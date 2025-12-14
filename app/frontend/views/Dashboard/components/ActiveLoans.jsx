import React from 'react'
import formatDate from '../../../utils/formatDate'

export default function ActiveLoans({
  loans,
  isLibrarian,
  returnLoading,
  onReturn,
}) {
  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Active Loans ({loans.length})
        </h3>
      </div>
      <div className="p-6">
        {loans.length === 0 ? (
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
                    {isLibrarian && <th className="py-3 px-4">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan) => (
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
                      {isLibrarian && (
                        <td className="py-3 px-4">
                          <button
                            onClick={() => onReturn(loan.id)}
                            disabled={returnLoading[loan.id]}
                            className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {returnLoading[loan.id] ? 'Returning...' : 'Return'}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden space-y-4">
              {loans.map((loan) => (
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
                  {isLibrarian && (
                    <button
                      onClick={() => onReturn(loan.id)}
                      disabled={returnLoading[loan.id]}
                      className="w-full px-4 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {returnLoading[loan.id] ? 'Returning...' : 'Return Book'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
