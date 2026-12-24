/* 확정 시안의 동작. 홈과 진열 페이지가 함께 쓴다. 화면에 있는 구간만 채운다. */
(() => {
  const { P, R, $, $$, byId, card, row, price, coupon, won } = FOUND;
  const ask = new URLSearchParams(location.search), PAGE = document.body.dataset.page;
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.600 2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.9z"/></svg>';
  const next = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  const keep = (k, v) => { const u = new URL(location); u.search = ""; u.searchParams.set(k, v); history.replaceState(null, "", u); };
  const fresh = el => { el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); };
  // 좁은 상품은 상자를 꽉 채우고, 옆으로 긴 상품은 자르지 않고 배경만 위아래로 늘린다
  const CROP = new Set("b4 b5 w1 w3 w4 w5 w6 w7 w8 w9 w10 a1 a2".split(" "));
  const box = p => card(p).replace('class="ph"', `class="ph${CROP.has(p.id) ? " crop" : ""}" style="background-image:url(${p.img})"`);
  const put = (sel, list, draw) => { const el = $(sel); if (el) el.innerHTML = list.map(draw).join(""); return el; };

  /* ---------- 바꿔 넣을 자료: 모두 샘플이다 ---------- */
  // 브랜드: 이름, 한글, 상품 번호
  const BRANDS = {
    Found: ["파운드", "w4 w6 w10 w7"], Tailor: ["테일러", "w1 w5 a8"], North: ["노스", "w2 b3 a9 a10"], Field: ["필드", "w9 w8 b5"], Mono: ["모노", "b1 b2 b4 a5"],
    Halden: ["할덴", "s2 s3 s4 s5"], Greyline: ["그레이라인", "s1 s6"], Dial: ["다이얼", "a1 a2"], Silver: ["실버", "a3 a4"], Wool: ["울", "a7 a6 w3"],
  };
  const brandOf = id => Object.keys(BRANDS).find(b => BRANDS[b][1].split(" ").includes(id)) || "";
  // 스타일 태그: 사진 번호, 제목, 사진 속 상품
  const STYLES = [
    ["s1", "코트에 브리프케이스, 출근 끝", "w1 b1", "건물 로비, 차콜 코트에 검정 브리프케이스를 든 모습"],
    ["s2", "니트 한 장이면 되는 주말", "w4 w8", "카페 창가, 짙은 초록 니트에 인디고 데님을 입은 모습"],
    ["s3", "숏 다운에 백팩 하나", "w2 b3", "겨울 거리, 검정 숏 다운에 검정 백팩을 멘 모습"],
    ["s4", "블레이저를 편하게 입는 날", "w5 w7 s1", "골목길, 네이비 블레이저와 베이지 치노에 흰 스니커즈를 신고 걷는 모습"],
    ["s5", "필드 재킷에 첼시 부츠", "w9 w8 s3", "공원 길, 카키 필드 재킷과 데님에 갈색 첼시 부츠를 신은 모습"],
    ["s6", "흰 셔츠에 시계 하나", "w6 a1", "창가, 흰 셔츠 소매 아래로 스틸 시계가 보이는 모습"],
  ];
  // 셀러브리티: 사진 번호, 이름, 언제 어디서, 착용 상품. 이름과 사진은 가상 인물이다. 허락받은 사진으로 바꿔 넣는다
  const CELEBS = [
    ["c1", "셀럽 A", "2026.11 SNS 게시물", "b2", "갈색 가죽 메신저백을 멘 모습"],
    ["c2", "셀럽 B", "2026.12 일상 데일리룩", "a7", "겨울 옥상에서 초록 체크 머플러를 두른 모습"],
    ["c3", "셀럽 C", "2026.12 공항", "w1", "공항에서 차콜 코트를 입고 걷는 모습"],
    ["c4", "셀럽 D", "2026.10 SNS 게시물", "a2", "카페에서 가죽 스트랩 시계를 찬 모습"],
    ["c5", "셀럽 E", "2026.10 화보", "s2", "라운지에서 검정 페니 로퍼를 신은 모습"],
    ["c6", "셀럽 F", "2026.12 행사장", "a4", "행사장에서 검정 니트에 실버 체인을 한 모습"],
  ];
  // 리뷰: 상품 번호, 별점, 내용, 이름, 날짜. 실제 구매자가 쓴 리뷰로 바꿔 넣는다
  const REVIEWS = [
    ["w2", 5, "가볍고 품이 넉넉해요. 안에 후디를 입어도 팔이 끼지 않아요.", "김**", "2026.12.19"],
    ["s1", 5, "길들일 필요 없이 첫날부터 편했어요. 평소 사이즈가 딱 맞아요.", "이**", "2026.12.17"],
    ["b1", 5, "15인치 노트북이 들어가고 바닥에 세워도 안 쓰러져요.", "박**", "2026.12.15"],
    ["s2", 4, "발등이 높은 편이라 반 치수 크게 샀더니 잘 맞아요.", "정**", "2026.12.13"],
    ["a1", 5, "셔츠 소매에 걸리지 않는 두께예요. 줄 조절 도구도 같이 왔어요.", "최**", "2026.12.10"],
    ["w3", 5, "도톰한데 까슬거리지 않아요. 단독으로 입어도 따뜻해요.", "한**", "2026.12.08"],
    ["s3", 4, "처음엔 발목이 조금 빡빡했는데 이틀 신으니 맞아요. 색이 좋아요.", "윤**", "2026.12.04"],
    ["a6", 5, "가볍고 따뜻해요. 코트 안에 넣어도 목이 두꺼워 보이지 않아요.", "서**", "2026.11.30"],
  ];
  const HOT = "브리프케이스 코트 스니커즈 백팩 니트 머플러 워치 데님".split(" ");

  /* ---------- Best select: 직접 고른 순서. 판매량이 아니다 ---------- */
  const BEST = "w1 b1 s3 w4 s2 a1 w2 b3 a7 s1 w5 a3".split(" "), rank = p => (BEST.indexOf(p.id) + 1) || 99;
  const CATS = ["전체", ...new Set(P.map(p => p.cat))], inCat = c => P.filter(p => c === "전체" || p.cat === c).sort((a, b) => rank(a) - rank(b));
  const flat = s => s.toLowerCase().replace(/\s/g, "");
  const seek = w => P.filter(p => flat(p.name + p.cat + brandOf(p.id) + (BRANDS[brandOf(p.id)] || [""])[0]).includes(flat(w)));
  // 글씨 탭: 누르면 그 자리에서 바뀐다. 진열 페이지에서는 주소에도 남겨 다시 열어도 그대로다
  const tabs = (sel, names, on, draw) => { const el = $(sel); if (!el) return;
    el.innerHTML = names.map(n => `<button data-v="${n}" aria-pressed="${n === on}"><span data-t="${n}">${n}</span></button>`).join("");
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      $$("button", el).forEach(t => t.setAttribute("aria-pressed", t === b)); draw(b.dataset.v, true); }); };
  const best = $("#best");
  if (best) {
    const n = +best.dataset.n || P.length, word = PAGE === "best" ? (ask.get("q") || "").trim().slice(0, 40) : "", found = $("#found");
    const draw = (c, tap) => { best.innerHTML = inCat(c).slice(0, n).map(box).join(""); best.scrollTo({ left: 0, behavior: "instant" }); best.dispatchEvent(new Event("scroll")); if (found) found.hidden = true; if (tap) { fresh(best); if (PAGE === "best") keep("cat", c); } };
    const cat = CATS.includes(ask.get("cat")) ? ask.get("cat") : "전체";
    tabs("#cats", CATS, word ? "" : cat, draw);
    if (word) { const l = seek(word); best.innerHTML = l.map(box).join(""); $(".find input").value = word; found.hidden = false;
      const b = document.createElement("b"); b.textContent = word;
      found.replaceChildren(b, l.length ? ` 상품 ${l.length}개` : " 상품이 없어요. 다른 말로 찾거나 위에서 종류를 골라 주세요."); }
    else draw(cat);
    if (n < P.length) new IntersectionObserver((e, io) => { if (!e[0].isIntersecting) return; io.disconnect();
      CATS.flatMap(c => inCat(c).slice(0, 4)).forEach(p => { new Image().src = p.img; }); }, { rootMargin: "200px" }).observe(best);
  }

  /* ---------- 리뷰 ---------- */
  put("#revs", REVIEWS, ([id, n, text, who, day]) => `<li class="rev"><button data-open="${id}"><img src="assets/review-${id}.webp" alt="" width="600" height="600" loading="lazy">
    <span class="stars" role="img" aria-label="별점 5점 만점에 ${n}점">${star.repeat(n)}${star.replace("<svg", '<svg class="off"').repeat(5 - n)}</span><span class="say">${text}</span><b>${byId(id).name}</b><span class="by">${who}<time class="num" datetime="${day.replaceAll(".", "-")}">${day}</time></span></button></li>`);
  // 리뷰 건수: 칸마다 숫자가 굴러가 멈춘다. 처음 보일 때 한 번만 움직인다
  const count = $("#count");
  if (count) {
    const t = R.reviewTotal.toLocaleString("ko-KR"); let k = 0;
    $(".n", count).innerHTML = `<span class="dgs" aria-hidden="true">${[...t].map(c => /\d/.test(c) ? `<span class="dg"><span style="--n:${c};--d:${k++ * 90}ms">${[..."0123456789"].join("<br>")}</span></span>` : `<span class="cm">${c}</span>`).join("")}</span><span class="sr">${t}</span>건`;
    new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); count.classList.add("on"); } }, { threshold: .4 }).observe(count);
  }
  /* 오른쪽으로 끝없이 흐르는 줄. 마우스를 올리거나 누르고 있으면 멈추고, 손으로 밀 수도 있다.
     같은 묶음을 이어 붙이고 한 묶음만큼 지나면 되돌려서 이음매가 보이지 않는다 */
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const flow = (host, speed) => {
    const track = host.firstElementChild, own = [...track.children];
    let set = 0, pad = 0, x = 0, rate = 0, last = 0, raf = 0, seen = false, over = false, focus = false, drag = null, skip = false;
    const goal = () => over || focus || calm.matches ? 0 : 1;
    const draw = () => { track.style.transform = `translate3d(${x - set}px,0,0)`; };
    const wrap = () => { x = ((x % set) + set) % set; draw(); };
    const copy = li => { const c = li.cloneNode(true); c.dataset.copy = ""; c.setAttribute("aria-hidden", "true"); $$("button", c).forEach(b => { b.tabIndex = -1; }); return c; };
    const fit = () => {
      $$("[data-copy]", track).forEach(c => c.remove());
      const old = set; set = (own[1].getBoundingClientRect().left - own[0].getBoundingClientRect().left) * own.length;
      pad = parseFloat(getComputedStyle(host).getPropertyValue("--from")) || 0;
      track.prepend(...own.map(copy)); for (let i = Math.ceil(host.clientWidth / set); i > 0; i--) track.append(...own.map(copy));
      x = old ? x / old * set : pad; draw(); };
    const tick = t => { raf = 0; const dt = Math.min(t - last, 64) / 1000; last = t;
      if (!drag) { const g = goal(); rate += (g - rate) * (1 - Math.exp(-dt / .25)); if (Math.abs(g - rate) < .003) rate = g; if (rate) { x += rate * speed * dt; wrap(); } }
      if (seen && !drag && (rate || goal())) raf = requestAnimationFrame(tick); };
    const run = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    host.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") over = true; });
    host.addEventListener("pointerleave", () => { over = false; if (drag && !drag.on) drag = null; run(); });
    host.addEventListener("pointerdown", e => { if (e.button) return; drag = { id: e.pointerId, from: e.clientX, at: e.clientX, t: e.timeStamp, v: 0, on: false }; });
    host.addEventListener("pointermove", e => { if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on && Math.abs(e.clientX - drag.from) > 6) { drag.on = true; host.setPointerCapture(drag.id); }
      if (!drag.on) return; const dx = e.clientX - drag.at, dt = Math.max(e.timeStamp - drag.t, 1); drag.v = drag.v * .6 + dx / dt * 1000 * .4; drag.at = e.clientX; drag.t = e.timeStamp; x += dx; wrap(); });
    const drop = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.on) { rate = Math.max(-40, Math.min(40, drag.v / speed)); skip = true; setTimeout(() => { skip = false; }); } else rate = 0; drag = null; run(); };
    host.addEventListener("pointerup", drop); host.addEventListener("pointercancel", drop);
    host.addEventListener("click", e => { if (skip) { e.preventDefault(); e.stopPropagation(); } }, true);
    host.addEventListener("dragstart", e => e.preventDefault());
    host.addEventListener("wheel", e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); x -= e.deltaX; wrap(); }, { passive: false });
    host.addEventListener("focusin", e => { if (!e.target.matches(":focus-visible")) return; focus = true; rate = 0; host.scrollLeft = 0;
      x = pad - (e.target.closest("li").getBoundingClientRect().left - own[0].getBoundingClientRect().left); draw(); });
    host.addEventListener("focusout", () => { focus = false; run(); });
    calm.addEventListener("change", run);
    new ResizeObserver(fit).observe(host);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }).observe(host);
    // 옆에서 들어올 사진을 미리 받아 둔다
    new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); $$("img", track).forEach(m => { m.loading = "eager"; }); } }, { rootMargin: "600px" }).observe(host);
  };
  $$(".flow").forEach(f => flow(f, 36));

  /* ---------- 스타일 태그 ---------- */
  put("#styles", STYLES, ([id, t, , alt]) => `<li><a href="style.html#${id}"><img src="assets/style-${id}.webp" alt="${alt}" width="900" height="1200" loading="lazy"><span class="over"><em>STYLE PICK</em><b>${t}</b><i>전체 코디 보기${next}</i></span></a></li>`);
  put("#looks", STYLES, ([id, t, ids, alt]) => `<section class="look" id="${id}"><img src="assets/style-${id}.webp" alt="${alt}" width="900" height="1200" loading="lazy"><div><h2>${t}</h2><ul>${ids.split(" ").map(x => row(byId(x))).join("")}</ul><button class="btn" data-soon>함께 담기 <span class="num" data-set="${ids}"></span></button></div></section>`);
  const sums = () => $$("[data-set]").forEach(el => { const s = el.dataset.set.split(" ").reduce((a, id) => a + byId(id).price, 0), c = FOUND.S.coupon ? Math.min(Math.floor(s * R.couponRate / 10) * 10, R.couponMax) : 0; el.textContent = won(s - c); });

  /* ---------- 셀러브리티 ---------- */
  put("#celebs", CELEBS, ([id, who, when, pid, alt]) => `<li><button data-open="${pid}"><img src="assets/celeb-${id}.webp" alt="${alt}" width="900" height="1200" loading="lazy"><span class="who">${star}${who}</span><span class="over"><em>${when}</em><small>${brandOf(pid)}</small><b>${byId(pid).name}</b><span class="price" data-price="${pid}">${price(byId(pid))}</span></span></button></li>`);

  /* ---------- 연말 특가 ---------- */
  const DEALS = P.filter(p => p.orig).sort((a, b) => a.price / a.orig - b.price / b.orig);
  put("#deals", DEALS, box);

  /* ---------- 오늘배송 ---------- */
  put("#today", P.filter(p => p.today).sort((a, b) => rank(a) - rank(b)), box);

  /* ---------- 브랜드: 홈에서는 브랜드 페이지로 가고, 브랜드 페이지에서는 그 자리에서 바뀐다 ---------- */
  const brands = put("#brands", Object.keys(BRANDS), n => `<a href="brand.html?b=${n}" data-b="${n}"><b>${n}</b><span>${BRANDS[n][0]}</span></a>`);
  if (PAGE === "brand") {
    const draw = (n, tap) => { const l = BRANDS[n][1].split(" ").map(byId), g = $("#brandGrid"); g.innerHTML = l.map(box).join("");
      $("#found").innerHTML = `<b>${n}</b> 상품 ${l.length}개`; $$("a", brands).forEach(a => a.dataset.b === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
      if (tap) { fresh(g); keep("b", n); } };
    brands.addEventListener("click", e => { const a = e.target.closest("a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); draw(a.dataset.b, true); });
    draw(BRANDS[ask.get("b")] ? ask.get("b") : Object.keys(BRANDS)[0]);
  }

  /* ---------- 가격대별 ---------- */
  const BANDS = { "5만원 아래": [0, 5e4], "5만~10만원": [5e4, 1e5], "10만원대": [1e5, 2e5], "20만원 이상": [2e5, Infinity] };
  const grid = $("#price");
  if (grid) {
    const n = +grid.dataset.n || P.length, more = $("#priceMore"), on = BANDS[ask.get("band")] ? ask.get("band") : PAGE === "index" ? "10만원대" : "5만원 아래";
    const draw = (b, tap) => { const l = P.filter(p => p.price >= BANDS[b][0] && p.price < BANDS[b][1]).sort((x, y) => x.price - y.price); grid.innerHTML = l.slice(0, n).map(card).join("");
      if (more) { more.hidden = l.length <= n; more.href = "price.html?band=" + encodeURIComponent(b); more.textContent = `${b} 상품 ${l.length}개 모두 보기`; }
      if (tap) { fresh(grid); if (PAGE === "price") keep("band", b); } };
    tabs("#bands", Object.keys(BANDS), on, draw); draw(on);
  }

  /* ---------- 옆으로 넘기는 줄: 마우스로 밀기, 화살표, 점 ---------- */
  // 마우스로 잡고 민다. 손가락과 트랙패드는 브라우저의 스크롤을 그대로 쓴다
  const glide = () => calm.matches ? "auto" : "smooth";
  const swipe = (el, settle = x => x) => { let d = null, skip = false, back = 0;
    el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button || el.scrollWidth <= el.clientWidth + 1) return; d = { id: e.pointerId, from: e.clientX, at: e.clientX, t: e.timeStamp, v: 0, left: el.scrollLeft, on: false }; });
    el.addEventListener("pointermove", e => { if (!d || e.pointerId !== d.id) return; if (!(e.buttons & 1)) { if (!d.on) d = null; return; }
      if (!d.on && Math.abs(e.clientX - d.from) > 6) { d.on = true; d.left = el.scrollLeft; d.from = e.clientX; clearTimeout(back); el.setPointerCapture(d.id); el.classList.add("held"); }
      if (!d.on) return; d.v = d.v * .6 + (e.clientX - d.at) / Math.max(e.timeStamp - d.t, 1) * .4; d.at = e.clientX; d.t = e.timeStamp; el.scrollLeft = d.left - (e.clientX - d.from); });
    const drop = e => { if (!d || e.pointerId !== d.id) return; const { on, v, t } = d; d = null; if (!on) return;
      skip = true; setTimeout(() => { skip = false; }); el.classList.remove("held"); el.classList.add("free");
      el.scrollTo({ left: settle(el.scrollLeft - (e.timeStamp - t > 80 ? 0 : v * 260)), behavior: glide() }); back = setTimeout(() => el.classList.remove("free"), 700); };
    el.addEventListener("pointerup", drop); el.addEventListener("pointercancel", drop);
    el.addEventListener("click", e => { if (skip) { e.preventDefault(); e.stopPropagation(); } }, true);
    el.addEventListener("dragstart", e => e.preventDefault()); };
  $$(".tabs, .tt").forEach(el => swipe(el));
  const ends = $$(".rail").map(rail => { const sec = rail.closest(".sec"), go = $$("[data-go]", sec), dots = $(".dots", sec), size = rail.children.length, max = () => rail.scrollWidth - rail.clientWidth, mid = rail.classList.contains("mid");
    // 가운데 맞춤 줄에서 k번째 사진이 가운데 오는 위치
    const spot = k => { const c = rail.children[k]; return mid ? Math.min(Math.max(c.offsetLeft - rail.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, 0), max()) : max() * k / (size - 1); };
    // 각 사진이 제자리에 서는 위치와, 어떤 위치에서 가장 가까운 자리
    const near = x => [...rail.children].map((c, k) => mid ? spot(k) : Math.min(c.offsetLeft - rail.children[0].offsetLeft, max())).reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
    swipe(rail, near);
    // 화살표: 보이는 만큼 넘기되 사진이 잘리지 않는 자리에 세운다. 가운데 맞춤 줄은 한 장씩 넘긴다
    go.forEach(b => { b.innerHTML = next; b.addEventListener("click", () => { const w = +b.dataset.go, x = rail.scrollLeft, step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
      const to = near(x + w * step * (mid ? 1 : Math.max(1, Math.floor(rail.clientWidth / step) - 1))); rail.scrollTo({ left: Math.abs(to - x) < 4 ? (w > 0 ? max() : 0) : to, behavior: glide() }); }); });
    if (dots) { dots.innerHTML = [...rail.children].map((_, i) => `<button aria-label="${i + 1}번째 사진 보기"></button>`).join("");
      dots.addEventListener("click", e => { const i = $$("button", dots).indexOf(e.target.closest("button")); if (i >= 0) rail.scrollTo({ left: spot(i), behavior: glide() }); }); }
    const end = () => { if (go.length) { go[0].disabled = rail.scrollLeft < 4; go[1].disabled = rail.scrollLeft > max() - 4; }
      if (dots) { const x = rail.scrollLeft, i = x < 4 ? 0 : x > max() - 4 ? size - 1 : [...rail.children].reduce((a, _, k) => Math.abs(spot(k) - x) < Math.abs(spot(a) - x) ? k : a, 0); $$("button", dots).forEach((d, k) => k === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")); } };
    if (mid) rail.scrollTo({ left: spot(1), behavior: "instant" });
    rail.addEventListener("scroll", end, { passive: true }); end(); return end; });
  addEventListener("resize", () => ends.forEach(f => f()));
  $$(".more i").forEach(i => { i.innerHTML = next; });

  /* ---------- PC 좌우 칸: 인기 검색어, 가장 많이 내린 상품, 최근 본 상품 ---------- */
  put("#hot", HOT, (w, i) => `<li><a href="best.html?q=${encodeURIComponent(w)}"${PAGE === "best" && ask.get("q") === w ? ' aria-current="true"' : ""}><b class="num">${i + 1}</b>${w}</a></li>`);
  const top1 = DEALS[0], last = top1.price - coupon(top1);
  $("#nowDeal").innerHTML = `<h3>연말 특가<small class="num" data-timer></small></h3><button data-open="${top1.id}"><img src="${top1.img}" alt="" width="900" height="900" loading="lazy"><span class="nm">${top1.name}</span><b>쿠폰까지 더하면 ${Math.round((1 - last / top1.orig) * 100)}% 할인</b><s class="num">${won(top1.orig)}</s><strong class="num">${won(last)}</strong></button>`;
  const SEEN = "found_seen"; let seen = [];
  try { seen = (JSON.parse(sessionStorage.getItem(SEEN)) || []).filter(byId); } catch {}
  const showSeen = () => { $("#seen").hidden = !seen.length; $("#seen ul").innerHTML = seen.map(x => row(byId(x))).join(""); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (!b) return; seen = [b.dataset.open, ...seen.filter(x => x !== b.dataset.open)].slice(0, 3);
    try { sessionStorage.setItem(SEEN, JSON.stringify(seen)); } catch {} showSeen(); });
  showSeen();

  /* ---------- 앱 설치: 휴대폰에서만 보인다. 브라우저가 설치 창을 지원하면 바로 띄우고, 아니면 방법을 알려 준다 ---------- */
  let prompt = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); prompt = e; });
  document.body.insertAdjacentHTML("beforeend", '<dialog class="sheet how" aria-labelledby="howT"></dialog>');
  const how = $(".how"), ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  how.addEventListener("click", e => { if (e.target === how || e.target.closest("[data-shut]")) how.close(); });
  $("#install").addEventListener("click", async () => {
    if (prompt) { const p = prompt; prompt = null; try { await p.prompt(); return; } catch {} }
    how.innerHTML = `<h2 id="howT">홈 화면에 FOUND 넣기</h2><ol>${(ios ? ["사파리 아래쪽 공유 버튼을 눌러요", "‘홈 화면에 추가’를 골라요", "오른쪽 위 ‘추가’를 눌러요"] : ["브라우저 오른쪽 위 메뉴를 열어요", "‘홈 화면에 추가’ 또는 ‘앱 설치’를 골라요", "‘설치’를 눌러요"]).map(t => `<li>${t}</li>`).join("")}</ol><p>설치하면 적립금 ${won(R.points)}을 드려요.</p><button class="btn" data-shut>알겠어요</button>`;
    how.showModal(); });
  addEventListener("appinstalled", () => FOUND.claim("points"));

  /* ---------- 혜택을 받으면 바뀌는 글 ---------- */
  const sync = () => { const S = FOUND.S, pt = `<b class="num">${won(R.points)}</b>`;
    $("#promo").innerHTML = S.points ? `적립금 ${pt}` : `가입하면 적립금 ${pt}`;
    $("#appTxt").innerHTML = S.points ? "앱으로 더 편하게 보세요" : `<i>앱 설치하면 </i>${pt} 적립`; sums(); };
  document.addEventListener("found", sync); sync();
  const nav = $(".tabs"), here = $("[aria-current]", nav); if (here) nav.scrollLeft = here.offsetLeft - (nav.clientWidth - here.offsetWidth) / 2;
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
})();
