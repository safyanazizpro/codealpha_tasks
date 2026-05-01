'use client'

import { useState, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { LanguageSelector } from '@/components/LanguageSelector'
import { TranslationBox } from '@/components/TranslationBox'
import { ActionButtons } from '@/components/ActionButtons'
import { Toast, ToastMessage } from '@/components/Toast'
import { translationService } from '@/services/translationService'
import { AUTO_DETECT } from '@/lib/constants'

export default function Home() {
  const [sourceText, setSourceText] = useState('')
  const [translatedText, setTranslatedText] = useState('')
  const [sourceLanguage, setSourceLanguage] = useState('en')
  const [targetLanguage, setTargetLanguage] = useState('es')
  const [isLoading, setIsLoading] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastIdRef = useRef(0)

  // Perform translation on button click
  const handleTranslate = useCallback(async () => {
    if (!sourceText.trim()) {
      showToast('Please enter text to translate', 'info')
      return
    }

    setIsLoading(true)
    try {
      const response = await translationService.translate({
        text: sourceText,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
      })
      setTranslatedText(response.translatedText)
      // Update source language if auto-detect was used
      if (sourceLanguage === AUTO_DETECT) {
        setSourceLanguage(response.sourceLanguage)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Translation failed'
      showToast(errorMessage, 'error')
      setTranslatedText('')
    } finally {
      setIsLoading(false)
    }
  }, [sourceText, sourceLanguage, targetLanguage])

  const handleSourceTextChange = useCallback((text: string) => {
    setSourceText(text)
  }, [])

  const handleSourceLanguageChange = useCallback((lang: string) => {
    setSourceLanguage(lang)
  }, [])

  const handleTargetLanguageChange = useCallback((lang: string) => {
    setTargetLanguage(lang)
  }, [])

  const handleCopy = useCallback(() => {
    if (translatedText) {
      navigator.clipboard.writeText(translatedText)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
      showToast('Copied to clipboard!', 'success')
    }
  }, [translatedText])

  const handleSpeak = useCallback(() => {
    if (translatedText && 'speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(translatedText)
      utterance.lang = targetLanguage
      window.speechSynthesis.speak(utterance)
    } else {
      showToast('Speech synthesis not supported in your browser', 'error')
    }
  }, [translatedText, targetLanguage])

  const handleSwap = useCallback(() => {
    // Swap languages and texts
    setSourceLanguage(targetLanguage)
    setTargetLanguage(sourceLanguage)
    setSourceText(translatedText)
    setTranslatedText(sourceText)
  }, [sourceLanguage, targetLanguage, sourceText, translatedText])

  const showToast = (message: string, type: 'error' | 'success' | 'info') => {
    const id = ++toastIdRef.current
    setToast({
      id: `${id}`,
      message,
      type,
    })
  }

  return (
    <main className="gradient-bg relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      {/* Animated Background Blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      <motion.div
        className="w-full max-w-4xl relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-blue-200 shadow-sm shadow-blue-500/10 mb-4">
            <span className="h-2 w-2 rounded-full bg-blue-400 shadow-glow"></span>
            Animated Dark UI
          </span>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight bg-gradient-to-r from-blue-300 via-purple-300 to-green-300 bg-clip-text text-transparent mb-3">
            Language Translator
          </h1>
        </motion.div>

        {/* Main Card with Glass Effect */}
        <motion.div
          className="bg-white/5 backdrop-blur-2xl rounded-[36px] shadow-2xl shadow-slate-950/30 p-8 border border-white/10"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          whileHover={{ boxShadow: '0 0 60px rgba(59, 130, 246, 0.2)' }}
        >
          {/* Language Selectors */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <LanguageSelector
              label="Source Language"
              value={sourceLanguage}
              onChange={handleSourceLanguageChange}
              includeAutoDetect={true}
            />
            <LanguageSelector
              label="Target Language"
              value={targetLanguage}
              onChange={handleTargetLanguageChange}
            />
          </motion.div>

          {/* Translate Button */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.button
              onClick={handleTranslate}
              disabled={isLoading || !sourceText.trim()}
              className="px-10 py-3 bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 text-white font-semibold rounded-full shadow-glow-lg disabled:bg-white/10 disabled:text-gray-400 disabled:border disabled:border-white/10 disabled:cursor-not-allowed transition-all duration-300"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {isLoading ? 'Translating...' : 'Translate'}
            </motion.button>
          </motion.div>

          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-slate-200 shadow-sm shadow-slate-900/10">
              Quick tip: paste text or use the swap button to reverse translations.
            </div>
            <div className="rounded-full bg-slate-950/60 px-4 py-2 text-xs uppercase tracking-[0.2em] text-slate-300 border border-white/10">
              Free API + Motion UX
            </div>
          </div>

          {/* Translation Boxes */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <TranslationBox
              label="Source Text"
              value={sourceText}
              onChange={handleSourceTextChange}
              placeholder="Enter text to translate..."
              isLoading={isLoading}
            />
            <TranslationBox
              label="Translated Text"
              value={translatedText}
              placeholder="Translation will appear here..."
              readOnly={true}
              isLoading={isLoading}
            />
          </motion.div>

          {/* Loading Indicator */}
          {isLoading && (
            <motion.div
              className="text-center mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                <motion.div
                  className="w-2 h-2 bg-blue-500 rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.6 }}
                ></motion.div>
                <motion.div
                  className="w-2 h-2 bg-purple-500 rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0.1 }}
                ></motion.div>
                <motion.div
                  className="w-2 h-2 bg-green-500 rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                ></motion.div>
                <span className="ml-2 text-sm font-medium text-gray-300">Translating...</span>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <ActionButtons
              onCopy={handleCopy}
              onSpeak={handleSpeak}
              onSwap={handleSwap}
              isCopied={isCopied}
              isLoading={isLoading}
            />
          </motion.div>
        </motion.div>

        {/* Footer Info */}
        <motion.div
          className="text-center mt-8 text-slate-400 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          <p>Powered by free translation services • No signup required, works instantly.</p>
        </motion.div>
      </motion.div>

      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  )
}
