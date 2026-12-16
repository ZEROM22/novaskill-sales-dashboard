import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Fonts used above the fold: the hero heading (Unbounded 700, Cyrillic + Latin for digits)
// and body copy (Golos 400 Cyrillic). Preloading them shortens the time on fallback fonts.
const CRITICAL_FONTS = ['unbounded-cyrillic-700-normal', 'unbounded-latin-700-normal', 'golos-text-cyrillic-400-normal']

function preloadCriticalFonts(): Plugin {
  return {
    name: 'preload-critical-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter(
          (f) => f.endsWith('.woff2') && CRITICAL_FONTS.some((name) => f.includes(name)),
        )
        if (files.length !== CRITICAL_FONTS.length) {
          throw new Error(`Expected ${CRITICAL_FONTS.length} critical fonts in the bundle, found ${files.length}`)
        }
        return files.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `./${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head' as const,
        }))
      },
    },
  }
}

export default defineConfig({
  // Relative base lets the build run from any path (GitHub Pages project URL, any static host).
  base: './',
  plugins: [react(), preloadCriticalFonts()],
})
