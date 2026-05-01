import axios from 'axios'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, from, to } = body

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 })
    }

    // Try primary: SimplyTranslate API
    try {
      const response = await axios.post(
        'https://api.simplytranslate.ai/translate',
        {
          text,
          from,
          to,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          timeout: 8000,
        }
      )
      return NextResponse.json(response.data)
    } catch (err) {
      console.log('SimplyTranslate failed, trying MyMemory API...')
      
      // Fallback: MyMemory Translation API (more reliable, no auth needed)
      const memoryFrom = from === 'auto' ? 'Autodetect' : from
      const langPair = `${memoryFrom}|${to}`
      const memoryResponse = await axios.get(
        `https://api.mymemory.translated.net/get`,
        {
          params: {
            q: text,
            langpair: langPair,
          },
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          timeout: 8000,
        }
      )

      if (memoryResponse.data.responseStatus === 200) {
        return NextResponse.json({
          translated_text: memoryResponse.data.responseData.translatedText,
        })
      } else {
        throw new Error(memoryResponse.data.responseDetails || 'Translation failed')
      }
    }
  } catch (error) {
    console.error('Translation API error:', error)
    const errorMessage =
      error instanceof axios.AxiosError
        ? `API Error: ${error.message}`
        : 'Translation failed. Please try again.'
    return NextResponse.json(
      { error: errorMessage },
      { status: error instanceof axios.AxiosError ? error.response?.status || 500 : 500 }
    )
  }
}
