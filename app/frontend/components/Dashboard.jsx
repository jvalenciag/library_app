import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Welcome, {user?.username}!
        </h2>
        <p className="text-gray-600 mb-4">
          You are logged in as <span className="font-semibold">{user?.email}</span> with the role of{' '}
          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">
            {user?.role}
          </span>
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Links</h3>
        <div className="space-y-2">
          <Link
            to="/books"
            className="block px-4 py-3 bg-indigo-50 text-indigo-700 rounded-md hover:bg-indigo-100 transition"
          >
            📚 Browse Books
          </Link>
          {user?.role === 'librarian' && (
            <p className="text-sm text-gray-600 mt-2">
              As a librarian, you can create, edit, and delete books in the Books section.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
