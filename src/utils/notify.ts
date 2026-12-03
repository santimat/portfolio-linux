import { type ExternalToast, toast } from 'sonner'
import { playSound } from '@/utils/sound'

/**
 * Wrapper de Sonner que acompaña cada notificación con su sonido de Cuelume.
 */
export const notify = {
  success(message: string, data?: ExternalToast) {
    playSound('success')
    return toast.success(message, data)
  },
  error(message: string, data?: ExternalToast) {
    playSound('error')
    return toast.error(message, data)
  },
  warning(message: string, data?: ExternalToast) {
    playSound('warning')
    return toast.warning(message, data)
  },
}
