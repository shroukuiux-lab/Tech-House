import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  withHashLocation,
  withInMemoryScrolling,
  withNavigationErrorHandler,
} from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withHashLocation(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
      }),
      withNavigationErrorHandler((navigationError) => {
        if (typeof window === 'undefined') return;
        const rawError = navigationError.error;
        const msg = rawError instanceof Error ? rawError.message : String(rawError ?? '');
        const isChunkError =
          msg.includes('Failed to fetch dynamically imported module') ||
          msg.includes('Importing a module script failed') ||
          msg.includes('Loading chunk') ||
          msg.includes('error loading dynamically imported module');
        if (!isChunkError) return;

        try {
          const key = 'th_chunk_reload_at';
          const now = Date.now();
          const last = Number(window.sessionStorage.getItem(key) ?? '0');
          if (now - last <= 5000) return;
          window.sessionStorage.setItem(key, String(now));
        } catch {
          // Ignore storage access errors and proceed with reload
        }

        const targetUrl = navigationError.url;
        if (targetUrl) {
          window.location.hash = targetUrl.startsWith('/') ? `#${targetUrl}` : `#/${targetUrl}`;
        }
        window.location.reload();
      }),
    ),
  ],
};
