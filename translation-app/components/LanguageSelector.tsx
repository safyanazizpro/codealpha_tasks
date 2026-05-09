'use client'

import { motion } from 'framer-motion'
import { SUPPORTED_LANGUAGES, AUTO_DETECT, AUTO_DETECT_NAME } from '@/lib/constants'

interface LanguageSelectorProps {
  value: string
  onChange: (code: string) => void
  label: string
  includeAutoDetect?: boolean
}

export function LanguageSelector({ value, onChange, label, includeAutoDetect = false }: LanguageSelectorProps) {
  return (
    <motion.div
      className="flex flex-col gap-2"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <label className="text-sm font-medium text-gray-200">{label}</label>
      <motion.select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-4 py-2 border border-white/20 rounded-lg bg-white/5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
        whileFocus={{ boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)' }}
      >
        {includeAutoDetect && (
          <option value={AUTO_DETECT} className="bg-slate-900 text-white">{AUTO_DETECT_NAME}</option>
        )}
        {Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => (
          <option key={code} value={code} className="bg-slate-900 text-white">
            {name}
          </option>
        ))}
      </motion.select>
    </motion.div>
  )
}
