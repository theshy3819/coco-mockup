/* 콘텐츠 상세: 사진 속 상품마다 점을 찍고, 점을 누르면 그 자리에 상품 이름표가 뜬다.
   옆의 착장 정보 목록과 서로 이어져 있어 어느 쪽을 짚어도 같은 상품이 표시된다. 자료는 js/looks.js에 있다 */
(() => {
  const { $, $$, byId, price, brandOf, sums } = COCO, all = window.LOOKS, box = $(".lk"), others = $("#others");
  const tag = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3.500 11.500V4.500a1 1 0 0 1 1-1h7l9 9-8 8z"/><circle cx="8" cy="8" r="1.300" fill="currentColor"/></svg>';
  const back = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  const FIT = ["키", "상의", "하의", "신발"], hover = matchMedia("(hover: hover)");
  let look, open = new Set(), every = false;
  const find = () => all.find(l => l.id === new URLSearchParams(location.search).get("id")) || all[0];
  const thumb = p => `<img src="${p.img}" alt="" width="900" height="900">`;

  const draw = () => {
    look = find(); open = new Set([0]); every = false;
    const celeb = look.kind === "celeb";
    document.title = `${look.title}, 2ndcoco`;
    // 점은 위에서 아래 순서로 나타난다
    const order = look.items.map((it, i) => [it[2], i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    $("#lkHead").innerHTML = `<a href="content.html?t=${look.kind}">${back}${celeb ? "Celeb style" : "스타일 태그"}</a><h1 tabindex="-1">${look.title}</h1>${celeb ? `<p class="lk-who"><b>${look.who}</b>${look.when}<small>샘플</small></p>` : ""}<p>${look.lead}</p>`;
    $("#lkShot").innerHTML = `<img src="assets/look-${look.id}.webp" alt="${look.cut}" width="1080" height="1440" fetchpriority="high"><svg class="leads" aria-hidden="true"></svg>
      ${look.items.map(([id, x, y], i) => { const p = byId(id); return `<button class="dot" data-i="${i}" style="left:${x}%;top:${y}%;--d:${order.indexOf(i) * 110 + 250}ms" aria-label="${p.name} 정보" aria-expanded="false"></button><button class="tip" data-i="${i}" data-open="${id}">${thumb(p)}<span><small>${brandOf(id)}</small><b>${p.name}</b><span class="price" data-price="${id}">${price(p)}</span></span></button>`; }).join("")}
      <button class="every" aria-pressed="false">${tag}<span></span></button>`;
    $("#lkInfo").innerHTML = `<h2>착장 정보<small>샘플</small></h2>
      <dl>${FIT.map((n, i) => `<div><dt>${n}</dt><dd class="num">${look.fit[i]}</dd></div>`).join("")}</dl>
      <ul>${look.items.map(([id, , , size, how], i) => { const p = byId(id); return `<li data-i="${i}"><button data-open="${id}">${thumb(p)}<span><small>${brandOf(id)}</small><b>${p.name}</b><span class="how">${size ? `<i>${size} 착용</i>` : ""}${how}</span><span class="price" data-price="${id}">${price(p)}</span></span></button></li>`; }).join("")}</ul>
      <button class="btn" data-soon>함께 담기 <span class="num" data-set="${look.items.map(i => i[0]).join(" ")}"></span></button>`;
    $("#lkTip").innerHTML = `<img src="assets/${look.kind}-${look.id}.webp" alt="${look.card}" width="900" height="1200" loading="lazy"><div><h2>이렇게 입어 보세요</h2><p>${look.tip}</p></div>`;
    $$("a", others).forEach(a => { if (a.dataset.look !== look.id) return a.removeAttribute("aria-current"); a.setAttribute("aria-current", "true");
      const r = a.getBoundingClientRect(), o = others.getBoundingClientRect(); others.scrollLeft += r.left + r.width / 2 - o.left - o.width / 2; });
    sums(); place();
  };

  /* 이름표 자리: 하나만 열면 점 바로 옆, 모두 열면 점이 있는 쪽 가장자리에 세우고 선으로 잇는다 */
  const place = () => {
    const shot = $("#lkShot"), W = shot.clientWidth, H = shot.clientHeight, gap = 8; if (!W) return;
    const tips = $$(".tip", shot), dots = $$(".dot", shot), lines = [], key = $(".every", shot);
    const at = look.items.map(([, x, y]) => [x / 100 * W, y / 100 * H]), on = i => every || open.has(i);
    shot.classList.toggle("whole", every); key.setAttribute("aria-pressed", every); $("span", key).textContent = every ? "접기" : "상품 모두 보기";
    tips.forEach((t, i) => { t.classList.toggle("on", on(i)); dots[i].classList.toggle("on", on(i)); dots[i].setAttribute("aria-expanded", on(i)); });
    $$("#lkInfo li").forEach((li, i) => li.classList.toggle("on", !every && open.has(i)));
    if (!every) tips.forEach((t, i) => { const w = t.offsetWidth, h = t.offsetHeight, [x, y] = at[i], in_ = (v, max) => Math.min(Math.max(v, gap), max - gap);
      // 아래, 위, 옆 자리 가운데 다른 점을 가장 적게 덮는 곳에 둔다. 비슷하면 아래가 먼저다
      const xs = [x - w / 2, x - 26, x + 26 - w, gap, W - w - gap], low = y + 20 + h <= H - gap, high = y - 20 - h >= gap;
      const spots = [...(low || !high ? xs.map(l => [l, y + 20]) : []), ...(high ? xs.map(l => [l, y - 20 - h]) : []), ...[x + 22, x - 22 - w].filter(l => l >= gap && l + w <= W - gap).map(l => [l, in_(y - h / 2, H - h)])].map(([l, top]) => [in_(l, W - w), top]);
      const hides = ([l, top]) => at.filter(([a, b], k) => k !== i && a > l - 13 && a < l + w + 13 && b > top - 13 && b < top + h + 13).length + (l < 160 && top + h > H - 60 ? 1 : 0);
      const [l, top] = spots.reduce((m, c) => hides(c) < hides(m) ? c : m, spots[0]); t.style.left = l + "px"; t.style.top = top + "px"; });
    else {
      // 가운데 가까이 있는 점은 이름표가 적은 쪽으로 보낸다
      const side = [[], []], by = at.map((_, i) => i).sort((a, b) => Math.abs(at[b][0] - W / 2) - Math.abs(at[a][0] - W / 2));
      by.forEach(i => { const s = at[i][0] < W / 2 ? 0 : 1; side[side[s].length - side[1 - s].length >= 1 && Math.abs(at[i][0] - W / 2) < W * .09 ? 1 - s : s].push(i); });
      side.forEach((list, right) => { list.sort((a, b) => at[a][1] - at[b][1]); let y = gap;
        const tops = list.map(i => { const h = tips[i].offsetHeight, top = Math.max(y, at[i][1] - h / 2); y = top + h + gap; return top; });
        for (let k = list.length - 1, max = H - (right ? gap : key.offsetHeight + 20); k >= 0; k--) { const h = tips[list[k]].offsetHeight; tops[k] = Math.min(tops[k], max - h); max = tops[k] - gap; }
        list.forEach((i, k) => { const t = tips[i], w = t.offsetWidth; t.style.left = (right ? W - w - gap : gap) + "px"; t.style.top = tops[k] + "px";
          lines.push([...at[i], right ? W - w - gap : gap + w, tops[k] + t.offsetHeight / 2]); }); });
    }
    const svg = $(".leads", shot); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = lines.map(l => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`).join("");
  };
  const show = (list, whole = false) => { open = new Set(list); every = whole; place(); };
  const only = i => { if (!every && !(open.size === 1 && open.has(i))) show([i]); };

  box.addEventListener("click", e => { const d = e.target.closest(".dot"), i = d && +d.dataset.i;
    if (d) return show(!every && open.has(i) && !hover.matches ? [] : [i]);
    if (e.target.closest(".every")) return show(every ? [0] : [], !every);
    if (e.target.closest("#lkShot") && !e.target.closest(".tip")) show([]); });
  // 마우스로는 점이나 목록을 짚기만 해도 바뀐다
  box.addEventListener("mouseover", e => { if (!hover.matches) return; const t = e.target.closest(".dot, #lkInfo li"); if (t) only(+t.dataset.i); });
  box.addEventListener("focusin", e => { const t = e.target.closest(".dot, #lkInfo li"); if (t && e.target.matches(":focus-visible")) only(+t.dataset.i); });
  box.addEventListener("keydown", e => { if (e.key === "Escape" && (open.size || every)) show([]); });

  // 아래 작은 사진을 누르면 그 자리에서 바뀐다. 주소도 함께 바뀌어 뒤로 가기가 된다
  others.addEventListener("click", e => { const a = e.target.closest("a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault();
    if (a.dataset.look === look.id) return; history.pushState(null, "", a.href); draw();
    if ($("#lkHead").getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: "instant" }); $("#lkHead h1").focus({ preventScroll: true }); });
  addEventListener("popstate", () => { if (find().kind !== look.kind) return location.reload(); draw(); });
  document.addEventListener("coco", () => requestAnimationFrame(place));
  new ResizeObserver(() => place()).observe($("#lkShot"));
  draw(); document.fonts.ready.then(place);
})();
