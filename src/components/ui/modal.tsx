'use client'

import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  fullScreenOnMobile?: boolean
  className?: string
}

export function Modal({ isOpen, onClose, title, children, size = 'md', fullScreenOnMobile = false, className }: ModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <div className={cn(
      "fixed inset-0 z-50 overflow-y-auto",
      fullScreenOnMobile ? "md:flex md:min-h-full md:items-center md:justify-center" : "flex min-h-full items-center justify-center"
    )}>
      <div className={cn(
        "flex min-h-full w-full",
        fullScreenOnMobile ? "md:min-h-full md:items-center md:justify-center md:p-4" : "items-center justify-center p-4"
      )}>
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/50 transition-opacity"
          onClick={onClose}
        />

        {/* Modal */}
        <div
          className={cn(
            'relative w-full bg-white shadow-xl transform transition-all',
            fullScreenOnMobile
              ? 'h-full md:h-auto md:rounded-2xl md:max-w-4xl'
              : `rounded-2xl ${sizes[size]}`,
            className
          )}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Content */}
          <div className="px-4 md:px-6 py-4 md:h-auto max-h-[calc(100vh-8rem)] md:max-h-none overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
