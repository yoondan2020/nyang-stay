# 커밋 규칙과 코딩 컨벤션

> 2026-12-11 작성. 혼자 하는 프로젝트라도 규칙이 있으면 나중에 기록을 다시 볼 때, 그리고 포트폴리오로 보여줄 때 훨씬 읽기 쉽다.
> 처음부터 완벽하게 지키려 하기보다, 어긋난 걸 발견하면 그때 맞추는 정도로 쓴다. 규칙을 바꾸면 이 문서도 같이 고친다.

## 1. 커밋 규칙

### 1-1. 메시지 형식

```
타입(범위): 무엇을 했는지 한 줄 요약

- (선택) 왜 이렇게 했는지
- (선택) 무엇을 확인했는지
```

- **타입과 범위는 영어**, **요약과 본문은 한국어**로 쓴다.
- 요약은 50자 안쪽, 끝에 마침표를 찍지 않는다.
- 요약과 본문은 모두 **개조식**으로 쓴다. "~한다/~했다" 같은 문장 대신 **"~ 추가", "~ 수정", "~ 방지"처럼 명사형**으로 끝낸다.
- 본문은 `- `로 시작하는 목록으로 쓴다.
- 본문에는 "무엇을"보다 **"왜"**를 쓴다. 코드를 보면 무엇을 했는지는 알 수 있지만, 왜 그랬는지는 남겨두지 않으면 잊어버린다.
- 관련 기능이 있으면 본문 마지막 줄에 기능 ID를 적는다 (예: `관련: F-03`).

### 1-2. 타입

| 타입 | 언제 쓰나 | 예 |
| --- | --- | --- |
| `feat` | 새 기능 | `feat(seat): 입장 시 빈 좌석 자동 배정 추가` |
| `fix` | 버그 수정 | `fix(timer): 백그라운드 탭에서 타이머가 늦게 가는 문제 수정` |
| `perf` | 성능 개선 | `perf(render): 타이머 갱신을 rAF 루프 하나로 묶음` |
| `refactor` | 동작은 그대로, 코드 구조만 정리 | `refactor(presence): 채널 구독 코드를 훅으로 분리` |
| `test` | 테스트·실험 스크립트 추가나 수정 | `test(db): join_room 동시 호출 50개 테스트 추가` |
| `docs` | 문서만 바꿈 | `docs: 벤치마크 측정 결과 정리` |
| `style` | 줄바꿈, 따옴표 등 모양만 바꿈 (동작 변화 없음) | `style: prettier 적용` |
| `chore` | 설정, 패키지 설치 등 기타 | `chore: supabase-js 설치` |

### 1-3. 범위 (괄호 안)

이 프로젝트에서 쓸 범위 목록이다. 애매하면 생략해도 된다.

| 범위 | 대상 | 관련 기능 |
| --- | --- | --- |
| `auth` | 익명 로그인, 세션 | F-01 |
| `cat` | 고양이 선택, 고양이 그림·자세 | F-02 |
| `room` | 방 화면, 방 배정 | F-03 |
| `seat` | 좌석 배정·정리 | F-03, F-07 |
| `presence` | 실시간 접속자, Presence 채널 | F-04 |
| `timer` | 공부/휴식 상태, 머리 위 타이머, 시계 보정 | F-05 |
| `bench` | 벤치마크 씬, 성능 측정 | F-08 |
| `render` | 렌더링 방식 (DOM/CSS, Canvas) | F-05, F-08 |
| `db` | 테이블, DB 함수, RLS, 마이그레이션 | — |

### 1-4. 커밋 단위

- **한 커밋에는 한 가지 일만** 담는다. "좌석 배정 추가 + 타이머 버그 수정"은 커밋 두 개로 나눈다.
- 커밋할 때마다 **앱이 실행되는 상태**를 유지한다. 깨진 상태로 커밋해야 한다면 요약 앞에 `WIP`를 붙인다 (예: `feat(timer): WIP 상태 전환 낙관적 UI`).
- `.env.local` 같은 비밀값 파일은 절대 커밋하지 않는다 (4-4 참고).

### 1-5. 예시

```
feat(seat): 사람 많은 방부터 좌석 배정하는 join_room 함수 추가

- 방을 사람 수 순서로 돌면서 FOR UPDATE SKIP LOCKED로 빈 좌석 확보
- 한 방에서 못 잡으면 다음 방으로 넘어감 (빈자리가 있는데 새 방이 생기는 일 방지)

관련: F-03
```

```
perf(render): 고양이 타이머를 state 대신 DOM 직접 갱신으로 변경

- 300마리에서 p95 프레임 시간 41ms → 12ms
- 측정 조건과 결과는 docs/perf-report.md 참고

관련: F-08
```

## 2. 브랜치 규칙

혼자 하는 프로젝트라 단순하게 간다.

- `main`: 항상 실행되는 상태. 배포는 `main`에서 한다.
- 작업은 브랜치를 따서 하고, 끝나면 `main`에 합친다.

