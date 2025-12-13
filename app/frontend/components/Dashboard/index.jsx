import React from 'react'
import { useAuth } from '../../contexts/AuthContext'
import MemberDashboard from './MemberDashboard'
import LibrarianDashboard from './LibrarianDashboard'

export default function Dashboard() {
  const { user } = useAuth()
  const isLibrarian = user?.role === 'librarian'
  return isLibrarian ? <LibrarianDashboard user={user} /> : <MemberDashboard user={user} />
}
