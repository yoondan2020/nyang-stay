import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 앱 전체에서 이 클라이언트 하나만 쓴다 (docs/05-conventions.md 4-4).
// .env.local이 없을 때 앱이 하얀 화면으로 죽지 않고 안내를 띄우도록, 여기서는 에러를 던지지 않고 null로 둔다.
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
