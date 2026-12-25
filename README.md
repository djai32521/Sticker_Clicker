# 스티커 클리커 (Sticker Clicker)

> 프레스를 두드려 다이컷 스티커를 뽑고, 3D 물건에 붙여 수입을 늘리는 클리커 게임
> 텀블러에서 시작해 노트북, 스케이트보드, 캐리어를 거쳐 캠핑카까지 의뢰 다섯 개를 끝내면 완성입니다.

**🔗 바로 플레이:** https://djai32521.github.io/Sticker_Clicker/
**🧪 데모 모드(API 키 없이 AI 화면까지):** https://djai32521.github.io/Sticker_Clicker/?demo

![게임 화면](docs/play_ko.png)

## 주요 기능

| 기능 | 설명 |
|---|---|
| 두드려 뽑기 | 프레스를 누르면 종이 위 그림이 차오르고 스티커가 나옵니다. 빠르게 두드리면 8초 동안 3배가 되는 피버 |
| 3D 물건 5종 | 텀블러, 노트북, 스케이트보드, 캐리어, 캠핑카. 곡면을 따라 붙고, 돌리고, 다시 뗄 수 있습니다 |
| 붙이는 요령 | 가려진 만큼 수입이 줄고, 같은 종류가 이웃하면 한 장당 25%씩 최대 75% 늘어납니다 |
| 별 세 개 의뢰 | 덮은 넓이, 원하는 종류의 장수, 겹치지 않기. 다섯 의뢰에 별 15개와 최고 기록 |
| 강화와 칼틀 | 손힘, 자동 프레스, 잉크, 특수 필름, 큰 칼날을 사고, 칼틀로 나올 종류를 고릅니다 |
| 도감 96칸 | 직접 그린 도안 24종 × 기본·글리터·홀로그램·금박 |
| 자유 꾸미기 | 모든 도안과 필름을 바로 쓰는 덤 모드 |
| Gemini (선택) | 말로 도안 만들기, 새 의뢰 받기, 출고 사진 한 줄 평 |

진행 상황은 자동으로 저장되어 이어서 할 수 있습니다. `?demo`의 AI 답변은 실시간 생성이 아니라 **사전 준비된 예시**입니다.

## 조작

- **마우스·터치:** 프레스를 누르고, 아래 스티커를 고른 뒤 물건을 누르면 붙습니다. 스티커를 물건 위로 끌어다 놓아도 됩니다. 물건을 끌거나 ◀ ▶ 버튼을 누르고 있으면 돌아가고, ⟳는 스티커를 돌립니다. 붙인 스티커를 누르면 뗄 수 있습니다.
- **키보드:** Space 프레스, ← → 물건 회전, R 스티커 회전, Esc 선택 취소. 모두 화면 버튼으로도 됩니다.

## Gemini 연결

게임은 키 없이 끝까지 할 수 있습니다. AI 기능은 [Google AI Studio](https://aistudio.google.com/apikey)에서 만든 키를 **API 키** 버튼에 넣으면 켜집니다. 기본 모델은 `gemini-4-neon`이고 `gemini-4-carbon`, `gemini-helium`, 직접 입력을 고를 수 있습니다. 키는 브라우저의 localStorage에만 저장됩니다.

## 핵심 코드: 보이는 넓이 세기

물건 표면에 점 900개를 고르게 뿌려 두고, 점마다 맨 위에 있는 스티커를 찾습니다. 스티커 모양은 32×32 마스크로 비교하므로 별이나 번개처럼 들쭉날쭉한 그림도 실제 모양대로 셉니다.

```js
T.placed.forEach((s, j) => T.pts.forEach((q, i) => {
  if (inside(s, q.p, q.n)) { tot[j]++; own[i] = j; }   // 나중에 붙인 것이 위
}));
// 덮은 비율 = own이 있는 점 / 전체,  보이는 비율 = 내가 맨 위인 점 / 내가 덮은 점
```

## 로컬 실행

```bash
git clone https://github.com/djai32521/Sticker_Clicker.git
cd Sticker_Clicker
npx serve .
```

## 파일 구조

```
index.html    화면 구조, SEO 메타, three.js 0.170.0 importmap
stickers.js   도안 24종, 다이컷 테두리, 필름 효과, AI 도안 그리기
objects.js    3D 물건 5종, 표면 표본점
scene.js      렌더러, 데칼, 덮은 비율 계산
app.js        게임 규칙, 입력, 저장, Gemini 호출
core.js       한/영 문구, API 키 대화상자, 효과음
i18n.js       한국어/영어 문구, 데모용 준비 응답
```

## 라이선스

MIT

---

### English

**Sticker Clicker** is a clicker game: tap the press to pop out die-cut stickers, stick them on five 3D objects from a tumbler to a camper van, and grow your income. Covered-up stickers earn less, same-set neighbours earn more, and each order has three stars. Works on touch and desktop, with an album of 96 films, auto-save and a free decorating mode. Optional Gemini features (your own key) design a sticker from words, write a new order and review your photo. In `?demo`, AI replies are pre-made examples. Korean by default, `?lang=en` for English.
