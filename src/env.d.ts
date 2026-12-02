interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_SITE_URL: string;
  readonly VITE_MAX_UPLOAD_MB: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
