/* =====================================================================
   VRM — PREMIUM HOMEPAGE (experiment): 7-section customer journey.
   Runs after app-1.js and reuses its globals: I18N, applyI18n, VZ, vzL, vzB, VZI, openSvc, cfgPick, goSec.
   ===================================================================== */
(() => {
  "use strict";
  /* ---------------------------------------------------------------- copy (hy · en · ru) */
  const TX = {
    hy: {
      hero: { badge: "VRM — VALUE. RESULTS. MASTERY.", title: ["Ձեր գաղափարը՝", "մեր թվային լուծումներով։"],
        text: "Ստեղծում ենք ժամանակակից կայքեր, առցանց խանութներ, թվային հրավիրատոմսեր և անհատական թվային լուծումներ՝ բիզնեսների և անհատների համար։", cta1: "Սկսել նախագիծը", cta2: "Տեսնել աշխատանքները" },
      s2: { title: ["Թվային լուծումներ՝", "յուրաքանչյուր նպատակի համար։"], lead: "Անկախ նրանից՝ զարգացնում եք բիզնես, սկսում նոր նախագիծ, թե ցանկանում եք յուրահատուկ ձևով ներկայացնել ինքներդ ձեզ, մենք կօգնենք գտնել համապատասխան լուծումը։", go: "Իմանալ ավելին",
        items: [{ t: "Բիզնեսի համար", d: "Ներկայացրեք ձեր ընկերությունը, ապրանքներն ու ծառայությունները ժամանակակից կայքի միջոցով։" }, { t: "Վաճառքի համար", d: "Սկսեք կամ զարգացրեք ձեր առցանց վաճառքը՝ հաճախորդներին առաջարկելով գնման հարմար տարբերակ։" },
          { t: "Կարևոր իրադարձությունների համար", d: "Հրավիրեք ձեր հյուրերին գեղեցիկ և յուրահատուկ թվային հրավիրատոմսով։" }, { t: "Անձնական զարգացման համար", d: "Ներկայացրեք ձեր մասնագիտական փորձը, հմտություններն ու անհատականությունը ժամանակակից ձևով։" }] },
      s3: { eyebrow: "ՀԱՄԱԳՈՐԾԱԿՑՈՒԹՅԱՆ ՀՆԱՐԱՎՈՐՈՒԹՅՈՒՆՆԵՐ", title: ["Մեծ գաղափարներ՝", "տարբեր բյուջեների համար։"], lead: "Յուրաքանչյուր նախագիծ ունի իր նպատակներն ու պահանջները։ Մենք օգնում ենք ընտրել դրանց համապատասխան լուծում՝ հաշվի առնելով նաև ձեր բյուջեն։",
        items: [{ t: "Սկսնակ բիզնեսների համար", d: "Մատչելի լուծումներ՝ ձեր առաջին կայքը ստեղծելու և առցանց ներկայություն ապահովելու համար։", cta: "Դիտել փաթեթները" },
          { t: "Զարգացող բիզնեսների համար", d: "Ավելի լայն հնարավորություններ՝ ձեր բիզնեսի զարգացմանը և հաճախորդների կարիքներին համապատասխան։", cta: "Բացահայտել հնարավորությունները" },
          { t: "Անհատական նախագծեր", d: "Ձեր գաղափարին, նպատակներին և հատուկ պահանջներին համապատասխան լուծումներ։", cta: "Քննարկել նախագիծը" }] },
      s4: { eyebrow: "ՁԵՐ ԱՐԴՅՈՒՆՔԸ", title: ["Ոչ միայն գեղեցիկ կայք։"], lead: "Լուծում, որը ստեղծված է հենց ձեր նպատակների համար։",
        items: [{ t: "Անհատական մոտեցում", d: "Ձեր գաղափարին, նպատակներին և բրենդին համապատասխան լուծում։" }, { t: "Հարմարավետություն", d: "Գեղեցիկ և հարմար օգտագործում հեռախոսով, պլանշետով և համակարգչով։" },
          { t: "Թափանցիկ արժեք", d: "Նախապես համաձայնեցված աշխատանքներ, պայմաններ և արժեք։" }, { t: "Մշտական հաղորդակցություն", d: "Կապ ձեզ հետ նախագծի իրականացման ընթացքում։" },
          { t: "Ձեր մասնակցությունը", d: "Նախագծի քննարկում, ձեր կարծիքի դիտարկում և համաձայնեցված փոփոխություններ։" }, { t: "Հետագա աջակցություն", d: "Կայքի սպասարկման, թարմացման և հետագա զարգացման հնարավորություն՝ ըստ համաձայնեցված պայմանների։" }] },
      s5: { title: ["Փոքր փոփոխություն չէ։", "Նոր մակարդակ է։"], lead: "Տեսեք, թե ինչպես ժամանակակից դիզայնը կարող է փոխել ձեր բիզնեսի առցանց ներկայությունը։",
        before: "Մինչև", after: "Հետո", slider: "Քաշեք՝ «Մինչև» և «Հետո» տարբերակները համեմատելու համար", note: "Ցուցադրական օրինակ․ հորինված բիզնեսի կայքի վերաձևավորում, ոչ իրական հաճախորդի նախագիծ։" },
      s6: { title: ["Գտնենք ձեզ համապատասխան", "լուծումը։"], lead: "Ընտրեք, թե ինչ եք ցանկանում ստեղծել, իսկ մենք կօգնենք կատարել հաջորդ քայլը։", go: "Շարունակել", idle: "Ընտրեք ձեր նպատակը, և այստեղ կտեսնեք առաջարկվող լուծումը։",
        items: [{ t: "Ուզում եմ կայք իմ բիզնեսի համար", d: "Կստեղծենք ձեր բիզնեսին համապատասխան ժամանակակից կայք՝ առաջին գաղափարից մինչև գործարկում։" },
          { t: "Ուզում եմ վաճառել առցանց", d: "Կօգնենք ստեղծել առցանց խանութ, որտեղ հաճախորդները հեշտությամբ կգտնեն և կպատվիրեն ձեր ապրանքները։" },
          { t: "Ուզում եմ թարմացնել իմ կայքը", d: "Կուսումնասիրենք ձեր գործող կայքը և կառաջարկենք արտաքին տեսքի, կառուցվածքի և օգտագործման հարմարավետության բարելավումներ։" },
          { t: "Ուզում եմ թվային հրավիրատոմս", d: "Կստեղծենք ձեր միջոցառման ոճին համապատասխան գեղեցիկ և ինտերակտիվ հրավիրատոմս։" },
          { t: "Ուզում եմ ժամանակակից ինքնակենսագրական", d: "Կօգնենք ներկայացնել ձեր մասնագիտական փորձն ու հմտությունները ժամանակակից և ինքնատիպ ձևով։" },
          { t: "Ունեմ այլ գաղափար", d: "Պատմեք մեզ ձեր գաղափարի մասին, և միասին կգտնենք դրա իրականացման համապատասխան տարբերակը։" }] }
    },
    en: {
      hero: { badge: "VRM — VALUE. RESULTS. MASTERY.", title: ["Your idea,", "brought to life digitally."],
        text: "We create modern websites, online stores, digital invitations and custom digital solutions for businesses and individuals.", cta1: "Start your project", cta2: "See our work" },
      s2: { title: ["Digital solutions", "for every goal."], lead: "Whether you are growing a business, starting something new or want to present yourself in a distinctive way, we will help you find the right solution.", go: "Learn more",
        items: [{ t: "For your business", d: "Present your company, products and services with a modern website." }, { t: "For selling", d: "Start or grow your online sales and give customers an easy way to buy." },
          { t: "For special occasions", d: "Invite your guests with a beautiful, one-of-a-kind digital invitation." }, { t: "For your career", d: "Show your experience, skills and personality in a modern way." }] },
      s3: { eyebrow: "WAYS TO WORK TOGETHER", title: ["Big ideas", "for every budget."], lead: "Every project has its own goals and requirements. We help you choose a solution that fits them — and your budget.",
        items: [{ t: "For new businesses", d: "Accessible solutions for building your first website and getting your business online.", cta: "View packages" },
          { t: "For growing businesses", d: "More possibilities that keep pace with your growth and your customers’ needs.", cta: "Explore the options" },
          { t: "Custom projects", d: "Solutions shaped around your idea, your goals and your specific requirements.", cta: "Discuss your project" }] },
      s4: { eyebrow: "WHAT YOU GET", title: ["More than a beautiful website."], lead: "A solution created around your goals.",
        items: [{ t: "A personal approach", d: "A solution that fits your idea, your goals and your brand." }, { t: "Easy to use", d: "Beautiful and comfortable on phones, tablets and computers." },
          { t: "Clear costs", d: "Work, terms and cost agreed with you in advance." }, { t: "Ongoing communication", d: "We stay in touch with you throughout the project." },
          { t: "Your involvement", d: "We discuss the project, consider your feedback and make agreed changes." }, { t: "Support afterwards", d: "Maintenance, updates and further development of your website on agreed terms." }] },
      s5: { title: ["Not a small change.", "A new level."], lead: "See how modern design can change the way your business looks online.",
        before: "Before", after: "After", slider: "Drag to compare the before and after versions", note: "Illustrative example: a redesign of a fictional business website, not a real client project." },
      s6: { title: ["Let’s find the right", "solution for you."], lead: "Choose what you would like to create, and we will help you take the next step.", go: "Continue", idle: "Choose your goal and the solution we suggest will appear here.",
        items: [{ t: "I want a website for my business", d: "We will create a modern website that suits your business — from the first idea to launch." },
          { t: "I want to sell online", d: "We will help you build an online store where customers can easily find and order your products." },
          { t: "I want to refresh my website", d: "We will review your current website and suggest improvements to its look, structure and ease of use." },
          { t: "I want a digital invitation", d: "We will create a beautiful, interactive invitation in the style of your event." },
          { t: "I want a modern CV", d: "We will help you present your experience and skills in a modern, distinctive way." },
          { t: "I have a different idea", d: "Tell us about your idea and together we will find the right way to bring it to life." }] }
    },
    ru: {
      hero: { badge: "VRM — VALUE. RESULTS. MASTERY.", title: ["Ваша идея —", "в наших цифровых решениях."],
        text: "Создаём современные сайты, интернет-магазины, цифровые приглашения и индивидуальные цифровые решения для бизнеса и частных клиентов.", cta1: "Начать проект", cta2: "Смотреть работы" },
      s2: { title: ["Цифровые решения", "для любой цели."], lead: "Развиваете ли вы бизнес, начинаете новый проект или хотите необычно представить себя — мы поможем найти подходящее решение.", go: "Подробнее",
        items: [{ t: "Для бизнеса", d: "Представьте компанию, товары и услуги с помощью современного сайта." }, { t: "Для продаж", d: "Начните или развивайте онлайн-продажи, предложив клиентам удобный способ покупки." },
          { t: "Для важных событий", d: "Пригласите гостей красивым и неповторимым цифровым приглашением." }, { t: "Для карьеры", d: "Покажите свой опыт, навыки и индивидуальность современно." }] },
      s3: { eyebrow: "ВОЗМОЖНОСТИ СОТРУДНИЧЕСТВА", title: ["Большие идеи", "для разных бюджетов."], lead: "У каждого проекта свои цели и требования. Мы поможем выбрать решение, которое им соответствует, — с учётом вашего бюджета.",
        items: [{ t: "Для начинающего бизнеса", d: "Доступные решения, чтобы создать первый сайт и появиться в интернете.", cta: "Посмотреть пакеты" },
          { t: "Для растущего бизнеса", d: "Больше возможностей — в соответствии с развитием бизнеса и потребностями клиентов.", cta: "Узнать о возможностях" },
          { t: "Индивидуальные проекты", d: "Решения под вашу идею, цели и особые требования.", cta: "Обсудить проект" }] },
      s4: { eyebrow: "ВАШ РЕЗУЛЬТАТ", title: ["Не просто красивый сайт."], lead: "Решение, созданное именно под ваши цели.",
        items: [{ t: "Индивидуальный подход", d: "Решение, которое соответствует вашей идее, целям и бренду." }, { t: "Удобство", d: "Красиво и удобно на телефоне, планшете и компьютере." },
          { t: "Прозрачная стоимость", d: "Работы, условия и стоимость согласовываются заранее." }, { t: "Постоянная связь", d: "Мы на связи с вами на протяжении всего проекта." },
          { t: "Ваше участие", d: "Обсуждаем проект, учитываем ваше мнение и вносим согласованные изменения." }, { t: "Дальнейшая поддержка", d: "Обслуживание, обновление и развитие сайта — на согласованных условиях." }] },
      s5: { title: ["Не просто изменение.", "Новый уровень."], lead: "Посмотрите, как современный дизайн может изменить присутствие вашего бизнеса в интернете.",
        before: "До", after: "После", slider: "Перетащите, чтобы сравнить версии «до» и «после»", note: "Иллюстративный пример: редизайн сайта вымышленной компании, а не реальный клиентский проект." },
      s6: { title: ["Найдём подходящее", "решение для вас."], lead: "Выберите, что вы хотите создать, а мы поможем сделать следующий шаг.", go: "Продолжить", idle: "Выберите цель — и здесь появится подходящее решение.",
        items: [{ t: "Хочу сайт для своего бизнеса", d: "Создадим современный сайт под ваш бизнес — от первой идеи до запуска." },
          { t: "Хочу продавать онлайн", d: "Поможем создать интернет-магазин, где клиенты легко найдут и закажут ваши товары." },
          { t: "Хочу обновить свой сайт", d: "Изучим ваш текущий сайт и предложим улучшения внешнего вида, структуры и удобства." },
          { t: "Хочу цифровое приглашение", d: "Создадим красивое интерактивное приглашение в стиле вашего события." },
          { t: "Хочу современное резюме", d: "Поможем представить ваш опыт и навыки современно и самобытно." },
          { t: "У меня другая идея", d: "Расскажите нам о своей идее, и вместе мы найдём подходящий способ её воплотить." }] }
    }
  };
  Object.entries(TX).forEach(([l, a]) => { Object.assign(I18N[l].hero, a.hero); const { hero, ...rest } = a; I18N[l].h7 = rest; });

  /* ---------------------------------------------------------------- small animated scenes (same .vz system as the service cards) */
  const L = vzL, Bar = vzB;
  const MINI = {
    biz: () => VZ("m-biz", `
      ${L("gl mz-w", "left:118px;top:18px;width:364px;height:204px;--z:0px", `<span class="zdots"><i></i><i></i><i></i></span><i class="url"></i>${[0, 1, 2, 3].map(i => Bar(196 + i * 38, 30, 26, 5)).join("")}<b class="zlg" style="left:16px;top:28px"></b>`)}
      ${L("zhero mz-h", "left:134px;top:56px;width:332px;height:80px;--z:18px", `${Bar(18, 16, 126, 9, "vh")}${Bar(18, 33, 176, 5)}${Bar(18, 44, 140, 5)}<b class="pill" style="left:18px;top:56px;width:62px;height:13px"></b><i class="zorb"></i>`)}
      ${[0, 1, 2].map(i => L("cd mz-c mz-c" + i, `left:${134 + i * 114}px;top:146px;width:104px;height:62px;--z:30px`, `<i class="th"></i>${Bar(8, 40, 62, 5, "vh")}${Bar(8, 50, 40, 4)}`)).join("")}`),
    shop: () => VZ("m-shop", `
      ${L("gl mz-p", "left:104px;top:22px;width:212px;height:196px;--z:0px", `<i class="mz-ph"></i>${Bar(16, 136, 120, 8, "vh")}${Bar(16, 152, 80, 5)}<b class="pill mz-add" style="left:16px;top:166px;width:96px;height:18px"></b>`)}
      ${L("mz-bag", "left:356px;top:58px;width:136px;height:156px;--z:40px", `<svg viewBox="0 0 136 156"><path d="M18 46h100l-8 98a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z" fill="url(#vzShield)" stroke="rgba(176,237,227,.22)" stroke-width="1.2"/><path d="M46 52V36a22 22 0 0 1 44 0v16" fill="none" stroke="#B0EDE3" stroke-width="3" stroke-linecap="round"/><path d="M18 46h100" stroke="rgba(255,255,255,.18)" stroke-width="1"/></svg><b class="mz-bd"></b>`)}
      ${L("mz-it", "left:134px;top:40px;width:56px;height:56px;--z:70px", `<i></i>`)}`),
    inv: () => VZ("m-inv", `
      ${L("ivl ivl1", "left:30px;top:150px;width:140px;height:1px;--z:-30px")}${L("ivl ivl2", "left:430px;top:110px;width:140px;height:1px;--z:-30px")}
      ${L("gl mz-eb", "left:178px;top:100px;width:244px;height:130px;--z:0px", `<i class="ivin"></i>`)}
      ${L("mz-ec", "left:194px;top:110px;width:212px;height:112px;--z:6px", `<svg viewBox="0 0 212 112" preserveAspectRatio="none"><path pathLength="1" class="mz-o" d="M40 22h50M122 22h50" stroke="#B0EDE3" stroke-width="1.2" stroke-linecap="round"/><circle pathLength="1" class="mz-o" cx="106" cy="22" r="8" fill="none" stroke="#B0EDE3" stroke-width="1.2"/><rect x="8" y="8" width="196" height="96" rx="7" fill="none" stroke="rgba(176,237,227,.22)" stroke-width="1"/></svg>${Bar(62, 40, 88, 8, "vh")}${Bar(48, 56, 116, 5)}<b class="pill" style="left:76px;top:72px;width:60px;height:12px"></b>`)}
      ${L("mz-ef", "left:178px;top:100px;width:244px;height:130px;--z:14px", `<svg viewBox="0 0 244 130" preserveAspectRatio="none"><path d="M0 0 122 76 244 0V130H0Z" fill="url(#ivF)"/><path d="M0 0 122 76 244 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/></svg><i class="ivseal mz-seal"></i>`)}`),
    cv: () => VZ("m-cv", `
      ${L("gl mz-pc", "left:112px;top:36px;width:376px;height:168px;--z:0px", `<i class="mz-av"><svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="7" fill="rgba(176,237,227,.22)"/><path d="M7 36c1.5-7.5 6.8-11 13-11s11.5 3.5 13 11" fill="rgba(176,237,227,.22)"/></svg></i>
        <i class="mz-ln mz-l0" style="left:104px;top:34px;width:150px;height:9px"></i><i class="mz-ln dim mz-l1" style="left:104px;top:52px;width:96px;height:5px"></i>
        ${[0, 1, 2].map(i => `<i class="mz-sk mz-s${i}" style="left:104px;top:${86 + i * 22}px"><b style="width:${[86, 70, 92][i]}%"></b></i><i class="vb" style="left:28px;top:${85 + i * 22}px;width:56px;height:6px"></i>`).join("")}`)}
      ${L("gl zok mz-ok", "left:448px;top:14px;width:70px;height:70px;--z:64px", `<b class="okc"><svg viewBox="0 0 48 48"><circle pathLength="1" cx="24" cy="24" r="20" fill="none" stroke="#278C82" stroke-width="2.4"/><path pathLength="1" d="m14.5 24.5 6.5 6.5 12.5-14" fill="none" stroke="#B0EDE3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></b>`)}`),
    redo: () => VZ("m-redo", `
      ${L("gl mz-rw", "left:120px;top:24px;width:360px;height:192px;--z:0px", `<div class="mz-old"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><i class="e"></i></div>
        <div class="mz-new"><span class="zdots"><i></i><i></i><i></i></span><i class="url"></i>${Bar(20, 44, 140, 10, "vh")}${Bar(20, 62, 180, 5)}${Bar(20, 73, 130, 5)}<b class="pill" style="left:20px;top:90px;width:70px;height:16px"></b><i class="mz-ni"></i>${[0, 1, 2].map(i => `<i class="ncd mz-nc" style="left:${20 + i * 110}px;top:140px;width:100px;height:36px"><b></b></i>`).join("")}</div><i class="mz-dv"></i>`)}`),
    idea: () => VZ("m-idea", `
      ${L("mz-net", "left:150px;top:8px;width:300px;height:224px;--z:0px", `<svg viewBox="0 0 300 224"><path pathLength="1" class="mz-e" d="M150 112 64 54M150 112 238 48M150 112 250 160M150 112 70 176M64 54 238 48M70 176 250 160"/>
        ${[[64, 54], [238, 48], [250, 160], [70, 176]].map(([x, y], i) => `<circle class="mz-nd mz-n${i}" cx="${x}" cy="${y}" r="7" fill="#0e3430" stroke="#B0EDE3" stroke-width="1.4"/>`).join("")}<circle class="mz-core" cx="150" cy="112" r="16" fill="url(#vzShield)" stroke="#B0EDE3" stroke-width="1.6"/><circle class="mz-halo" cx="150" cy="112" r="30" fill="none" stroke="#278C82" stroke-width="1"/></svg>`)}`),
    idle: () => VZ("m-idle", `
      ${L("mz-rings", "left:180px;top:0;width:240px;height:240px;--z:0px", `<svg viewBox="0 0 240 240"><circle class="mz-r0" cx="120" cy="120" r="44" fill="none" stroke="#278C82" stroke-width="1.2"/><circle class="mz-r1" cx="120" cy="120" r="74" fill="none" stroke="rgba(176,237,227,.22)" stroke-width="1"/><circle class="mz-r2" cx="120" cy="120" r="104" fill="none" stroke="rgba(176,237,227,.10)" stroke-width="1"/><circle cx="120" cy="120" r="10" fill="#B0EDE3" class="mz-c0"/></svg>`)}`)
  };
  document.querySelectorAll("[data-mini]").forEach(el => { const f = MINI[el.dataset.mini]; if (f) el.innerHTML = f(); });

  /* new sections were added after app-1.js rendered the page: apply the current language once */
  ["#hero", "#solutions", "#collab", "#results", "#ba", "#finder"].forEach(s => { const el = document.querySelector(s); if (el) applyI18n(el); });

  /* ---------------------------------------------------------------- 05 · Before & After */
  const ba = document.getElementById("baCmp");
  if (ba) {
    const handle = ba.querySelector(".ba-handle");
    let p = 50, dragging = false, raf = 0;
    const paint = () => { raf = 0; ba.style.setProperty("--p", p + "%"); handle.setAttribute("aria-valuenow", String(Math.round(p))); handle.setAttribute("aria-valuetext", Math.round(p) + "%"); ba.classList.toggle("edge-l", p < 12); ba.classList.toggle("edge-r", p > 88); };
    const set = v => { p = Math.min(100, Math.max(0, v)); if (!raf) raf = requestAnimationFrame(paint); };
    const fromX = x => { const r = ba.getBoundingClientRect(); set((x - r.left) / r.width * 100); };
    const fit = () => { const w = ba.clientWidth; if (!w) return; ba.classList.toggle("is-m", w < 640); ba.style.setProperty("--k", (w / (ba.classList.contains("is-m") ? 420 : 1200)).toFixed(5)); };
    new ResizeObserver(fit).observe(ba); fit(); paint();
    ba.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      dragging = true; ba.classList.add("drag");
      try { ba.setPointerCapture(e.pointerId); } catch (_) {}
      /* a tap or a vertical swipe on touch does not jump the divider: touch moves it once the finger moves sideways */
      if (e.pointerType === "mouse") { fromX(e.clientX); e.preventDefault(); }
    });
    ba.addEventListener("pointermove", e => { if (dragging) fromX(e.clientX); });
    const end = () => { if (!dragging) return; dragging = false; ba.classList.remove("drag"); };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => ba.addEventListener(t, end));
    handle.addEventListener("keydown", e => {
      const k = e.key, st = e.shiftKey ? 10 : 2;
      if (k === "ArrowLeft" || k === "ArrowDown") set(p - st); else if (k === "ArrowRight" || k === "ArrowUp") set(p + st);
      else if (k === "PageDown") set(p - 10); else if (k === "PageUp") set(p + 10); else if (k === "Home") set(0); else if (k === "End") set(100); else return;
      e.preventDefault();
    });
  }

  /* ---------------------------------------------------------------- 06 · solution selector (one active option, nothing selected at first) */
  const list = document.getElementById("s6List"), pane = document.getElementById("s6Pane");
  if (list && pane) {
    const select = i => {
      const items = [...list.querySelectorAll(".s6-it")], cur = items.findIndex(x => x.classList.contains("on"));
      const next = cur === i ? -1 : i;   /* clicking the open option again closes it */
      items.forEach((it, j) => { const on = j === next; it.classList.toggle("on", on); it.querySelector(".s6-q").setAttribute("aria-expanded", String(on)); });
      pane.querySelectorAll(".s6-v,.s6-txt").forEach(el => el.classList.toggle("on", next < 0 ? el.classList.contains("s6-v-idle") || el.classList.contains("s6-idle") : el.dataset.v === String(next)));
      pane.classList.toggle("picked", next >= 0);
    };
    list.addEventListener("click", e => { const b = e.target.closest(".s6-q"); if (b) select([...list.querySelectorAll(".s6-q")].indexOf(b)); });
  }
  /* "Continue" buttons that open an existing service pop-up */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-svc-open]"); if (!b || typeof openSvc !== "function") return;
    e.preventDefault(); openSvc(+b.dataset.svcOpen);
  });
})();
