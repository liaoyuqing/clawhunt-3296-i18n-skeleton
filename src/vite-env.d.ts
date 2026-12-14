/// <reference types="vite/client" />

interface Window {
  __APP_BOOT__?: {
    user?: {
      language?: string;
    };
  };
}
