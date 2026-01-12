import { useTranslations } from 'next-intl'
import { useToast } from '@/components/ui/toast'

export function useErrorHandler() {
  const t = useTranslations('errors')
  const { showError, showSuccess, showWarning, showInfo } = useToast()

  const getErrorMessage = (error: string | Error): string => {
    if (error instanceof Error) {
      return error.message
    }

    // Map common error patterns to translated messages
    const lowerError = error.toLowerCase()

    if (lowerError.includes('unauthorized') || lowerError.includes('not authorized')) {
      return t('unauthorized')
    }

    if (lowerError.includes('network') || lowerError.includes('connection')) {
      return t('network')
    }

    if (lowerError.includes('validation') || lowerError.includes('invalid')) {
      return t('validation')
    }

    if (lowerError.includes('not found') || lowerError.includes('does not exist')) {
      return t('notFound')
    }

    if (lowerError.includes('server') || lowerError.includes('internal')) {
      return t('server')
    }

    if (lowerError.includes('required')) {
      return t('requiredField')
    }

    if (lowerError.includes('email')) {
      return t('invalidEmail')
    }

    if (lowerError.includes('date')) {
      return t('invalidDate')
    }

    if (lowerError.includes('phone')) {
      return t('invalidPhone')
    }

    if (lowerError.includes('password')) {
      return t('passwordTooShort')
    }

    if (lowerError.includes('booking') && lowerError.includes('conflict')) {
      return t('bookingConflict')
    }

    if (lowerError.includes('availability') || lowerError.includes('no available')) {
      return t('noAvailability')
    }

    if (lowerError.includes('weight')) {
      return t('invalidWeight')
    }

    if (lowerError.includes('price')) {
      return t('invalidPrice')
    }

    if (lowerError.includes('duplicate') || lowerError.includes('already exists')) {
      return t('duplicateEntry')
    }

    if (lowerError.includes('permission') || lowerError.includes('forbidden')) {
      return t('permissionDenied')
    }

    if (lowerError.includes('session') || lowerError.includes('expired')) {
      return t('sessionExpired')
    }

    if (lowerError.includes('file') && lowerError.includes('large')) {
      return t('fileTooLarge')
    }

    if (lowerError.includes('file') && lowerError.includes('type')) {
      return t('invalidFileType')
    }

    if (lowerError.includes('tenant') && lowerError.includes('missing')) {
      return t('missingTenant')
    }

    if (lowerError.includes('tenant') && lowerError.includes('invalid')) {
      return t('invalidTenant')
    }

    // Return generic error for unmapped errors
    return t('generic')
  }

  const handleError = (error: string | Error, title?: string) => {
    const message = getErrorMessage(error)
    showError(message, title)
  }

  const handleSuccess = (message: string, title?: string) => {
    showSuccess(message, title)
  }

  const handleWarning = (message: string, title?: string) => {
    showWarning(message, title)
  }

  const handleInfo = (message: string, title?: string) => {
    showInfo(message, title)
  }

  return {
    handleError,
    handleSuccess,
    handleWarning,
    handleInfo,
    getErrorMessage
  }
}