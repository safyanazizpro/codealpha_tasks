'use client'

import { motion } from 'framer-motion'

interface TranslationBoxProps {
  value: string
  onChange?: (text: string) => void
  placeholder?: string
  label: string
  readOnly?: boolean
  isLoading?: boolean
}

export function TranslationBox({
  value,
  onChange,
  placeholder,
  label,
  readOnly = false,
  isLoading = false,
}: TranslationBoxProps) {
  return (
    <motion.div
      className="flex flex-col gap-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <label className="text-sm font-medium text-gray-200">{label}</label>
      <motion.textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        disabled={isLoading}
        className="w-full h-40 px-4 py-3 border border-white/20 rounded-xl bg-white/5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:bg-white/5 disabled:opacity-75 transition-all backdrop-blur-sm"
        whileFocus={{ boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)' }}
      />
      <motion.div
        className="text-xs text-gray-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {value.length} characters
      </motion.div>
    </motion.div>
  )
}
