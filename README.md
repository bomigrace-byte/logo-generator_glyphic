<p align="center">
  <img src="public/favicon.svg" width="60" height="60" alt="Glyphic 마크" />
</p>

<h1 align="center">Glyphic</h1>

<p align="center">
  <strong>이름 두 개로, 브랜드 하나를.</strong><br/>
  아이디어명과 브랜드명만 넣으면 로고 마크 3방향, 컬러 팔레트, 폰트 조합, 타입 스케일을<br/>
  한 번에 만들어 주는 브랜드 아이덴티티 스튜디오입니다.
</p>

<p align="center">
  <a href="https://glyphic-logo.web.app"><strong>라이브 사이트 →</strong></a>
  &nbsp;·&nbsp;
  <a href="https://glyphic-logo.web.app/about">프로젝트 소개</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/bomigrace-byte/logo-generator_glyphic/actions">자동배포</a>
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-141414?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-141414?logo=typescript&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-141414?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-141414?logo=tailwindcss&logoColor=white" />
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-43_tests-141414?logo=vitest&logoColor=white" />
  <img alt="Firebase Hosting" src="https://img.shields.io/badge/Firebase-Hosting-141414?logo=firebase&logoColor=white" />
</p>

<p align="center">
  <img alt="GitHub Actions" src="https://github.com/bomigrace-byte/logo-generator_glyphic/actions/workflows/firebase-hosting-merge.yml/badge.svg" />
</p>

<p align="center">
  <img src="docs/studio-results.png" alt="Glyphic 스튜디오 결과 화면 — 아이디어명 '골목 빵집', 브랜드명 '아침'" width="100%" />
</p>

<p align="center">
  <sub>아이디어명과 브랜드명을 넣으면 세 방향의 마크·팔레트·타입이 한 번에 나옵니다. 위 화면은 <code>골목 빵집 / 아침</code>으로 생성한 결과입니다.</sub>
</p>

---

## 무엇을 만드는가

브랜드 하나를 시작할 때 필요한 세 가지를 한 화면에서 끝냅니다. 세 방향은 서로 다른 조판
규칙을 쓰기 때문에, 마음에 드는 쪽을 고르는 일부터가 결과물의 일부입니다.

| | | |
|:--|:--|:--|
| **로고 마크 3방향** | **컬러 팔레트** | **타이포그래피** |
| 같은 아이디어에서 서로 다른 소재로 세 번 뽑습니다. 모노그램·아치·일러스트처럼 조판 규칙이 다른 마크가 한 세트로 나오고, 가로·세로·심볼 락업까지 같은 규칙으로 정렬됩니다. | 10계열 × 10톤, 100종 팔레트에서 잉크·프라이머리·강조 3색 예산을 지켜 고릅니다. 종이 대비가 모자란 톤은 밝기를 자동으로 밀어내 글자가 읽히게 만듭니다. | 라틴 21 · 한글 14 페어링과 타입 스케일을 제안하고, 이 컴퓨터에 실제로 설치된 서체까지 목록에 넣습니다. 워드마크 폭은 커닝을 포함해 측정한 뒤 캔버스에 맞춥니다. |

숫자로 보면 — 마크 **18종**, 픽토그램 **54종**, 일러스트 씬 **180종**, 팔레트 **100종**,
페어링 **35종**.

## 어떻게 만들어지는가

1. **이름 두 개** — 아이디어명은 무엇을 그릴지, 브랜드명은 무엇이라 부를지를 정합니다.
   아이디어명이 비면 브랜드명에서 소재를 찾고, 그것도 없으면 브랜드 글자로 모노그램을 만듭니다.
2. **시드 하나** — 두 이름을 FNV-1a 해시로 접어 시드를 만듭니다. 같은 이름과 같은 시드에서는
   언제나 같은 결과가 나오므로, 결과는 저장하지 않아도 링크 하나로 되살아납니다.
3. **세 방향** — 하나의 시드에서 마크·팔레트·폰트를 각각 파생시켜 A/B/C를 만듭니다. 방향별로
   다시 뽑아도 다른 방향은 흔들리지 않도록 리롤 시드를 스트림으로 분리했습니다.
