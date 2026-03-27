/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API 서버 베이스 URL (예: http://localhost:5000). `/todos` 는 코드에서 붙입니다. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
