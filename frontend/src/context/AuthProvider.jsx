import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { AuthContext } from './AuthContext'

import {
  loginAdmin,
  getAdminSession,
  logoutAdmin,
  getAuthErrorStatus,
  getLoginErrorMessage,
} from '../services/authService'

const SESSION_CHECK_INTERVAL = 30000

function emptySession(status, message = '') {
  return {
    status,
    user: null,
    csrfToken: null,
    message,
  }
}

function authenticatedSession(data) {
  return {
    status: 'authenticated',
    user: data.user,
    csrfToken: data.csrfToken,
    message: '',
  }
}

function isUnauthorized(error) {
  return [401, 403].includes(
    getAuthErrorStatus(error)
  )
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(
    () => emptySession('checking')
  )

  const [busy, setBusy] = useState(null)

  const requestRef = useRef(null)

  // Prevent conflicting authentication operations.
  const beginOperation = useCallback((kind) => {
    const previous = requestRef.current

    if (
      previous &&
      (
        kind === 'check' ||
        previous.kind !== 'check'
      )
    ) {
      return null
    }

    previous?.controller.abort()

    const operation = {
      kind,
      controller: new AbortController(),
    }

    requestRef.current = operation

    return operation
  }, [])

  const finishOperation = useCallback(
    (operation) => {
      if (requestRef.current !== operation) {
        return false
      }

      requestRef.current = null

      return true
    },
    []
  )

  // Restore or verify the current session.
  const refreshSession = useCallback(async () => {
    const operation = beginOperation('check')

    if (!operation) return false

    try {
      const data = await getAdminSession(
        operation.controller.signal
      )

      if (requestRef.current !== operation) {
        return false
      }

      setSession(authenticatedSession(data))

      return true

    } catch (error) {
      if (requestRef.current !== operation) {
        return false
      }

      if (isUnauthorized(error)) {
        setSession(
          emptySession('anonymous')
        )
      } else {
        setSession(
          emptySession(
            'unavailable',
            'Unable to verify your administrator session. Please try again.'
          )
        )
      }

      return false

    } finally {
      finishOperation(operation)
    }
  }, [beginOperation, finishOperation])

  // Initial session restoration.
useEffect(() => {
  const timer = window.setTimeout(() => {
    void refreshSession()
  }, 0)

  return () => {
    window.clearTimeout(timer)

    const operation = requestRef.current

    requestRef.current = null

    operation?.controller.abort()
  }
}, [refreshSession])

  // Periodically verify active administrator sessions.
  useEffect(() => {
    if (session.status !== 'authenticated') {
      return
    }

    function verifySession() {
      if (!document.hidden) {
        void refreshSession()
      }
    }

    const interval = window.setInterval(
      verifySession,
      SESSION_CHECK_INTERVAL
    )

    window.addEventListener(
      'focus',
      verifySession
    )

    document.addEventListener(
      'visibilitychange',
      verifySession
    )

    return () => {
      window.clearInterval(interval)

      window.removeEventListener(
        'focus',
        verifySession
      )

      document.removeEventListener(
        'visibilitychange',
        verifySession
      )
    }

  }, [session.status, refreshSession])

  // Administrator login.
  const login = useCallback(async (credentials) => {
    const operation = beginOperation('login')

    if (!operation) return false

    setBusy('login')

    let accepted = false

    try {
      const signal = operation.controller.signal

      const loginResult = await loginAdmin(
        credentials,
        signal
      )

      accepted = true

      // Confirm that the browser accepted the session cookie.
      const confirmedSession =
        await getAdminSession(signal)

      if (
        loginResult.user.id !==
        confirmedSession.user.id
      ) {
        throw new Error('Session identity mismatch.')
      }

      if (requestRef.current !== operation) {
        return false
      }

      setSession(
        authenticatedSession(confirmedSession)
      )

      return true

    } catch (error) {
      if (requestRef.current !== operation) {
        return false
      }

      if (accepted && !isUnauthorized(error)) {
        setSession(
          emptySession(
            'unavailable',
            'Login was accepted, but the session could not be verified. Please retry.'
          )
        )

        return false
      }

      if (accepted) {
        throw new Error(
  'The browser session could not be restored. Check the API address and cookie configuration.',
  { cause: error }
)
      }

      throw new Error(
  getLoginErrorMessage(error),
  { cause: error }
)

    } finally {
      if (finishOperation(operation)) {
        setBusy(null)
      }
    }

  }, [beginOperation, finishOperation])

  // Administrator logout.
  const logout = useCallback(async () => {
    if (
      session.status !== 'authenticated' ||
      !session.csrfToken
    ) {
      return false
    }

    const operation = beginOperation('logout')

    if (!operation) return false

    setBusy('logout')

    try {
      await logoutAdmin(
        session.csrfToken,
        operation.controller.signal
      )

      if (requestRef.current !== operation) {
        return false
      }

      setSession(emptySession('anonymous'))

      return true

    } catch (error) {
      if (requestRef.current !== operation) {
        return false
      }

      // A 401 means the supplied session is no longer valid.
      if (getAuthErrorStatus(error) === 401) {
        setSession(emptySession('anonymous'))

        return true
      }

      throw new Error(
  'Logout could not be confirmed. Please check your connection and try again.',
  { cause: error }
)

    } finally {
      if (finishOperation(operation)) {
        setBusy(null)
      }
    }

  }, [
    session.status,
    session.csrfToken,
    beginOperation,
    finishOperation,
  ])

  const value = useMemo(() => ({
    ...session,

    isAuthenticated:
      session.status === 'authenticated',

    busy,

    login,

    logout,

    refreshSession,

  }), [
    session,
    busy,
    login,
    logout,
    refreshSession,
  ])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}