4. **내보내기** — SVG 락업, 투명 PNG, 파비콘 세트, 그리고 보이는 화면 그대로를 재현하는
   공유 링크까지. 파일은 서버를 거치지 않고 브라우저에서 직접 인코딩합니다.

## 설계 원칙

- **결정적 생성** — 계정도 데이터베이스도 없습니다. 이름과 시드만 있으면 결과가 그대로
  재현되고, 최근 결과도 링크 하나로만 남깁니다.
- **브라우저에서 끝난다** — 마크 조판, 색 변환, PNG·ICO 인코딩까지 클라이언트에서 계산합니다.
  외부 API 키가 필요 없고, 생성이 네트워크에 막히지 않습니다.
- **이름이 그림을 정한다** — 업종 사전 69종과 한·영 키워드 1,000여 개가 아이디어명에서 소재를
  읽습니다. 어떤 결과도 이름과 무관한 추상 도형으로 시작하지 않습니다.
- **읽고 쓸 수 있게** — 면을 먼저 채우는 조판, 3색 예산, 대비 검사, 그리고 키보드로 닿는 모든
  조작과 건너뛰기 링크. 화면과 내려받는 파일이 같은 그림이 되도록 색을 실제로 치환합니다.

## 내보내기

| 형식 | 내용 |
|:--|:--|
| **SVG 락업** | 컬러 · 1색 · 반전, 가로/세로/심볼 |
| **투명 PNG** | 512px, 종이색 카운터가 흰 덩어리가 아니라 진짜 구멍 |
| **파비콘 세트** | ICO 16·32·48 + apple-touch-icon 180 |
| **공유 링크** | 세 방향과 방향별 리롤까지 그대로 재현 |

<p align="center">
  <img src="docs/studio-exports.png" alt="가로·세로·심볼 락업, 팔레트, 타입 스케일 패널" width="100%" />
</p>

<p align="center">
  <sub>가로·세로·심볼 락업(컬러·1색·반전), 3색 예산으로 고른 팔레트, 그리고 타입 스케일까지 한 화면에서 확인하고 내려받습니다.</sub>
</p>

파일명은 `아침-icon-512.png`, `아침-favicon.ico`, `아침-apple-touch-icon.png`,
`아침-가로-mono.svg`처럼 브랜드명을 따릅니다.

## 실행

```sh
bun install
bun run dev        # http://127.0.0.1:5188 (Vite + the Worker in workerd)
bun run build      # dist/client (assets) + dist/glyphic/index.js (Worker)
bun run typecheck
bun run test       # Vitest: 생성 엔진·공유 링크·내보내기·히스토리
```

폰트는 Google Fonts와 Pretendard CDN에서 비동기로 불러옵니다. CDN이 느리거나 막혀도 화면은
시스템 폰트로 즉시 뜨고, 내려받은 SVG에는 폰트 파일 대신 폰트 이름만 담깁니다.

## 배포

Firebase Hosting에 정적 사이트(`dist/client`)로 배포합니다. `main`에 푸시하면 GitHub Actions가
빌드해 자동으로 배포하고, PR은 미리보기 채널로 올라갑니다(`.github/workflows/`). 로컬에서 바로
올릴 때는:

```sh
bun run build
firebase login          # 최초 1회
firebase deploy --only hosting
```

- 라이브: https://glyphic-logo.web.app
- 소개 페이지: https://glyphic-logo.web.app/about
- `firebase.json`이 `dist/client`를 공개하고 모든 경로를 `index.html`로 되돌립니다.

Worker가 필요하면 `deploy.json`(→ `dist/glyphic/index.js`, `dist/client`)으로 Freebuff Sites에도
배포할 수 있습니다.

## 구조

입력값을 FNV-1a 해시로 시드 삼아, 같은 시드에서 마크·팔레트·폰트 조합을 각각 뽑습니다. 세 방향
(A/B/C)은 시드에서 파생되므로 "다시 뽑기"를 누르면 완전히 새로운 조합이 나옵니다.

