import React from 'react'
import formatDate from '../../../utils/formatDate'

export default function LoanHistory({ loans, isLibrarian }) {
  if (loans.length === 0) return null

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">
          Loan History ({loans.length})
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
                    {formatDate(loan.returned_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-4">
          {loans.map((loan) => (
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
  )
}
