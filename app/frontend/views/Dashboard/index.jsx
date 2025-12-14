import React from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { MemberDashboard, LibrarianDashboard } from './components'

export default function Dashboard() {
  const { user } = useAuth()
  const isLibrarian = user?.role === 'librarian'
  return isLibrarian ? <LibrarianDashboard user={user} /> : <MemberDashboard user={user} />
}