생성 엔진은 프레임워크와 분리된 순수 TypeScript 모듈입니다. 같은 입력이면 같은 SVG가 나오므로
테스트도 스냅샷 대신 값으로 검증합니다.

<details>
<summary><strong>생성 엔진</strong></summary>

- `src/brand/hash.ts` — 해시와 시드 RNG, 셔플
- `src/brand/colors.ts` — 팔레트 100종(10계열 × 10톤: 활자·겹빛·횃불·안개·숯·한밤·노을·물결·먹·
  솜사탕 × 본디·여린·깊은·눈부신·물먹은·온기·서리·고요·단단한·달빛), HSL 변환, 그리고 종이 대비
  검사(대비가 모자란 톤은 자동으로 밝기를 밀어냅니다)
- `src/brand/system.ts` — 모든 마크가 공유하는 제작 규칙: 획 5단 사다리, 각도 스냅, 코너 반경
  스케일, 마크 프레임(80/100)과 광학 정규화(중심·여백 자동 보정), 텍스트 폭 추정(커닝 포함,
  폰트별 실측 보정) 및 SVG 경계 계산
- `src/brand/marks.ts` — 마크 18종(모노그램·오비트·블룸·구성·스파크·아치·스트라이프·그리드·컷·
  컴퍼스·프리즘·리본·모자이크·파도·기둥·일러스트·엠블럼·배지). 스톡 벡터 로고의 조판 규칙을
  따릅니다: 면을 먼저 채우고(헤어라인 대신 slab 굵기), 두 도형이 겹치는 자리는 종이색 컷(`CUT`)으로
  떼어내며, 장식 점 대신 강조색을 실제 도형 한 곳에만 씁니다. 색은 잉크·프라이머리·강조 3색 예산
  안에서 끝나고, 생성 뒤 프레임에 맞춰 정규화됩니다. 락업은 워드마크 폭을 측정해 캔버스에 맞추고
  마크 캡하이트에 정렬합니다.
- `src/brand/glyphs.ts` — 픽토그램 54종(셔틀콕·볼·자전거·러너·요가·파도·컵·보울·글라스·케이크·
  책·음표·카메라·재생·잎·산·텐트·종이비행기·발자국·옷걸이·물방울·차트·십자·코드·별·물고기·집·
  서류가방·방패·열쇠·발걸음·펜촉·가위·새싹·세탁기·꽃·식칼·바구니·빵·샌드위치·피자·치킨·아이스크림·
  안경·공구·번개·트럭·자동차·덤벨·페인트롤러·스프레이·골프·안전모·톱니). 76×76 키라인 그리드,
  획 3단(6 / 3.2 / 2.4), 주색 실루엣 + 종이 컷아웃 디테일 + 강조 1회. 모두 프레임에 정규화됩니다.
- `src/brand/scenes.ts` — 일러스트 계열 180씬(20주제 × 9지면). 소재는 픽토그램과 같은 아이콘
  규칙(76 키라인, 획 3단, 주색 실루엣 + 종이 컷아웃 + 강조 1회)으로 그리고, 지면은 기하학적
  필드·베이스라인 9종입니다. 마감은 인쇄 판처럼 처리합니다 — 뒤에는 방사형 틴트 필드, 소재에는
  한 방향으로만 흐르는 명암 그라데이션, 소재 잉크의 바닥에서 시작하는 접지 그림자, 지면은 면
  채우기 대신 헤어라인 선으로 그립니다. 지면은 항상 하나 깔리므로 일러스트가 엠블럼을 그대로
  반복하지 않고, 소재는 스테이지의 약 0.65 크기로 고정해 세 방향이 같은 크기·같은 여백으로 보입니다.
- `src/brand/concepts.ts` — 아이디어 이름에서 소재(모티프)를 읽는 사전. 배드민턴·커피·서점처럼
  그릴 수 있는 주제 69종(음식·소매·개인서비스·수리·운송·건설·제조·전문직·스포츠)을 한·영 키워드
  1,000여 개로 잡고, 가장 긴 키워드가 이기며, 길이가 같으면 이름 앞쪽에 나온 말이 이깁니다.
