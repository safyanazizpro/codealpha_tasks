# Language Translation Tool

A production-grade language translation web application built with **Next.js**, **React**, **TypeScript**, and **Tailwind CSS**. 

## Features

✨ **Core Features**
- 🌐 Support for 20+ languages
- 🔄 Real-time translation with 500ms debouncing
- 📋 Copy to clipboard functionality
- 🔊 Text-to-Speech (TTS) for translated text
- 🔀 Swap languages button
- 🎯 Auto-detect source language
- 📱 Fully responsive design

## Technical Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Translation API**: Microsoft Translator API

## Project Structure

```
translation-tool/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with metadata
│   ├── page.tsx           # Main translation page
│   └── globals.css        # Global styles & Tailwind
├── components/            # React components
│   ├── LanguageSelector.tsx  # Language dropdown
│   ├── TranslationBox.tsx    # Input/output textareas
│   ├── ActionButtons.tsx     # Copy, Speak, Swap buttons
│   └── Toast.tsx           # Notification component
├── services/              # API services
│   └── translationService.ts # Translation API integration
├── lib/                   # Utilities
│   ├── constants.ts       # Language codes and names
│   └── debounce.ts        # Debounce utility
├── public/                # Static assets
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript configuration
├── next.config.js        # Next.js configuration
├── tailwind.config.ts    # Tailwind configuration
├── postcss.config.js     # PostCSS configuration
└── .env.local            # Environment variables
```

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Key**
   - Sign up at [Microsoft Translator API](https://portal.azure.com)
   - Create a resource and get your API key
   - Create `.env.local` file (already provided) and add your key:
   ```env
   NEXT_PUBLIC_TRANSLATOR_API_KEY=your_api_key_here
   NEXT_PUBLIC_TRANSLATOR_API_URL=https://api.cognitive.microsofttranslator.com
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser

## Configuration

### Environment Variables

```env
# Microsoft Translator API (Required)
NEXT_PUBLIC_TRANSLATOR_API_KEY=your_api_key_here
NEXT_PUBLIC_TRANSLATOR_API_URL=https://api.cognitive.microsofttranslator.com
```

### Supported Languages

The tool supports the following languages out of the box:
- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Russian (ru)
- Japanese (ja)
- Korean (ko)
- Chinese Simplified (zh-Hans)
- Chinese Traditional (zh-Hant)
- Arabic (ar)
- Hindi (hi)
- Urdu (ur)
- Turkish (tr)
- Polish (pl)
- Dutch (nl)
- Vietnamese (vi)
- Thai (th)
- Indonesian (id)

Add more languages in `lib/constants.ts`

## Usage

### Basic Translation
1. Select source and target languages
2. Enter text in the source box
3. Translation appears automatically in the target box (with 500ms debounce)

### Features

**Copy to Clipboard**: Click "Copy" button to copy translated text  
**Text-to-Speech**: Click "Speak" to hear the translation (supported browsers)  
**Swap Languages**: Click "Swap" to reverse source and target, and swap texts

### API Integration

The `translationService.ts` handles all API communication:

```typescript
import { translationService } from '@/services/translationService'

const response = await translationService.translate({
  text: 'Hello World',
  sourceLanguage: 'en',
  targetLanguage: 'es'
})

console.log(response.translatedText) // "Hola Mundo"
```

## Development

### Build for Production
```bash
npm run build
npm start
```

### Lint Code
```bash
npm run lint
```

### Code Organization

- **Components** use the `'use client'` directive for interactivity
- **Services** handle external API calls
- **Utils** contain reusable functions
- **Debouncing** prevents excessive API calls (500ms default)

## Error Handling

The application includes comprehensive error handling:
- API quota exceeded → Toast notification
- Invalid API key → Console warning + Toast message
- Network errors → User-friendly error message
- Language detection failures → Graceful fallback to 'en'

## Performance Optimizations

✅ **Debounced Input**: 500ms delay reduces API calls  
✅ **Lazy State Updates**: Only update on meaningful changes  
✅ **Memo Callbacks**: Prevent unnecessary re-renders  
✅ **Tailwind CSS**: Optimized for production builds  

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

### Translation not working?
1. Verify API key in `.env.local`
2. Check Microsoft Translator API quota
3. Ensure URL is correct
4. Check browser console for errors

### Text-to-Speech not working?
1. Ensure browser supports Web Speech API
2. Check language code is valid
3. Try in Chrome/Edge (best support)

### API returns 403 Forbidden?
- Check API key is valid
- Verify API key region matches endpoint

## Contributing

To add new features:
1. Create components in `components/`
2. Add services in `services/`
3. Add utilities in `lib/`
4. Update `.env.local` for new env vars

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check the [Microsoft Translator API documentation](https://learn.microsoft.com/en-us/azure/cognitive-services/translator/)
2. Review Next.js [documentation](https://nextjs.org/docs)
3. Check browser console for error messages

## Future Enhancements

- [ ] Document translation
- [ ] History of translations
- [ ] Custom language pairs support
- [ ] Offline translation mode
- [ ] Voice input for source text
- [ ] Translation quality indicators
- [ ] Dark mode theme
- [ ] Multiple simultaneous translations
