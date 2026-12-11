/// <reference types="vite/client" />

// Vite 환경 변수 타입
// 기존 타입에 덧붙이는(병합) 방식이라 컨벤션(type 통일)의 예외로 interface 사용
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
