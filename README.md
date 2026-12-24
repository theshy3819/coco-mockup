# coco-renewal
코코리뉴얼

## 확정 시안 목업 (mockup 브랜치)

정적 목업이다. `index.html`이 확정된 홈이고, 메뉴를 누르면 진열 페이지로 이동한다.

- 진열 페이지: `best` / `deal` / `content` / `brand` / `price` / `review` (`.html`)
- 콘텐츠: `content.html`에 스타일 태그와 Celeb style을 모아 두고, `look.html?id=`에서 하나씩 위아래로 넘겨 본다. 사진 속 점은 입은 방법을, 사진 아래 줄은 상품과 가격을 보여 준다. 예전 주소 `style.html`, `celeb.html`은 콘텐츠로 넘어간다.
- 콘텐츠 자료(제목, 점 위치, 입는 방법): `js/looks.js`, 상세 사진은 네모(1:1) `assets/look-*.webp`, 상세 화면 동작: `js/look.js`
- 위 페이지는 손으로 고치지 않는다. `tools/pages.mjs`를 고친 뒤 `node tools/pages.mjs`로 다시 만든다.
- 동작과 진열 자료(브랜드, 리뷰): `js/shop.js`, 스타일: `css/shop.css`
- 샘플 상품과 혜택 규칙: `js/data.js`, 공통 동작: `js/app.js`, 공통 스타일: `css/base.css`
- 이전 시안: `drafts.html`에서 `a.html` 비움 / `b.html` 매거진 / `c.html` 쇼윈도를 함께 볼 수 있다. `d.html`은 확정 홈으로 넘어간다.
- 로고: 본명조(Noto Serif KR, SIL OFL) 400 굵기의 윤곽선. `tools/logo-path.txt`
- 상품, 가격, 사진(AI 생성), 인물, 리뷰와 건수, 혜택은 모두 샘플이다. 주문과 결제는 연결돼 있지 않다.
- 자체 브랜드 상품 기준 시안이다. 다른 브랜드의 이름, 로고, 사진과 실제 연예인의 이름, 사진은 넣지 않는다.
