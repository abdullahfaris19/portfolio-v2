
import {
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'

import ThemeContext from './ThemeContext'

const STORAGE_KEY = 'portfolio-theme'

function getSavedTheme() {
  try {
    const savedTheme =
      localStorage.getItem(STORAGE_KEY)

    if (
      savedTheme === 'light' ||
      savedTheme === 'dark'
    ) {
      return savedTheme
    }
  } catch {
    // Storage may be unavailable.
  }

  return null
}

function getSystemTheme() {
  return window.matchMedia(
    '(prefers-color-scheme: dark)'
  ).matches
    ? 'dark'
    : 'light'
}

function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(
    getSavedTheme
  )

  const [systemTheme, setSystemTheme] = useState(
    getSystemTheme
  )

  const theme = preference ?? systemTheme

  const isDark = theme === 'dark'

  // Apply the selected theme before painting.
  useLayoutEffect(() => {
    const root = document.documentElement

    root.setAttribute('data-theme', theme)

    root.style.colorScheme = theme
    root.style.backgroundColor =
  theme === 'dark'
    ? '#080B0A'
    : '#F5F8F6'

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    )

    if (themeColor) {
      themeColor.setAttribute(
        'content',
        theme === 'dark'
          ? '#080B0A'
          : '#F5F8F6'
      )
    }
  }, [theme])

  // Save the user's preference.
  useEffect(() => {
    try {
      if (preference) {
        localStorage.setItem(
          STORAGE_KEY,
          preference
        )
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // Continue working without storage.
    }
  }, [preference])

  // Listen for system theme changes.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)'
    )

    const handleChange = (event) => {
      setSystemTheme(
        event.matches ? 'dark' : 'light'
      )
    }

    mediaQuery.addEventListener(
      'change',
      handleChange
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleChange
      )
    }
  }, [])

  const toggleTheme = () => {
    setPreference(
      isDark ? 'light' : 'dark'
    )
  }

  const resetTheme = () => {
    setPreference(null)
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        preference,
        toggleTheme,
        resetTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export default ThemeProvider
