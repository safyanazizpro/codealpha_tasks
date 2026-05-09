// Supported languages with codes and display names
// Codes are compatible with SimplyTranslate API
export const SUPPORTED_LANGUAGES = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'it': 'Italian',
  'pt': 'Portuguese',
  'ru': 'Russian',
  'ja': 'Japanese',
  'ko': 'Korean',
  'zh': 'Chinese (Simplified)',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'ur': 'Urdu',
  'tr': 'Turkish',
  'pl': 'Polish',
  'nl': 'Dutch',
  'vi': 'Vietnamese',
  'th': 'Thai',
  'id': 'Indonesian',
  'el': 'Greek',
  'sv': 'Swedish',
  'da': 'Danish',
  'fi': 'Finnish',
} as const

export const LANGUAGE_CODES = Object.keys(SUPPORTED_LANGUAGES) as Array<keyof typeof SUPPORTED_LANGUAGES>

// Convert language code to display name
export const getLanguageName = (code: string): string => {
  return SUPPORTED_LANGUAGES[code as keyof typeof SUPPORTED_LANGUAGES] || code
}

// Auto-detect language code
export const AUTO_DETECT = 'auto'
export const AUTO_DETECT_NAME = 'Auto-detect'
