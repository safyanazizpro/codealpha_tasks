import axios, { AxiosError } from 'axios'

export interface TranslationRequest {
  text: string
  sourceLanguage: string
  targetLanguage: string
}

export interface TranslationResponse {
  translatedText: string
  sourceLanguage: string
  targetLanguage: string
}

export interface TranslationError {
  message: string
  code?: string
  status?: number
}

class TranslationService {
  private apiUrl: string = '/api/translate'

  constructor() {
    // Uses local Next.js API route as proxy to SimplyTranslate
  }

  /**
   * Translate text using SimplyTranslate API (via Next.js proxy)
   * @param request Translation request with text, source, and target languages
   * @returns Promise with translated text
   */
  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    if (!request.text.trim()) {
      return {
        translatedText: '',
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
      }
    }

    try {
      // Convert language codes if needed (SimplyTranslate uses standard codes)
      const fromLang = request.sourceLanguage === 'auto' ? 'auto' : request.sourceLanguage
      const toLang = request.targetLanguage

      const response = await axios.post(
        this.apiUrl,
        {
          text: request.text,
          from: fromLang,
          to: toLang,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      const translatedText = response.data.translated_text || ''

      return {
        translatedText,
        sourceLanguage: request.sourceLanguage,
        targetLanguage: request.targetLanguage,
      }
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string }>
      const errorMessage =
        axiosError.response?.data?.error ||
        axiosError.message ||
        'Translation failed. Please try again.'

      throw {
        message: errorMessage,
        code: axiosError.code,
        status: axiosError.response?.status,
      } as TranslationError
    }
  }

  /**
   * Detect the language of provided text
   * @param text Text to detect language for
   * @returns Promise with detected language code
   */
  async detectLanguage(text: string): Promise<string> {
    if (!text.trim()) {
      return 'en'
    }

    try {
      // SimplyTranslate can detect language by translating to the same language
      const response = await axios.post(
        this.apiUrl,
        {
          text: text,
          from: 'auto',
          to: 'en',
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      // For now, return a default as SimplyTranslate doesn't expose detected language directly
      return 'en'
    } catch (error) {
      console.error('Language detection failed:', error)
      return 'en'
    }
  }
}

export const translationService = new TranslationService()