- `src/brand/type.ts` — 뽑기 페어링 35종(라틴 21, 한글 14). 타이포 패널은 항상 쓸 수 있는
  웹폰트(`webFamilies`)와 이 컴퓨터에서 확인된 설치 폰트를 함께 보여줍니다. 스크립트 판별,
  Google Fonts URL
- `src/brand/identity.ts` — 세 생성기를 묶어 3방향 아이덴티티를 만드는 진입점. 이름에서 소재를
  찾으면 세 방향이 모두 그 소재를 그립니다(심볼·배지·일러스트). 소재를 못 찾으면 브랜드 글자로
  만든 모노그램이 A방향이 됩니다.
- `src/brand/raster.ts` — PNG·파비콘 파일을 브라우저에서 직접 뽑습니다(서버도 이미지 라이브러리도
  쓰지 않습니다). 투명 PNG는 1색 잉크를 캔버스에 그린 뒤 휘도로 알파를 계산해, 종이색 카운터가
  흰 덩어리가 아니라 진짜 구멍이 되고 가장자리는 부드럽게 남습니다. 파비콘 세트는 16·32·48을 담은
  favicon.ico(ICO 안에 PNG를 넣는 작은 컨테이너를 직접 씁니다)와 불투명 apple-touch-icon 180px입니다.
- `src/brand/exportSvg.ts` — 같은 마크를 단색(잉크 1도)과 반전(채널 보색)으로 다시 칠합니다.
  화면 타일과 내려받는 파일이 같은 그림이 되도록 CSS 필터 대신 실제 색을 치환합니다.

</details>

<details>
<summary><strong>앱과 문서</strong></summary>

- `src/app/Studio.tsx` — 입력 폼(이름에서 읽은 소재 미리보기, 최근 결과), 방향 탭, 모티프 선택과
  방향별 다시 뽑기, 검색되는 서체 입력, 메인 스테이지, 락업(컬러·1색·반전)·팔레트·타이포 패널,
  PNG(투명)·파비콘 세트·결과 링크 복사
- `src/app/About.tsx` — `/about` 프로젝트 소개 페이지(포트폴리오). 반응형, 스튜디오와 같은 디자인 토큰
- `src/lib/router.ts` — 히스토리 라우터(`/`, `/about`, 404)
- `src/lib/share.ts` — 결과를 쿼리 문자열로 표현합니다(이름·시드·모티프·고른 서체·방향·방향별
  리롤 시드). 생성이 결정적이라 링크 하나로 같은 세 방향이 그대로 재현됩니다.
- `src/lib/history.ts` — 최근 결과 5개를 기기에 남깁니다. 저장되는 값은 공유 링크뿐이라 복원은
  공유 링크를 여는 것과 같은 경로를 탑니다(서버·계정 없음).
- `src/lib/fonts.ts` — 웹폰트를 렌더 비차단으로 불러오는 로더, 설치 폰트 판별(`hasWindowsFonts`)
- `src/brand/localFonts.ts` — 폰트 폴더를 훑어 만든 후보 목록(1,188종). 라틴/한글 지원과 실제
  웨이트를 기록했지만 특정 컴퓨터의 스냅샷이므로, 목록을 읽은 Windows에서만 타이포 패널에
  노출합니다. 다른 OS에서는 웹폰트만 제공하며, 폰트를 새로 설치하면
  `bun run scripts/local-fonts.ts`로 다시 뽑습니다.
- `src/worker/index.ts` — 정적 앱 앞의 Cloudflare Worker (`/api/health`)

</details>

## 기술

| 구분 | 내용 |
|:--|:--|
| Frontend | React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4 |
| 생성 엔진 | 프레임워크와 분리된 순수 SVG 생성기 — 마크 18 · 픽토그램 54 · 씬 180 · 페어링 35 |
| Edge | Hono Worker가 정적 자산을 서빙하고 `/api/health`를 응답 |
| 품질 | Vitest · `tsc --noEmit` · 결정적 생성이라 스냅샷이 안정적 |
| 배포 | GitHub Actions → Firebase Hosting, `main` 푸시 시 자동 배포 |
