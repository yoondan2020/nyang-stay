# 고양이들이 어떻게 움직이지?
2026.12.13

---

### 1. 고양이 그림은 사진이 아니라 "부품 조립"이다.

- png는 점들이 찍힌 한 장짜리라 일부만 움직일 수 없지만, svg는 도형을 적어둔 글. 그래서 부품마다 이름을 적어둘 수 있다.

- /src/assets/cats/calico_study_hold.svg를 살펴보면 다음과 같은 태그를 볼 수 있다.

- ``` <g class="tail tail-hold"> ```

### 2. CSS가 이름표를 보고 움직인다.

```css
/* index.css */

.cat {
  transform-origin: 50% 92%;
  animation: breathe 3.4s ease-in-out infinite;
  animation-delay: var(--d, 0s);
}

.cat .tail {
  transform-box: fill-box;
  transform-origin: 0% 100%;
  animation: wag 1.8s ease-in-out infinite;
  animation-delay: var(--d, 0s);
}
```

- .cat → 고양이 전체를 3.4초마다 위아래로 살짝 늘였다 줄인다 (숨쉬기)
- .cat .tail → 꼬리를 1.8초마다 끝점을 기준으로 좌우로 돌린다 (꼬리 흔들기)


```css
/* index.css */

@keyframes wag {          /* 대본 이름: wag */
  0%, 100% {              /* 시작과 끝 장면 */
    transform: rotate(-7deg);   /* 왼쪽으로 7도 */
  }
  50% {                   /* 딱 중간 장면 */
    transform: rotate(9deg);    /* 오른쪽으로 9도 */
  }
}
```

- @keyframes: "처음엔 이 모습, 중간엔 이 모습"을 적은 애니메이션 대본
   
    - %는 시간: 0%는 시작, 50%는 중간, 100%는 끝
    - 0%, 100%를 같은 모습으로 둔 이유: 끝 장면이 시작 장면과 같아서, 반복할 때 툭 끊기지 않고 이어짐
    - 대본만으로 움직이지 않고, 배우에게 붙여야 함.
        ``` .cat .tail { animation: wag 1.8s ease-in-out infinite; } ```

### 3. 고양이마다 어떻게 따로 움직일까?

- 대본은 모든 고양이가 같기 때문에 그냥 두면 군무처럼 똑같이 움직이게 됨.

```tsx
 {/* 고양이마다 숨쉬기 박자를 어긋나게 */}
        <CatSprite catType={catType} pose={pose} 
            animationDelaySeconds={(seatNo * 0.77) % 3} />
```

- 따라서 좌석 마다 시작 시간을 다르게 줌.
- CatSprite.tsx에서 --d: -0.77s처럼 음수로 바꿔서 넣음

  - 0번 자리: 0초
  - 1번 자리: 0.77초
  - 2번 자리: 1.54초
  - …

- 음수로 넣어서 "기다렸다 시작"이 아니라 "이미 몇 초 진행된 상태로 시작"하게 함. 

![회색 고양이 애니메이션 타임라인](assets/cat-animation-1.webp)
![삼색이 애니메이션 타임라인](assets/cat-animation-2.webp)
- breathe 줄의 물결 꼭대기 위치가 서로 다름

### 4. 직접 확인한 것

- Safari 개발자 도구에서 `<svg class="cat">`에 `--d: -2.31s`가 들어간 것 확인
- 애니메이션 패널에서 두 고양이의 breathe 물결 위치가 다른 것 확인 (위 사진)
- 처음엔 꼬리가 안 보였음 → 자세마다 움직이는 부품이 다르다는 걸 알게 됨
  - study_lie·study_hold: 꼬리 / study_perch: 고개·물음표 / rest: zZ
- AI 설명에서 "study_hold는 움직이는 부품 없음"이라고 했지만,
  직접 보니 `tail tail-hold`가 있었음 → 설명이 틀린 걸 직접 잡음