| 브랜치 이름 | 용도 | 예 |
| --- | --- | --- |
| `feat/기능ID-짧은-설명` | 기능 개발 | `feat/F-03-join-room` |
| `fix/짧은-설명` | 버그 수정 | `fix/timer-background-tab` |
| `exp/짧은-설명` | 실험 (결과에 따라 합치거나 버림) | `exp/pixi-bitmaptext` |

- 브랜치 이름은 **영어 소문자와 하이픈**만 쓴다.
- 실험 브랜치(`exp/`)는 합치지 않더라도 바로 지우지 말고 측정이 끝날 때까지 둔다. 결과는 문서에 남긴다.

## 3. 폴더 구조

```
냥스테이/
├── docs/                    기획·학습·측정 문서
├── supabase/
│   └── migrations/          DB 변경 SQL (테이블, 함수, RLS)
├── scripts/                 동시성 테스트 같은 개발용 스크립트
└── src/
    ├── main.tsx             시작점
    ├── App.tsx              화면 전환 (캐릭터 선택 ↔ 방 ↔ 벤치마크)
    ├── lib/
    │   ├── supabase.ts      Supabase 클라이언트 (하나만 만든다)
    │   └── clock.ts         서버 시각 보정
    ├── features/            기능별 폴더
    │   ├── auth/
    │   ├── cat-select/      S-01 캐릭터 선택
    │   ├── room/            S-02 방 화면, 좌석
    │   ├── presence/
    │   ├── timer/
    │   └── bench/           S-99 벤치마크 씬
    ├── assets/
    │   ├── cats/            고양이 그림 SVG (4종 × 공부 3 + 휴식 1)
    │   └── room/            방 배경 SVG
    ├── components/          여러 기능에서 같이 쓰는 컴포넌트
    ├── hooks/               여러 기능에서 같이 쓰는 훅
    ├── constants.ts         좌석 수, 하트비트 간격 같은 고정값
    └── types.ts             여러 곳에서 쓰는 타입
```

- 고양이 그림은 `public/`이 아니라 `src/assets/cats/`에 두고 SVG 내용을 화면에 그대로 넣는다. `<img>`로 넣으면 꼬리·고개 애니메이션 CSS가 그림 안쪽에 닿지 않기 때문이다.
- 한 기능에서만 쓰는 컴포넌트·훅은 그 기능 폴더 안에 둔다. 두 곳 이상에서 쓰게 되면 `components/`나 `hooks/`로 옮긴다.

## 4. 코딩 컨벤션

### 4-1. 이름 짓기

| 대상 | 규칙 | 예 |
| --- | --- | --- |
| 컴포넌트, 컴포넌트 파일 | PascalCase | `CatSprite.tsx`, `SeatGrid.tsx` |
| 훅 | `use`로 시작하는 camelCase | `useRoomPresence.ts`, `useElapsedTime.ts` |
| 그 밖의 파일, 변수, 함수 | camelCase | `clock.ts`, `formatElapsed()` |
| 고정값 | UPPER_SNAKE_CASE | `SEAT_COUNT = 6`, `HEARTBEAT_INTERVAL_MS = 30_000` |
| 타입 | PascalCase | `CatType`, `SeatPresence` |
| 참/거짓 값 | `is`, `has`, `can`으로 시작 | `isStudying`, `hasSeat` |
| DB 테이블·컬럼 | snake_case | `seats`, `last_seen_at` |
| DB 함수 | 동사_명사 snake_case | `join_room`, `move_seat`, `leave_room`, `touch_heartbeat` |

- **시간·크기 값에는 단위를 이름에 붙인다** (`_MS`, `Ms`, `Px`). `30000`이 밀리초인지 초인지 헷갈리지 않게 하기 위해서다.
- 줄임말은 쓰지 않는다. `btn` 대신 `button`, `ts` 대신 `timestamp`.

### 4-2. TypeScript

- `tsconfig`의 `strict`를 켠다.
- `any`는 쓰지 않는다. 정말 모르면 `unknown`을 쓰고 확인한 뒤 좁힌다.
- 타입 정의는 `type`으로 통일한다 (`interface`와 섞지 않기).
- 상태처럼 정해진 값만 오는 것은 문자열 합집합 타입으로 쓴다.

```ts
type StudyStatus = 'studying' | 'resting';
type CatType = 'cheese' | 'mackerel' | 'calico' | 'white'; // 실제 이름은 그림이 정해지면 바꾼다
```

- Presence에 싣는 데이터는 타입 하나로 정해두고 모든 곳에서 그 타입을 쓴다.

```ts
type SeatPresence = {
  user_id: string;
  cat_type: CatType;
  seat_no: number;
  status: StudyStatus;
  status_since: string; // 서버 시각 기준 ISO 문자열
  studied_before_ms: number; // 이번 공부 구간 전까지 쌓인 공부 시간
  pose: StudyPose; // 공부 중 자세 (모든 화면에서 같게)
};
```

### 4-3. React

