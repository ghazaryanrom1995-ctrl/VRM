/* =====================================================================
   VRM v3 — site refinements (2026-12-14)
   Loads after app-1.js, vrm-home2.js, offer*.js, vrm-overrides/apply.js
   and pricing*.js; before mobile.js (deferred).
   - texts: hero CTA, footer logos, specific "learn more" links, legal data
   - free mockup page link, hero note, WhatsApp contact
   - Armenian / Russian version of the before/after demo
   - process durations, service filters, page <h1>, a11y fixes
   ===================================================================== */
(function () {
  "use strict";
  if (window.__vrmV3 || typeof I18N === "undefined") return; window.__vrmV3 = true;
  const D = document, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => Array.from(r.querySelectorAll(s));
  const L = () => (D.documentElement.lang || "hy").slice(0, 2);
  const WA = () => { const c = (typeof CONFIG === "object" && CONFIG.contact) || {}; return String(c.whatsapp || c.phone || "").replace(/\D/g, ""); };
  const PHONE = () => { const d = WA(); return d.length === 11 ? `+374 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : d; };
  const MAIL = () => ((typeof CONFIG === "object" && CONFIG.contact && CONFIG.contact.email) || "info@vrm.am");

  /* ---------- 1. texts ---------- */
  const TX = {
    hy: {
      heroCta2: "Ստանալ անվճար մակետ",
      kase: {"e": "ԻՆՉՊԵՍ ԵՆՔ ԱՇԽԱՏՈՒՄ", "t": "Ինչպես կանեինք ձեր ոլորտի համար", "d": "Ներկայացված նախագծերը կոնցեպտներ են։ Ահա թե ինչպես նույն մոտեցումը կկիրառենք ձեր բիզնեսի համար՝ օրինակ սրճարանի, գեղեցկության սրահի կամ խանութի։", "s": [{"t": "Վերլուծություն", "d": "Ուսումնասիրում ենք ձեր հաճախորդներին, մրցակիցներին և այն, ինչ պետք է անի կայքը՝ ամրագրում, պատվեր կամ զանգ։"}, {"t": "Կառուցվածք", "d": "Կազմում ենք էջերը և բաժինները ձեր ոլորտի համար՝ մենյու, ծառայություններ, գներ, պատկերասրահ, կապ։"}, {"t": "Դիզայն և մակետ", "d": "72 ժամում պատրաստում ենք գլխավոր էջի անվճար նախնական մակետը, որպեսզի տեսնեք արդյունքը մինչև որոշում կայացնելը։"}], "a1": "Տեսնել ոլորտների օրինակները", "a2": "Ստանալ անվճար մակետ"},
      heroNote: "Անվճար նախնական մակետ 72 ժամում · առանց կանխավճարի և պարտավորության",
      navFree: "Անվճար մակետ",
      logos: "Մեր լոգոները",
      s2go: ["Տեսնել բիզնես կայքերը", "Տեսնել առցանց խանութները", "Տեսնել հրավիրատոմսերը", "Տեսնել թվային CV-ները"],
      wa: "Գրել WhatsApp-ով",
      quickT: "Ժամանակ չունե՞ք ամբողջական ձևի համար",
      quickD: "Ուղարկեք կարճ հաղորդագրություն կամ գրեք WhatsApp-ով. մենք կկապվենք և միասին կլրացնենք մանրամասները։",
      quickMsg: "Գրել կարճ հաղորդագրություն",
      filters: { label: "Զտել ծառայությունները", all: "Բոլորը", biz: "Բիզնեսի համար", shop: "Առցանց վաճառք", personal: "Անձնական" },
      dur: ["≈ 1 օր", "", "1–2 օր", "{a}–{b} օր՝ ըստ փաթեթի", "1–3 օր", "1 օր"],
      durNote: "Ժամկետները մոտավոր են և կախված են նախագծի ծավալից ու տեղեկատվության տրամադրումից։",
      privacy: [
        ["Կապ", "Հարցերի և տվյալների վերաբերյալ դիմումների համար գրեք {mail} հասցեին կամ WhatsApp-ով՝ {phone}։"],
        ["Հայտերի մշակում", "Ձեր հայտը պահվում է պաշտպանված տվյալների բազայում։ Նոր հայտի մասին VRM-ը ծանուցում է ստանում էլ. փոստով և Telegram-ով։ Ձեր տվյալները չենք վաճառում և չենք փոխանցում երրորդ անձանց՝ գովազդային նպատակով։"]
      ],
      terms: [
        ["Անվճար նախնական մակետ", "Անվճար առաջարկը ներառում է կայքի գլխավոր էջի նախնական դիզայնի մակետ, որը պատրաստվում է անհրաժեշտ տեղեկատվությունը ստանալուց հետո 72 ժամվա ընթացքում։ Կանխավճար չի պահանջվում, իսկ հայտը ինքնաբերաբար վճարովի պատվերի չի վերածվում։"],
        ["Գներ", "Կայքում ներկայացված գները մեկնարկային են և նշված են ՀՀ դրամով։ Վերջնական արժեքը համաձայնեցվում է անհատապես՝ նախքան աշխատանքների մեկնարկը։"],
        ["Կապ", "{mail} · WhatsApp՝ {phone}"]
      ],
      pageH1: { services: "Ծառայություններ", work: "Աշխատանքներ", process: "Աշխատանքի գործընթաց", pricing: "Փաթեթներ և գներ", free: "Անվճար նախնական մակետ", about: "Ինչու VRM", start: "Սկսել նախագիծը" }
    },
    en: {
      heroCta2: "Get a free mockup",
      kase: {"e": "HOW WE WORK", "t": "How we would do it for your industry", "d": "The projects shown are concepts. Here is how we apply the same approach to your business — for example a café, a beauty salon or a shop.", "s": [{"t": "Research", "d": "We study your customers, your competitors and what the website must do: bookings, orders or calls."}, {"t": "Structure", "d": "We plan the pages and sections for your industry: menu, services, prices, gallery, contact."}, {"t": "Design and mockup", "d": "Within 72 hours we prepare a free preliminary homepage mockup, so you see the result before you decide."}], "a1": "See industry examples", "a2": "Get a free mockup"},
      heroNote: "Free preliminary mockup in 72 hours · no advance payment, no obligation",
      navFree: "Free mockup",
      logos: "Our logos",
      s2go: ["See business websites", "See online stores", "See invitations", "See digital CVs"],
      wa: "Message on WhatsApp",
      quickT: "No time for the full form?",
      quickD: "Send a short message or write on WhatsApp — we will get back to you and go through the details together.",
      quickMsg: "Send a short message",
      filters: { label: "Filter services", all: "All", biz: "For business", shop: "Online sales", personal: "Personal" },
      dur: ["≈ 1 day", "", "1–2 days", "{a}–{b} days by package", "1–3 days", "1 day"],
      durNote: "Timeframes are approximate and depend on the scope and on when we receive the information.",
      privacy: [
        ["Contact", "For questions or data requests, write to {mail} or on WhatsApp: {phone}."],
        ["How requests are handled", "Your request is stored in a protected database. VRM is notified of new requests by email and Telegram. We do not sell your data or share it with third parties for advertising."]
      ],
      terms: [
        ["Free preliminary mockup", "The free offer includes a preliminary design mockup of the website homepage, prepared within 72 hours after we receive the necessary information. No advance payment is required, and a request never turns into a paid order automatically."],
        ["Prices", "Prices on this website are starting prices in Armenian dram (AMD). The final price is agreed individually before work begins."],
        ["Contact", "{mail} · WhatsApp: {phone}"]
      ],
      pageH1: { services: "Services", work: "Work", process: "How we work", pricing: "Packages and prices", free: "Free preliminary mockup", about: "Why VRM", start: "Start a project" }
    },
    ru: {
      heroCta2: "Получить бесплатный макет",
      kase: {"e": "КАК МЫ РАБОТАЕМ", "t": "Как мы сделали бы это для вашей сферы", "d": "Показанные проекты — концепты. Вот как мы применим тот же подход к вашему бизнесу — например, к кафе, салону красоты или магазину.", "s": [{"t": "Анализ", "d": "Изучаем ваших клиентов, конкурентов и то, что должен делать сайт: запись, заказ или звонок."}, {"t": "Структура", "d": "Планируем страницы и разделы для вашей сферы: меню, услуги, цены, галерея, контакты."}, {"t": "Дизайн и макет", "d": "За 72 часа готовим бесплатный предварительный макет главной страницы, чтобы вы увидели результат до решения."}], "a1": "Смотреть примеры по сферам", "a2": "Получить бесплатный макет"},
      heroNote: "Бесплатный предварительный макет за 72 часа · без предоплаты и обязательств",
      navFree: "Бесплатный макет",
      logos: "Наши логотипы",
      s2go: ["Смотреть сайты для бизнеса", "Смотреть интернет-магазины", "Смотреть приглашения", "Смотреть цифровые резюме"],
      wa: "Написать в WhatsApp",
      quickT: "Нет времени на полную форму?",
      quickD: "Отправьте короткое сообщение или напишите в WhatsApp — мы свяжемся с вами и уточним детали вместе.",
      quickMsg: "Написать короткое сообщение",
      filters: { label: "Фильтр услуг", all: "Все", biz: "Для бизнеса", shop: "Онлайн-продажи", personal: "Личное" },
      dur: ["≈ 1 день", "", "1–2 дня", "{a}–{b} дней по пакету", "1–3 дня", "1 день"],
      durNote: "Сроки ориентировочные и зависят от объёма проекта и от того, когда мы получим информацию.",
      privacy: [
        ["Контакты", "По вопросам и запросам о данных пишите на {mail} или в WhatsApp: {phone}."],
        ["Обработка заявок", "Ваша заявка хранится в защищённой базе данных. О новых заявках VRM получает уведомления по электронной почте и в Telegram. Мы не продаём ваши данные и не передаём их третьим лицам в рекламных целях."]
      ],
      terms: [
        ["Бесплатный предварительный макет", "Бесплатное предложение включает предварительный макет дизайна главной страницы сайта, который готовится в течение 72 часов после получения необходимой информации. Предоплата не требуется, а заявка не превращается в платный заказ автоматически."],
        ["Цены", "Цены на сайте — стартовые и указаны в армянских драмах. Итоговая стоимость согласуется индивидуально до начала работ."],
        ["Контакты", "{mail} · WhatsApp: {phone}"]
      ],
      pageH1: { services: "Услуги", work: "Работы", process: "Как мы работаем", pricing: "Пакеты и цены", free: "Бесплатный предварительный макет", about: "Почему VRM", start: "Начать проект" }
    }
  };
  const fill = s => String(s).replace("{mail}", MAIL()).replace("{phone}", PHONE());
  const legalOnce = new WeakSet();
  Object.keys(TX).forEach(l => {
    const I = I18N[l], x = TX[l]; if (!I) return;
    I.v3 = x;
    if (I.hero) I.hero.cta2 = x.heroCta2;
    if (I.foot) I.foot.logos = x.logos;
    if (I.nav) I.nav.free = x.navFree;
    if (I.h7 && I.h7.s2 && Array.isArray(I.h7.s2.items)) I.h7.s2.items.forEach((it, i) => { if (x.s2go[i]) it.go = x.s2go[i]; });
    if (I.legal && I.legal.privacy && !legalOnce.has(I.legal)) {
      legalOnce.add(I.legal);
      I.legal.privacy.secs = I.legal.privacy.secs.concat(x.privacy.map(([a, b]) => [a, fill(b)]));
      I.legal.terms.secs = I.legal.terms.secs.concat(x.terms.map(([a, b]) => [a, fill(b)]));
    }
  });
  const T = k => { const o = (I18N[L()] || I18N.hy).v3; return k.split(".").reduce((a, p) => (a == null ? a : a[p]), o); };

  /* ---------- 2. markup ---------- */
  const ICON = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 2.5 4 14h7l-1 7.5 9-11.5h-7z" fill="currentColor"/></svg>'
  };
  const waHref = () => "https://wa.me/" + WA();

  function markup() {
    /* hero: second CTA goes to the free mockup page + one-line note */
    const cta = $(".lh-cta");
    if (cta && !$(".lh-note")) cta.insertAdjacentHTML("afterend", '<p class="lh-note"><span class="lh-dot" aria-hidden="true"></span><span data-i18n="v3.heroNote"></span></p>');

    /* "learn more" → specific link text per card */
    $$("#solutions .s2-it").forEach((a, i) => { const s = $(".s2-go > span", a); if (s) s.setAttribute("data-i18n", "h7.s2.items." + i + ".go"); });

    /* final CTA cards: clear brand icons, equal height, WhatsApp */
    const cards = $$("#cta .cm");
    if (cards.length === 3 && !$("#cta .cm-wa")) {
      const [ig, msg, go] = cards;
      const ic = (card, svg, cls) => { const b = $(".cm-ic", card); if (b) { b.innerHTML = svg; b.classList.add("v3-ic", cls); } };
      ic(ig, ICON.ig, "is-ig"); ic(msg, ICON.wa, "is-wa"); ic(go, ICON.bolt, "is-go");
      const igBtn = $("a.btn", ig); if (igBtn && !$("svg", igBtn)) igBtn.insertAdjacentHTML("afterbegin", ICON.ig);
      const mBtn = $("button.btn", msg); if (mBtn && !$("svg", mBtn)) mBtn.insertAdjacentHTML("afterbegin", ICON.mail);
      if (mBtn) mBtn.insertAdjacentHTML("afterend", `<a class="btn btn-ghost btn-sm cm-wa" target="_blank" rel="noopener noreferrer" data-track="cta_click" data-track-label="whatsapp_cta">${ICON.wa}<span data-i18n="v3.wa"></span></a>`);
      const act = D.createElement("div"); act.className = "cm-acts"; if (mBtn) { mBtn.before(act); act.append(mBtn, $(".cm-wa", msg)); }
    }


    /* work page: "how we would do it for your industry" */
    const wk = $("#work");
    if (wk && !$("#v3Case")) {
      wk.insertAdjacentHTML("beforeend", `<div class="container v3-case" id="v3Case"><div class="v3-case-h"><span class="eyebrow" data-i18n="v3.kase.e"></span><h3 data-i18n="v3.kase.t"></h3><p data-i18n="v3.kase.d"></p></div>
        <ol class="v3-case-s">${[0, 1, 2].map(i => `<li><span class="v3-case-n">0${i + 1}</span><b data-i18n="v3.kase.s.${i}.t"></b><span data-i18n="v3.kase.s.${i}.d"></span></li>`).join("")}</ol>
        <div class="v3-case-a"><a class="btn btn-primary btn-sm" href="#industries" data-sec="industries" data-track="cta_click" data-track-label="work_case_industries"><span data-i18n="v3.kase.a1"></span></a><button type="button" class="btn btn-ghost btn-sm" data-fo-open data-fo-src="work_case"><span data-i18n="v3.kase.a2"></span></button></div></div>`);
    }

    /* start page: quick contact instead of the long configurator */
    const cfg = $("#configurator .container") || $("#configurator");
    if (cfg && !$("#v3Quick")) {
      cfg.insertAdjacentHTML("afterbegin", `<div class="v3-quick" id="v3Quick"><div><h3 data-i18n="v3.quickT"></h3><p data-i18n="v3.quickD"></p></div>
        <div class="v3-quick-a"><button type="button" class="btn btn-primary btn-sm" data-v3-msg data-track="cta_click" data-track-label="quick_message">${ICON.mail}<span data-i18n="v3.quickMsg"></span></button>
        <a class="btn btn-ghost btn-sm cm-wa" target="_blank" rel="noopener noreferrer" data-track="cta_click" data-track-label="whatsapp_quick">${ICON.wa}<span data-i18n="v3.wa"></span></a></div></div>`);
    }

    /* services page: filters (business / online sales / personal) */
    const sx = $("#svcX");
    if (sx && !$("#v3Filt")) {
      sx.insertAdjacentHTML("beforebegin", `<div class="v3-filt" id="v3Filt" role="group" data-i18n-aria="v3.filters.label">${["all", "biz", "shop", "personal"].map((k, i) => `<button type="button" class="chip" data-v3f="${k}" aria-pressed="${i === 0}" data-i18n="v3.filters.${k}"></button>`).join("")}</div>`);
    }

    /* one <h1> per inner page (screen readers + SEO); home keeps the hero h1 */
    if (!$("#v3H1")) $("#main") && $("#main").insertAdjacentHTML("afterbegin", '<h1 class="sr-only" id="v3H1" hidden></h1>');

    /* language buttons: accessible name contains the visible text */
    $$(".lang button[data-lang]").forEach(b => { const full = b.getAttribute("title") || ""; b.setAttribute("aria-label", b.textContent.trim() + (full ? " — " + full : "")); });
  }

  /* ---------- 3. services filter ---------- */
  const GROUP = { biz: [0, 1, 2, 4, 5], shop: [3], personal: [6, 7] };
  D.addEventListener("click", e => {
    const f = e.target.closest("[data-v3f]");
    if (f) {
      const k = f.dataset.v3f;
      $$("[data-v3f]").forEach(b => b.setAttribute("aria-pressed", String(b === f)));
      $$("#svcX .sx").forEach(card => { const i = +card.dataset.svc; card.hidden = k !== "all" && !(GROUP[k] || []).includes(i); });
      try { if (typeof track === "function") track("service_filter", { group: k }); } catch (_) { /* ignore */ }
      return;
    }
    if (e.target.closest("[data-v3-msg]")) { e.preventDefault(); try { openDlg(); } catch (_) { const b = $("#msgBtn"); if (b) b.click(); } }
  });

  /* ---------- 4. process durations ---------- */
  function durations() {
    const P = window.VRM_PRICING, d = T("dur") || [];
    let a = 3, b = 25;
    if (P && P.packages) { const ds = Object.values(P.packages).map(p => p.days || []); a = Math.min(...ds.map(x => x[0] || a)); b = Math.max(...ds.map(x => x[1] || b)); }
    $$("#proc .ps").forEach((ps, i) => {
      let el = $(".v3-dur", ps);
      if (!el) { el = D.createElement("span"); el.className = "v3-dur"; const h = $("h3", ps); (h || ps).after(el); }
      el.textContent = (d[i] || "").replace("{a}", a).replace("{b}", b);
      el.hidden = !d[i];
    });
    const proc = $("#proc");
    if (proc) { let n = $("#v3DurNote"); if (!n) { n = D.createElement("p"); n.id = "v3DurNote"; n.className = "v3-durnote"; proc.after(n); } n.textContent = T("durNote") || ""; }
  }

  /* ---------- 5. before/after demo in the visitor's language ---------- */
  const BA = {
    "spa & wellness": ["սպա և վելնես", "спа и велнес"], "Treatments": ["Ծառայություններ", "Процедуры"], "Rituals": ["Ծեսեր", "Ритуалы"], "About": ["Մեր մասին", "О нас"], "Contact": ["Կապ", "Контакты"],
    "Book a visit": ["Ամրագրել այց", "Записаться"], "Day spa · Yerevan": ["Օրվա սպա · Երևան", "Дневной спа · Ереван"], "Slow down.": ["Դանդաղեցրեք։", "Замедлитесь."], "Breathe in.": ["Շնչեք խորը։", "Вдохните."],
    "Massage, facial and sauna rituals that reset body and mind. Open every day, 10:00–21:00.": ["Մերսում, դեմքի խնամք և սաունա՝ մարմնի և մտքի հանգստի համար։ Բաց ենք ամեն օր՝ 10:00–21:00։", "Массаж, уход за лицом и сауна для отдыха тела и разума. Открыты ежедневно, 10:00–21:00."],
    "Book a treatment": ["Ամրագրել", "Записаться"], "View treatments": ["Տեսնել ծառայությունները", "Смотреть процедуры"], "Aromatherapy massage": ["Արոմաթերապիա մերսում", "Аромамассаж"], "Hot stone ritual": ["Տաք քարերով մերսում", "Массаж горячими камнями"],
    "Sauna & herbal tea": ["Սաունա և բուսական թեյ", "Сауна и травяной чай"], "60 min": ["60 րոպե", "60 мин"], "75 min": ["75 րոպե", "75 мин"], "45 min": ["45 րոպե", "45 мин"],
    "Home": ["Գլխավոր", "Главная"], "About us": ["Մեր մասին", "О нас"], "Services": ["Ծառայություններ", "Услуги"], "Prices": ["Գներ", "Цены"], "Gallery": ["Պատկերասրահ", "Галерея"], "Contacts": ["Կապ", "Контакты"],
    "Welcome to Ellara Spa & Wellness": ["Բարի գալուստ Ellara Spa & Wellness", "Добро пожаловать в Ellara Spa & Wellness"],
    "Ellara Spa & Wellness offers massage, facial and sauna services in the center of the city. Our professional staff will help you to relax and feel better. We are open every day from 10:00 to 21:00. To make an appointment please call us or visit our salon.": ["Ellara Spa & Wellness-ը առաջարկում է մերսում, դեմքի խնամք և սաունա քաղաքի կենտրոնում։ Մեր մասնագետները կօգնեն ձեզ հանգստանալ։ Բաց ենք ամեն օր՝ 10:00–21:00։ Գրանցվելու համար զանգահարեք կամ այցելեք սրահ։", "Ellara Spa & Wellness предлагает массаж, уход за лицом и сауну в центре города. Наши специалисты помогут вам расслабиться. Мы открыты ежедневно с 10:00 до 21:00. Для записи позвоните нам или посетите салон."],
    "Our services": ["Մեր ծառայությունները", "Наши услуги"], "Aromatherapy massage — 60 min": ["Արոմաթերապիա մերսում — 60 րոպե", "Аромамассаж — 60 мин"], "Hot stone massage — 75 min": ["Տաք քարերով մերսում — 75 րոպե", "Массаж горячими камнями — 75 мин"],
    "Sauna and herbal tea — 45 min": ["Սաունա և բուսական թեյ — 45 րոպե", "Сауна и травяной чай — 45 мин"], "Facial treatments": ["Դեմքի խնամք", "Уход за лицом"], "Contact us": ["Կապվել մեզ հետ", "Связаться с нами"],
    "News": ["Նորություններ", "Новости"], "New gift cards are available at the reception.": ["Նոր նվեր-քարտերը հասանելի են ընդունարանում։", "Новые подарочные карты доступны на ресепшене."],
    "Working hours": ["Աշխատանքային ժամեր", "Часы работы"], "Mon–Sun: 10:00–21:00": ["Երկ–Կիր՝ 10:00–21:00", "Пн–Вс: 10:00–21:00"], "Address": ["Հասցե", "Адрес"], "Yerevan, Armenia": ["Երևան, Հայաստան", "Ереван, Армения"],
    "© Ellara Spa. All rights reserved.": ["© Ellara Spa։ Բոլոր իրավունքները պաշտպանված են։", "© Ellara Spa. Все права защищены."], "Tel: 010 55-55-55": ["Հեռ.՝ 010 55-55-55", "Тел.: 010 55-55-55"]
  };
  let baNodes = null;
  function baLang() {
    const root = $("#ba"); if (!root) return;
    if (!baNodes) {
      baNodes = [];
      const w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) { const k = n.nodeValue.trim(); if (BA[k] && !(n.parentElement && n.parentElement.closest("[data-i18n],[data-i18n-lines]"))) baNodes.push([n, k, n.nodeValue]); }
    }
    const l = L(), i = l === "hy" ? 0 : l === "ru" ? 1 : -1;
    baNodes.forEach(([n, k, orig]) => { n.nodeValue = i < 0 ? orig : orig.replace(k, BA[k][i]); });
  }

  /* ---------- 6. per-language refresh ---------- */
  function hrefs() { $$(".cm-wa").forEach(a => { a.href = waHref(); }); }
  function pageH1() {
    const h = $("#v3H1"); if (!h || typeof route === "undefined") return;
    const n = route && route.name, map = T("pageH1") || {};
    const txt = map[n]; h.hidden = !txt; h.textContent = txt || "";
  }
  function refresh() {
    try { applyI18n(D); } catch (_) { /* ignore */ }
    durations(); baLang(); hrefs(); pageH1();
  }

  markup(); refresh();
  window.VRM_V3_REFRESH = refresh;
  try { if (typeof buildFooter === "function") buildFooter(); } catch (_) { /* ignore */ }
  new MutationObserver(() => { refresh(); try { buildFooter(); } catch (_) { /* ignore */ } }).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("hashchange", () => setTimeout(pageH1, 0));
  if (typeof window.showRoute === "function") { const _sr = window.showRoute; window.showRoute = function () { const r = _sr.apply(this, arguments); try { pageH1(); } catch (_) { /* ignore */ } return r; }; }
  D.addEventListener("click", e => { if (e.target.closest("[data-route],[data-sec]")) setTimeout(pageH1, 50); });
})();
