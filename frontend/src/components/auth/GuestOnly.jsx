import { Navigate, Outlet } from 'react-router-dom'

import useAuth from '../../hooks/useAuth'
import SessionStatus from './SessionStatus'

export default function GuestOnly() {
  const { status } = useAuth()

  if (
    status === 'checking' ||
    status === 'unavailable'
  ) {
    return <SessionStatus />
  }

  if (status === 'authenticated') {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    )
  }

  return <Outlet />
}