- 함수 컴포넌트만 쓴다. **파일 하나에 컴포넌트 하나.**
- props 타입 이름은 `컴포넌트이름Props`로 한다 (`CatSpriteProps`).
- `useEffect`에서 구독·타이머를 시작했으면 **반드시 정리 함수에서 해제**한다 (채널 구독 해제, `clearInterval`, `cancelAnimationFrame`). 안 하면 화면을 나갔다 들어올 때마다 구독이 쌓인다.
- 상태는 세 종류로 나눠서 생각하고, 섞지 않는다.

| 종류 | 무엇 | 어디서 오나 |
| --- | --- | --- |
| 서버 상태 | 내 좌석 확정 결과 | DB 함수 응답 |
| 실시간 상태 | 같은 방 고양이들, 상태, `status_since` | Presence |
| 화면 상태 | 누른 직후 먼저 보여주는 상태, 로딩 중 여부 | 컴포넌트 안 |

- **타이머 규칙:** 고양이마다 타이머 숫자를 매초 `setState`로 바꾸지 않는다. 처음엔 간단하게 만들고, 바꾸는 방법은 [학습 계획 1-2 타이머 함정](04-learning-plan.md)에서 실험하며 정한다. 바꾼 이유와 측정 결과는 커밋 본문과 측정 문서에 남긴다.

### 4-4. Supabase

- Supabase 클라이언트는 `src/lib/supabase.ts`에서 **하나만** 만들고 가져다 쓴다.
- **좌석은 DB 함수로만 바꾼다.** 프론트에서 `seats` 테이블을 직접 `update`하지 않는다 (RLS로도 막는다).
- 테이블·함수·RLS를 바꿀 때는 Supabase 대시보드에서 손으로 고치지 않고 **`supabase/migrations/`에 SQL 파일로 남긴다.** 그래야 무엇을 언제 바꿨는지 기록이 남고 다시 만들 수 있다.
- 환경 변수:
  - `.env.local`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 넣는다. 이 파일은 `.gitignore`에 넣어 **커밋하지 않는다.**
  - 대신 값이 빈 `.env.example`을 커밋해서 어떤 값이 필요한지 알 수 있게 한다.
  - `service_role` 키는 모든 권한을 가진 키라서 **프론트 코드나 `.env.local`에 절대 넣지 않는다.**

### 4-5. 모양 (포매팅)

- 모양은 사람이 정하지 않고 도구에 맡긴다: **Prettier**(모양 맞추기) + **oxlint**(실수 잡기, Vite 템플릿 기본 도구로 ESLint와 같은 역할).
- 커밋 전에 `npm run format`, `npm run lint`, `npm run build`가 통과하는지 확인한다.
- Prettier 설정: 들여쓰기 2칸, 작은따옴표, 세미콜론 사용, 한 줄 최대 100자.
- 저장할 때 자동으로 Prettier가 돌게 에디터를 설정한다.

### 4-6. 주석

- 주석은 개조식 한국어로 쓴다.
- **"무엇을"이 아니라 "왜"를** 쓴다. 코드만 봐도 아는 내용은 쓰지 않는다.

```ts
// 나쁨: 30초마다 하트비트를 보냄
// 좋음: 2분간 하트비트 없으면 좌석 정리 대상 → 여유 있게 30초 간격
```

- 여러 줄이면 한 줄에 한 가지씩 쓴다.

```ts
// 개발 모드 StrictMode에서 useEffect 두 번 실행
// → 익명 사용자 두 명 생성 방지를 위해 진행 중인 요청을 하나로 묶음
```

- 임시로 남겨두는 것은 `TODO:`로 시작하고 이유를 적는다 (`// TODO: Canvas 전환 후 이 DOM 갱신 코드 삭제`).

## 5. 측정과 실험 기록

깊게 파는 두 가지가 이 프로젝트의 핵심이라, 측정 결과를 남기는 규칙을 따로 둔다.

- 측정 결과는 `docs/perf-report.md`(렌더링), `docs/realtime-design.md`(실시간)에 쌓는다.
- 측정마다 **환경**을 같이 적는다: 기기, 브라우저와 버전, CPU 쓰로틀링 배율, 고양이 수, 측정 시간, 반복 횟수.
- 숫자는 평균만 쓰지 않고 **p95**도 같이 쓴다.
- 측정 결과로 코드를 바꿨다면 커밋 본문에 **전후 숫자**를 적는다 (1-5 예시 참고).
- 공부한 내용은 [학습 계획](04-learning-plan.md) 맨 아래 "학습 기록" 표에 쌓는다.

## 6. 문서 규칙

- 결정이 바뀌면 [MVP 범위](01-mvp-scope.md)의 **결정 표**를 고치고, [README](../README.md)의 **변경 이력**에 한 줄 남긴다.
- 기능 동작이 바뀌면 [기능 명세서](03-feature-spec.md)를 같이 고친다. 코드와 문서가 다르면 둘 중 맞는 쪽으로 맞춘다.
- 문서만 바꾼 커밋은 `docs:` 타입을 쓴다.
