/* =====================================================================
   VRM — Privacy Policy (hy / en / ru). Loaded by app-1.js only when /privacy opens.
   1) Fill OPERATOR. While a field is empty the page shows a marked placeholder and the draft note.
   2) Change UPDATED whenever the text changes.
   Email and phone come from CONFIG.contact. The chat and Turnstile parts appear only when the site uses them.

   Text format: a section is [id, title, ...blocks]; a block is "paragraph", ["list", …] or { head: […], rows: [[…]] }.
   { if: "chat" | "turnstile", v: … } marks a block, list item or row that is shown only with that feature.
   Inline: **bold**, [text](url), {mail} {phone} {name} {address}.
   ===================================================================== */
(function (W) {
  "use strict";
  const OPERATOR = {
    name:    { hy: "Ռոման Ղազարյան", en: "Roman Ghazaryan", ru: "Roman Ghazaryan" },   /* full name of the person who runs VRM (not a company) */
    address: { hy: "Երևան, Հայաստան", en: "Yerevan, Armenia", ru: "Ереван, Армения" }    /* registered or actual place of residence */
  };
  const UPDATED = "2026-12-28";

  const LAW = "https://www.arlis.am/hy/acts/98338", LIST = "https://www.arlis.am/hy/acts/195045";
  const chat = v => ({ if: "chat", v }), turnstile = v => ({ if: "turnstile", v });

  const TEXT = {
    hy: {
      updated: "Վերջին թարմացումը՝ {date}", toc: "Բովանդակություն",
      months: ["հունվարի", "փետրվարի", "մարտի", "ապրիլի", "մայիսի", "հունիսի", "հուլիսի", "օգոստոսի", "սեպտեմբերի", "հոկտեմբերի", "նոյեմբերի", "դեկտեմբերի"],
      date: (d, m, y) => `${y} թ. ${m} ${d}`,
      missing: { name: "լրացնել՝ անուն, ազգանուն, հայրանուն", address: "լրացնել՝ հասցեն" },
      intro: [
        "Այստեղ նկարագրված է, թե ինչ անձնական տվյալներ է ստանում VRM-ը vrm.am կայքի միջոցով, ինչի համար է դրանք օգտագործում, ում է փոխանցում, որքան է պահում և ինչպես կարող եք կառավարել դրանք։",
        "Տվյալները մշակում ենք «Անձնական տվյալների պաշտպանության մասին» [ՀՀ օրենքին](" + LAW + ") համապատասխան։"
      ],
      secs: [
        ["operator", "Ով է մշակում ձեր տվյալները",
          "Տվյալները մշակողը ֆիզիկական անձ է, որը VRM անվամբ մատուցում է կայքերի ստեղծման ծառայություններ։ Այս էջում «VRM» և «մենք» բառերը վերաբերում են նրան։",
          ["**Անուն՝** {name}", "**Հասցե՝** {address}", "**Էլ. փոստ՝** {mail}", "**Հեռախոս և WhatsApp՝** {phone}"],
          "Տվյալների վերաբերյալ ցանկացած հարցով գրեք {mail} հասցեին։"],
        ["data", "Ինչ տվյալներ ենք ստանում",
          "**Այն, ինչ գրում եք ձևերում** (նախագծի հայտ, կարճ հաղորդագրություն, անվճար մակետի հայտ).",
          ["անուն, հեռախոսահամար կամ էլ. փոստի հասցե,", "ընկերության կամ բիզնեսի անվանում և ոլորտ,", "հաղորդագրության տեքստ և նախագծի նախընտրություններ՝ փաթեթ, էջեր, գործառույթներ, բյուջե, ժամկետ,", "ձեր ցանկությամբ՝ գործող կայքի և սոցիալական էջերի հասցեներ, ոճ, գույներ, օրինակներ, միջոցառման ամսաթիվ կամ մասնագիտություն։"],
          "**Այն, ինչ ավելանում է հայտին ինքնաշխատ.** ուղարկելու ժամը, կայքի լեզուն, էջի հասցեն և ձեր IP հասցեից ստացված ծածկագիր (հեշ)։ Ծածկագիրը պետք է սպամը սահմանափակելու համար, իսկ բուն IP հասցեն հայտի հետ չենք պահում։",
          chat("**Չաթի զրույցները.** ձեր հաղորդագրությունները, պատասխանները, ժամը, լեզուն, էջի հասցեն և IP հասցեից ստացված նույնպիսի ծածկագիր։"),
          "**Այցելությունների տվյալները.** դիտված էջեր, հղման աղբյուր, երկիր, սարքի և դիտարկիչի տեսակ, էջի բեռնման արագություն։ Մանրամասները՝ «Cookie-ներ և վիճակագրություն» բաժնում։",
          "Եթե մեզ գրում եք էլ. փոստով, WhatsApp-ով կամ Instagram-ով, ստանում ենք նաև ձեր նամակագրությունը և այն կոնտակտային տվյալները, որոնք ցույց է տալիս տվյալ ծառայությունը։",
          "Հատուկ կատեգորիայի տվյալներ (առողջություն, կրոն, քաղաքական հայացքներ և այլն), անձնագրային կամ բանկային քարտի տվյալներ չենք խնդրում։ Խնդրում ենք դրանք մեզ չուղարկել։"],
        ["purposes", "Ինչի համար և ինչ հիմքով",
          { head: ["Նպատակ", "Իրավական հիմք"], rows: [
            ["Պատասխանել հայտին, պատրաստել առաջարկ կամ անվճար մակետ", "Ձեր համաձայնությունը, որը տալիս եք ձևի նշումով"],
            ["Կնքել և կատարել պայմանագիր, եթե դառնում եք հաճախորդ", "Ձեզ հետ կնքված պայմանագիրը"],
            ["Կատարել օրենքի պահանջները", "Օրենքի պահանջը"],
            ["Պաշտպանել կայքը սպամից և չարաշահումից", "Ձեր համաձայնությունը, որը տալիս եք հայտն ուղարկելիս"],
            chat(["Պատասխանել չաթում և բարելավել պատասխանները", "Ձեր համաձայնությունը, որը տալիս եք՝ չաթում գրելով նախազգուշացումը տեսնելուց հետո"]),
            ["Հասկանալ, թե ինչպես են օգտագործում կայքը (Google Analytics)", "Ձեր համաձայնությունը, որը տալիս եք cookie-ների պատուհանում"]
          ] },
          "Տվյալների հետ կատարում ենք հետևյալ գործողությունները՝ հավաքում, գրանցում, պահպանում, օգտագործում, ուղղում, ստորև նշված ծառայություններին փոխանցում և ջնջում։",
          "Ձևում պարտադիր են միայն աստղանիշով նշված դաշտերը։ Առանց դրանց չենք կարողանա պատասխանել ձեզ։ Մյուս դաշտերը կարող եք չլրացնել։",
          "Ձեր տվյալները չենք վաճառում, գովազդային նպատակով այլ անձանց չենք փոխանցում և առանց ձեր առանձին համաձայնության գովազդային նամակներ չենք ուղարկում։ Ձեր վերաբերյալ միայն ինքնաշխատ եղանակով որոշումներ չենք կայացնում։"],
        ["recipients", "Ում ենք փոխանցում տվյալները",
          "Հայտերը կարդում է միայն VRM-ի թիմը։ Կայքի աշխատանքի համար օգտագործում ենք հետևյալ ծառայությունները.",
          { head: ["Ծառայություն", "Ինչ է անում", "Ինչ տվյալներ"], rows: [
            ["Cloudflare (ԱՄՆ)", "Կայքի տեղադրում և պաշտպանություն, հայտերի տվյալների բազա, ծանուցման նամակների ուղարկում, այցելությունների վիճակագրություն առանց cookie-ների", "Հայտի բոլոր տվյալները, IP հասցեն՝ կայքը բացելու պահին, այցելության տվյալները"],
            ["Google Gmail (ԱՄՆ)", "Մեր փոստարկղը", "Նոր հայտի ծանուցումը և ձեր նամակները"],
            ["Telegram", "Նոր հայտի արագ ծանուցում մեր թիմին", "Միայն անունը, հայտի համարը և նախագծի տեսակը՝ առանց կոնտակտի և հաղորդագրության"],
            ["Google Analytics (ԱՄՆ)", "Այցելությունների վիճակագրություն՝ միայն ձեր համաձայնությամբ", "Cookie-ի նույնացուցիչ, դիտված էջեր և սեղմումներ, սարք, մոտավոր տեղադրություն"],
            chat(["Anthropic (ԱՄՆ)", "Չաթի արհեստական բանականություն", "Չաթում գրված հաղորդագրությունները"]),
            turnstile(["Cloudflare Turnstile (ԱՄՆ)", "Ստուգում, որ ձևն ուղարկում է մարդ, ոչ թե ռոբոտ", "IP հասցե, դիտարկիչի և սարքի տեխնիկական տվյալներ"])
          ] },
          "WhatsApp-ը և Instagram-ը պատկանում են Meta ընկերությանը։ Եթե գրում եք մեզ այդտեղ, գործում են նաև Meta-ի կանոնները։",
          "Պետական մարմիններին տվյալներ փոխանցում ենք միայն օրենքով նախատեսված դեպքերում։"],
        ["transfer", "Տվյալների փոխանցում այլ երկրներ",
          "Նշված ծառայությունները գործում են Հայաստանից դուրս։ Հայտերի բազան պահվում է Cloudflare-ի սերվերներում՝ Հյուսիսային Ամերիկայում։",
          "ԱՄՆ կազմակերպությունները ներառված են անձնական տվյալների պաշտպանության բավարար մակարդակ ապահովող պետությունների [ցանկում](" + LIST + "), որը հաստատել է Անձնական տվյալների պաշտպանության գործակալությունը։ Telegram-ը կարող է իրեն փոխանցված անունը և նախագծի տեսակը մշակել նաև այդ ցանկում չներառված երկրներում։",
          "Ձևն ուղարկելով և համաձայնության նշումը դնելով՝ համաձայնում եք նաև այս փոխանցումներին։ Եթե չեք ցանկանում, որ ձեր տվյալներն անցնեն այս ծառայություններով, կարող եք զանգահարել մեզ՝ {phone}։"],
        ["retention", "Որքան ենք պահում",
          { head: ["Տվյալներ", "Ժամկետ"], rows: [
            ["Հայտեր և դրանց վերաբերյալ նամակագրություն", "Առավելագույնը 24 ամիս վերջին շփումից հետո"],
            ["Պայմանագրեր և վճարումների փաստաթղթեր", "Օրենքով սահմանված ժամկետում"],
            chat(["Չաթի զրույցներ", "90 օր վերջին հաղորդագրությունից հետո։ Anthropic-ը սովորաբար տվյալները ջնջում է 30 օրվա ընթացքում, բայց կարող է ավելի երկար պահել օրենքի պահանջով կամ իր կանոնների խախտումը ստուգելու համար"]),
            ["Google Analytics-ի տվյալներ", "Առավելագույնը 14 ամիս"],
            ["Բազայի տեխնիկական պահուստային պատճեններ", "Ջնջելուց հետո առավելագույնը 30 օր"]
          ] },
          "Ժամկետը լրանալուց հետո տվյալները ջնջում ենք։ Ձեր պահանջով կջնջենք ավելի շուտ, եթե օրենքը չի պարտավորեցնում պահել դրանք։"],
        ["cookies", "Cookie-ներ և վիճակագրություն",
          "Cookie-ները և տեղային պահոցը փոքր գրառումներ են ձեր դիտարկիչում։ Կայքն օգտագործում է հետևյալները.",
          { head: ["Անվանում", "Ինչի համար է", "Տեսակ և ժամկետ"], rows: [
            ["vrm3-lang", "Հիշում է ընտրված լեզուն", "Անհրաժեշտ, տեղային պահոց, մինչև ջնջեք"],
            ["vrm-theme", "Հիշում է մուգ կամ բաց տեսքը", "Անհրաժեշտ, տեղային պահոց, մինչև ջնջեք"],
            ["vrm3-consent", "Հիշում է ձեր ընտրությունը cookie-ների վերաբերյալ", "Անհրաժեշտ, տեղային պահոց, մինչև ջնջեք"],
            chat(["vrm-chat, vrm-chat-id", "Պահում է զրույցը բաց ներդիրում", "Անհրաժեշտ, մինչև ներդիրը փակեք"]),
            ["_ga, _ga_P7TKG60B6X", "Google Analytics. տարբերակում է այցելուներին և այցելությունները", "Վերլուծական, միայն համաձայնությամբ, cookie, մինչև 2 տարի"]
          ] },
          "Google Analytics-ը չի բեռնվում, քանի դեռ չեք սեղմել «Ընդունել»։ Ձևերում գրված անունը, կոնտակտը և հաղորդագրությունը Google Analytics չենք ուղարկում։",
          "Ընտրությունը կարող եք փոխել ցանկացած պահի էջի ներքևի «Cookie-ների կարգավորումներ» կոճակով։ Եթե մերժում եք ավելի վաղ տված համաձայնությունը, վերաբեռնեք էջը, որպեսզի վերլուծությունն անջատվի։ Արդեն պահված cookie-ները կարող եք ջնջել դիտարկիչի կարգավորումներում։",
          "Cloudflare Web Analytics-ը հաշվում է այցելությունները առանց cookie-ների և ձեր սարքում ոչինչ չի պահում։ Cloudflare-ը կարող է տեղադրել անվտանգության համար անհրաժեշտ cookie, եթե այցելությունը կասկածելի է թվում։"],
        chat(["chat", "Չաթ արհեստական բանականությամբ",
          "Կայքի չաթում պատասխանում է արհեստական բանականություն, ոչ թե մարդ։ Պատասխանները կարող են սխալ լինել. գինը, ժամկետը և պայմանները վերջնական են միայն մեր թիմի հաստատումից հետո։",
          "Ձեր հարցը և նույն զրույցի նախորդ հաղորդագրությունները ուղարկվում են Anthropic ընկերությանը, որի մոդելը պատրաստում է պատասխանը։ Զրույցը պահվում է մեր բազայում, և VRM-ի թիմը կարող է կարդալ այն։ Եթե չաթից թողնում եք ձեր կոնտակտը, այդ զրույցի հարցերը կցվում են հայտին։",
          "Խնդրում ենք չաթում չգրել գաղտնաբառեր, փաստաթղթերի կամ քարտի համարներ, առողջության կամ այլ անձանց վերաբերող տվյալներ։"]),
        ["rights", "Ձեր իրավունքները",
          "Դուք կարող եք.",
          ["իմանալ, թե ինչ տվյալներ ունենք ձեր մասին, և ստանալ դրանք,", "պահանջել ուղղել սխալ կամ հնացած տվյալները,", "պահանջել դադարեցնել մշակումը, ուղեփակել կամ ջնջել տվյալները,", "ցանկացած պահի հետ կանչել ձեր համաձայնությունը։"],
          "Դրա համար գրեք {mail} հասցեին և նշեք այն էլ. փոստը կամ հեռախոսահամարը, որով դիմել էիք մեզ։ Կարող ենք խնդրել հաստատել, որ տվյալները ձերն են։ Դիմումն անվճար է։",
          ["Դիմումին պատասխանում ենք 5 օրվա ընթացքում։", "Սխալ տվյալներն ուղղում ենք անհապաղ, առավելագույնը 3 աշխատանքային օրում։", "Համաձայնությունը հետ կանչելուց հետո դադարեցնում ենք մշակումը և տվյալները ջնջում 10 աշխատանքային օրվա ընթացքում, եթե օրենքը չի պահանջում պահել դրանք։"],
          "Համաձայնությունը հետ կանչելը չի ազդում մինչ այդ կատարված մշակման օրինականության վրա, բայց դրանից հետո չենք կարողանա շարունակել ձեր հայտի քննարկումը։",
          "Եթե կարծում եք, որ ձեր իրավունքները խախտվել են, կարող եք դիմել ՀՀ արդարադատության նախարարության Անձնական տվյալների պաշտպանության գործակալություն կամ դատարան։"],
        ["children", "Երեխաներ",
          "Կայքը նախատեսված է մեծահասակների և բիզնեսի համար։ Մինչև 16 տարեկան անձի տվյալները կարող ենք մշակել միայն ծնողի կամ այլ օրինական ներկայացուցչի համաձայնությամբ։ Եթե երեխան մեզ տվյալներ է ուղարկել առանց այդ համաձայնության, գրեք մեզ, և մենք կջնջենք դրանք։"],
        ["security", "Անվտանգություն",
          ["Կայքի և ձեր դիտարկիչի միջև կապը գաղտնագրված է (HTTPS)։", "Հայտերը բացվում են միայն գաղտնաբառով պաշտպանված վահանակում։", "IP հասցեն հայտերում պահվում է միայն որպես ծածկագիր։"],
          "Ոչ մի համակարգ լիովին ապահովագրված չէ։ Եթե տեղի ունենա տվյալների արտահոսք, անհապաղ կհայտարարենք դրա մասին և կտեղեկացնենք ոստիկանությանը և Անձնական տվյալների պաշտպանության գործակալությանը, ինչպես պահանջում է օրենքը։"],
        ["changes", "Փոփոխություններ",
          "Եթե փոխվի կայքը, օգտագործվող ծառայությունները կամ օրենքը, կթարմացնենք այս էջը և վերևում նշված ամսաթիվը։ Եթե ցանկանանք արդեն ստացված տվյալներն օգտագործել նոր նպատակով, նախապես կխնդրենք ձեր համաձայնությունը։",
          "Եթե լեզվական տարբերակների միջև լինի տարբերություն, գործում է հայերեն տարբերակը։"]
      ]
    },
    en: {
      updated: "Last updated: {date}", toc: "Contents",
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      date: (d, m, y) => `${d} ${m} ${y}`,
      missing: { name: "to fill in: full name", address: "to fill in: address" },
      intro: [
        "This page explains what personal data VRM receives through vrm.am, what we use it for, who we pass it to, how long we keep it and how you can control it.",
        "We process data under the [Law of the Republic of Armenia](" + LAW + ") on Personal Data Protection."
      ],
      secs: [
        ["operator", "Who processes your data",
          "The data processor under Armenian law is a natural person who provides web development services under the name VRM. On this page, “VRM” and “we” refer to that person.",
          ["**Name:** {name}", "**Address:** {address}", "**Email:** {mail}", "**Phone and WhatsApp:** {phone}"],
          "For any question about your data, write to {mail}."],
        ["data", "What data we receive",
          "**What you write in the forms** (project request, short message, free mockup request):",
          ["your name and a phone number or email address", "the name and industry of your company or business", "your message and project preferences: package, pages, features, budget, timing", "if you choose to add them: addresses of your current website and social pages, style, colours, examples, an event date or your profession"],
          "**What is added to a request automatically:** the time it was sent, the site language, the page address and a code (hash) made from your IP address. We need the code to limit spam. We do not store the IP address itself with the request.",
          chat("**Chat conversations:** your messages, the replies, the time, the language, the page address and the same kind of code made from your IP address."),
          "**Visit data:** pages viewed, the site you came from, country, device and browser type, page loading speed. Details are in “Cookies and statistics”.",
          "If you write to us by email, WhatsApp or Instagram, we also receive that correspondence and the contact details the service shows us.",
          "We do not ask for special category data (health, religion, political views and so on), passport details or bank card details. Please do not send them to us."],
        ["purposes", "Why we use it and on what basis",
          { head: ["Purpose", "Legal basis"], rows: [
            ["Answering a request, preparing a proposal or a free mockup", "Your consent, given with the checkbox in the form"],
            ["Signing and performing a contract if you become a client", "The contract with you"],
            ["Meeting duties set by law", "Legal requirement"],
            ["Protecting the site from spam and abuse", "Your consent, given when you send a request"],
            chat(["Answering in the chat and improving the answers", "Your consent, given by writing in the chat after seeing the notice there"]),
            ["Understanding how the site is used (Google Analytics)", "Your consent, given in the cookie banner"]
          ] },
          "We collect, record, store, use, correct and delete the data, and pass it to the services listed below.",
          "Only the fields marked with an asterisk are required. Without them we cannot reply to you. You can leave the other fields empty.",
          "We do not sell your data, do not pass it to others for advertising and do not send you marketing messages without separate consent. We do not make decisions about you by automated means alone."],
        ["recipients", "Who receives the data",
          "Only the VRM team reads the requests. To run the site we use these services:",
          { head: ["Service", "What it does", "What data"], rows: [
            ["Cloudflare (USA)", "Hosts and protects the site, stores the request database, sends notification emails, counts visits without cookies", "All request data, your IP address while you open the site, visit data"],
            ["Google Gmail (USA)", "Our mailbox", "Notifications of new requests and your emails"],
            ["Telegram", "Quick notification of a new request to our team", "Only the name, request number and project type, without contacts or the message"],
            ["Google Analytics (USA)", "Visit statistics, only with your consent", "Cookie identifier, pages viewed and clicks, device, approximate location"],
            chat(["Anthropic (USA)", "The AI behind the chat", "Messages written in the chat"]),
            turnstile(["Cloudflare Turnstile (USA)", "Checks that a form is sent by a person and not a robot", "IP address, technical data of the browser and device"])
          ] },
          "WhatsApp and Instagram belong to Meta. If you write to us there, Meta’s own rules also apply.",
          "We give data to state bodies only in the cases provided for by law."],
        ["transfer", "Transfer to other countries",
          "These services operate outside Armenia. The request database is stored on Cloudflare servers in North America.",
          "US organisations are on the [list](" + LIST + ") of states with an adequate level of personal data protection, approved by Armenia’s Personal Data Protection Agency. Telegram may also process the name and project type it receives in countries that are not on that list.",
          "By ticking the consent box and sending the form, you also agree to these transfers. If you do not want your data to pass through these services, you can call us: {phone}."],
        ["retention", "How long we keep it",
          { head: ["Data", "Period"], rows: [
            ["Requests and related correspondence", "No longer than 24 months after our last contact"],
            ["Contracts and payment documents", "For the period set by law"],
            chat(["Chat conversations", "90 days after the last message. Anthropic normally deletes the data within 30 days, but may keep it longer where the law requires it or to investigate a breach of its rules"]),
            ["Google Analytics data", "No longer than 14 months"],
            ["Technical backups of the database", "No longer than 30 days after deletion"]
          ] },
          "When the period ends, we delete the data. If you ask, we delete it earlier, unless the law obliges us to keep it."],
        ["cookies", "Cookies and statistics",
          "Cookies and local storage are small records in your browser. The site uses these:",
          { head: ["Name", "What it is for", "Type and duration"], rows: [
            ["vrm3-lang", "Remembers the language you chose", "Necessary, local storage, until you delete it"],
            ["vrm-theme", "Remembers the dark or light look", "Necessary, local storage, until you delete it"],
            ["vrm3-consent", "Remembers your cookie choice", "Necessary, local storage, until you delete it"],
            chat(["vrm-chat, vrm-chat-id", "Keeps the conversation in the open tab", "Necessary, until you close the tab"]),
            ["_ga, _ga_P7TKG60B6X", "Google Analytics: tells visitors and visits apart", "Analytics, only with consent, cookie, up to 2 years"]
          ] },
          "Google Analytics does not load until you press “Accept”. We do not send the name, contact or message from the forms to Google Analytics.",
          "You can change your choice at any time with the “Cookie settings” button at the bottom of the page. If you withdraw consent you gave earlier, reload the page to switch analytics off. You can delete cookies already stored in your browser settings.",
          "Cloudflare Web Analytics counts visits without cookies and stores nothing on your device. Cloudflare may set a cookie needed for security if a visit looks suspicious."],
        chat(["chat", "AI chat",
          "The chat on this site is answered by artificial intelligence, not a person. Answers can be wrong: a price, deadline or term is final only once our team confirms it.",
          "Your question and the earlier messages of the same conversation are sent to Anthropic, whose model prepares the answer. The conversation is saved in our database and the VRM team can read it. If you leave your contact details in the chat, the questions from that conversation are attached to the request.",
          "Please do not write passwords, document or card numbers, health data or data about other people in the chat."]),
        ["rights", "Your rights",
          "You can:",
          ["find out what data we hold about you and receive it", "ask us to correct data that is wrong or out of date", "ask us to stop processing, block or delete your data", "withdraw your consent at any time"],
          "To do this, write to {mail} and mention the email or phone number you used to contact us. We may ask you to confirm that the data is yours. Requests are free of charge.",
          ["We answer within 5 days.", "We correct wrong data immediately, within 3 working days at the latest.", "After you withdraw consent, we stop processing and delete the data within 10 working days, unless the law requires us to keep it."],
          "Withdrawing consent does not affect the lawfulness of processing done before that, but we will not be able to continue working on your request.",
          "If you believe your rights have been violated, you can apply to the Personal Data Protection Agency of the Ministry of Justice of Armenia or to a court."],
        ["children", "Children",
          "The site is meant for adults and businesses. We may process data of a person under 16 only with the consent of a parent or another legal representative. If a child has sent us data without that consent, write to us and we will delete it."],
        ["security", "Security",
          ["The connection between the site and your browser is encrypted (HTTPS).", "Requests can be opened only in a password-protected panel.", "In requests, the IP address is kept only as a code."],
          "No system is completely secure. If a data leak happens, we will announce it immediately and inform the police and the Personal Data Protection Agency, as the law requires."],
        ["changes", "Changes",
          "If the site, the services we use or the law change, we will update this page and the date at the top. If we want to use data we already hold for a new purpose, we will ask for your consent first.",
          "If the language versions differ, the Armenian version applies."]
      ]
    },
    ru: {
      updated: "Последнее обновление: {date}", toc: "Содержание",
      months: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
      date: (d, m, y) => `${d} ${m} ${y} г.`,
      missing: { name: "заполнить: фамилия, имя, отчество", address: "заполнить: адрес" },
      intro: [
        "Здесь описано, какие персональные данные VRM получает через сайт vrm.am, для чего их использует, кому передаёт, сколько хранит и как вы можете ими управлять.",
        "Мы обрабатываем данные в соответствии с [Законом Республики Армения](" + LAW + ") «О защите персональных данных»."
      ],
      secs: [
        ["operator", "Кто обрабатывает ваши данные",
          "Данные обрабатывает физическое лицо, которое оказывает услуги по созданию сайтов под именем VRM. На этой странице «VRM» и «мы» означают это лицо.",
          ["**Имя:** {name}", "**Адрес:** {address}", "**Эл. почта:** {mail}", "**Телефон и WhatsApp:** {phone}"],
          "По любым вопросам о ваших данных пишите на {mail}."],
        ["data", "Какие данные мы получаем",
          "**То, что вы пишете в формах** (заявка на проект, короткое сообщение, заявка на бесплатный макет):",
          ["имя, номер телефона или адрес эл. почты;", "название и сфера компании или бизнеса;", "текст сообщения и пожелания к проекту: пакет, страницы, функции, бюджет, сроки;", "по вашему желанию — адреса действующего сайта и страниц в соцсетях, стиль, цвета, примеры, дата мероприятия или профессия."],
          "**То, что добавляется к заявке автоматически:** время отправки, язык сайта, адрес страницы и код (хеш), полученный из вашего IP-адреса. Код нужен для защиты от спама, сам IP-адрес вместе с заявкой мы не храним.",
          chat("**Переписка в чате:** ваши сообщения, ответы, время, язык, адрес страницы и такой же код, полученный из IP-адреса."),
          "**Данные о посещениях:** просмотренные страницы, источник перехода, страна, тип устройства и браузера, скорость загрузки. Подробности — в разделе «Cookie и статистика».",
          "Если вы пишете нам по эл. почте, в WhatsApp или Instagram, мы также получаем эту переписку и контактные данные, которые показывает сервис.",
          "Мы не запрашиваем данные особых категорий (здоровье, религия, политические взгляды и т. п.), паспортные данные и данные банковских карт. Пожалуйста, не присылайте их нам."],
        ["purposes", "Для чего и на каком основании",
          { head: ["Цель", "Правовое основание"], rows: [
            ["Ответить на заявку, подготовить предложение или бесплатный макет", "Ваше согласие, которое вы даёте отметкой в форме"],
            ["Заключить и исполнить договор, если вы становитесь клиентом", "Договор с вами"],
            ["Выполнять требования закона", "Требование закона"],
            ["Защитить сайт от спама и злоупотреблений", "Ваше согласие, которое вы даёте при отправке заявки"],
            chat(["Отвечать в чате и улучшать ответы", "Ваше согласие, которое вы даёте, когда пишете в чат, увидев предупреждение"]),
            ["Понимать, как пользуются сайтом (Google Analytics)", "Ваше согласие, которое вы даёте в окне cookie"]
          ] },
          "С данными мы совершаем следующие действия: сбор, запись, хранение, использование, исправление, передача перечисленным ниже сервисам и удаление.",
          "Обязательны только поля, отмеченные звёздочкой. Без них мы не сможем вам ответить. Остальные поля можно не заполнять.",
          "Мы не продаём ваши данные, не передаём их другим лицам для рекламы и не отправляем рекламные письма без отдельного согласия. Мы не принимаем решений о вас только автоматическим способом."],
        ["recipients", "Кому мы передаём данные",
          "Заявки читает только команда VRM. Для работы сайта мы используем следующие сервисы:",
          { head: ["Сервис", "Что делает", "Какие данные"], rows: [
            ["Cloudflare (США)", "Размещение и защита сайта, база данных заявок, отправка писем-уведомлений, статистика посещений без cookie", "Все данные заявки, IP-адрес в момент открытия сайта, данные о посещении"],
            ["Google Gmail (США)", "Наш почтовый ящик", "Уведомления о новых заявках и ваши письма"],
            ["Telegram", "Быстрое уведомление нашей команды о новой заявке", "Только имя, номер заявки и тип проекта, без контактов и сообщения"],
            ["Google Analytics (США)", "Статистика посещений, только с вашего согласия", "Идентификатор cookie, просмотренные страницы и нажатия, устройство, примерное местоположение"],
            chat(["Anthropic (США)", "Искусственный интеллект чата", "Сообщения, написанные в чате"]),
            turnstile(["Cloudflare Turnstile (США)", "Проверка, что форму отправляет человек, а не робот", "IP-адрес, технические данные браузера и устройства"])
          ] },
          "WhatsApp и Instagram принадлежат компании Meta. Если вы пишете нам там, действуют и правила Meta.",
          "Государственным органам мы передаём данные только в случаях, предусмотренных законом."],
        ["transfer", "Передача данных в другие страны",
          "Перечисленные сервисы работают за пределами Армении. База заявок хранится на серверах Cloudflare в Северной Америке.",
          "Организации США включены в [список](" + LIST + ") государств с достаточным уровнем защиты персональных данных, который утвердило Агентство по защите персональных данных Армении. Telegram может обрабатывать полученные имя и тип проекта и в странах, которых нет в этом списке.",
          "Ставя отметку о согласии и отправляя форму, вы соглашаетесь и на эту передачу. Если вы не хотите, чтобы ваши данные проходили через эти сервисы, позвоните нам: {phone}."],
        ["retention", "Сколько мы храним данные",
          { head: ["Данные", "Срок"], rows: [
            ["Заявки и переписка по ним", "Не более 24 месяцев после последнего общения"],
            ["Договоры и платёжные документы", "В течение срока, установленного законом"],
            chat(["Переписка в чате", "90 дней после последнего сообщения. Anthropic обычно удаляет данные в течение 30 дней, но может хранить их дольше по требованию закона или для проверки нарушения своих правил"]),
            ["Данные Google Analytics", "Не более 14 месяцев"],
            ["Технические резервные копии базы", "Не более 30 дней после удаления"]
          ] },
          "По окончании срока мы удаляем данные. По вашей просьбе удалим раньше, если закон не обязывает нас их хранить."],
        ["cookies", "Cookie и статистика",
          "Cookie и локальное хранилище — это небольшие записи в вашем браузере. Сайт использует следующие:",
          { head: ["Название", "Для чего", "Тип и срок"], rows: [
            ["vrm3-lang", "Запоминает выбранный язык", "Необходимая, локальное хранилище, пока вы не удалите"],
            ["vrm-theme", "Запоминает тёмный или светлый вид", "Необходимая, локальное хранилище, пока вы не удалите"],
            ["vrm3-consent", "Запоминает ваш выбор по cookie", "Необходимая, локальное хранилище, пока вы не удалите"],
            chat(["vrm-chat, vrm-chat-id", "Хранит переписку в открытой вкладке", "Необходимая, пока вы не закроете вкладку"]),
            ["_ga, _ga_P7TKG60B6X", "Google Analytics: различает посетителей и посещения", "Аналитическая, только с согласия, cookie, до 2 лет"]
          ] },
          "Google Analytics не загружается, пока вы не нажмёте «Принять». Имя, контакт и сообщение из форм мы в Google Analytics не отправляем.",
          "Свой выбор можно изменить в любой момент кнопкой «Настройки cookie» внизу страницы. Если вы отзываете ранее данное согласие, перезагрузите страницу, чтобы аналитика отключилась. Уже сохранённые cookie можно удалить в настройках браузера.",
          "Cloudflare Web Analytics считает посещения без cookie и ничего не сохраняет на вашем устройстве. Cloudflare может установить cookie, необходимую для безопасности, если посещение кажется подозрительным."],
        chat(["chat", "Чат с искусственным интеллектом",
          "В чате на сайте отвечает искусственный интеллект, а не человек. Ответы могут быть ошибочными: цена, срок и условия окончательны только после подтверждения нашей командой.",
          "Ваш вопрос и предыдущие сообщения той же переписки отправляются компании Anthropic, модель которой готовит ответ. Переписка сохраняется в нашей базе, и команда VRM может её читать. Если вы оставляете в чате свой контакт, вопросы из этой переписки прикрепляются к заявке.",
          "Пожалуйста, не пишите в чате пароли, номера документов или карт, данные о здоровье или о других людях."]),
        ["rights", "Ваши права",
          "Вы можете:",
          ["узнать, какие данные о вас у нас есть, и получить их;", "потребовать исправить неверные или устаревшие данные;", "потребовать прекратить обработку, заблокировать или удалить данные;", "в любой момент отозвать своё согласие."],
          "Для этого напишите на {mail} и укажите эл. почту или номер телефона, с которых вы к нам обращались. Мы можем попросить подтвердить, что данные ваши. Обращение бесплатное.",
          ["Мы отвечаем на обращение в течение 5 дней.", "Неверные данные исправляем сразу, не позднее чем за 3 рабочих дня.", "После отзыва согласия прекращаем обработку и удаляем данные в течение 10 рабочих дней, если закон не требует их хранить."],
          "Отзыв согласия не влияет на законность обработки, выполненной до него, но после этого мы не сможем продолжить работу по вашей заявке.",
          "Если вы считаете, что ваши права нарушены, вы можете обратиться в Агентство по защите персональных данных Министерства юстиции Армении или в суд."],
        ["children", "Дети",
          "Сайт предназначен для взрослых и бизнеса. Данные лица младше 16 лет мы можем обрабатывать только с согласия родителя или другого законного представителя. Если ребёнок отправил нам данные без такого согласия, напишите нам, и мы их удалим."],
        ["security", "Безопасность",
          ["Соединение между сайтом и вашим браузером зашифровано (HTTPS).", "Заявки открываются только в панели, защищённой паролем.", "В заявках IP-адрес хранится только в виде кода."],
          "Ни одна система не защищена полностью. Если произойдёт утечка данных, мы сразу объявим о ней и сообщим полиции и Агентству по защите персональных данных, как требует закон."],
        ["changes", "Изменения",
          "Если изменятся сайт, используемые сервисы или закон, мы обновим эту страницу и дату вверху. Если мы захотим использовать уже полученные данные для новой цели, сначала попросим ваше согласие.",
          "При расхождениях между языковыми версиями действует армянская версия."]
      ]
    }
  };

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const phoneText = p => { const d = String(p).replace(/\D/g, ""); return d.length === 11 ? `+374 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : String(p); };
  const operator = (k, l) => String(OPERATOR[k][l] || "").trim();
  const complete = l => ["name", "address"].every(k => operator(k, l));

  /* on: { chat, turnstile } — features the site uses; contact: CONFIG.contact */
  function html(l, contact, on) {
    const X = TEXT[l] || TEXT.hy;
    const inline = s => esc(s)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/\{(mail|phone|name|address)\}/g, (m, k) => {
        if (k === "mail") return `<a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>`;
        if (k === "phone") return `<a href="tel:${esc(contact.phone)}">${esc(phoneText(contact.phone))}</a>`;
        const v = operator(k, l); return v ? esc(v) : `<mark>[${esc(X.missing[k])}]</mark>`;
      });
    const pick = list => list.filter(x => !x.if || on[x.if]).map(x => (x.if ? x.v : x));
    const block = b => typeof b === "string" ? `<p>${inline(b)}</p>`
      : Array.isArray(b) ? `<ul>${b.map(x => `<li>${inline(x)}</li>`).join("")}</ul>`
      : `<div class="lg-table" tabindex="0"><table><thead><tr>${b.head.map(h => `<th scope="col">${inline(h)}</th>`).join("")}</tr></thead><tbody>${pick(b.rows).map(r => `<tr>${r.map((c, i) => `<td data-h="${esc(b.head[i])}">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    const secs = pick(X.secs), [y, m, d] = UPDATED.split("-").map(Number);
    return `<p class="lg-date">${esc(X.updated.replace("{date}", X.date(d, X.months[m - 1], y)))}</p>${X.intro.map(block).join("")}
      <details class="lg-toc"><summary>${esc(X.toc)}</summary><ol>${secs.map(([id, t]) => `<li><a href="#pp-${id}" data-pp="${id}">${esc(t)}</a></li>`).join("")}</ol></details>
      ${secs.map(([id, t, ...blocks], i) => `<section id="pp-${id}"><h2 tabindex="-1">${i + 1}. ${esc(t)}</h2>${pick(blocks).map(block).join("")}</section>`).join("")}`;
  }

  /* the site router owns location.hash, so the contents links scroll by themselves */
  if (W.document) W.document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[data-pp]"); if (!a) return;
    e.preventDefault(); const h = W.document.querySelector(`#pp-${a.dataset.pp} h2`); if (!h) return;
    h.scrollIntoView({ block: "start", behavior: W.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); h.focus({ preventScroll: true });
  });

  W.VRM_PRIVACY = { html, complete, TEXT, OPERATOR, UPDATED };
})(typeof window === "undefined" ? globalThis : window);
