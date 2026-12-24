/* 콘텐츠 상세: 한 화면에 콘텐츠 하나씩, 위아래로 밀어 넘긴다.
   사진 속 점을 누르면 입은 방법이 뜨고, 사진 아래 상품 줄에서 같은 상품이 표시된다. 자료는 js/looks.js에 있다 */
(() => {
  const { $, $$, byId, price, sums, swipe } = COCO, all = window.LOOKS, feed = $("#feed"), root = document.documentElement;
  const hover = matchMedia("(hover: hover)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const tag = svg('<path d="M3.500 11.500V4.500a1 1 0 0 1 1-1h7l9 9-8 8z"/><circle cx="8" cy="8" r="1.300" fill="currentColor"/>'), up = svg('<path d="m5 15 7-7 7 7"/>', 20), down = svg('<path d="m5 9 7 7 7-7"/>', 20);
  const heart = svg('<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.400 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>', 21), close = svg('<path d="m6 6 12 12M18 6 6 18"/>', 22);
  const how = ([, , , size, way]) => `<span class="way">${size ? `<i>${size} 착용</i>` : ""}${way}</span>`;
  const thumb = p => `<img src="${p.img}" alt="" width="900" height="900" loading="lazy">`;
  const fit = l => `<dl>${["키", "상의", "하의", "신발"].map((n, i) => `<div><dt>${n}</dt><dd class="num">${l.fit[i]}</dd></div>`).join("")}</dl>`;
  const set = l => `<button class="btn set" data-soon>${l.items.length}개 함께 담기 <span class="num" data-set="${l.items.map(i => i[0]).join(" ")}"></span></button>`;

  feed.innerHTML = all.map((l, n) => {
    const order = l.items.map((it, i) => [it[2], i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);   // 점은 위에서 아래 순서로 나타난다
    return `<article class="lk" data-id="${l.id}" aria-label="${l.title}">
      <div class="stage"><img class="bg" src="assets/look-${l.id}-t.webp" alt="" aria-hidden="true" width="270" height="360">
        <div class="pic"><img src="assets/look-${l.id}.webp" alt="${l.cut}" width="1080" height="1440" loading="lazy" draggable="false">
          ${l.items.map(([id, x, y], i) => `<button class="dot" data-i="${i}" style="left:${x}%;top:${y}%;--d:${order.indexOf(i) * 90 + 120}ms" aria-label="${byId(id).name} 입은 방법" aria-expanded="false"></button>`).join("")}</div>
        <svg class="leads" aria-hidden="true"></svg>
        ${l.items.map((it, i) => `<button class="tip" data-i="${i}" data-open="${it[0]}"><b>${byId(it[0]).name}</b>${how(it)}</button>`).join("")}
        <a class="chip" href="content.html?t=${l.kind}">${l.kind === "celeb" ? `<b>${l.who}</b><small>샘플</small>` : "<b>스타일 태그</b>"}</a>
        <button class="like hrt" data-wish="look-${l.id}" aria-pressed="${!!(COCO.S.wish || {})["look-" + l.id]}" aria-label="${l.title} 찜하기">${heart}</button>
        <button class="every" aria-pressed="false">${tag}<span></span></button></div>
      <div class="about"><div class="steps"><span class="num">${n + 1} / ${all.length}</span><button data-step="-1" aria-label="이전 콘텐츠"${n ? "" : " disabled"}>${up}</button><button data-step="1" aria-label="다음 콘텐츠"${n < all.length - 1 ? "" : " disabled"}>${down}</button></div>
        <div><h2>${l.title}</h2>${l.when ? `<small>${l.when}</small>` : ""}</div><button class="fitb" aria-haspopup="dialog">착장 정보</button>
        <div class="desc"><p>${l.lead}</p><h3>착장 정보<small>샘플</small></h3>${fit(l)}<div class="adv"><h3>이렇게 입어 보세요</h3><p>${l.tip}</p></div></div>${set(l)}</div>
      <ul class="strip" aria-label="사진 속 상품">${l.items.map(([id], i) => { const p = byId(id); return `<li data-i="${i}"><button data-open="${id}">${thumb(p)}<span><b>${p.name}</b><span class="price" data-price="${id}">${price(p)}</span></span></button></li>`; }).join("")}</ul>
    </article>`; }).join("");
  document.body.insertAdjacentHTML("beforeend", '<dialog class="sheet fit" aria-labelledby="fitT"></dialog>');
  const sheet = $(".fit");

  /* ---------- 한 화면: 점, 이름표, 상품 줄 ---------- */
  const views = $$(".lk", feed).map((el, n) => {
    const look = all[n], stage = $(".stage", el), tips = $$(".tip", el), dots = $$(".dot", el), cards = $$(".strip li", el), strip = $(".strip", el), key = $(".every", el), fixed = [$(".chip", el), $(".like", el), key];
    let open = new Set(), every = false;
    const place = () => {
      const W = stage.clientWidth, H = stage.clientHeight, gap = 10, pw = H * .75, lines = []; if (!W) return;
      const at = look.items.map(([, x, y]) => [(W - pw) / 2 + x / 100 * pw, y / 100 * H]), on = i => every || open.has(i);
      stage.classList.toggle("whole", every); key.setAttribute("aria-pressed", every); $("span", key).textContent = every ? "접기" : "모두 보기";
      tips.forEach((t, i) => { t.classList.toggle("on", on(i)); dots[i].classList.toggle("on", on(i)); dots[i].setAttribute("aria-expanded", on(i)); cards[i].classList.toggle("on", !every && open.has(i)); });
      const [chip, like, foot] = fixed.map(f => ({ l: f.offsetLeft, t: f.offsetTop, r: f.offsetLeft + f.offsetWidth, b: f.offsetTop + f.offsetHeight }));
      if (!every) tips.forEach((t, i) => { const w = t.offsetWidth, h = t.offsetHeight, [x, y] = at[i], keep = (v, max) => Math.min(Math.max(v, gap), max - gap);
        // 아래, 위, 옆 자리 가운데 다른 점과 단추를 가장 적게 덮는 곳에 둔다. 비슷하면 아래가 먼저다
        const xs = [x - w / 2, x - 26, x + 26 - w, gap, W - w - gap], low = y + 20 + h <= H - gap, high = y - 20 - h >= gap;
        const spots = [...(low || !high ? xs.map(l => [l, y + 20]) : []), ...(high ? xs.map(l => [l, y - 20 - h]) : []), ...[x + 22, x - 22 - w].filter(l => l >= gap && l + w <= W - gap).map(l => [l, keep(y - h / 2, H - h)])].map(([l, top]) => [keep(l, W - w), top]);
        const hides = ([l, top]) => at.filter(([a, b], k) => k !== i && a > l - 13 && a < l + w + 13 && b > top - 13 && b < top + h + 13).length + [chip, like, foot].filter(f => l < f.r + 4 && l + w > f.l - 4 && top < f.b + 4 && top + h > f.t - 4).length;
        const [l, top] = spots.reduce((m, c) => hides(c) < hides(m) ? c : m, spots[0]); t.style.left = l + "px"; t.style.top = top + "px"; });
      else {
        // 모두 볼 때는 양옆에 세우고 선으로 잇는다. 가운데 가까이 있는 점은 이름표가 적은 쪽으로 보낸다
        const side = [[], []], by = at.map((_, i) => i).sort((a, b) => Math.abs(at[b][0] - W / 2) - Math.abs(at[a][0] - W / 2));
        by.forEach(i => { const s = at[i][0] < W / 2 ? 0 : 1; side[side[s].length - side[1 - s].length >= 1 && Math.abs(at[i][0] - W / 2) < pw * .09 ? 1 - s : s].push(i); });
        side.forEach((list, right) => { list.sort((a, b) => at[a][1] - at[b][1]); let y = (right ? like : chip).b + gap;
          const tops = list.map(i => { const h = tips[i].offsetHeight, top = Math.max(y, at[i][1] - h / 2); y = top + h + 6; return top; });
          for (let k = list.length - 1, max = right ? H - gap : foot.t - gap; k >= 0; k--) { const h = tips[list[k]].offsetHeight; tops[k] = Math.min(tops[k], max - h); max = tops[k] - 6; }
          list.forEach((i, k) => { const t = tips[i], w = t.offsetWidth; t.style.left = (right ? W - w - gap : gap) + "px"; t.style.top = tops[k] + "px";
            lines.push([...at[i], right ? W - w - gap : gap + w, tops[k] + t.offsetHeight / 2]); }); });
      }
      const s = $(".leads", stage); s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.innerHTML = lines.map(l => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`).join("");
    };
    const show = (list, whole = false) => { open = new Set(list); every = whole; place(); };
    // 고른 상품이 상품 줄 밖에 있으면 보이는 자리로 데려온다
    const bring = i => { const c = cards[i], pad = parseFloat(getComputedStyle(strip).paddingLeft), l = c.offsetLeft - strip.offsetLeft, r = l + c.offsetWidth, x = strip.scrollLeft;
      const to = l - pad < x ? l - pad : r + pad > x + strip.clientWidth ? r + pad - strip.clientWidth : x; if (to !== x) strip.scrollTo({ left: to, behavior: calm.matches ? "auto" : "smooth" }); };
    const pick = (i, move = true) => { if (!every && open.size === 1 && open.has(i)) return; show([i]); if (move) bring(i); };
    el.addEventListener("click", e => { const d = e.target.closest(".dot"), i = d && +d.dataset.i;
      if (d) return !every && open.has(i) && !hover.matches ? show([]) : (every ? (show([i]), bring(i)) : pick(i));
      if (e.target.closest(".every")) return show(every ? [0] : [], !every);
      if (e.target.closest(".stage") && !e.target.closest(".tip, .chip, .like")) show([]); });
    // 마우스로는 점이나 상품을 짚기만 해도 바뀐다
    el.addEventListener("mouseover", e => { if (!hover.matches || every || root.classList.contains("held")) return; const t = e.target.closest(".dot, .strip li"); if (t) pick(+t.dataset.i, t.matches(".dot")); });
    el.addEventListener("focusin", e => { const t = e.target.closest(".dot, .strip li"); if (t && !every && e.target.matches(":focus-visible")) pick(+t.dataset.i, t.matches(".dot")); });
    el.addEventListener("keydown", e => { if (e.key === "Escape" && (open.size || every)) show([]); });
    new ResizeObserver(place).observe(stage); swipe(strip);
    return { el, look, show, place };
  });

  /* ---------- 위아래로 넘기기 ---------- */
  let cur = -1, goal = 0, tall = 0;   // goal: 지금 움직여 가고 있는 콘텐츠
  const step = () => views[1].el.offsetTop - views[0].el.offsetTop, last = views.length - 1;
  const jump = (k, soft = true) => { goal = Math.min(Math.max(k, 0), last); scrollTo({ top: goal * step(), behavior: soft && !calm.matches ? "smooth" : "instant" }); };
  const arrive = k => { if (k === cur) return; if (cur >= 0) { views[cur].el.classList.remove("cur"); views[cur].show([]); done(); } cur = k;
    const v = views[k]; v.el.classList.add("cur"); v.show([0]); document.title = `${v.look.title}, 2ndcoco`; history.replaceState(null, "", "?id=" + v.look.id);
    [k + 1, k - 1, k + 2].forEach(i => { const m = views[i] && $(".pic img", views[i].el); if (m) m.loading = "eager"; }); };
  const where = () => Math.min(Math.max(Math.round(scrollY / step()), 0), last);
  let wait = 0, rest = 0; addEventListener("scroll", () => { clearTimeout(rest); rest = setTimeout(() => { goal = cur; }, 160); wait ||= requestAnimationFrame(() => { wait = 0; if (tall === step()) arrive(where()); }); }, { passive: true });
  // 창 크기가 바뀌어도 보던 콘텐츠에 머문다
  new ResizeObserver(() => { if (tall && tall !== step()) { tall = step(); jump(cur, false); } }).observe(feed);
  feed.addEventListener("click", e => { const b = e.target.closest("[data-step]"); if (b) jump(goal + +b.dataset.step); });
  // 한 칸씩 움직인다. 마지막 콘텐츠 다음은 바닥글이다
  const under = () => scrollY > last * step() + 4, move = (go, low = under()) => { if (go < 0 && low) jump(last); else if (go > 0 && goal === last) scrollTo({ top: document.documentElement.scrollHeight, behavior: calm.matches ? "instant" : "smooth" }); else jump(goal + go); };
  addEventListener("keydown", e => { const go = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!go || e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]") || e.target.closest("input")) return; e.preventDefault(); move(go); });
  // 휠은 한 번에 하나씩. 넘어간 뒤에는 트랙패드의 남은 관성(점점 작아지는 값)을 흘려보낸다
  let sum = 0, seenAt = 0, size = 0, lock = 0;
  addEventListener("wheel", e => { if (e.ctrlKey || $("dialog[open]") || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
    const y = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), now = e.timeStamp, a = Math.abs(y), quiet = now - seenAt > 160, more = a > size * 1.5 || (a >= 30 && a >= size); seenAt = now; size = a;
    if (lock) { if (now - lock < 450 || !(quiet || more)) return; lock = 0; sum = 0; }
    if (quiet) sum = 0; sum += y; if (Math.abs(sum) < 24) return; lock = now; move(Math.sign(sum)); sum = 0; }, { passive: false });
  // 손가락은 어디서든, 마우스는 사진을 잡고 위아래로 민다. 짧게 튕겨도 다음으로 넘어가고, 옆으로 미는 것은 상품 줄에 맡긴다
  let d = null, skip = false, back = 0;
  feed.addEventListener("pointerdown", e => { if (!e.isPrimary) { d = null; return; } if (e.button || (e.pointerType === "mouse" && !e.target.closest(".stage"))) return;
    d = { id: e.pointerId, x: e.clientX, from: e.clientY, at: e.clientY, t: e.timeStamp, v: 0, k: goal, low: under(), top: 0, on: false }; if (!known) done(); });
  feed.addEventListener("pointermove", e => { if (!d || e.pointerId !== d.id) return; if (e.pointerType === "mouse" && !(e.buttons & 1)) { if (!d.on) d = null; return; }
    const dy = e.clientY - d.from; if (!d.on && Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(e.clientX - d.x)) { d.on = true; d.from = e.clientY; d.top = scrollY; clearTimeout(back); feed.setPointerCapture(d.id); root.classList.remove("free"); root.classList.add("held"); }
    if (!d.on) return; d.v = d.v * .5 + (e.clientY - d.at) / Math.max(e.timeStamp - d.t, 1) * .5; d.at = e.clientY; d.t = e.timeStamp; scrollTo({ top: d.top - (e.clientY - d.from), behavior: "instant" }); });
  const drop = e => { if (!d || e.pointerId !== d.id) return; const { on, v, t, from, k, low } = d; d = null; if (!on) return; skip = true; setTimeout(() => { skip = false; });
    const far = e.clientY - from + (e.timeStamp - t > 80 ? 0 : v * 160), go = far < -step() * .16 ? 1 : far > step() * .16 ? -1 : 0; root.classList.remove("held"); root.classList.add("free"); goal = k;
    if (go) move(go, low); else if (low) move(1); else jump(k); back = setTimeout(() => root.classList.remove("free"), 900); };
  feed.addEventListener("pointerup", drop); feed.addEventListener("pointercancel", drop);
  feed.addEventListener("click", e => { if (skip) { e.preventDefault(); e.stopPropagation(); } }, true);
  feed.addEventListener("dragstart", e => e.preventDefault());

  // 처음 들어오면 한 번 살짝 들려 다음 콘텐츠가 있다는 것을 알려 준다
  const SEEN = "coco_feed"; let known = false; try { known = !!sessionStorage.getItem(SEEN); } catch {}
  function done() { known = true; feed.classList.remove("nudge"); try { sessionStorage.setItem(SEEN, "1"); } catch {} }
  feed.addEventListener("animationend", e => { if (e.animationName === "nudge") done(); });

  /* ---------- 착장 정보 창(휴대폰), 접힌 검색창 ---------- */
  feed.addEventListener("click", e => { if (!e.target.closest(".fitb")) return; const l = views[cur].look;
    sheet.innerHTML = `<div class="top"><h2 id="fitT">착장 정보<small>샘플</small></h2><button class="ib" data-shut aria-label="닫기">${close}</button></div>${fit(l)}
      <ul>${l.items.map(it => { const p = byId(it[0]); return `<li><button data-open="${p.id}">${thumb(p)}<span><b>${p.name}</b>${how(it)}</span></button></li>`; }).join("")}</ul><h3>이렇게 입어 보세요</h3><p>${l.tip}</p>${set(l)}`;
    sums(); sheet.showModal(); });
  sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-shut]")) sheet.close(); });
  const seek = $(".seek"), find = $(".find");
  seek.addEventListener("click", () => { const on = root.classList.toggle("seeking"); seek.setAttribute("aria-expanded", on); if (on) $("input", find).focus({ preventScroll: true }); });

  history.scrollRestoration = "manual"; tall = step();
  const first = Math.max(all.findIndex(l => l.id === new URLSearchParams(location.search).get("id")), 0);
  jump(first, false); arrive(first); sums(); document.fonts.ready.then(() => views.forEach(v => v.place()));
  addEventListener("load", () => { jump(cur, false); if (!known && !calm.matches && cur < last) setTimeout(() => { if (!known && !$("dialog[open]") && cur === first) feed.classList.add("nudge"); }, 1500); });
})();
