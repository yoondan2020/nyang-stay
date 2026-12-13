import type { RealtimeChannel } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { SeatPresence } from '../../types';

export type PresenceConnection = 'connecting' | 'joined' | 'offline';

// 같은 사람이 탭을 여러 개 열면 한 키(user_id)에 데이터가 여러 개 → 가장 최근에 상태를 바꾼 것 하나만
function pickLatest(metas: SeatPresence[]): SeatPresence {
  return metas.reduce((latest, meta) => (meta.status_since > latest.status_since ? meta : latest));
}

// 방 단위 채널(room:{id})에 내 상태를 싣고, 같은 방 고양이 목록을 받음
// 화면은 이 목록을 보고 그림 (DB를 계속 지켜보지 않음, docs/03-feature-spec.md F-04)
export function useRoomPresence(roomId: number, userId: string, initial: SeatPresence) {
  const [cats, setCats] = useState<SeatPresence[]>([]);
  const [connection, setConnection] = useState<PresenceConnection>('connecting');
  const channelRef = useRef<RealtimeChannel | null>(null);
  const isJoinedRef = useRef(false);
  // 재연결 때 다시 실을 내 최신 상태
  const latestRef = useRef(initial);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    // Presence 키를 사용자 번호로 → 같은 사람의 여러 탭이 고양이 한 마리로 묶임
    const channel = client.channel(`room:${roomId}`, { config: { presence: { key: userId } } });
    channelRef.current = channel;

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<SeatPresence>();
        setCats(Object.values(state).map((metas) => pickLatest(metas)));
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          isJoinedRef.current = true;
          setConnection('joined');
          // 처음 들어올 때와 끊겼다 다시 붙을 때 모두 내 최신 상태를 다시 실음
          void channel.track(latestRef.current);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          isJoinedRef.current = false;
          setConnection('offline');
        }
      });

    // 화면을 떠나면 채널 정리 → 다른 사람 화면에서 내 고양이가 사라짐
    return () => {
      channelRef.current = null;
      isJoinedRef.current = false;
      void client.removeChannel(channel);
    };
  }, [roomId, userId]);

  // 성공 여부를 돌려줌 → 실패하면 부르는 쪽에서 화면을 되돌림 (롤백)
  const track = useCallback(async (next: SeatPresence): Promise<boolean> => {
    latestRef.current = next;
    const channel = channelRef.current;
    // 아직 연결 전이면 연결되는 순간 latestRef가 실리므로 성공으로 봄
    if (!channel || !isJoinedRef.current) return true;
    try {
      return (await channel.track(next)) === 'ok';
    } catch {
      return false;
    }
  }, []);

  return { cats, connection, track };
}
