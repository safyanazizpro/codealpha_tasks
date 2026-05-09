'use client'

import { motion } from 'framer-motion'
import { Copy, Volume2, ArrowRightLeft } from 'lucide-react'

interface ActionButtonsProps {
  onCopy: () => void
  onSpeak: () => void
  onSwap: () => void
  copyTooltip?: string
  isCopied?: boolean
  isLoading?: boolean
}

export function ActionButtons({
  onCopy,
  onSpeak,
  onSwap,
  copyTooltip = 'Copy to clipboard',
  isCopied = false,
  isLoading = false,
}: ActionButtonsProps) {
  const buttonVariants = {
    hover: { scale: 1.05, boxShadow: '0 0 20px rgba(59, 130, 246, 0.4)' },
    tap: { scale: 0.95 },
  }

  return (
    <div className="flex gap-3 justify-center flex-wrap">
      <motion.button
        onClick={onCopy}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        title={copyTooltip}
        variants={buttonVariants}
        whileHover="hover"
        whileTap="tap"
      >
        <Copy className="w-4 h-4" />
        {isCopied ? 'Copied!' : 'Copy'}
      </motion.button>

      <motion.button
        onClick={onSpeak}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        title="Read translated text aloud"
        variants={buttonVariants}
        whileHover="hover"
        whileTap="tap"
      >
        <Volume2 className="w-4 h-4" />
        Speak
      </motion.button>

      <motion.button
        onClick={onSwap}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white rounded-lg disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        title="Swap languages"
        variants={buttonVariants}
        whileHover="hover"
        whileTap="tap"
      >
        <ArrowRightLeft className="w-4 h-4" />
        Swap
      </motion.button>
    </div>
  )
}
