// Supabase 응답 에러(PostgrestError)는 Error를 상속하지 않는 일반 객체
// → message 필드를 직접 꺼냄
export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message } = error as { message: unknown };
    if (typeof message === 'string') return message;
  }
  return String(error);
}
