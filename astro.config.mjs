/**
 * Astro Configuration File
 *
 * This file configures the Astro build system with integrations, performance optimizations,
 * and markdown processing settings for the personal blog website.
 *
 * Key Features:
 * - Tailwind CSS v4 for styling (via the official Vite plugin)
 * - Sitemap generation for SEO
 * - Partytown for third-party script optimization
 * - Shiki syntax highlighting with Dracula theme
 * - Custom Mermaid diagram support
 * - Performance optimizations for production builds
 */

// @ts-check
import { defineConfig } from 'astro/config';
import partytown from '@astrojs/partytown';
import remarkMermaidAstro from './src/plugins/remark-mermaid-astro.js';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';

// https://astro.build/config
export default defineConfig({
  // Production site URL for GitHub Pages deployment
  site: 'https://topkoong.github.io',

  // Astro integrations for enhanced functionality
  integrations: [
    // Automatic sitemap generation for SEO
    sitemap(),

    // Partytown for offloading third-party scripts to web workers
    // Improves main thread performance by moving analytics scripts
    partytown({
      config: {
        // Forward Google Analytics dataLayer.push calls
        forward: ['dataLayer.push'],
      },
    }),
  ],

  // Keep the HTML whitespace handling used before Astro 7
  // (Astro 7 defaults to 'jsx', which strips whitespace between inline elements)
  compressHTML: true,

  // Build optimizations for production
  build: {
    // Automatically inline small CSS files to reduce HTTP requests
    inlineStylesheets: 'auto',
  },

  // Vite configuration for advanced build optimizations
  vite: {
    // Tailwind CSS v4 runs as a Vite plugin (configured in src/styles/global.css)
    plugins: [tailwindcss()],

    // Note: no manual chunk configuration is needed. Vite 8 bundles with Rolldown,
    // which no longer supports the object form of `manualChunks`. Mermaid is loaded
    // with a dynamic import(), so it is already split into its own lazy chunks
    // (one per diagram type) and only downloaded on posts that contain diagrams.

    // Performance optimizations
    optimizeDeps: {
      include: ['mermaid'],
    },
  },

  // Prefetch configuration for improved navigation performance
  prefetch: {
    // Prefetch all links on the page for instant navigation
    prefetchAll: true,
    // Only prefetch links that are currently in the viewport
    defaultStrategy: 'viewport',
  },

  // Markdown processing configuration
  markdown: {
    // Shiki syntax highlighting configuration
    shikiConfig: {
      // Use Dracula theme for both light and dark modes
      // Provides consistent, professional code highlighting
      themes: {
        light: 'dracula',
        dark: 'dracula',
      },
      // Default to light mode (overridden by dark mode class)
      defaultColor: 'light',
      // Wrap long lines in code blocks
      wrap: true,
      // Custom transformers for enhanced code block functionality
      transformers: [
        {
          name: 'add-language-class',
          // Add language-specific CSS classes for custom styling
          code(node) {
            node.properties.class = `language-${node.properties['data-language']}`;
          },
        },
      ],
    },

    // Markdown processor
    // Astro 7 renders Markdown with its native Sätteri pipeline by default.
    // This site relies on a custom remark plugin (Mermaid diagrams), so it
    // keeps the unified (remark/rehype) processor from @astrojs/markdown-remark.
    processor: unified({
      // Remark plugins for markdown processing
      remarkPlugins: [
        // Custom plugin for Mermaid diagram support
        remarkMermaidAstro,
      ],

      // Rehype plugins for HTML processing
      rehypePlugins: [
        // Placeholder for future HTML transformations
        () => (tree) => {
          return tree;
        },
      ],
    }),

    // Use Shiki for syntax highlighting (better than Prism)
    syntaxHighlight: 'shiki',
  },
});
