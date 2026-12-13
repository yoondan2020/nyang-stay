import { supabase } from '../../lib/supabase';
import type { CatType, SeatAssignment } from '../../types';

type JoinRoomRow = { joined_room_id: number; joined_seat_no: number };

// 고른 고양이를 프로필에 저장한 뒤 자리 배정
// 배정 결과는 서버가 정하므로 화면에서 미리 보여줄 것이 없음 → 호출하는 쪽은 로딩 표시
export async function enterRoom(userId: string, catType: CatType): Promise<SeatAssignment> {
  if (!supabase) throw new Error('Supabase 연결 정보가 없습니다.');

  const profile = await supabase
    .from('profiles')
    .upsert({ id: userId, cat_type: catType, updated_at: new Date().toISOString() });
  if (profile.error) throw profile.error;

  const joined = await supabase.rpc('join_room');
  if (joined.error) throw joined.error;

  const row = (joined.data as JoinRoomRow[] | null)?.[0];
  if (!row) throw new Error('자리를 배정받지 못했습니다.');
  return { roomId: row.joined_room_id, seatNo: row.joined_seat_no };
}
