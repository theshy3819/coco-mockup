// 확정 시안의 페이지를 만든다. 머리글, 좌우 칸, 바닥글이 같아서 여기 한 곳에서 고친다.
// 쓰는 법: node tools/pages.mjs
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("../", import.meta.url), V = 6;
const MALL = "2ndcoco";
const LOGO = readFileSync(new URL("tools/logo-path.txt", ROOT), "utf8").trim();   // 본명조 400 (SIL OFL) 윤곽선
const NAV = [["index", "홈"], ["best", "Best select"], ["deal", "연말 특가"], ["content", "콘텐츠"], ["brand", "브랜드"], ["price", "가격대별"], ["review", "리뷰"]];
const ARR = '<div class="arr"><button data-go="-1" aria-label="이전"></button><button data-go="1" aria-label="다음"></button></div>';
const title = (h, sub, more) => `<div class="top"><div><h2>${h}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${more}</div>`;
const moreTo = (href, what) => `<a class="all" href="${href}" aria-label="${what} 더보기">더보기</a>`;
const SAMPLE = "<small>샘플</small>";

const count = tag => `<${tag} class="rvh" id="count"><span>실시간 리뷰</span> <span class="n"></span></${tag}>`;

const home = `
  <section class="hero"><button data-open="b3">
    <picture><source media="(min-width: 600px)" srcset="assets/hero-04-wide.webp"><img src="assets/hero-04.webp" alt="창가 빛이 드는 벽 앞에 놓인 크림색 숄더백" width="1080" height="1440" fetchpriority="high"></picture>
    <span><b role="heading" aria-level="1">겨울 코트에는<br>크림색 가방</b>하프문 숄더백 보기</span></button></section>

  <section class="sec">
    <div class="top"><h2>Best select</h2><div class="tt" id="cats" role="group" aria-label="상품 카테고리"></div></div>
    <div class="edge goods"><ul class="rail four" id="best" data-n="12"></ul>${ARR}</div>
  </section>

  <section class="rv">
    ${count("h2")}
    <div class="flow"><ul class="track" id="revs"></ul></div>
    <a class="more" href="review.html">리뷰 모두 보기</a>${SAMPLE}
  </section>

  <section class="sec">
    ${title("스타일 태그", "STYLE TAG", moreTo("content.html?t=style", "스타일 태그"))}
    <div class="edge"><ul class="rail peek looks" id="styles"></ul>${ARR}</div><div class="dots"></div>
  </section>

  <section class="sec deal">
    <div class="top"><h2>연말 특가</h2><span class="num" data-timer></span>${ARR}</div>
    <ul class="rail" id="deals"></ul>
    <a class="more" href="deal.html">연말 특가 기획전으로 이동<i></i></a>
  </section>

  <section class="sec">
    ${title("브랜드별로 보기", "", moreTo("brand.html", "브랜드"))}
    <div class="brands" id="brands"></div>
  </section>

  <section class="sec">
    ${title("셀러브리티", `CELEBRITY PICK${SAMPLE}`, moreTo("content.html?t=celeb", "셀러브리티"))}
    <div class="edge"><ul class="rail peek mid looks" id="celebs"></ul>${ARR}</div><div class="dots"></div>
  </section>

  <section class="sec">
    <div class="top"><h2>가격대별 상품</h2><div class="tt" id="bands" role="group" aria-label="가격대 고르기"></div></div>
    <ul class="small" id="price" data-n="6"></ul><a class="more" id="priceMore"></a>
  </section>
`;

const head = (h, sub = "", extra = "") => `<div class="head"><div><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${extra}</div>`;
const tt = (id, label) => `<div class="tt" id="${id}" role="group" aria-label="${label}"></div>`;
const PAGES = {
  index: ["", home],
  best: ["Best select", `
  ${head("Best select", "", tt("cats", "상품 카테고리"))}
  <p class="found" id="found" role="status" hidden></p>
  <ul class="boxes four" id="best"></ul>`],
  deal: ["연말 특가", `
  ${head("연말 특가", "12월 31일까지 이 가격이에요", '<span class="num left" data-timer></span>')}
  <ul class="boxes four" id="deals"></ul>`],
  content: ["콘텐츠", `
  ${head("콘텐츠", `사진을 누르면 입은 상품을 하나씩 볼 수 있어요${SAMPLE}`, tt("kinds", "콘텐츠 종류"))}
  <ul class="wall looks" id="contents"></ul>`],
  look: ["콘텐츠", `
  <div class="lk"><header id="lkHead"></header><div class="lk-l"><figure id="lkShot"></figure>
      <section class="sec others" aria-label="다른 콘텐츠"><ul class="rail" id="others"></ul></section></div>
    <section id="lkInfo"></section><section id="lkTip"></section></div>`],
  brand: ["브랜드", `
  ${head("브랜드별로 보기")}
  <div class="brands" id="brands"></div>
  <p class="found" id="found" role="status"></p>
  <ul class="boxes four" id="brandGrid"></ul>`],
  price: ["가격대별", `
  ${head("가격대별 상품", "", tt("bands", "가격대 고르기"))}
  <ul class="small" id="price"></ul>`],
  review: ["리뷰", `
  <div class="rv-top">${count("h1")}${SAMPLE}</div>
  <ul class="wall revs" id="revs"></ul>`],
};

