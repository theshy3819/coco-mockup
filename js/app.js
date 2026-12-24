/* 홈 시안 공통 동작: 상품 그리기, 쿠폰 받기, 가격 계산 시트, 특가 타이머. 실제 주문과 결제는 없다. */
(() => {
  const P = window.PRODUCTS, R = window.RULE;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const won = n => n.toLocaleString("ko-KR") + "원";
  const byId = id => P.find(p => p.id === id);
  const off = p => p.orig ? Math.round((1 - p.price / p.orig) * 100) : 0;
  const coupon = p => Math.min(Math.floor(p.price * R.couponRate / 10) * 10, R.couponMax);

  const KEY = "coco_mock";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let S = read();
  const save = next => { S = next; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} paint(true); };

  const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    bag: svg('<path d="M5 8h14l1 12H4z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>', 20),
    home: svg('<path d="M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4z"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    user: svg('<circle cx="12" cy="8.5" r="3.7"/><path d="M4.5 20c.8-3.8 3.7-5.7 7.5-5.7s6.7 1.9 7.5 5.7"/>'),
    notice: svg('<path d="M4.500 9.800v4.400h3.200l8.800 4.300V5.500L7.700 9.800z"/><path d="M8.300 14.400l1.200 5h2.300l-1-4"/><path d="M19.300 10v4"/>'),
    close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  };
  // 글자 로고: 같은 굵기의 고리 네 개. 글자끼리 겹치지 않게 띄운다
  const LOGO = `<svg class="logo" viewBox="0 0 104 24" fill="none" stroke="currentColor" stroke-width="4.6" role="img" aria-label="COCO">
    <path d="M18.7 5.300A9.5 9.5 0 1 0 18.7 18.7"/><circle cx="38" cy="12" r="9.5"/><path d="M70.7 5.300A9.5 9.5 0 1 0 70.7 18.7"/><circle cx="90" cy="12" r="9.5"/></svg>`;

  /* ---------- 상품 조각 ---------- */
  const price = p => {
    const d = off(p) ? `<i>${off(p)}%</i>` : "";
    return S.coupon
      ? `<small class="was num">${won(p.price)}</small><b class="now num">${won(p.price - coupon(p))}</b>`
      : `${d}<b class="num">${won(p.price)}</b><small class="num">쿠폰가 ${won(p.price - coupon(p))}</small>`;
  };
  const heart = p => `<button class="hrt" data-wish="${p.id}" aria-pressed="${!!(S.wish || {})[p.id]}" aria-label="${p.name} 찜하기">${I.heart}</button>`;
  const pic = p => `<span class="ph"><img src="${p.img}" alt="" loading="lazy" width="900" height="900"></span>`;
  const card = p => `<li class="card"><button class="open" data-open="${p.id}">${pic(p)}<span class="nm">${p.name}</span><span class="price" data-price="${p.id}">${price(p)}</span></button>${heart(p)}</li>`;
  const row = p => `<li class="row"><button class="open" data-open="${p.id}">${pic(p)}<span class="tx"><span class="nm">${p.name}</span><span class="price" data-price="${p.id}">${price(p)}</span></span></button>${heart(p)}</li>`;

  /* data-cards / data-rows 에 적힌 상품을 채운다. "deal"은 특가 전체 */
  const pick = v => v === "deal" ? P.filter(p => p.orig).sort((a, b) => off(b) - off(a)) : v.split(" ").map(byId).filter(Boolean);
  const fill = () => {
    $$("[data-cards]").forEach(el => el.innerHTML = pick(el.dataset.cards).map(card).join(""));
    $$("[data-rows]").forEach(el => el.innerHTML = pick(el.dataset.rows).map(row).join(""));
    $$("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", I[el.dataset.icon]));
    $$("[data-logo]").forEach(el => el.innerHTML = LOGO);
  };

  /* ---------- 상태 반영 ---------- */
  function paint(moved) {
    $$("[data-price]").forEach(el => {
      const h = price(byId(el.dataset.price));
      if (el.dataset.h === h) return;
      el.innerHTML = h; el.dataset.h = h; el.classList.toggle("pop", !!moved && !!S.coupon);
    });
    $$("[data-sum]").forEach(el => { const l = pick(el.dataset.sum), sum = l.reduce((a, p) => a + p.price, 0);
      const cut = S.coupon ? Math.min(Math.floor(sum * R.couponRate / 10) * 10, R.couponMax) : 0;
      el.innerHTML = `${cut ? `<small class="was num">${won(sum)}</small> ` : ""}<b class="num${cut ? " now" : ""}">${won(sum - cut)}</b>`; });
    $$("[data-claim]").forEach(b => { const k = b.dataset.claim, got = k === "all" ? S.coupon && S.points : S[k];
      b.dataset.txt ||= b.textContent; b.textContent = got ? (b.dataset.got || "받았어요") : b.dataset.txt;
      b.classList.toggle("got", !!got); b.setAttribute("aria-disabled", !!got); });
    $$("[data-when]").forEach(el => { const on = el.dataset.when === "got" ? S.coupon : !S.coupon; el.hidden = !on; });
    $$("[data-wish]").forEach(b => b.setAttribute("aria-pressed", !!(S.wish || {})[b.dataset.wish]));
    document.dispatchEvent(new CustomEvent("coco", { detail: S }));
    if (sheet.open) draw();
  }
  const claim = k => { const n = { ...S }; if (k !== "points") n.coupon = 1; if (k !== "coupon") n.points = 1; save(n);
    toast({ coupon: "쿠폰을 받았어요. 지금부터 모든 가격이 쿠폰가예요", points: `적립금 ${won(R.points)}을 받았어요`, all: "혜택을 모두 받았어요" }[k]); };

  /* ---------- 가격 계산 시트 ---------- */
  document.body.insertAdjacentHTML("beforeend", '<dialog class="sheet" aria-labelledby="shN"></dialog><div class="toast" role="status" aria-live="polite"></div>');
  const sheet = $(".sheet"), toastEl = $(".toast");
  let cur = null, tt;
  function draw() {
    const p = cur, c = S.coupon ? coupon(p) : 0, usable = p.price >= R.pointsMin, pt = S.points && usable ? R.points : 0, total = p.price - c - pt;
    const line = (t, v, k = "") => `<div><dt>${t}</dt><dd class="num ${k}">${v}</dd></div>`;
    sheet.innerHTML = `<div class="top"><img src="${p.img}" alt=""><h2 id="shN">${p.name}</h2><button class="ib" data-close aria-label="닫기">${I.close}</button></div>
      <dl>${line(p.orig ? "정가" : "판매가", won(p.orig || p.price))}
        ${p.orig ? line(`연말 특가 ${off(p)}%`, "−" + won(p.orig - p.price), "off") : ""}
        ${c ? line("첫 구매 쿠폰", "−" + won(c), "off") : line("첫 구매 쿠폰", `<button data-claim-now="coupon">${won(coupon(p))} 할인받기</button>`)}
        ${pt ? line("가입 적립금", "−" + won(pt), "off") : usable ? line("가입 적립금", `<button data-claim-now="points">${won(R.points)} 받기</button>`) : line("가입 적립금", `${won(R.pointsMin)}부터 사용`)}
        ${line("배송비", "무료")}
        <div class="tot"><dt>결제할 금액</dt><dd class="num">${won(total)}</dd></div></dl>
      <p class="earn num">구매를 확정하면 ${won(Math.floor(total * R.earn / 10) * 10)}이 적립돼요</p>
      <button class="btn" data-buy>${won(total)} 결제하기</button>`;
  }
  sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-close]")) sheet.close(); });
  function toast(m) { const host = sheet.open ? sheet : document.body; if (toastEl.parentNode !== host) host.append(toastEl);
    toastEl.textContent = m; requestAnimationFrame(() => toastEl.classList.add("on")); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("on"), 2400); }

  /* ---------- 클릭 ---------- */
  document.addEventListener("click", e => {
    const t = s => e.target.closest(s); let b;
    if (b = t("[data-wish]")) { const w = { ...(S.wish || {}) }; w[b.dataset.wish] ? delete w[b.dataset.wish] : w[b.dataset.wish] = 1; return save({ ...S, wish: w }); }
    if (b = t("[data-open]")) { cur = byId(b.dataset.open); draw(); return sheet.showModal(); }
    if (b = t("[data-claim-now]")) return claim(b.dataset.claimNow);
    if (b = t("[data-claim]")) { if (b.getAttribute("aria-disabled") !== "true") claim(b.dataset.claim); return; }
    if (t("[data-buy]")) return toast("목업이라 결제는 연결돼 있지 않아요");
    if (t("[data-reset]")) { save({}); return toast("혜택을 받기 전 상태로 되돌렸어요"); }
    if (t("[data-soon]")) { e.preventDefault(); toast("목업이라 아직 연결돼 있지 않아요"); }
  });
  addEventListener("storage", e => { if (e.key === KEY || e.key === null) { S = read(); paint(true); } });   // 비교 화면의 세 시안이 함께 바뀐다

  /* ---------- 특가 타이머 ---------- */
  const two = n => String(n).padStart(2, "0");
  const tick = () => { const s = Math.floor((new Date(R.dealEnd) - new Date()) / 1000);
    $$("[data-timer]").forEach(el => { if (s <= 0) return el.remove();
      const d = Math.floor(s / 86400); el.textContent = `${d ? d + "일 " : ""}${two(Math.floor(s % 86400 / 3600))}:${two(Math.floor(s % 3600 / 60))}:${two(s % 60)} 남음`; }); };

  window.COCO = { P, R, $, $$, won, byId, coupon, price, claim, card, row, get S() { return S; } };
  if (self !== top) document.documentElement.classList.add("framed");
  fill(); paint(); tick(); setInterval(tick, 1000);
})();
