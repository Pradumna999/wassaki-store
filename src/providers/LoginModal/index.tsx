'use client'

import React, { createContext, useCallback, useContext, useState } from 'react'

type LoginModalMode = 'login' | 'register'

type LoginModalContextType = {
  isOpen: boolean
  mode: LoginModalMode
  openModal: (initialMode?: LoginModalMode) => void
  closeModal: () => void
  setMode: (mode: LoginModalMode) => void
}

const LoginModalContext = createContext<LoginModalContextType>({
  isOpen: false,
  mode: 'login',
  openModal: () => {},
  closeModal: () => {},
  setMode: () => {},
})

export const LoginModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<LoginModalMode>('login')

  const openModal = useCallback((initialMode: LoginModalMode = 'login') => {
    setMode(initialMode)
    setIsOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsOpen(false)
  }, [])

  return (
    <LoginModalContext.Provider value={{ isOpen, mode, openModal, closeModal, setMode }}>
      {children}
    </LoginModalContext.Provider>
  )
}

export const useLoginModal = (): LoginModalContextType => useContext(LoginModalContext)
