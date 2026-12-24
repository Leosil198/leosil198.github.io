/* ============================================================
   THE ENGINE: reveals, countdown, overlay, themes, rope
   ============================================================ */
(() => {
  const S = Object.assign({
    title: "The Ascent", intro: "", summitText: "", timezone: "UTC", showLockedNames: true,
    lockedCards: "facedown", cardBack: "", themes: [], defaultTheme: "night-climb", followCards: true, stages: [],
  }, window.SETTINGS);

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* True only when you open the files on your own computer. Turns on the
     author tools and the hints about missing pictures. */
  const AT_HOME = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const problems = [];

  /* ---------- Small per-visitor memory ---------- */
  const memory = {
    get(k, fallback) { try { return JSON.parse(localStorage.getItem("ascent-" + k)) ?? fallback; } catch { return fallback; } },
    set(k, v) { try { localStorage.setItem("ascent-" + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };

  /* ---------- Time ---------- */
  let zone = S.timezone;
  try { new Intl.DateTimeFormat("en", { timeZone: zone }); }
  catch { problems.push(`settings.js: "${zone}" is not a time zone name. Using UTC.`); zone = "UTC"; }

  const zoneOffset = (ms) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric",
    }).formatToParts(ms).map((x) => [x.type, x.value]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
  };
  /* "2027-01-01 18:00" in the site's time zone -> a moment in time */
  function parseDate(text) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?$/.exec(String(text).trim());
    if (!m) return null;
    const [y, mo, d, h, mi] = m.slice(1).map((n) => +(n || 0));
    const wall = Date.UTC(y, mo - 1, d, h, mi), check = new Date(wall);
    if (check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d || h > 23 || mi > 59) return null;
    const guess = wall - zoneOffset(wall);
    return wall - zoneOffset(guess);
  }
  const formatDate = (ms, withYear = true) => {
    const time = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(ms);
    const day = new Intl.DateTimeFormat("en-GB", { timeZone: zone, day: "numeric", month: "long", ...(withYear && { year: "numeric" }) }).format(ms);
    return time === "00:00" ? day : `${day} at ${time}`;
  };

  let shift = 0, showAll = false;               // set by the author tools
  const now = () => Date.now() + shift;

  /* ---------- Deck ---------- */
  $$("script[data-cards]").forEach((s) => {
    const src = s.getAttribute("src");
    if (!DECK_FILES.includes(src)) problems.push(`${src} didn't load. Usually a missing comma, quote or bracket near your last edit.`);
  });
  if (!window.SETTINGS) problems.push("content/settings.js didn't load. Usually a missing comma, quote or bracket near your last edit.");

  const stages = S.stages.map((s) => ({ ...s }));
  const seen = new Set();
  const deck = [];
  DECK.forEach((raw, i) => {
    if (!raw) return;
    const card = { numeral: "", subtitle: "", theme: "", image: "", ...raw };
    if (!card.id) { problems.push(`Card number ${i + 1} (${card.name || "no name"}) has no id, so it was skipped.`); return; }
    if (seen.has(card.id)) { problems.push(`Two cards use the id "${card.id}". Only the first is shown.`); return; }
    seen.add(card.id);
    card.name = card.name || card.id;
    card.at = card.reveal ? parseDate(card.reveal) : null;
    if (card.reveal && card.at === null) problems.push(`${card.name}: can't read the date "${card.reveal}". Use 2027-01-31 or 2027-01-31 18:00.`);
    if (card.theme && !S.themes.some((t) => t.id === card.theme)) { problems.push(`${card.name}: theme "${card.theme}" isn't listed in settings.js.`); card.theme = ""; }
    if (!stages.some((s) => s.id === card.stage)) {
      problems.push(`${card.name}: stage "${card.stage}" isn't in settings.js, so it hangs at the very top.`);
      card.stage = "_other";
    }
    deck.push(card);
  });
  if (deck.some((c) => c.stage === "_other")) {
    stages.push({ id: "_other", name: "Off the map", altitude: (stages.at(-1)?.altitude || 0) + 200, layout: "camp" });
  }
  /* Climbing order: stage by stage, then in file order */
  const climbOrder = stages.flatMap((s) => deck.filter((c) => c.stage === s.id));

  const isOpen = (c) => showAll || (c.at !== null && c.at <= now());
  const onMountain = (c) => isOpen(c) || (!c.secret && S.lockedCards !== "hidden");
  const nextUp = () => deck.filter((c) => c.at !== null && c.at > now()).sort((a, b) => a.at - b.at)[0];
  const newest = () => deck.filter((c) => c.at !== null && c.at <= now()).sort((a, b) => b.at - a.at)[0];
  const namesHidden = (c) => !isOpen(c) && (!S.showLockedNames || c.secret);
  const publicName = (c) => (namesHidden(c) ? "Unknown card" : c.name);

  let opened = new Set(memory.get("opened", []));

  /* ---------- Pictures: named file, or images/<id>.jpg / .png / .webp ---------- */
  const pictures = {};
  function picture(card) {
    return pictures[card.id] ??= new Promise((done) => {
      const tries = card.image ? [imagePath(card.image)] : ["jpg", "png", "webp"].map((x) => `images/${card.id}.${x}`);
      const attempt = () => {
        const src = tries.shift();
        if (!src) return done(null);
        const img = new Image();
        img.onload = () => done(src);
        img.onerror = attempt;
        img.src = src;
      };
      attempt();
    });
  }
  function hangPicture(box, card, alt) {
    box.innerHTML = `<div class="no-picture"><span>${escapeHTML(card.numeral)}</span>${
      AT_HOME && box.matches(".overlay-picture") ? `<p>Your picture goes here. Save it as <b>images/${escapeHTML(card.image || card.id + ".jpg")}</b></p>` : ""}</div>`;
    picture(card).then((src) => {
      if (!src || box.dataset.for !== card.id) return;
      const img = new Image(); img.src = src; img.alt = alt;
      box.replaceChildren(img);
    });
  }

  /* ---------- Building the mountain ---------- */
  const mountain = $(".mountain");

  function cardHTML(c) {
    const back = S.cardBack
      ? `<img src="${escapeHTML(imagePath(S.cardBack))}" alt="">`
      : `<svg><use href="#contours"/></svg>`;
    return `<li class="hang"><button type="button" class="card" data-card="${escapeHTML(c.id)}">
      <span class="turn"><span class="back">${back}</span><span class="front"></span></span>
      <span class="label"><span class="label-name"></span><span class="label-when"></span></span>
    </button></li>`;
  }

  function dress(button) {
    const c = deck.find((x) => x.id === button.dataset.card), open = isOpen(c);
    button.classList.toggle("is-open", open);
    button.classList.toggle("is-new", open && !opened.has(c.id));
    button.classList.toggle("is-next", !open && c === nextUp());
    $(".label-name", button).textContent = publicName(c);
    const when = open ? (opened.has(c.id) ? "" : "Not opened yet")
      : c.at ? `Turns over ${formatDate(c.at, new Date(c.at).getFullYear() !== new Date(now()).getFullYear())}` : "No date yet";
    $(".label-when", button).textContent = when;
    const front = $(".front", button);
    if (open && front.dataset.for !== c.id) {
      front.dataset.for = c.id;
      hangPicture(front, c, "");
    } else if (!open) { delete front.dataset.for; front.innerHTML = ""; }
  }

  function build() {
    $$(".stage, .summit", mountain).forEach((el) => el.remove());
    const parts = stages.map((s) => {
      const cards = climbOrder.filter((c) => c.stage === s.id && onMountain(c));
      if (!cards.length) return "";
      return `<section class="stage" data-stage="${escapeHTML(s.id)}">
        <h2 class="signpost">${escapeHTML(s.name)} <span>${Number(s.altitude || 0).toLocaleString("en-GB").replace(",", " ")} m</span></h2>
        <ul class="${s.layout === "camp" ? "camp" : "trail"}">${cards.map(cardHTML).join("")}</ul>
      </section>`;
    });
    mountain.insertAdjacentHTML("beforeend", parts.join("") + `<section class="summit"><p>${escapeHTML(S.summitText)}</p></section>`);
    $$(".card", mountain).forEach(dress);

    const rail = stages.filter((s) => $(`[data-stage="${CSS.escape(s.id)}"]`));
    $(".altimeter").innerHTML = [...rail].reverse().map((s) =>
      `<a href="#" data-go="${escapeHTML(s.id)}">${escapeHTML(s.name)}</a>`).join("") + `<a href="#" data-go="base">The foot</a>`;
    drawRope(); onScroll();
  }

  /* ---------- Rope: strung through the top of every card, in climbing order ---------- */
  function drawRope() {
    const svg = $(".rope"), box = mountain.getBoundingClientRect();
    if (!box.width) return;
    const spot = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top, open: $(".card", el).classList.contains("is-open") };
    };
    /* Wide screens: up through the gap beside the title. Narrow: in from the side, above it. */
    const hero = $(".hero").offsetTop, wide = innerWidth > 1179;
    const points = [wide ? { x: box.width * 0.62, y: box.height + 20, open: true } : { x: box.width + 60, y: hero + 40, open: true }];
    $$(".stage", mountain).forEach((stage) => {
      const list = $("ul", stage), hung = $$(".hang", list).map(spot);
      if (list.matches(".trail")) { points.push(...hung); return; }
      const rows = [];
      hung.sort((a, b) => b.y - a.y).forEach((p) => {
        const row = rows.at(-1);
        row && Math.abs(row[0].y - p.y) < 30 ? row.push(p) : rows.push([p]);
      });
      rows.forEach((row) => {
        row.sort((a, b) => a.x - b.x);
        const from = points.at(-1).x;
        if (Math.abs(row.at(-1).x - from) < Math.abs(row[0].x - from)) row.reverse();
        points.push(...row);
      });
    });
    const flag = { x: box.width * 0.5, y: Math.max(230, innerHeight * 0.42) };
    points.push(flag);

    const strand = (list) => list.slice(1).reduce((d, b, i) => {
      const a = list[i], dist = Math.hypot(b.x - a.x, b.y - a.y);
      return d + `Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 + Math.min(70, dist * 0.16)).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    }, `M${list[0].x.toFixed(1)} ${list[0].y.toFixed(1)}`);

    let reached = 0;
    points.forEach((p, i) => { if (p.open) reached = i; });
    const done = strand(points.slice(0, reached + 1)), ahead = strand(points.slice(reached));
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.style.height = box.height + "px";
    svg.innerHTML = `<path class="rope-ahead" d="${ahead}"/>
      ${reached ? `<path class="rope-core" d="${done}"/><path class="rope-fleck" d="${done}"/>` : ""}
      <g transform="translate(${flag.x} ${flag.y})"><path class="flag-pole" d="M0 6V-74"/><path class="flag" d="M0-74Q18-84 34-72T66-72L58-54 66-38Q50-32 34-40T0-40Z"/></g>`;
  }
  new ResizeObserver(() => { drawRope(); onScroll(); }).observe(mountain);

  /* ---------- Scroll: 0 at the foot, 1 at the summit ---------- */
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    Scenery.climb(max > 0 ? Math.min(1, Math.max(0, 1 - scrollY / max)) : 0);
    const away = $(".hero").getBoundingClientRect().top > innerHeight * 0.35;
    $(".bar-count").classList.toggle("is-shown", away);
    $(".altimeter").classList.toggle("is-shown", away);
    let here = "base";
    $$(".stage", mountain).forEach((s) => { if (s.getBoundingClientRect().bottom > innerHeight * 0.55) here = s.dataset.stage; });
    $$(".altimeter a").forEach((a) => (a.dataset.go === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }
  let queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onScroll(); });
  }, { passive: true });

  function go(where) {
    const behavior = calm.matches ? "auto" : "smooth";
    if (where === "base") return scrollTo({ top: document.documentElement.scrollHeight, behavior });
    if (where === "newest") {
      const el = newest() && $(`[data-card="${CSS.escape(newest().id)}"]`);
      if (el) { el.scrollIntoView({ block: "center", behavior }); el.focus({ preventScroll: true }); }
      else $(".stage")?.scrollIntoView({ block: "end", behavior });
      return;
    }
    $(`[data-stage="${CSS.escape(where)}"]`)?.scrollIntoView({ block: "end", behavior });
  }

  /* ---------- Countdown ---------- */
  const two = (n) => String(n).padStart(2, "0");
  function timeLeft(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
  }
  let wasOpen = new Set(), shownNext;

  function tick(first) {
    const open = new Set(deck.filter(isOpen).map((c) => c.id));
    const turned = [...open].filter((id) => !wasOpen.has(id));
    const lost = [...wasOpen].some((id) => !open.has(id));
    if (first || turned.length || lost) {
      wasOpen = open;
      const missing = turned.some((id) => !$(`[data-card="${CSS.escape(id)}"]`));
      if (first || missing || lost) build();
      else { $$(".card", mountain).forEach(dress); drawRope(); }
      if (!first && turned.length && !showAll) {
        const last = deck.find((c) => c.id === turned.at(-1));
        toast(turned.length > 1 ? `${turned.length} cards have turned over` : `${last.name} has turned over`, last);
      }
      const climb = $(".climb");
      climb.textContent = newest() ? "Climb to the newest card" : "Start climbing";
      const visible = deck.filter(onMountain).length;
      $(".hero-tally").textContent = visible > open.size ? `${open.size} of ${visible} cards turned over so far`
        : `${open.size} ${open.size === 1 ? "card" : "cards"} turned over so far`;
      shownNext = undefined;
    }

    const next = nextUp(), bar = $(".bar-count");
    if (next?.id !== shownNext?.id || shownNext === undefined) {
      shownNext = next || null;
      $(".hero-count").classList.toggle("is-quiet", !next);
      $(".count-label").textContent = next ? `${namesHidden(next) ? "The next card" : next.name} turns over in` : "The next date isn't set yet";
      $(".count-date").textContent = next ? formatDate(next.at) : "Check back soon.";
      $(".count-clock").innerHTML = next ? ["day", "hour", "min", "sec"].map((u) => `<span class="unit"><b data-u="${u[0]}"></b><i data-n="${u[0]}"></i></span>`).join("") : "";
      bar.hidden = !next;
    }
    if (next) {
      const t = timeLeft(next.at - now());
      $$(".count-clock b").forEach((b) => (b.textContent = b.dataset.u === "d" ? t.d : two(t[b.dataset.u])));
      const words = { d: t.d === 1 ? "day" : "days", h: "hours", m: "minutes", s: "seconds" };
      $$(".count-clock i").forEach((i) => (i.textContent = words[i.dataset.n]));
      bar.textContent = `${namesHidden(next) ? "Next card" : next.name} in ${t.d ? t.d + "d " : ""}${two(t.h)}:${two(t.m)}:${two(t.s)}`;
    }
  }

  let toastTimer;
  function toast(text, card) {
    const box = $(".toast");
    box.textContent = text;
    if (card) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "Open it"; b.onclick = () => { box.classList.remove("is-shown"); openCard(card.id); };
      box.append(b);
    }
    box.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("is-shown"), card ? 12000 : 3200);
  }

  /* ---------- Overlay ---------- */
  const overlay = $(".overlay");
  let current = null;
  const setHash = (id) => { try { history.replaceState(null, "", id ? "#" + id : location.pathname + location.search); } catch { /* fine */ } };

  function openCard(id) {
    const c = deck.find((x) => x.id === id);
    if (!c || !isOpen(c)) return;
    current = c;
    opened.add(id); memory.set("opened", [...opened]); memory.set("last", id);
    const button = $(`[data-card="${CSS.escape(id)}"]`);
    if (button) dress(button);

    $("#overlay-name").innerHTML = `${c.numeral ? `<span>${escapeHTML(c.numeral)}</span> ` : ""}${escapeHTML(c.name)}`;
    $(".overlay-subtitle").textContent = c.subtitle;
    $(".overlay-body").innerHTML = renderBlocks(c.body) ||
      (AT_HOME ? `<p class="hint">No words yet. Add blocks to the <b>body</b> of "${escapeHTML(c.id)}" in the content folder.</p>` : "");
    const box = $(".overlay-picture");
    box.dataset.for = c.id;
    hangPicture(box, c, c.imageAlt || c.name);

    const row = climbOrder.filter(isOpen), i = row.indexOf(c);
    $$(".step").forEach((b) => {
      const to = row[i + +b.dataset.step];
      b.hidden = !to;
      b.dataset.to = to ? to.id : "";
    });
    $(".overlay-scroll").scrollTop = 0;
    if (themeChoice() === "follow") applyTheme(c.theme || S.defaultTheme);
    setHash(id);

    if (!overlay.open) {
      overlay.showModal();
      if (button && !calm.matches) {
        const from = $(".turn", button).getBoundingClientRect(), to = overlay.getBoundingClientRect();
        if (from.bottom > 0 && from.top < innerHeight) overlay.animate([
          { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: 0.3 },
          { transform: "none", opacity: 1 },
        ], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    }
  }
  overlay.addEventListener("close", () => {
    setHash("");
    $(".overlay-body").innerHTML = "";          // stops any video or song
    if (current) $(`[data-card="${CSS.escape(current.id)}"]`)?.focus({ preventScroll: false });
  });
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.close(); });
  $(".overlay-close").onclick = () => overlay.close();
  $$(".step").forEach((b) => (b.onclick = () => { openCard(b.dataset.to); $("#overlay-name").scrollIntoView({ block: "nearest" }); }));
  overlay.addEventListener("keydown", (e) => {
    const side = { ArrowLeft: "-1", ArrowRight: "1" }[e.key];
    const b = side && $(`.step[data-step="${side}"]`);
    if (b && !b.hidden) b.click();
  });

  mountain.addEventListener("click", (e) => {
    const button = e.target.closest(".card");
    if (!button) return;
    const c = deck.find((x) => x.id === button.dataset.card);
    if (isOpen(c)) return openCard(c.id);
    if (!calm.matches) button.animate([{ rotate: "0deg" }, { rotate: "2.5deg" }, { rotate: "-2deg" }, { rotate: "1deg" }, { rotate: "0deg" }], { duration: 420 });
    toast(c.at ? `${publicName(c)} stays face down until ${formatDate(c.at)}` : `${publicName(c)} has no date yet`);
  });
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-go]");
    if (link) { e.preventDefault(); go(link.dataset.go); }
  });

  /* A sheen that follows the pointer across turned-over cards */
  mountain.addEventListener("pointermove", (e) => {
    const card = e.pointerType === "mouse" && e.target.closest(".card.is-open");
    if (!card) return;
    const r = $(".turn", card).getBoundingClientRect();
    card.style.setProperty("--mx", ((e.clientX - r.left) / r.width).toFixed(3));
    card.style.setProperty("--my", ((e.clientY - r.top) / r.height).toFixed(3));
  });

  /* ---------- Themes ---------- */
  const themeChoice = () => {
    const t = memory.get("theme", session.theme);
    return t === "follow" || S.themes.some((x) => x.id === t) ? t : session.theme;
  };
  const session = { theme: S.followCards ? "follow" : S.defaultTheme };   // used when nothing can be remembered

  S.themes.filter((t) => t.id !== "night-climb").forEach((t) => {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.href = `themes/${t.id}.css`;
    link.onload = Scenery.readTheme;
    link.onerror = () => { problems.push(`themes/${t.id}.css wasn't found.`); authorTools(); };
    document.head.append(link);
  });
  function applyTheme(id) {
    if (document.documentElement.dataset.theme === id) return;
    document.documentElement.dataset.theme = id;
    Scenery.readTheme();
  }
  function followTheme() {
    const last = deck.find((c) => c.id === memory.get("last"));
    return (last && isOpen(last) && last.theme) || S.defaultTheme;
  }
  const menu = $(".theme-menu"), menuButton = $(".theme-button");
  menu.innerHTML = `<fieldset><legend>Theme</legend>${
    [{ id: "follow", name: "Follow the cards", note: "The last card you opened sets it" }, ...S.themes].map((t) =>
      `<label><input type="radio" name="theme" value="${escapeHTML(t.id)}"><span>${escapeHTML(t.name)}${t.note ? `<small>${t.note}</small>` : ""}</span></label>`).join("")}</fieldset>`;
  const showChoice = () => { const r = $(`input[value="${CSS.escape(themeChoice())}"]`, menu); if (r) r.checked = true; };
  menu.addEventListener("change", (e) => {
    session.theme = e.target.value; memory.set("theme", session.theme);
    applyTheme(session.theme === "follow" ? followTheme() : session.theme);
  });
  const toggleMenu = (show) => { menu.hidden = !show; menuButton.setAttribute("aria-expanded", show); if (show) $("input:checked", menu)?.focus(); };
  menuButton.onclick = () => toggleMenu(menu.hidden);
  document.addEventListener("click", (e) => { if (!menu.hidden && !e.target.closest(".theme-picker")) toggleMenu(false); });
  $(".theme-picker").addEventListener("keydown", (e) => { if (e.key === "Escape") { toggleMenu(false); menuButton.focus(); } });

  /* ---------- Author tools: only on your own computer ---------- */
  function authorTools() {
    if (!AT_HOME) return;
    let box = $(".author");
    if (!box) {
      document.body.insertAdjacentHTML("beforeend", `<details class="author"><summary></summary>
        <p>Only you see this. It isn't shown on the shared site.</p>
        <label>Pretend it is <input type="datetime-local" class="pretend"></label>
        <label class="check"><input type="checkbox" class="show-all"> Turn every card over</label>
        <button type="button" class="reset">Back to now</button>
        <ul></ul></details>`);
      box = $(".author");
      $(".pretend", box).onchange = (e) => {
        const at = parseDate(e.target.value);
        shift = at === null ? 0 : at - Date.now();
        tick();
      };
      $(".show-all", box).onchange = (e) => { showAll = e.target.checked; tick(); };
      $(".reset", box).onclick = () => { shift = 0; showAll = false; $(".pretend", box).value = ""; $(".show-all", box).checked = false; tick(); };
    }
    $("summary", box).textContent = problems.length ? `Preview (${problems.length} to fix)` : "Preview";
    box.classList.toggle("has-problems", problems.length > 0);
    if (problems.length) box.open = true;
    $("ul", box).innerHTML = problems.map((p) => `<li>${escapeHTML(p)}</li>`).join("");
  }
  if (!window.SETTINGS) problems.splice(0, problems.length, ...problems.filter((p) => p.includes("didn't load")));   // the rest is knock-on
  problems.forEach((p) => console.warn("[The Ascent] " + p));

  /* ---------- Start ---------- */
  document.title = S.title;
  $(".hero h1").textContent = $(".bar-title").textContent = S.title;
  $(".hero-intro").textContent = S.intro;
  document.documentElement.dataset.theme = "";
  applyTheme(themeChoice() === "follow" ? followTheme() : themeChoice());
  showChoice();
  tick(true);
  authorTools();
  setInterval(() => tick(), 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

  try { history.scrollRestoration = "manual"; } catch { /* fine */ }
  const toFoot = () => scrollTo(0, document.documentElement.scrollHeight);
  const linked = decodeURIComponent(location.hash.slice(1));
  toFoot();
  let moved = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((e) => addEventListener(e, () => (moved = true), { once: true, passive: true }));
  document.fonts?.ready.then(() => { drawRope(); if (!moved) toFoot(); });
  if (linked) {
    const c = deck.find((x) => x.id === linked);
    if (c && isOpen(c)) { $(`[data-card="${CSS.escape(linked)}"]`)?.scrollIntoView({ block: "center" }); moved = true; openCard(linked); }
  }
})();
