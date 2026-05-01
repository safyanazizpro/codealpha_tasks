'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react'

export interface ToastMessage {
  id: string
  message: string
  type: 'error' | 'success' | 'info'
  duration?: number
}

interface ToastProps {
  toast: ToastMessage | null
  onClose: () => void
}

export function Toast({ toast, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!toast) {
      return
    }

    setIsVisible(true)
    const duration = toast.duration || 4000
    const timer = setTimeout(() => {
      setIsVisible(false)
      onClose()
    }, duration)

    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null

  const bgColor =
    toast.type === 'error'
      ? 'bg-gradient-to-r from-red-900/20 to-red-800/20 border-red-500/50'
      : toast.type === 'success'
      ? 'bg-gradient-to-r from-green-900/20 to-emerald-800/20 border-green-500/50'
      : 'bg-gradient-to-r from-blue-900/20 to-cyan-800/20 border-blue-500/50'

  const textColor =
    toast.type === 'error'
      ? 'text-red-300'
      : toast.type === 'success'
      ? 'text-green-300'
      : 'text-blue-300'

  const IconComponent =
    toast.type === 'error' ? AlertCircle : toast.type === 'success' ? CheckCircle : Info

  const iconColor =
    toast.type === 'error'
      ? 'text-red-400'
      : toast.type === 'success'
      ? 'text-green-400'
      : 'text-blue-400'

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20, x: 0 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 20, x: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed bottom-4 right-4 max-w-md p-4 rounded-lg border ${bgColor} shadow-xl backdrop-blur-sm`}
        >
          <div className="flex items-start gap-3">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: 1, duration: 0.4 }}
            >
              <IconComponent className={`w-5 h-5 flex-shrink-0 ${iconColor}`} />
            </motion.div>
            <div className="flex-1">
              <p className={`text-sm font-medium ${textColor}`}>{toast.message}</p>
            </div>
            <motion.button
              onClick={() => {
                setIsVisible(false)
                onClose()
              }}
              className={`flex-shrink-0 ml-2 ${textColor} hover:opacity-70`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