const page = (key, [name, main]) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#ffffff">
<title>${name ? name + ", " : ""}${MALL}</title>
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/icon-180.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" media="print" onload="this.media='all'" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="css/base.css?v=3">
<link rel="stylesheet" href="css/shop.css?v=${V}">
</head>
<body data-page="${key}">
<div class="shell">
<div class="col">
<header class="hd">
  <div class="promo"><a href="index.html" aria-label="${MALL} 홈"><svg class="logo" viewBox="0 -81 408 83" fill="currentColor" aria-hidden="true"><path id="lg" d="${LOGO}"/></svg></a>
    <p class="join-p"><span id="promo"></span><button data-claim="all">받기</button></p>
    <p class="app-p"><span id="appTxt"></span><button id="install">앱 설치</button></p></div>
  <form class="find" action="best.html" role="search" data-icon="search"><input type="search" name="q" placeholder="찾는 상품이 있나요?" aria-label="상품 검색" enterkeyhint="search" autocomplete="off"></form>
  <div class="bar"><nav class="tabs" aria-label="진열 페이지">${NAV.map(([k, n]) => `<a href="${k}.html"${k === (key === "look" ? "content" : key) ? ' aria-current="page"' : ""}><span data-t="${n}">${n}</span></a>`).join("")}</nav>
    <button class="ib" data-icon="bag" data-soon aria-label="장바구니"></button></div>
</header>
<main>${main}
</main>
<footer class="foot"><svg class="logo" viewBox="0 -81 408 83" fill="currentColor" role="img" aria-label="${MALL}"><use href="#lg"/></svg>
  <p>전 상품 무료배송, 결제 후 2~3영업일 안에 출고</p>
  <p>받은 날부터 7일 안에 교환과 반품 신청</p>
  <p>디자인 목업입니다. 상품, 가격, 사진(AI 생성), 브랜드, 셀럽, 혜택, 인기 검색어, 리뷰는 모두 샘플입니다.</p>
  <button data-reset>혜택 받기 전으로 되돌리기</button>
</footer>
<nav class="tabbar" aria-label="하단 메뉴">
  <a href="index.html" data-icon="home"${key === "index" ? ' aria-current="page"' : ""}><span>홈</span></a><a href="best.html" data-icon="menu"${key === "best" ? ' aria-current="page"' : ""}><span>카테고리</span></a>
  <button data-icon="heart" data-soon><span>찜</span></button><button data-icon="notice" data-soon><span>공지사항</span></button><button data-icon="user" data-soon><span>마이</span></button>
</nav>
</div>
<aside class="side l" aria-label="가입 혜택">
  <section class="box join">
    <h2 data-when="before">가입하면 첫 구매에<br>최대 <em>40,000원</em> 할인</h2><h2 data-when="got">혜택이 모두<br>준비됐어요</h2>
    <dl><div><dt>첫 구매 쿠폰</dt><dd>10%</dd></div><div><dt>가입 적립금<small>10만원부터 사용</small></dt><dd class="num">10,000원</dd></div><div><dt>배송비</dt><dd>무료</dd></div></dl>
    <button class="btn" data-claim="all" data-got="쿠폰가 적용 중">회원가입하고 받기</button>
    <button class="txt" data-soon data-when="before">이미 회원이에요</button>
  </section>
  <section class="box seen" id="seen" hidden><h3>최근 본 상품</h3><ul></ul></section>
</aside>
<aside class="side r" aria-label="인기 검색어와 특가">
  <section class="box"><h3>인기 검색어${SAMPLE}</h3><ol class="hot" id="hot"></ol></section>
  <section class="box now" id="nowDeal"></section>
</aside>
</div>
<script src="js/data.js?v=4"></script>
<script src="js/app.js?v=3"></script>
<script src="js/looks.js?v=${V}"></script>
<script src="js/shop.js?v=${V}"></script>${key === "look" ? `\n<script src="js/look.js?v=${V}"></script>` : ""}
</body>
</html>
`;

for (const [key, p] of Object.entries(PAGES)) writeFileSync(new URL(key + ".html", ROOT), page(key, p));
// 예전 주소로 들어오면 콘텐츠로 보낸다
for (const kind of ["style", "celeb"]) writeFileSync(new URL(kind + ".html", ROOT), `<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<title>${MALL}</title>
<script>location.replace(/^#s[1-6]$/.test(location.hash) ? "look.html?id=" + location.hash.slice(1) : "content.html?t=${kind}")</script>
<a href="content.html?t=${kind}">콘텐츠로 이동</a>
</html>
`);
console.log(Object.keys(PAGES).join(" "));
