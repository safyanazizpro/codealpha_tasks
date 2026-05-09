# Language Translation Tool - Development Instructions

## Project Overview
Professional Language Translation Tool built with Next.js 15, React, TypeScript, and Tailwind CSS. This application provides real-time translation with a modern UI using Microsoft Translator API.

## Architecture & Stack
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v3
- **Icons**: Lucide React  
- **HTTP Client**: Axios
- **Translation API**: Microsoft Translator API

## Key Project Structure
```
- /app - Next.js pages and layouts
- /components - Reusable React components
- /services - API service layer
- /lib - Utilities and constants
- /public - Static assets
```

## Development Guidelines

### Components
- All interactive components use `'use client'` directive
- Keep components focused on a single responsibility
- Use TypeScript interfaces for props
- Export named exports from component files

### State Management
- Use React hooks (useState, useCallback, useMemo)
- Debounce user input (500ms default)
- Manage toast notifications with useState
- Handle loading states explicitly

### API Integration
- All API calls go through `services/translationService.ts`
- Handle errors gracefully with try-catch
- Display user-friendly error messages via Toast
- Never log sensitive API keys

### Styling Guidelines
- Use Tailwind CSS utility classes only
- Define custom colors in `tailwind.config.ts`
- Ensure responsive design (mobile-first approach)
- Use consistent spacing (gap, p, m)

### Performance
- Implement debouncing for text input
- Use `useCallback` to optimize re-renders
- Lazy load heavy components (if needed)
- Minimize API calls with smart caching

## Setup Instructions

1. Install dependencies: `npm install`
2. Add API key to `.env.local`
3. Run dev server: `npm run dev`
4. Build for production: `npm run build`

## Environment Variables Required
```
NEXT_PUBLIC_TRANSLATOR_API_KEY
NEXT_PUBLIC_TRANSLATOR_API_URL
```

## Adding New Languages
Edit `lib/constants.ts` and add to the `SUPPORTED_LANGUAGES` object.

## Common Tasks

### Adding a new feature
1. Create component in `/components`
2. Add logic in `/services` if API is needed
3. Add utilities in `/lib` if needed
4. Update main page component
5. Test in dev server

### Debugging
- Check browser DevTools console
- Verify API key in `.env.local`
- Check Network tab for API responses
- Use React DevTools for component state

### Building & Deployment
- Test build locally: `npm run build && npm start`
- No special build configuration needed
- Deploy to Vercel for easy Next.js hosting
