# FOUND 목업

2ndcoco 확정 시안과 같은 구성으로 만든 남성 쇼핑몰 목업이다. 이 폴더만 따로 떼어 다른 저장소로 옮겨도 그대로 열린다.

- 홈: `index.html`, 진열 페이지: `best` / `today` / `deal` / `celeb` / `brand` / `price` / `review` / `style` (`.html`)
- 위 페이지는 손으로 고치지 않는다. `tools/pages.mjs`를 고친 뒤 `node found/tools/pages.mjs`로 다시 만든다.
- 샘플 상품과 혜택 규칙: `js/data.js`
- 브랜드, 스타일 태그, 셀러브리티, 리뷰, 인기 검색어: `js/shop.js` 위쪽
- 색과 모서리: `css/shop.css` 맨 위 `--point`(초록 #1f5c43), `--r`
- 로고 글자(SUIT 800), 초록색, 앱 아이콘, 상품 분류, 오늘배송 표시는 found 쇼핑몰 저장소에서 가져왔다.
- 상품, 가격, 사진(AI 생성), 브랜드, 인물, 리뷰와 건수, 혜택은 모두 샘플이다. 주문과 결제는 연결돼 있지 않다.
