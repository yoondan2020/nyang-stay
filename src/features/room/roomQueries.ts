import { supabase } from '../../lib/supabase';
import type { CatType, SeatAssignment } from '../../types';

function requireClient() {
  if (!supabase) throw new Error('Supabase 연결 정보가 없습니다.');
  return supabase;
}

// 새로고침·다른 탭으로 다시 들어왔을 때 고르기 화면을 건너뛰기 위해 사용
export async function fetchMyEntry(
  userId: string,
): Promise<{ catType: CatType | null; seat: SeatAssignment | null }> {
  const client = requireClient();
  const [profile, seat] = await Promise.all([
    client.from('profiles').select('cat_type').eq('id', userId).maybeSingle(),
    client.from('seats').select('room_id, seat_no').eq('user_id', userId).maybeSingle(),
  ]);
  if (profile.error) throw profile.error;
  if (seat.error) throw seat.error;

  const catType = (profile.data as { cat_type: CatType } | null)?.cat_type ?? null;
  const seatRow = seat.data as { room_id: number; seat_no: number } | null;
  return {
    catType,
    seat: seatRow ? { roomId: seatRow.room_id, seatNo: seatRow.seat_no } : null,
  };
}

export async function leaveRoom(): Promise<void> {
  const result = await requireClient().rpc('leave_room');
  if (result.error) throw result.error;
}
