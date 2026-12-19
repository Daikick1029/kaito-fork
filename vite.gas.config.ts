import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

function inlineGasSingleFilePlugin(): Plugin {
  return {
    name: 'inline-gas-single-file',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist-gas');
      const indexHtmlPath = path.join(distDir, 'index.html');
      const outDir = path.resolve(__dirname, 'gas');
      const outHtmlPath = path.join(outDir, 'index.html');

      if (!fs.existsSync(indexHtmlPath)) {
        throw new Error(`Expected GAS Vite output at ${indexHtmlPath}`);
      }

      let html = fs.readFileSync(indexHtmlPath, 'utf8');

      // Inline emitted stylesheet tags
      html = html.replace(
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
        (fullMatch, href: string) => {
          if (/^https?:\/\//i.test(href) || href.startsWith('data:')) {
            return fullMatch;
          }
          const clean = href.replace(/^\.?\//, '');
          const cssPath = path.join(distDir, clean);
          if (!fs.existsSync(cssPath)) return fullMatch;
          const css = fs.readFileSync(cssPath, 'utf8').replace(/<\/style/gi, '<\\/style');
          return `<style>${css}</style>`;
        }
      );

      // Inline emitted module/classic script tags (handle callback replacements so $ patterns stay intact)
      html = html.replace(
        /<script\b([^>]*)src=["']([^"']+)["']([^>]*)><\/script>/gi,
        (fullMatch, beforeAttrs: string, src: string, afterAttrs: string) => {
          if (/^https?:\/\//i.test(src) || src.startsWith('data:')) {
            return fullMatch;
          }
          const clean = src.replace(/^\.?\//, '');
          const jsPath = path.join(distDir, clean);
          if (!fs.existsSync(jsPath)) return fullMatch;
          const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
          const attrs = `${beforeAttrs} ${afterAttrs}`.replace(/\bcrossorigin(?:=["'][^"']*["'])?/gi, '').trim();
          const openTag = attrs ? `<script ${attrs}>` : '<script>';
          return `${openTag}\n${js}\n</script>`;
        }
      );

      // Remove modulepreload links pointing to inlined assets
      html = html.replace(/<link\b[^>]*rel=["']modulepreload["'][^>]*href=["']\.?\/?assets\/[^"']+["'][^>]*>\s*/gi, '');

      // Inline local favicon.svg as Base64 data URL so no external /favicon.svg request fails on GAS
      const faviconPath = path.resolve(__dirname, 'public', 'favicon.svg');
      if (fs.existsSync(faviconPath)) {
        const faviconB64 = fs.readFileSync(faviconPath).toString('base64');
        const dataUri = `data:image/svg+xml;base64,${faviconB64}`;
        html = html.replace(/href=["']\.?\/?favicon\.svg["']/gi, () => `href="${dataUri}"`);
      }

      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(outHtmlPath, html, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), inlineGasSingleFilePlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    outDir: 'dist-gas',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
