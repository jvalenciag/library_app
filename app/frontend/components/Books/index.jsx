import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import BooksList from './BooksList'
import BookEditor from './BookEditor'

export default function Books() {
  const { user } = useAuth()
  const [editing, setEditing] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [listVersion, setListVersion] = useState(0)

  const isLibrarian = user?.role === 'librarian'

  const openModal = (book = {}) => {
    setEditing(book)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const handleSaved = () => {
    closeModal()
    setListVersion((v) => v + 1)
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Books Management</h2>
            <p className="text-gray-600">
              Browse and search books. {isLibrarian && 'As a librarian, you can add, edit, and delete books.'}
            </p>
          </div>
          {isLibrarian && (
            <button
              onClick={() => openModal()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 whitespace-nowrap"
            >
              + Add New Book
            </button>
          )}
        </div>
      </div>

      <BooksList onEdit={openModal} version={listVersion} />

      <BookEditor
        isOpen={modalOpen}
        initial={editing}
        onSaved={handleSaved}
        onCancel={closeModal}
      />
    </div>
  )
}
