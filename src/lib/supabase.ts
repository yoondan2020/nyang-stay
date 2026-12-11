import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 앱 전체에서 이 클라이언트 하나만 사용 (docs/05-conventions.md 4-4)
// .env.local 없을 때 하얀 화면 대신 안내 표시를 위해 에러 대신 null
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
