
/* =====================================================================
   CONFIG — edit these, nothing else needs touching to go live
   ===================================================================== */
const CONFIG = {
  brand: "VRM",
  defaultLang: "hy",
  langs: ["hy", "en", "ru"],
  storage: { lang: "vrm3-lang", consent: "vrm3-consent", leads: "vrm3-leads-preview" },
  baseUrl: "https://vrm.am",
  /* Lead workflow (v2). Empty leadEndpoint = PREVIEW MODE: inquiries are validated, then stored only in this browser.
     Option A (simplest, no server): Formspree → leadProvider "formspree", leadEndpoint "https://formspree.io/f/XXXXXXX".
     Option B (own backend): leadProvider "json", leadEndpoint = URL of backend/worker.js (Cloudflare Worker) or any endpoint
       that accepts POST JSON and answers 2xx with optional { id }. */
  leadEndpoint: "/api/lead",
  leadProvider: "json",           /* "json" | "formspree" */
  leadTimeoutMs: 12000,
  /* Optional spam shield: Cloudflare Turnstile site key (public). Leave empty to use only honeypot + timing + rate limit.
     If set, the endpoint MUST verify the token server-side (worker.js does). Formspree: use its own spam settings instead. */
  turnstileSiteKey: "",
  /* Sharing image, relative to baseUrl (1200x630). TODO(og-image): file does not exist yet. */
  ogImage: "/og-image.jpg",
  /* Google Analytics 4: set a Measurement ID (G-XXXXXXXXXX). Loads only after cookie consent. */
  ga4Id: "G-P7TKG60B6X",
  contact: { email: "info@vrm.am", phone: "+37443886616", whatsapp: "37443886616", instagram: "https://instagram.com/vrm.webstudio", instagramHandle: "@vrm.webstudio", linkedin: "" }
};


/* v2: NEW error texts for the lead form (DRAFT wording — please review). Merged into I18N.*.form at startup. */
const I18N_EXTRA = {
  en: { errOffline: "You seem to be offline. Check your connection and try again.", errTimeout: "The server took too long to answer. Please try again.",
        errRate: "Too many attempts. Please wait a minute and try again.", errInvalid: "Some fields were not accepted. Please check them and try again.",
        errServer: "Our server could not accept the message right now. Please try again later.", errCaptcha: "Please complete the anti-spam check above.",
        errAlt: "You can also write to us directly:" },
  hy: { errOffline: "Կարծես ինտերնետ կապ չկա։ Ստուգեք կապը և կրկին փորձեք։", errTimeout: "Սերվերը երկար չպատասխանեց։ Խնդրում ենք կրկին փորձել։",
        errRate: "Չափազանց շատ փորձեր։ Սպասեք մեկ րոպե և կրկին փորձեք։", errInvalid: "Որոշ դաշտեր չընդունվեցին։ Ստուգեք դրանք և կրկին փորձեք։",
        errServer: "Սերվերը հիմա չկարողացավ ընդունել հաղորդագրությունը։ Խնդրում ենք փորձել ավելի ուշ։", errCaptcha: "Խնդրում ենք անցնել վերևի հակասպամ ստուգումը։",
        errAlt: "Կարող եք նաև գրել ուղղակիորեն՝" },
  ru: { errOffline: "Похоже, нет подключения к интернету. Проверьте соединение и попробуйте снова.", errTimeout: "Сервер слишком долго не отвечал. Попробуйте ещё раз.",
        errRate: "Слишком много попыток. Подождите минуту и попробуйте снова.", errInvalid: "Некоторые поля не приняты. Проверьте их и попробуйте снова.",
        errServer: "Сервер сейчас не смог принять сообщение. Попробуйте позже.", errCaptcha: "Пожалуйста, пройдите антиспам-проверку выше.",
        errAlt: "Вы также можете написать нам напрямую:" }
};

/* =====================================================================
   DATA (structure only — all visible text lives in I18N below)
   ===================================================================== */
const SERVICES = [{ id: "web", icon: "code", cfg: "business" }, { id: "landing", icon: "target", cfg: "landing" }, { id: "uiux", icon: "pen" }, { id: "ecom", icon: "bag", cfg: "ecom" }, { id: "redesign", icon: "refresh" }, { id: "care", icon: "wrench" },
  /* v-svc8 */ { id: "invite", icon: "mail", cfg: "invite" }, { id: "cv", icon: "user", cfg: "cv" }];
const PROJECTS = [
  { id: "atelier",   name: "Atelier Noir", kind: "corp",    cat: "corporate", hk: "corp" },
  { id: "lumiere",   name: "Lumière",      kind: "shop",    cat: "shop",      hk: "shop" },
  { id: "northwind", name: "Northwind",    kind: "landing", cat: "landing",   hk: "landing" },
  { id: "orbit",     name: "Orbit",        kind: "corp2",   cat: "business",  hk: "corp" },
  { id: "kora",      name: "Kora",         kind: "mobile",  cat: "creative",  hk: "creative" },
  { id: "vault",     name: "Vault",        kind: "shop2",   cat: "shop",      hk: "shop" }
];
const CATS = ["business", "landing", "shop", "corporate", "creative"];
const PACKAGES = ["launch", "business", "signature"];
const CMP_ROWS = [{ k: "design", v: "iii" }, { k: "resp", v: "iii" }, { k: "seo", v: "iii" }, { k: "multi", v: "ooo" }, { k: "cms", v: "nii" }, { k: "ecom", v: "noo" }, { k: "anim", v: "noi" }, { k: "maint", v: "ooi" }];
const CFG = {
  type: ["landing", "business", "ecom", "custom", "invite", "cv"],
  event: ["wedding", "engage", "bday", "christen", "corp", "opening", "other"], ifeat: ["countdown", "map", "rsvp", "photos", "music"], cvfmt: ["pdf", "online", "both"], pages: ["p1", "p2", "p3", "p4", "p5"],
  design: ["custom", "brand", "minimal", "bold", "premium", "corporate"],
  features: ["forms", "cms", "booking", "pay", "accounts", "search", "analytics"],
  integ: ["pay", "crm", "analytics", "email", "booking", "social", "maps"],
  anim: ["none", "subtle", "cinematic"], maint: ["none", "basic", "priority"], budget: ["b1", "b2", "b3", "b4", "b5"], langs: ["hy", "en", "ru"].concat(["other"])
};

/* =====================================================================
   I18N — Armenian (default), English, Russian
   ===================================================================== */
const I18N = {
 "en": {
  "a11y": {
   "skip": "Skip to content",
   "home": "VRM — home",
   "nav": "Main navigation",
   "lang": "Language",
   "menu": "Menu",
   "close": "Close menu",
   "scroll": "Scroll to services",
   "back": "Back",
   "dlgClose": "Close"
  },
  "form": {
   "eyebrow": "PROJECT INQUIRY",
   "title": "Tell Us About Your Project",
   "name": "Full name",
   "email": "Email",
   "phone": "Phone",
   "company": "Company",
   "optional": "(optional)",
   "pkg": "Package of interest",
   "pkgNone": "Not sure yet",
   "message": "Project description",
   "consent": "I agree to the processing of my data as described in the",
   "privacy": "Privacy Policy",
   "end": ".",
   "send": "Submit Project Request",
   "sending": "Sending…",
   "errName": "Please enter your name.",
   "errEmail": "Please enter your email.",
   "errEmailBad": "Please enter a valid email address.",
   "errMsg": "Please tell us a little about your project (at least 10 characters).",
   "errConsent": "Please accept to continue.",
   "errSend": "Something went wrong while sending. Please try again.",
   "okTitle": "Thank you — your inquiry is in.",
   "okText": "We'll review your project details and get back to you shortly.",
   "ref": "Reference",
   "demo": "Preview mode: no inquiry endpoint is connected yet, so this inquiry was only saved in your browser.",
   "again": "Send another inquiry",
   "summary": "Your selections"
  },
  "foot": {
   "logos": "Know our trusted logos",
   "nav": "Navigation",
   "services": "Services",
   "contact": "Contact",
   "email": "Email",
   "phone": "Phone",
   "pending": "Coming soon",
   "privacy": "Privacy Policy",
   "terms": "Terms of Service",
   "cookies": "Cookie settings",
   "copy": "© 2026 VRM. All rights reserved.",
   "msg": "Send a message",
   "blurb": "VRM is a premium digital studio for websites, landing pages, UI/UX design, and e-commerce.",
   "l1": "Concept projects shown on this website are demonstrations created to show our design approach. They are not client projects.",
   "l2": "Interface previews, charts, and figures shown in illustrations are illustrative demonstration content, not measured results.",
   "l3": "Pricing is configurable. Every project is quoted individually after a conversation about scope."
  },
  "cookie": {
   "label": "Cookie consent",
   "text": "We use analytics cookies only with your consent.",
   "accept": "Accept",
   "decline": "Decline"
  },
  "sp": {
   "eyebrow": "Service",
   "included": "What’s included",
   "start": "Start a project with this service",
   "back": "All services",
   "next": "Next service"
  },
  "pp": {
   "eyebrow": "Concept project",
   "highlights": "Highlights",
   "start": "Start a similar project",
   "back": "All projects",
   "next": "Next project",
   "note": "This is a concept created to show VRM’s design approach — not a client project."
  },
  "legal": {
   "home": "Home",
   "privacy": {
    "title": "Privacy Policy",
    "secs": [
     [
      "Information we collect",
      "When you send an inquiry we collect the details you provide: your name, email, optional phone and company, your message, and your project preferences."
     ],
     [
      "How we use it",
      "We use this information only to respond to your inquiry and prepare a proposal."
     ],
     [
      "Analytics and cookies",
      "Analytics cookies are used only if you accept them in the cookie banner. You can change your choice at any time."
     ],
     [
      "Your rights",
      "You may request access to, correction of, or deletion of your data at any time by contacting us."
     ],
     [
      "Chat",
      "The chat on this website is answered by an AI. What you write there is saved so that we can read it and improve our answers, and is processed by Anthropic, the provider of the AI model. We delete conversations 90 days after the last message, or earlier if you ask. Please don’t write sensitive personal data in the chat."
     ]
    ],
    "draft": "This is a draft policy and should be reviewed by a legal professional before launch."
   },
   "terms": {
    "title": "Terms of Service",
    "secs": [
     [
      "Use of this website",
      "This website provides information about VRM’s services. By using it, you agree to these terms."
     ],
     [
      "Concept projects",
      "Projects shown on this website are concepts created to demonstrate our design approach. They are not real client projects."
     ],
     [
      "Intellectual property",
      "The design, text, and graphics of this website belong to VRM and may not be used without permission."
     ],
     [
      "Limitation of liability",
      "The information on this website is provided “as is”. Sending an inquiry does not create a contractual obligation."
     ]
    ],
    "draft": "These terms are a draft and should be reviewed by a legal professional before launch."
   }
  },
  "svc": {
   "lead2": [
    "We design and engineer websites from the ground up — clean architecture, fast load times, and a structure that grows with your business.",
    "A landing page has one job. We shape message, layout, and motion around a single goal: getting visitors to act.",
    "From first sketches to polished interface systems, we design experiences that are easy to use and hard to forget.",
    "We build stores that feel premium and sell reliably — from product pages to checkout, built around your catalog and customers.",
    "We audit what works, rethink what doesn't, and rebuild your website with a modern look, a clearer structure, and better performance.",
    "Launching is only the beginning. We keep your website updated, monitored, and fast so it keeps working for your business."
   ],
   "inc": [
    [
     "Custom front-end and back-end development",
     "Performance, accessibility, and SEO built in",
     "CMS integration and a clear handover"
    ],
    [
     "Conversion-focused structure and content hierarchy",
     "Fast loading and campaign-ready tracking",
     "A/B-test-ready sections and forms"
    ],
    [
     "User flows, wireframes, and interactive prototypes",
     "A consistent design system and component library",
     "Responsive layouts for every screen size"
    ],
    [
     "Catalog, cart, and checkout experience design",
     "Payment and delivery integrations",
     "Speed and conversion optimization"
    ],
    [
     "Content and UX audit with clear priorities",
     "A refreshed visual identity and layout",
     "Safe migration with SEO preserved"
    ],
    [
     "Updates, backups, and security monitoring",
     "Performance and uptime optimization",
     "Priority support and small improvements"
    ]
   ],
   "eyebrow": "SERVICES",
   "title": [
    "Everything Your Brand",
    "Needs to Grow"
   ],
   "lead": "Six disciplines, each crafted with precision.",
   "learn": "Learn More",
   "items": [
    {
     "t": "Custom Website Development",
     "d": "Bespoke websites engineered for speed, scalability, and a flawless experience on every device."
    },
    {
     "t": "High-Converting Landing Pages",
     "d": "Focused pages designed around one goal — turning campaign traffic into real enquiries."
    },
    {
     "t": "UI/UX Design",
     "d": "Research-led interfaces, wireframes, and design systems that feel intuitive and look premium."
    },
    {
     "t": "E-commerce Development",
     "d": "Online stores with refined product experiences and a frictionless checkout."
    },
    {
     "t": "Website Redesign",
     "d": "A sharper structure and a modern identity for sites that no longer reflect your business."
    },
    {
     "t": "Maintenance & Optimization",
     "d": "Updates, monitoring, and performance tuning that keep your website fast, secure, and healthy."
    }
   ]
  },
  "cfg": {
   "opts": {
    "type": {
     "landing": "Landing page",
     "business": "Business website",
     "ecom": "E-commerce store",
     "custom": "Custom web project"
    },
    "pages": {
     "p1": "1",
     "p2": "2–5",
     "p3": "6–10",
     "p4": "11–20",
     "p5": "20+"
    },
    "features": {
     "forms": "Contact forms",
     "cms": "Blog / CMS",
     "booking": "Online booking",
     "pay": "Online payments",
     "accounts": "User accounts",
     "search": "Search & filters",
     "analytics": "Analytics & tracking"
    },
    "anim": {
     "none": "None",
     "subtle": "Subtle",
     "cinematic": "Cinematic"
    },
    "maint": {
     "none": "Not needed",
     "basic": "Basic",
     "priority": "Priority"
    },
    "budget": {
     "b1": "Under $1,000",
     "b2": "$1,000–$3,000",
     "b3": "$3,000–$7,000",
     "b4": "$7,000+",
     "b5": "Not sure yet"
    },
    "langs": {
     "hy": "Armenian",
     "en": "English",
     "ru": "Russian",
     "other": "Other"
    },
    "design": {
     "custom": "Fully custom design",
     "brand": "Follow my brand guidelines",
     "minimal": "Modern & minimal",
     "bold": "Bold & expressive",
     "premium": "Premium & refined",
     "corporate": "Clean & corporate"
    },
    "integ": {
     "pay": "Payment gateways",
     "crm": "CRM",
     "analytics": "Analytics",
     "email": "Email marketing",
     "booking": "Booking system",
     "social": "Social media",
     "maps": "Maps"
    }
   },
   "ecomLabel": "I need an online store",
   "multiLabel": "I need multiple languages",
   "flexible": "Flexible",
   "sum": {
    "title": "Your configuration",
    "pkg": "Package",
    "none": "Not selected",
    "complete": "Complete",
    "cont": "Continue to inquiry",
    "reset": "Reset",
    "req": "Select website type, pages, and budget to complete.",
    "yes": "Yes",
    "no": "No"
   },
   "eyebrow": "PROJECT CONFIGURATOR",
   "title": [
    "Let’s Build Your",
    "Next Big Thing"
   ],
   "lead": "Four short steps. Your choices become a clear brief we can quote from.",
   "steps": [
    "Website",
    "Features",
    "Plan",
    "Contact"
   ],
   "back": "Back",
   "next": "Next",
   "submit": "Submit Project Request",
   "stepOf": "Step {n} of {total}",
   "groups": {
    "type": "Website type",
    "pages": "Number of pages",
    "design": "Design requirements",
    "features": "Required functionality",
    "ecom": "E-commerce",
    "multi": "Multilingual support",
    "anim": "Custom animations",
    "integ": "Third-party integrations",
    "maint": "Maintenance",
    "budget": "Estimated budget",
    "launch": "Desired launch date"
   },
   "errStep1": "Please choose a website type and number of pages.",
   "errStep3": "Please choose an estimated budget."
  },
  "meta": {
   "title": "VRM — Digital Experiences. Real Business Impact.",
   "desc": "VRM — Value Results Mastery A premium digital agency designing and developing websites that elevate brands and turn visitors into customers."
  },
  "nav": {
    "free": "Бесплатный макет",
    "free": "Անվճար մակետ",
    "free": "Free mockup",
   "home": "Home",
   "services": "Services",
   "work": "Work",
   "process": "Process",
   "pricing": "Pricing",
   "about": "Why VRM",
   "cta": "Start a Project"
  },
  "hero": {
   "badge": "DIGITAL DESIGN & DEVELOPMENT",
   "title": [
    "We Build Digital",
    "Experiences That Matter"
   ],
   "text": "Premium websites and digital experiences designed to elevate your brand and turn visitors into customers.",
   "cta1": "Start Your Project",
   "cta2": "Explore Our Work",
   "scroll": "Scroll",
   "card": {
    "t": "Start today",
    "l": [
     "Share your idea",
     "Get a clear proposal",
     "Launch with confidence"
    ],
    "btn": "Start Your Project"
   }
  },
  "price": {
   "eyebrow": "PRICING",
   "title": [
    "Choose What’s",
    "Best for You"
   ],
   "lead": "Three packages with configurable scope. Every project begins with a conversation.",
   "group": "Packages",
   "note": "Pricing is configurable — every project is quoted individually. Choose a package and request a quote.",
   "selected": "Selected",
   "request": "Request a Quote",
   "inc": "Included",
   "opt": "Optional",
   "none": "Not included",
   "pkgs": {
    "launch": {
     "n": "Launch",
     "tag": "For landing pages and new businesses.",
     "d": "A focused one-page website to launch an offer, product, or campaign.",
     "f": [
      "Custom landing page design",
      "Responsive on all devices",
      "SEO-ready structure",
      "Contact form integration",
      "Launch support"
     ]
    },
    "business": {
     "n": "Business",
     "tag": "For professional multi-page business websites.",
     "d": "A complete multi-page website that presents your company with authority.",
     "f": [
      "Multi-page custom design",
      "SEO-ready structure",
      "CMS-ready architecture",
      "Multilingual option",
      "Post-launch support"
     ]
    },
    "signature": {
     "n": "Signature",
     "tag": "For advanced, custom digital experiences.",
     "d": "A bespoke digital experience with advanced interactions and functionality.",
     "f": [
      "Fully bespoke design and motion",
      "Custom functionality and integrations",
      "E-commerce option",
      "Performance and accessibility audit",
      "Priority support and maintenance"
     ]
    }
   },
   "rows": {
    "feat": "Feature",
    "design": "Custom design",
    "resp": "Responsive design",
    "seo": "SEO readiness",
    "multi": "Multilingual support",
    "cms": "CMS integration",
    "ecom": "E-commerce",
    "anim": "Custom animations",
    "maint": "Maintenance plan"
   },
   "viewMore": "View more",
   "viewLess": "View less",
   "inc2": "What’s included"
  },
  "work": {
   "eyebrow": "SELECTED WORK",
   "title": [
    "Selected Digital",
    "Experiences"
   ],
   "filterLabel": "Filter projects",
   "all": "All",
   "concept": "Concept project",
   "full": "Full Preview", "desk": "Desktop", "mob": "Mobile", "pvHint": "Scroll to explore", "closePv": "Close preview", "demo": "Concept demo",
   "view": "View Project",
   "hint": "Scroll to explore",
   "note": "Concept projects that demonstrate our design language. Real client work will appear here as it launches.",
   "cats": {
    "business": "Business Websites",
    "landing": "Landing Pages",
    "shop": "E-commerce",
    "corporate": "Corporate Websites",
    "creative": "Creative Websites"
   },
   "items": {
    "atelier": "Corporate website concept for an architecture studio, built around large-scale imagery and calm typography.",
    "lumiere": "E-commerce concept for a fashion label, focused on editorial product storytelling.",
    "northwind": "Landing page concept for a software launch, structured around a single, clear action.",
    "orbit": "Business website concept for a consulting firm, with a clear service hierarchy.",
    "kora": "Creative website concept for a wellness brand, built around immersive motion and one-handed use.",
    "vault": "E-commerce concept for a luxury watch retailer, with precise product presentation."
   },
   "hl": {
    "corp": [
     "Clear brand and service structure",
     "Editorial layout with strong hierarchy",
     "Fast, accessible, SEO-ready build"
    ],
    "shop": [
     "Product-first browsing experience",
     "Streamlined cart and checkout flow",
     "Optimized for speed and conversion"
    ],
    "landing": [
     "One focused message and call to action",
     "Conversion-ready sections and forms",
     "Lightweight, fast-loading build"
    ],
    "creative": [
     "Immersive, motion-led storytelling",
     "Thumb-friendly navigation and layout",
     "Lightweight and fast on mobile networks"
    ]
   }
  },
  "proc": {
   "eyebrow": "PROCESS",
   "title": [
    "From Idea",
    "to Impact"
   ],
   "items": [
    {
     "t": "Discovery",
     "d": "We learn your business, audience, and goals to define what success looks like."
    },
    {
     "t": "Strategy",
     "d": "We shape structure, messaging, and a roadmap around measurable outcomes."
    },
    {
     "t": "Design",
     "d": "We craft refined interfaces and interactions that express your brand."
    },
    {
     "t": "Development",
     "d": "We build clean, fast, scalable code with attention to every detail."
    },
    {
     "t": "Testing",
     "d": "We test across devices and browsers and fine-tune performance before anything goes live."
    },
    {
     "t": "Launch & Support",
     "d": "We launch with confidence and stay by your side with updates, monitoring, and improvements."
    }
   ]
  },
  "dlg": {
   "title": "Send a quick message",
   "msg": "Message",
   "send": "Send Message",
   "okTitle": "Message sent",
   "okText": "Thank you — we’ll reply soon.",
   "close": "Close"
  },
  "cta": {
   "title": [
    "Your Vision",
    "Our Expertise"
   ],
   "text": "Let’s create a digital experience that moves your business forward.",
   "btn": "Start Your Project",
   "preview": "ILLUSTRATIVE PREVIEW"
  },
  "why": {
   "eyebrow": "WHY VRM",
   "title": [
    "More Than Just",
    "a Website"
   ],
   "items": [
    {
     "t": "Custom Design",
     "d": "Every interface is crafted from scratch around your brand — never from a template."
    },
    {
     "t": "Performance Focused",
     "d": "Fast loading, clean code, and technical SEO built into every project."
    },
    {
     "t": "Mobile First",
     "d": "Designed for phones first, then refined for every larger screen."
    },
    {
     "t": "Conversion Driven",
     "d": "Layouts and content built to guide visitors toward meaningful action."
    },
    {
     "t": "Scalable Development",
     "d": "Architecture that grows with your business without costly rebuilds."
    },
    {
     "t": "Ongoing Support",
     "d": "A dedicated partner after launch, ready to improve and maintain."
    }
   ],
   "lead": "We combine design, engineering, and strategy so every website delivers real value, clear results, and craft you can feel.",
   "btn": "Start Your Project"
  },
  "faq": {
   "eyebrow": "FAQ",
   "title": [
    "Our Most Asked",
    "Questions"
   ],
   "lead": "Can’t find the answer you need? Send us a message and we’ll reply.",
   "ask": "Ask a question",
   "items": [
    {
     "q": "What do you need to get started?",
     "a": "A short description of your business, your goals, and any examples you like. Our configurator helps you put it together in a few minutes."
    },
    {
     "q": "How is pricing determined?",
     "a": "Every project is quoted individually based on scope — pages, functionality, design depth, and integrations. Choose a package or use the configurator and request a quote."
    },
    {
     "q": "Can you work in Armenian, English, and Russian?",
     "a": "Yes. We build multilingual websites and can design and write the interface for Armenian, English, and Russian audiences."
    },
    {
     "q": "Can you redesign my existing website?",
     "a": "Yes. We review what works, rethink what doesn’t, and rebuild the structure, design, and performance — while preserving your SEO."
    },
    {
     "q": "Will my website work well on phones?",
     "a": "Yes. Every project is designed mobile-first and tested across devices and browsers before launch."
    },
    {
     "q": "Do you support the website after launch?",
     "a": "Yes. We offer updates, monitoring, performance optimization, and ongoing improvements as a maintenance plan."
    }
   ]
  },
  "start": {
   "title": [
    "Get Started Today",
    "with VRM"
   ]
  },
  "comm": {
   "c1": {
    "t": "Follow us on Instagram",
    "d": "See our latest design and development work.",
    "b": "Open Instagram"
   },
   "c2": {
    "t": "Send a quick message",
    "d": "Have a question? Write to us and we’ll reply.",
    "b": "Write to us"
   },
   "c3": {
    "t": "Start your project",
    "d": "Tell us about your idea with our project configurator.",
    "b": "Start Your Project"
   }
  }
 },
 "hy": {
  "a11y": {
   "skip": "Անցնել բովանդակությանը",
   "home": "VRM՝ գլխավոր",
   "nav": "Հիմնական նավիգացիա",
   "lang": "Լեզու",
   "menu": "Մենյու",
   "close": "Փակել մենյուն",
   "scroll": "Ոլորել դեպի ծառայություններ",
   "back": "Հետ",
   "dlgClose": "Փակել"
  },
  "form": {
   "eyebrow": "ՆԱԽԱԳԾԻ ՀԱՐՑՈՒՄ",
   "title": "Պատմեք մեզ ձեր նախագծի մասին",
   "name": "Անուն, ազգանուն",
   "email": "Էլ. փոստ",
   "phone": "Հեռախոս",
   "company": "Ընկերություն",
   "optional": "(ըստ ցանկության)",
   "pkg": "Հետաքրքրող փաթեթ",
   "pkgNone": "Դեռ վստահ չեմ",
   "message": "Նախագծի նկարագրություն",
   "consent": "Համաձայն եմ իմ տվյալների մշակմանը՝ համաձայն",
   "privacy": "Գաղտնիության քաղաքականության",
   "end": "։",
   "send": "Ուղարկել նախագծի հարցումը",
   "sending": "Ուղարկվում է…",
   "errName": "Խնդրում ենք մուտքագրել ձեր անունը։",
   "errEmail": "Խնդրում ենք մուտքագրել ձեր էլ. փոստը։",
   "errEmailBad": "Խնդրում ենք մուտքագրել վավեր էլ. փոստի հասցե։",
   "errMsg": "Խնդրում ենք մի քանի բառով նկարագրել նախագիծը (առնվազն 10 նիշ)։",
   "errConsent": "Շարունակելու համար խնդրում ենք համաձայնվել։",
   "errSend": "Ուղարկման ժամանակ սխալ տեղի ունեցավ։ Խնդրում ենք կրկին փորձել։",
   "okTitle": "Շնորհակալություն, ձեր հարցումը ստացվել է։",
   "okText": "Մենք կուսումնասիրենք ձեր նախագծի մանրամասները և շուտով կպատասխանենք։",
   "ref": "Հղման համար",
   "demo": "Նախադիտման ռեժիմ. հարցումների ընդունման կետը դեռ միացված չէ, ուստի հարցումը պահպանվել է միայն ձեր դիտարկիչում։",
   "again": "Ուղարկել նոր հարցում",
   "summary": "Ձեր ընտրությունը"
  },
  "foot": {
   "logos": "Ճանաչեք վստահելի լոգոները",
   "nav": "Նավիգացիա",
   "services": "Ծառայություններ",
   "contact": "Կապ",
   "email": "Էլ. փոստ",
   "phone": "Հեռախոս",
   "pending": "Շուտով",
   "privacy": "Գաղտնիության քաղաքականություն",
   "terms": "Օգտագործման պայմաններ",
   "cookies": "Cookie-ների կարգավորումներ",
   "copy": "© 2026 VRM։ Բոլոր իրավունքները պաշտպանված են։",
   "msg": "Ուղարկել հաղորդագրություն",
   "blurb": "VRM-ը պրեմիում թվային ստուդիա է՝ կայքերի, լենդինգների, UI/UX դիզայնի և էլ. առևտրի համար։",
   "l1": "Այս կայքում ներկայացված հայեցակարգային նախագծերը ցուցադրական օրինակներ են՝ ստեղծված մեր դիզայնի մոտեցումը ցույց տալու համար։ Դրանք հաճախորդների նախագծեր չեն։",
   "l2": "Նկարազարդումներում ցուցադրված ինտերֆեյսները, գծապատկերները և թվերը ցուցադրական բովանդակություն են, ոչ թե չափված արդյունքներ։",
   "l3": "Գները կարգավորվող են։ Յուրաքանչյուր նախագիծ գնահատվում է առանձին՝ ծավալի շուրջ զրույցից հետո։"
  },
  "cookie": {
   "label": "Cookie համաձայնություն",
   "text": "Վերլուծական cookie-ները օգտագործում ենք միայն ձեր համաձայնությամբ։",
   "accept": "Ընդունել",
   "decline": "Մերժել"
  },
  "sp": {
   "eyebrow": "Ծառայություն",
   "included": "Ինչ է ներառված",
   "start": "Սկսել նախագիծ այս ծառայությամբ",
   "back": "Բոլոր ծառայությունները",
   "next": "Հաջորդ ծառայությունը"
  },
  "pp": {
   "eyebrow": "Հայեցակարգային նախագիծ",
   "highlights": "Հիմնական կետերը",
   "start": "Սկսել նմանատիպ նախագիծ",
   "back": "Բոլոր նախագծերը",
   "next": "Հաջորդ նախագիծը",
   "note": "Սա հայեցակարգ է՝ ստեղծված VRM-ի դիզայնի մոտեցումը ցույց տալու համար, և ոչ թե հաճախորդի նախագիծ։"
  },
  "legal": {
   "home": "Գլխավոր",
   "privacy": {
    "title": "Գաղտնիության քաղաքականություն",
    "secs": [
     [
      "Ինչ տվյալներ ենք հավաքում",
      "Երբ ուղարկում եք հարցում, մենք հավաքում ենք ձեր տրամադրած տվյալները՝ անունը, էլ. փոստը, ըստ ցանկության՝ հեռախոսը և ընկերությունը, հաղորդագրությունը և նախագծի նախընտրությունները։"
     ],
     [
      "Ինչպես ենք օգտագործում",
      "Այս տվյալները օգտագործում ենք միայն ձեր հարցմանը պատասխանելու և առաջարկ պատրաստելու համար։"
     ],
     [
      "Վերլուծություն և cookie-ներ",
      "Վերլուծական cookie-ները միացվում են միայն եթե ընդունեք դրանք cookie-ի ծանուցման մեջ։ Ձեր ընտրությունը կարող եք փոխել ցանկացած ժամանակ։"
     ],
     [
      "Ձեր իրավունքները",
      "Դուք կարող եք ցանկացած պահի պահանջել ձեր տվյալների մատչելիությունը, ուղղումը կամ ջնջումը՝ կապվելով մեզ հետ։"
     ],
     [
      "Չաթ",
      "Կայքի չաթում պատասխանում է արհեստական բանականություն (AI)։ Ձեր գրածը պահվում է, որպեսզի կարողանանք կարդալ այն և բարելավել պատասխանները, և մշակվում է AI մոդելի մատակարար Anthropic ընկերության կողմից։ Զրույցները ջնջում ենք վերջին հաղորդագրությունից 90 օր հետո կամ ավելի շուտ՝ ձեր խնդրանքով։ Խնդրում ենք չաթում զգայուն անձնական տվյալներ չգրել։"
     ]
    ],
    "draft": "Սա նախնական տարբերակ է. գործարկումից առաջ այն անհրաժեշտ է վերանայել իրավաբանի կողմից։"
   },
   "terms": {
    "title": "Օգտագործման պայմաններ",
    "secs": [
     [
      "Կայքի օգտագործում",
      "Այս կայքը տրամադրում է տեղեկատվություն VRM-ի ծառայությունների մասին։ Այն օգտագործելով՝ դուք համաձայնում եք այս պայմաններին։"
     ],
     [
      "Հայեցակարգային նախագծեր",
      "Կայքում ներկայացված նախագծերը հայեցակարգեր են՝ ստեղծված մեր դիզայնի մոտեցումը ցույց տալու համար։ Դրանք իրական հաճախորդների նախագծեր չեն։"
     ],
     [
      "Մտավոր սեփականություն",
      "Կայքի դիզայնը, տեքստերը և գրաֆիկական տարրերը պատկանում են VRM-ին և չեն կարող օգտագործվել առանց թույլտվության։"
     ],
     [
      "Պատասխանատվության սահմանափակում",
      "Կայքի տեղեկատվությունը ներկայացվում է «ինչպես կա»։ Հարցման ուղարկումը չի ստեղծում պայմանագրային պարտավորություն։"
     ]
    ],
    "draft": "Այս պայմանները նախնական տարբերակ են. գործարկումից առաջ դրանք անհրաժեշտ է վերանայել իրավաբանի կողմից։"
   }
  },
  "svc": {
   "lead2": [
    "Կայքերը նախագծում և մշակում ենք զրոյից՝ մաքուր ճարտարապետություն, արագ բեռնում և կառուցվածք, որն աճում է ձեր բիզնեսի հետ։",
    "Լենդինգը մեկ գործ ունի։ Մենք ձևավորում ենք ուղերձը, դասավորությունը և շարժումը մեկ նպատակի շուրջ՝ այցելուին գործողության մղել։",
    "Առաջին ուրվագծերից մինչև հղկված ինտերֆեյսային համակարգեր՝ ստեղծում ենք փորձառություններ, որոնք հեշտ են օգտագործել և դժվար մոռանալ։",
    "Ստեղծում ենք խանութներ, որոնք պրեմիում տեսք ունեն և հուսալիորեն վաճառում են՝ ապրանքի էջից մինչև վճարում, ձեր կատալոգի և հաճախորդների շուրջ։",
    "Վերլուծում ենք՝ ինչն է աշխատում, վերանայում՝ ինչը՝ ոչ, և վերակառուցում ենք կայքը ժամանակակից տեսքով, ավելի հստակ կառուցվածքով և ավելի բարձր արագությամբ։",
    "Գործարկումը միայն սկիզբն է։ Մենք ձեր կայքը պահում ենք թարմացված, վերահսկվող և արագ, որպեսզի այն շարունակի աշխատել ձեր բիզնեսի համար։"
   ],
   "inc": [
    [
     "Անհատական front-end և back-end մշակում",
     "Արագություն, մատչելիություն և SEO՝ սկզբից ներդրված",
     "CMS ինտեգրացիա և հստակ հանձնում"
    ],
    [
     "Կոնվերսիայի վրա կենտրոնացած կառուցվածք և բովանդակության հիերարխիա",
     "Արագ բեռնում և քարոզարշավի հետևման պատրաստություն",
     "A/B թեստերի համար պատրաստ բլոկներ և ձևեր"
    ],
    [
     "Օգտվողի սցենարներ, վայրֆրեյմներ և ինտերակտիվ նախատիպեր",
     "Միասնական դիզայն համակարգ և բաղադրիչների գրադարան",
     "Հարմարվող դասավորություններ ցանկացած էկրանի համար"
    ],
    [
     "Կատալոգի, զամբյուղի և վճարման փորձի դիզայն",
     "Վճարային և առաքման ինտեգրացիաներ",
     "Արագության և կոնվերսիայի օպտիմիզացիա"
    ],
    [
     "Բովանդակության և UX աուդիտ՝ հստակ առաջնահերթություններով",
     "Թարմացված վիզուալ ինքնություն և դասավորություն",
     "Անվտանգ տեղափոխում՝ SEO-ի պահպանմամբ"
    ],
    [
     "Թարմացումներ, պահուստային պատճեններ և անվտանգության մոնիթորինգ",
     "Արագության և աշխատանքի անընդհատության օպտիմիզացիա",
     "Առաջնահերթ աջակցություն և փոքր բարելավումներ"
    ]
   ],
   "eyebrow": "ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ",
   "title": [
    "Այն ամենը, ինչ ձեր",
    "բրենդին պետք է աճելու համար"
   ],
   "lead": "Վեց ուղղություն՝ յուրաքանչյուրը ճշգրիտ մշակված։",
   "learn": "Իմանալ ավելին",
   "items": [
    {
     "t": "Անհատական կայքերի մշակում",
     "d": "Արագության, մասշտաբայնության և անթերի փորձի համար ստեղծված անհատական կայքեր՝ ցանկացած սարքի վրա։"
    },
    {
     "t": "Բարձր կոնվերսիայով լենդինգներ",
     "d": "Մեկ նպատակի շուրջ կառուցված էջեր, որոնք գովազդային տրաֆիկը վերածում են իրական հարցումների։"
    },
    {
     "t": "UI/UX դիզայն",
     "d": "Հետազոտության վրա հիմնված ինտերֆեյսներ, վայրֆրեյմներ և դիզայն համակարգեր՝ ինտուիտիվ և պրեմիում։"
    },
    {
     "t": "Էլ. առևտրի մշակում",
     "d": "Առցանց խանութներ՝ նրբագեղ ապրանքային փորձով և առանց խոչընդոտների վճարմամբ։"
    },
    {
     "t": "Կայքի վերադիզայն",
     "d": "Ավելի հստակ կառուցվածք և ժամանակակից կերպար այն կայքերի համար, որոնք այլևս չեն արտացոլում ձեր բիզնեսը։"
    },
    {
     "t": "Սպասարկում և օպտիմիզացիա",
     "d": "Թարմացումներ, մոնիթորինգ և արագության կարգավորում՝ ձեր կայքը արագ, անվտանգ և առողջ պահելու համար։"
    }
   ]
  },
  "cfg": {
   "opts": {
    "type": {
     "landing": "Լենդինգ",
     "business": "Բիզնես կայք",
     "ecom": "Առցանց խանութ",
     "custom": "Անհատական վեբ նախագիծ"
    },
    "pages": {
     "p1": "1",
     "p2": "2–5",
     "p3": "6–10",
     "p4": "11–20",
     "p5": "20+"
    },
    "features": {
     "forms": "Կոնտակտային ձևեր",
     "cms": "Բլոգ / CMS",
     "booking": "Առցանց ամրագրում",
     "pay": "Առցանց վճարումներ",
     "accounts": "Օգտվողների հաշիվներ",
     "search": "Որոնում և զտիչներ",
     "analytics": "Վերլուծություն և հետևում"
    },
    "anim": {
     "none": "Առանց",
     "subtle": "Նուրբ",
     "cinematic": "Կինեմատոգրաֆիկ"
    },
    "maint": {
     "none": "Պետք չէ",
     "basic": "Հիմնական",
     "priority": "Առաջնահերթ"
    },
    "budget": {
     "b1": "Մինչև $1,000",
     "b2": "$1,000–$3,000",
     "b3": "$3,000–$7,000",
     "b4": "$7,000+",
     "b5": "Դեռ վստահ չեմ"
    },
    "langs": {
     "hy": "Հայերեն",
     "en": "Անգլերեն",
     "ru": "Ռուսերեն",
     "other": "Այլ"
    },
    "design": {
     "custom": "Լիովին անհատական դիզայն",
     "brand": "Հետևել իմ բրենդի կանոններին",
     "minimal": "Ժամանակակից և մինիմալիստական",
     "bold": "Համարձակ և արտահայտիչ",
     "premium": "Պրեմիում և նրբագեղ",
     "corporate": "Մաքուր և կորպորատիվ"
    },
    "integ": {
     "pay": "Վճարային համակարգեր",
     "crm": "CRM",
     "analytics": "Վերլուծություն",
     "email": "Էլ. փոստային մարկետինգ",
     "booking": "Ամրագրման համակարգ",
     "social": "Սոցիալական ցանցեր",
     "maps": "Քարտեզներ"
    }
   },
   "ecomLabel": "Ինձ անհրաժեշտ է առցանց խանութ",
   "multiLabel": "Ինձ անհրաժեշտ են մի քանի լեզուներ",
   "flexible": "Ճկուն",
   "sum": {
    "title": "Ձեր կոնֆիգուրացիան",
    "pkg": "Փաթեթ",
    "none": "Ընտրված չէ",
    "complete": "Լրացված",
    "cont": "Անցնել հարցմանը",
    "reset": "Զրոյացնել",
    "req": "Լրացնելու համար ընտրեք կայքի տեսակը, էջերի քանակը և բյուջեն։",
    "yes": "Այո",
    "no": "Ոչ"
   },
   "eyebrow": "ՆԱԽԱԳԾԻ ԿԱՌՈՒՑԻՉ",
   "title": [
    "Եկեք կառուցենք ձեր",
    "հաջորդ մեծ նախագիծը"
   ],
   "lead": "Չորս կարճ քայլ։ Ձեր ընտրությունը դառնում է հստակ առաջադրանք, որի հիման վրա կարող ենք առաջարկ պատրաստել։",
   "steps": [
    "Կայք",
    "Ֆունկցիաներ",
    "Պլան",
    "Կոնտակտ"
   ],
   "back": "Հետ",
   "next": "Հաջորդը",
   "submit": "Ուղարկել նախագծի հարցումը",
   "stepOf": "Քայլ {n}՝ {total}-ից",
   "groups": {
    "type": "Կայքի տեսակ",
    "pages": "Էջերի քանակ",
    "design": "Դիզայնի պահանջներ",
    "features": "Անհրաժեշտ ֆունկցիոնալություն",
    "ecom": "Էլ. առևտուր",
    "multi": "Բազմալեզու աջակցություն",
    "anim": "Անհատական անիմացիաներ",
    "integ": "Երրորդ կողմի ինտեգրացիաներ",
    "maint": "Սպասարկում",
    "budget": "Նախահաշվային բյուջե",
    "launch": "Գործարկման ցանկալի ամսաթիվ"
   },
   "errStep1": "Խնդրում ենք ընտրել կայքի տեսակը և էջերի քանակը։",
   "errStep3": "Խնդրում ենք ընտրել նախահաշվային բյուջեն։"
  },
  "meta": {
   "title": "VRM — Թվային փորձառություններ, իրական ազդեցություն",
   "desc": "VRM — Value Results Mastery Պրեմիում թվային գործակալություն՝ անհատական կայքեր, լենդինգներ, UI/UX դիզայն և էլ. առևտուր։"
  },
  "nav": {
   "home": "Գլխավոր",
   "services": "Ծառայություններ",
   "work": "Աշխատանքներ",
   "process": "Գործընթաց",
   "pricing": "Փաթեթներ",
   "about": "Ինչու VRM",
   "cta": "Սկսել նախագիծը"
  },
  "hero": {
   "badge": "ԹՎԱՅԻՆ ԴԻԶԱՅՆ ԵՎ ԶԱՐԳԱՑՈՒՄ",
   "title": [
    "Ստեղծում ենք թվային",
    "փորձառություններ, որոնք արժեք ունեն"
   ],
   "text": "Պրեմիում կայքեր և թվային փորձառություններ, որոնք բարձրացնում են ձեր բրենդի հեղինակությունը և այցելուներին դարձնում հաճախորդներ։",
   "cta1": "Սկսել նախագիծը",
   "cta2": "Տեսնել մեր աշխատանքները",
   "scroll": "Ոլորել",
   "card": {
    "t": "Սկսեք այսօր",
    "l": [
     "Ներկայացրեք ձեր գաղափարը",
     "Ստացեք հստակ առաջարկ",
     "Գործարկեք վստահությամբ"
    ],
    "btn": "Սկսել նախագիծը"
   }
  },
  "price": {
   "eyebrow": "ՓԱԹԵԹՆԵՐ",
   "title": [
    "Ընտրեք այն, ինչ",
    "լավագույնն է ձեզ համար"
   ],
   "lead": "Երեք փաթեթ՝ կարգավորվող ծավալով։ Յուրաքանչյուր նախագիծ սկսվում է զրույցից։",
   "group": "Փաթեթներ",
   "note": "Գները կարգավորվող են. յուրաքանչյուր նախագիծ գնահատվում է առանձին։ Ընտրեք փաթեթ և պահանջեք առաջարկ։",
   "selected": "Ընտրված",
   "request": "Պահանջել առաջարկ",
   "inc": "Ներառված է",
   "opt": "Ըստ ցանկության",
   "none": "Ներառված չէ",
   "pkgs": {
    "launch": {
     "n": "Launch",
     "tag": "Լենդինգների և նոր բիզնեսների համար։",
     "d": "Կենտրոնացված միաէջանի կայք՝ առաջարկ, արտադրանք կամ քարոզարշավ գործարկելու համար։",
     "f": [
      "Լենդինգի անհատական դիզայն",
      "Հարմարվող՝ բոլոր սարքերի համար",
      "SEO-ի համար պատրաստ կառուցվածք",
      "Կոնտակտային ձևի ինտեգրացիա",
      "Աջակցություն գործարկման ժամանակ"
     ]
    },
    "business": {
     "n": "Business",
     "tag": "Մասնագիտական բազմէջանի բիզնես կայքերի համար։",
     "d": "Ամբողջական բազմէջանի կայք, որը հեղինակավոր կերպով ներկայացնում է ձեր ընկերությունը։",
     "f": [
      "Բազմէջանի անհատական դիզայն",
      "SEO-ի համար պատրաստ կառուցվածք",
      "CMS-ի համար պատրաստ ճարտարապետություն",
      "Բազմալեզու տարբերակ",
      "Աջակցություն գործարկումից հետո"
     ]
    },
    "signature": {
     "n": "Signature",
     "tag": "Առաջադեմ, անհատական թվային փորձառությունների համար։",
     "d": "Անհատական թվային փորձառություն՝ առաջադեմ փոխազդեցություններով և ֆունկցիոնալությամբ։",
     "f": [
      "Լիովին անհատական դիզայն և շարժում",
      "Անհատական ֆունկցիոնալություն և ինտեգրացիաներ",
      "Էլ. առևտրի տարբերակ",
      "Արագության և մատչելիության աուդիտ",
      "Առաջնահերթ աջակցություն և սպասարկում"
     ]
    }
   },
   "rows": {
    "feat": "Հնարավորություն",
    "design": "Անհատական դիզայն",
    "resp": "Հարմարվող դիզայն",
    "seo": "SEO պատրաստվածություն",
    "multi": "Բազմալեզու կայք",
    "cms": "CMS ինտեգրացիա",
    "ecom": "Էլ. առևտուր",
    "anim": "Անհատական անիմացիաներ",
    "maint": "Սպասարկման փաթեթ"
   },
   "viewMore": "Տեսնել ավելին",
   "viewLess": "Թաքցնել",
   "inc2": "Ինչ է ներառված"
  },
  "work": {
   "eyebrow": "ԸՆՏՐՅԱԼ ԱՇԽԱՏԱՆՔՆԵՐ",
   "title": [
    "Ընտրյալ թվային",
    "փորձառություններ"
   ],
   "filterLabel": "Զտել նախագծերը",
   "all": "Բոլորը",
   "concept": "Հայեցակարգային նախագիծ",
   "full": "Դիտել ամբողջությամբ", "desk": "Համակարգիչ", "mob": "Հեռախոս", "pvHint": "Սահեցրեք՝ դիտելու համար", "closePv": "Փակել", "demo": "Ցուցադրական օրինակ",
   "view": "Դիտել նախագիծը",
   "hint": "Ոլորեք՝ ուսումնասիրելու համար",
   "note": "Հայեցակարգային նախագծեր՝ մեր դիզայնի լեզուն ցուցադրելու համար։ Իրական հաճախորդների աշխատանքները կհայտնվեն այստեղ՝ գործարկվելուն պես։",
   "cats": {
    "business": "Բիզնես կայքեր",
    "landing": "Լենդինգներ",
    "shop": "Էլ. առևտուր",
    "corporate": "Կորպորատիվ կայքեր",
    "creative": "Ստեղծագործական կայքեր"
   },
   "items": {
    "atelier": "Ճարտարապետական ստուդիայի կորպորատիվ կայքի հայեցակարգ՝ մեծ պատկերներով և հանգիստ տառատեսակով։",
    "lumiere": "Նորաձևության բրենդի էլ. առևտրի հայեցակարգ՝ խմբագրական ապրանքային պատմվածքով։",
    "northwind": "Ծրագրային արտադրանքի գործարկման լենդինգի հայեցակարգ՝ կառուցված մեկ հստակ գործողության շուրջ։",
    "orbit": "Խորհրդատվական ընկերության բիզնես կայքի հայեցակարգ՝ ծառայությունների հստակ հիերարխիայով։",
    "kora": "Բարեկեցության բրենդի ստեղծագործական կայքի հայեցակարգ՝ ընկղմող շարժմամբ և մեկ ձեռքով օգտագործման համար։",
    "vault": "Շքեղ ժամացույցների վաճառողի էլ. առևտրի հայեցակարգ՝ ճշգրիտ ապրանքային ներկայացմամբ։"
   },
   "hl": {
    "corp": [
     "Բրենդի և ծառայությունների հստակ կառուցվածք",
     "Խմբագրական դասավորություն՝ ուժեղ հիերարխիայով",
     "Արագ, մատչելի և SEO-ի համար պատրաստ"
    ],
    "shop": [
     "Ապրանքի վրա կենտրոնացած դիտարկում",
     "Պարզեցված զամբյուղ և վճարում",
     "Օպտիմիզացված արագության և կոնվերսիայի համար"
    ],
    "landing": [
     "Մեկ կենտրոնացված ուղերձ և գործողության կոչ",
     "Կոնվերսիայի համար պատրաստ բլոկներ և ձևեր",
     "Թեթև և արագ բեռնվող"
    ],
    "creative": [
     "Շարժման վրա հիմնված ընկղմող պատմվածք",
     "Բութ մատի համար հարմար նավիգացիա",
     "Թեթև և արագ բջջային ցանցերում"
    ]
   }
  },
  "proc": {
   "eyebrow": "ԳՈՐԾԸՆԹԱՑ",
   "title": [
    "Գաղափարից",
    "ազդեցության"
   ],
   "items": [
    {
     "t": "Հայտնաբերում",
     "d": "Ուսումնասիրում ենք ձեր բիզնեսը, լսարանը և նպատակները՝ սահմանելու համար, թե ինչ է նշանակում հաջողություն։"
    },
    {
     "t": "Ռազմավարություն",
     "d": "Ձևավորում ենք կառուցվածքը, ուղերձները և ճանապարհային քարտեզը՝ չափելի արդյունքների շուրջ։"
    },
    {
     "t": "Դիզայն",
     "d": "Ստեղծում ենք նրբագեղ ինտերֆեյսներ և փոխազդեցություններ, որոնք արտահայտում են ձեր բրենդը։"
    },
    {
     "t": "Մշակում",
     "d": "Կառուցում ենք մաքուր, արագ և մասշտաբվող կոդ՝ ուշադրությամբ յուրաքանչյուր մանրուքի նկատմամբ։"
    },
    {
     "t": "Թեստավորում",
     "d": "Թեստավորում ենք տարբեր սարքերում և զննարկիչներում և կարգավորում արագությունը՝ մինչև որևէ բան գործարկվի։"
    },
    {
     "t": "Գործարկում և աջակցություն",
     "d": "Գործարկում ենք վստահությամբ և մնում ձեր կողքին՝ թարմացումներով, մոնիթորինգով և բարելավումներով։"
    }
   ]
  },
  "dlg": {
   "title": "Ուղարկել արագ հաղորդագրություն",
   "msg": "Հաղորդագրություն",
   "send": "Ուղարկել",
   "okTitle": "Հաղորդագրությունն ուղարկված է",
   "okText": "Շնորհակալություն, շուտով կպատասխանենք։",
   "close": "Փակել"
  },
  "cta": {
   "title": [
    "Ձեր տեսլականը",
    "Մեր փորձը"
   ],
   "text": "Եկեք ստեղծենք թվային փորձառություն, որը առաջ է տանում ձեր բիզնեսը։",
   "btn": "Սկսել նախագիծը",
   "preview": "ՑՈՒՑԱԴՐԱԿԱՆ ՆԱԽԱԴԻՏՈՒՄ"
  },
  "why": {
   "eyebrow": "ԻՆՉՈՒ VRM",
   "title": [
    "Ավելին, քան",
    "պարզապես կայք"
   ],
   "items": [
    {
     "t": "Անհատական դիզայն",
     "d": "Յուրաքանչյուր ինտերֆեյս ստեղծվում է զրոյից՝ ձեր բրենդի շուրջ, երբեք՝ պատրաստի ձևանմուշից։"
    },
    {
     "t": "Կենտրոնացում արագության վրա",
     "d": "Արագ բեռնում, մաքուր կոդ և տեխնիկական SEO՝ ներդրված յուրաքանչյուր նախագծում։"
    },
    {
     "t": "Mobile First",
     "d": "Նախագծվում է նախ հեռախոսների համար, ապա հղկվում՝ ավելի մեծ էկրանների համար։"
    },
    {
     "t": "Կոնվերսիայի վրա հիմնված",
     "d": "Դասավորություններ և բովանդակություն, որոնք այցելուին տանում են իմաստալից գործողության։"
    },
    {
     "t": "Մասշտաբվող մշակում",
     "d": "Ճարտարապետություն, որն աճում է ձեր բիզնեսի հետ՝ առանց թանկ վերակառուցումների։"
    },
    {
     "t": "Շարունակական աջակցություն",
     "d": "Նվիրված գործընկեր գործարկումից հետո, պատրաստ բարելավելու և սպասարկելու։"
    }
   ],
   "lead": "Մենք համատեղում ենք դիզայնը, ճարտարագիտությունը և ռազմավարությունը, որպեսզի յուրաքանչյուր կայք ապահովի իրական արժեք, հստակ արդյունք և զգալի վարպետություն։",
   "btn": "Սկսել նախագիծը"
  },
  "faq": {
   "eyebrow": "ՀՏՀ",
   "title": [
    "Ամենահաճախ",
    "տրվող հարցերը"
   ],
   "lead": "Չգտա՞ք ձեզ անհրաժեշտ պատասխանը։ Գրեք մեզ, և մենք կպատասխանենք։",
   "ask": "Տալ հարց",
   "items": [
    {
     "q": "Ի՞նչ է անհրաժեշտ սկսելու համար։",
     "a": "Ձեր բիզնեսի կարճ նկարագրությունը, նպատակները և օրինակներ, որոնք ձեզ դուր են գալիս։ Մեր կառուցիչը օգնում է դրանք հավաքել մի քանի րոպեում։"
    },
    {
     "q": "Ինչպե՞ս է որոշվում գինը։",
     "a": "Յուրաքանչյուր նախագիծ գնահատվում է առանձին՝ ըստ ծավալի՝ էջեր, ֆունկցիոնալություն, դիզայնի խորություն և ինտեգրացիաներ։ Ընտրեք փաթեթ կամ օգտագործեք կառուցիչը և պահանջեք առաջարկ։"
    },
    {
     "q": "Կարո՞ղ եք աշխատել հայերեն, անգլերեն և ռուսերեն։",
     "a": "Այո։ Մենք կառուցում ենք բազմալեզու կայքեր և կարող ենք ձևավորել ու գրել ինտերֆեյսը հայերեն, անգլերեն և ռուսերեն լսարանների համար։"
    },
    {
     "q": "Կարո՞ղ եք վերադիզայն անել իմ գոյություն ունեցող կայքը։",
     "a": "Այո։ Մենք վերլուծում ենք՝ ինչն է աշխատում, վերանայում՝ ինչը՝ ոչ, և վերակառուցում ենք կառուցվածքը, դիզայնը և արագությունը՝ պահպանելով ձեր SEO-ն։"
    },
    {
     "q": "Կայքս լա՞վ կաշխատի հեռախոսներում։",
     "a": "Այո։ Յուրաքանչյուր նախագիծ նախագծվում է mobile-first սկզբունքով և թեստավորվում է տարբեր սարքերում և զննարկիչներում՝ մինչև գործարկումը։"
    },
    {
     "q": "Աջակցո՞ւմ եք կայքին գործարկումից հետո։",
     "a": "Այո։ Առաջարկում ենք թարմացումներ, մոնիթորինգ, արագության օպտիմիզացիա և շարունակական բարելավումներ՝ սպասարկման փաթեթի շրջանակում։"
    }
   ]
  },
  "start": {
   "title": [
    "Սկսեք այսօր",
    "VRM-ի հետ"
   ]
  },
  "comm": {
   "c1": {
    "t": "Հետևեք մեզ Instagram-ում",
    "d": "Տեսեք մեր դիզայնի և մշակման վերջին աշխատանքները։",
    "b": "Բացել Instagram"
   },
   "c2": {
    "t": "Ուղարկեք արագ հաղորդագրություն",
    "d": "Հարց ունե՞ք։ Գրեք մեզ, և մենք կպատասխանենք։",
    "b": "Գրել մեզ"
   },
   "c3": {
    "t": "Սկսեք ձեր նախագիծը",
    "d": "Պատմեք ձեր գաղափարի մասին մեր նախագծի կառուցիչով։",
    "b": "Սկսել նախագիծը"
   }
  }
 },
 "ru": {
  "a11y": {
   "skip": "Перейти к содержимому",
   "home": "VRM — главная",
   "nav": "Основная навигация",
   "lang": "Язык",
   "menu": "Меню",
   "close": "Закрыть меню",
   "scroll": "Прокрутить к услугам",
   "back": "Назад",
   "dlgClose": "Закрыть"
  },
  "form": {
   "eyebrow": "ЗАЯВКА НА ПРОЕКТ",
   "title": "Расскажите о вашем проекте",
   "name": "Имя и фамилия",
   "email": "Эл. почта",
   "phone": "Телефон",
   "company": "Компания",
   "optional": "(необязательно)",
   "pkg": "Интересующий пакет",
   "pkgNone": "Пока не знаю",
   "message": "Описание проекта",
   "consent": "Я согласен на обработку моих данных в соответствии с",
   "privacy": "Политикой конфиденциальности",
   "end": ".",
   "send": "Отправить заявку на проект",
   "sending": "Отправка…",
   "errName": "Пожалуйста, введите ваше имя.",
   "errEmail": "Пожалуйста, введите вашу электронную почту.",
   "errEmailBad": "Пожалуйста, введите корректный адрес электронной почты.",
   "errMsg": "Пожалуйста, кратко опишите проект (не менее 10 символов).",
   "errConsent": "Чтобы продолжить, необходимо дать согласие.",
   "errSend": "При отправке произошла ошибка. Пожалуйста, попробуйте ещё раз.",
   "okTitle": "Спасибо, ваша заявка получена.",
   "okText": "Мы изучим детали вашего проекта и скоро свяжемся с вами.",
   "ref": "Номер обращения",
   "demo": "Режим предпросмотра: приём заявок ещё не подключён, поэтому заявка сохранена только в вашем браузере.",
   "again": "Отправить ещё одну заявку",
   "summary": "Ваш выбор"
  },
  "foot": {
   "logos": "Узнавайте наши официальные логотипы",
   "nav": "Навигация",
   "services": "Услуги",
   "contact": "Контакты",
   "email": "Эл. почта",
   "phone": "Телефон",
   "pending": "Скоро",
   "privacy": "Политика конфиденциальности",
   "terms": "Условия использования",
   "cookies": "Настройки cookie",
   "copy": "© 2026 VRM. Все права защищены.",
   "msg": "Написать сообщение",
   "blurb": "VRM — премиальная цифровая студия: сайты, лендинги, UI/UX дизайн и e-commerce.",
   "l1": "Концептуальные проекты на этом сайте — демонстрации, созданные для показа нашего подхода к дизайну. Это не проекты клиентов.",
   "l2": "Превью интерфейсов, графики и цифры на иллюстрациях — демонстрационный контент, а не результаты измерений.",
   "l3": "Стоимость настраивается. Каждый проект оценивается индивидуально после обсуждения объёма работ."
  },
  "cookie": {
   "label": "Согласие на cookie",
   "text": "Мы используем аналитические cookie только с вашего согласия.",
   "accept": "Принять",
   "decline": "Отклонить"
  },
  "sp": {
   "eyebrow": "Услуга",
   "included": "Что входит",
   "start": "Начать проект с этой услугой",
   "back": "Все услуги",
   "next": "Следующая услуга"
  },
  "pp": {
   "eyebrow": "Концепт-проект",
   "highlights": "Ключевые особенности",
   "start": "Начать похожий проект",
   "back": "Все проекты",
   "next": "Следующий проект",
   "note": "Это концепт, созданный для демонстрации подхода VRM к дизайну, а не проект клиента."
  },
  "legal": {
   "home": "Главная",
   "privacy": {
    "title": "Политика конфиденциальности",
    "secs": [
     [
      "Какие данные мы собираем",
      "Когда вы отправляете заявку, мы собираем предоставленные вами сведения: имя, электронную почту, при желании — телефон и компанию, сообщение и предпочтения по проекту."
     ],
     [
      "Как мы их используем",
      "Мы используем эти данные только для ответа на вашу заявку и подготовки предложения."
     ],
     [
      "Аналитика и cookie",
      "Аналитические cookie используются только если вы приняли их в баннере cookie. Свой выбор можно изменить в любое время."
     ],
     [
      "Ваши права",
      "Вы можете в любое время запросить доступ к своим данным, их исправление или удаление, связавшись с нами."
     ],
     [
      "Чат",
      "В чате на сайте отвечает искусственный интеллект (AI). Ваши сообщения сохраняются, чтобы мы могли читать их и улучшать ответы, и обрабатываются компанией Anthropic, поставщиком модели AI. Мы удаляем переписку через 90 дней после последнего сообщения или раньше по вашей просьбе. Пожалуйста, не пишите в чате чувствительные личные данные."
     ]
    ],
    "draft": "Это черновая версия; перед запуском её необходимо проверить у юриста."
   },
   "terms": {
    "title": "Условия использования",
    "secs": [
     [
      "Использование сайта",
      "Этот сайт предоставляет информацию об услугах VRM. Пользуясь им, вы соглашаетесь с настоящими условиями."
     ],
     [
      "Концепт-проекты",
      "Проекты, представленные на сайте, являются концептами, созданными для демонстрации нашего подхода к дизайну. Это не работы реальных клиентов."
     ],
     [
      "Интеллектуальная собственность",
      "Дизайн, тексты и графические элементы сайта принадлежат VRM и не могут использоваться без разрешения."
     ],
     [
      "Ограничение ответственности",
      "Информация на сайте предоставляется «как есть». Отправка заявки не создаёт договорных обязательств."
     ]
    ],
    "draft": "Эти условия являются черновиком; перед запуском их необходимо проверить у юриста."
   }
  },
  "svc": {
   "lead2": [
    "Мы проектируем и разрабатываем сайты с нуля: чистая архитектура, быстрая загрузка и структура, которая растёт вместе с вашим бизнесом.",
    "У лендинга одна задача. Мы выстраиваем сообщение, композицию и движение вокруг единственной цели — побудить посетителя к действию.",
    "От первых набросков до отточенных систем интерфейсов — мы создаём опыт, который легко использовать и трудно забыть.",
    "Мы создаём магазины, которые выглядят премиально и стабильно продают — от карточки товара до оплаты, с учётом вашего каталога и клиентов.",
    "Мы анализируем, что работает, пересматриваем то, что нет, и перестраиваем сайт: современный вид, понятная структура и высокая скорость.",
    "Запуск — только начало. Мы поддерживаем сайт в актуальном состоянии, следим за ним и ускоряем, чтобы он продолжал работать на ваш бизнес."
   ],
   "inc": [
    [
     "Индивидуальная front-end и back-end разработка",
     "Скорость, доступность и SEO — с самого начала",
     "Интеграция CMS и понятная передача проекта"
    ],
    [
     "Структура и иерархия контента, ориентированные на конверсию",
     "Быстрая загрузка и готовность к отслеживанию кампаний",
     "Блоки и формы, готовые к A/B-тестам"
    ],
    [
     "Пользовательские сценарии, вайрфреймы и интерактивные прототипы",
     "Единая дизайн-система и библиотека компонентов",
     "Адаптивные макеты для экранов любого размера"
    ],
    [
     "Дизайн каталога, корзины и оформления заказа",
     "Интеграции платежей и доставки",
     "Оптимизация скорости и конверсии"
    ],
    [
     "Аудит контента и UX с чёткими приоритетами",
     "Обновлённая визуальная идентичность и макеты",
     "Безопасная миграция с сохранением SEO"
    ],
    [
     "Обновления, резервные копии и мониторинг безопасности",
     "Оптимизация скорости и стабильности работы",
     "Приоритетная поддержка и небольшие улучшения"
    ]
   ],
   "eyebrow": "УСЛУГИ",
   "title": [
    "Всё, что нужно",
    "вашему бренду для роста"
   ],
   "lead": "Шесть направлений, каждое — с вниманием к деталям.",
   "learn": "Подробнее",
   "items": [
    {
     "t": "Разработка сайтов на заказ",
     "d": "Индивидуальные сайты, созданные для скорости, масштабирования и безупречной работы на любом устройстве."
    },
    {
     "t": "Лендинги с высокой конверсией",
     "d": "Страницы, выстроенные вокруг одной цели — превращать рекламный трафик в реальные заявки."
    },
    {
     "t": "UI/UX дизайн",
     "d": "Интерфейсы на основе исследований, вайрфреймы и дизайн-системы — интуитивные и премиальные."
    },
    {
     "t": "Разработка e-commerce",
     "d": "Интернет-магазины с продуманной подачей товаров и удобным оформлением заказа."
    },
    {
     "t": "Редизайн сайтов",
     "d": "Чёткая структура и современный образ для сайтов, которые больше не отражают ваш бизнес."
    },
    {
     "t": "Поддержка и оптимизация",
     "d": "Обновления, мониторинг и настройка скорости, чтобы сайт оставался быстрым, безопасным и здоровым."
    }
   ]
  },
  "cfg": {
   "opts": {
    "type": {
     "landing": "Лендинг",
     "business": "Сайт для бизнеса",
     "ecom": "Интернет-магазин",
     "custom": "Индивидуальный веб-проект"
    },
    "pages": {
     "p1": "1",
     "p2": "2–5",
     "p3": "6–10",
     "p4": "11–20",
     "p5": "20+"
    },
    "features": {
     "forms": "Формы обратной связи",
     "cms": "Блог / CMS",
     "booking": "Онлайн-запись",
     "pay": "Онлайн-оплата",
     "accounts": "Личные кабинеты",
     "search": "Поиск и фильтры",
     "analytics": "Аналитика и трекинг"
    },
    "anim": {
     "none": "Без анимаций",
     "subtle": "Сдержанные",
     "cinematic": "Кинематографичные"
    },
    "maint": {
     "none": "Не нужно",
     "basic": "Базовое",
     "priority": "Приоритетное"
    },
    "budget": {
     "b1": "До $1 000",
     "b2": "$1 000–$3 000",
     "b3": "$3 000–$7 000",
     "b4": "От $7 000",
     "b5": "Пока не знаю"
    },
    "langs": {
     "hy": "Армянский",
     "en": "Английский",
     "ru": "Русский",
     "other": "Другой"
    },
    "design": {
     "custom": "Полностью индивидуальный дизайн",
     "brand": "По моему брендбуку",
     "minimal": "Современный и минималистичный",
     "bold": "Смелый и выразительный",
     "premium": "Премиальный и утончённый",
     "corporate": "Чистый и корпоративный"
    },
    "integ": {
     "pay": "Платёжные системы",
     "crm": "CRM",
     "analytics": "Аналитика",
     "email": "Email-рассылки",
     "booking": "Система бронирования",
     "social": "Соцсети",
     "maps": "Карты"
    }
   },
   "ecomLabel": "Мне нужен интернет-магазин",
   "multiLabel": "Мне нужно несколько языков",
   "flexible": "Гибко",
   "sum": {
    "title": "Ваша конфигурация",
    "pkg": "Пакет",
    "none": "Не выбрано",
    "complete": "Заполнено",
    "cont": "Перейти к заявке",
    "reset": "Сбросить",
    "req": "Выберите тип сайта, количество страниц и бюджет, чтобы завершить.",
    "yes": "Да",
    "no": "Нет"
   },
   "eyebrow": "КОНФИГУРАТОР ПРОЕКТА",
   "title": [
    "Давайте создадим ваш",
    "следующий большой проект"
   ],
   "lead": "Четыре коротких шага. Ваш выбор превращается в понятное задание, по которому мы подготовим предложение.",
   "steps": [
    "Сайт",
    "Функции",
    "План",
    "Контакты"
   ],
   "back": "Назад",
   "next": "Далее",
   "submit": "Отправить заявку на проект",
   "stepOf": "Шаг {n} из {total}",
   "groups": {
    "type": "Тип сайта",
    "pages": "Количество страниц",
    "design": "Требования к дизайну",
    "features": "Необходимая функциональность",
    "ecom": "E-commerce",
    "multi": "Мультиязычность",
    "anim": "Индивидуальные анимации",
    "integ": "Интеграции со сторонними сервисами",
    "maint": "Обслуживание",
    "budget": "Ориентировочный бюджет",
    "launch": "Желаемая дата запуска"
   },
   "errStep1": "Пожалуйста, выберите тип сайта и количество страниц.",
   "errStep3": "Пожалуйста, выберите ориентировочный бюджет."
  },
  "meta": {
   "title": "VRM — Цифровой опыт и реальное влияние на бизнес",
   "desc": "VRM — Value Results Mastery Премиальное цифровое агентство: сайты, лендинги, UI/UX дизайн и e-commerce, которые усиливают бренд и приводят клиентов."
  },
  "nav": {
   "home": "Главная",
   "services": "Услуги",
   "work": "Работы",
   "process": "Процесс",
   "pricing": "Тарифы",
   "about": "Почему VRM",
   "cta": "Начать проект"
  },
  "hero": {
   "badge": "ЦИФРОВОЙ ДИЗАЙН И РАЗРАБОТКА",
   "title": [
    "Создаём цифровой опыт,",
    "который имеет значение"
   ],
   "text": "Премиальные сайты и цифровые решения, которые усиливают ваш бренд и превращают посетителей в клиентов.",
   "cta1": "Начать проект",
   "cta2": "Смотреть работы",
   "scroll": "Вниз",
   "card": {
    "t": "Начните сегодня",
    "l": [
     "Расскажите об идее",
     "Получите понятное предложение",
     "Запускайтесь уверенно"
    ],
    "btn": "Начать проект"
   }
  },
  "price": {
   "eyebrow": "ТАРИФЫ",
   "title": [
    "Выберите то, что",
    "лучше для вас"
   ],
   "lead": "Три пакета с настраиваемым объёмом. Каждый проект начинается с разговора.",
   "group": "Пакеты",
   "note": "Стоимость настраивается: каждый проект оценивается индивидуально. Выберите пакет и запросите предложение.",
   "selected": "Выбрано",
   "request": "Запросить предложение",
   "inc": "Включено",
   "opt": "По желанию",
   "none": "Не включено",
   "pkgs": {
    "launch": {
     "n": "Launch",
     "tag": "Для лендингов и нового бизнеса.",
     "d": "Сфокусированный одностраничный сайт для запуска предложения, продукта или кампании.",
     "f": [
      "Индивидуальный дизайн лендинга",
      "Адаптивность на всех устройствах",
      "Структура, готовая к SEO",
      "Интеграция формы обратной связи",
      "Поддержка при запуске"
     ]
    },
    "business": {
     "n": "Business",
     "tag": "Для профессиональных многостраничных бизнес-сайтов.",
     "d": "Полноценный многостраничный сайт, уверенно представляющий вашу компанию.",
     "f": [
      "Индивидуальный дизайн всех страниц",
      "Структура, готовая к SEO",
      "Архитектура, готовая к CMS",
      "Мультиязычность по желанию",
      "Поддержка после запуска"
     ]
    },
    "signature": {
     "n": "Signature",
     "tag": "Для сложных индивидуальных цифровых решений.",
     "d": "Эксклюзивный цифровой опыт с продвинутыми взаимодействиями и функциональностью.",
     "f": [
      "Полностью индивидуальный дизайн и анимации",
      "Уникальная функциональность и интеграции",
      "Возможность интернет-магазина",
      "Аудит скорости и доступности",
      "Приоритетная поддержка и обслуживание"
     ]
    }
   },
   "rows": {
    "feat": "Возможность",
    "design": "Индивидуальный дизайн",
    "resp": "Адаптивный дизайн",
    "seo": "Готовность к SEO",
    "multi": "Мультиязычность",
    "cms": "Интеграция CMS",
    "ecom": "E-commerce",
    "anim": "Индивидуальные анимации",
    "maint": "План обслуживания"
   },
   "viewMore": "Показать больше",
   "viewLess": "Свернуть",
   "inc2": "Что входит"
  },
  "work": {
   "eyebrow": "ИЗБРАННЫЕ РАБОТЫ",
   "title": [
    "Избранный",
    "цифровой опыт"
   ],
   "filterLabel": "Фильтр проектов",
   "all": "Все",
   "concept": "Концепт-проект",
   "full": "Полный просмотр", "desk": "Компьютер", "mob": "Телефон", "pvHint": "Прокрутите, чтобы посмотреть", "closePv": "Закрыть", "demo": "Концепт-демо",
   "view": "Смотреть проект",
   "hint": "Прокрутите, чтобы смотреть",
   "note": "Концептуальные проекты, демонстрирующие наш дизайнерский язык. Реальные работы клиентов появятся здесь после запуска.",
   "cats": {
    "business": "Бизнес-сайты",
    "landing": "Лендинги",
    "shop": "E-commerce",
    "corporate": "Корпоративные сайты",
    "creative": "Креативные сайты"
   },
   "items": {
    "atelier": "Концепт корпоративного сайта архитектурной студии: крупные изображения и спокойная типографика.",
    "lumiere": "Концепт интернет-магазина модного бренда с редакционной подачей товаров.",
    "northwind": "Концепт лендинга для запуска программного продукта: одно чёткое действие.",
    "orbit": "Концепт бизнес-сайта консалтинговой компании с понятной иерархией услуг.",
    "kora": "Концепт креативного сайта wellness-бренда: иммерсивное движение и использование одной рукой.",
    "vault": "Концепт интернет-магазина люксовых часов с точной подачей товара."
   },
   "hl": {
    "corp": [
     "Чёткая структура бренда и услуг",
     "Редакционная вёрстка с сильной иерархией",
     "Быстрая, доступная и готовая к SEO"
    ],
    "shop": [
     "Каталог, ориентированный на товар",
     "Упрощённые корзина и оформление заказа",
     "Оптимизирован для скорости и конверсии"
    ],
    "landing": [
     "Одно сообщение и один призыв к действию",
     "Блоки и формы, готовые к конверсии",
     "Лёгкая и быстро загружающаяся"
    ],
    "creative": [
     "Иммерсивный рассказ на основе движения",
     "Удобная навигация для большого пальца",
     "Лёгкая и быстрая в мобильных сетях"
    ]
   }
  },
  "proc": {
   "eyebrow": "ПРОЦЕСС",
   "title": [
    "От идеи",
    "к результату"
   ],
   "items": [
    {
     "t": "Знакомство",
     "d": "Изучаем ваш бизнес, аудиторию и цели, чтобы определить, что значит успех."
    },
    {
     "t": "Стратегия",
     "d": "Формируем структуру, сообщения и дорожную карту, ориентированные на измеримый результат."
    },
    {
     "t": "Дизайн",
     "d": "Создаём изысканные интерфейсы и взаимодействия, выражающие ваш бренд."
    },
    {
     "t": "Разработка",
     "d": "Пишем чистый, быстрый и масштабируемый код, уделяя внимание каждой детали."
    },
    {
     "t": "Тестирование",
     "d": "Тестируем на разных устройствах и в браузерах и дорабатываем скорость до запуска."
    },
    {
     "t": "Запуск и поддержка",
     "d": "Запускаем уверенно и остаёмся рядом: обновления, мониторинг и улучшения."
    }
   ]
  },
  "dlg": {
   "title": "Отправить короткое сообщение",
   "msg": "Сообщение",
   "send": "Отправить",
   "okTitle": "Сообщение отправлено",
   "okText": "Спасибо, скоро ответим.",
   "close": "Закрыть"
  },
  "cta": {
   "title": [
    "Ваше видение",
    "Наш опыт"
   ],
   "text": "Давайте создадим цифровой опыт, который двигает ваш бизнес вперёд.",
   "btn": "Начать проект",
   "preview": "ДЕМОНСТРАЦИОННЫЙ ПРЕДПРОСМОТР"
  },
  "why": {
   "eyebrow": "ПОЧЕМУ VRM",
   "title": [
    "Больше, чем",
    "просто сайт"
   ],
   "items": [
    {
     "t": "Индивидуальный дизайн",
     "d": "Каждый интерфейс создаётся с нуля вокруг вашего бренда — никаких шаблонов."
    },
    {
     "t": "Фокус на скорости",
     "d": "Быстрая загрузка, чистый код и техническое SEO в каждом проекте."
    },
    {
     "t": "Mobile First",
     "d": "Сначала проектируем для телефонов, затем адаптируем для больших экранов."
    },
    {
     "t": "Ориентация на конверсию",
     "d": "Макеты и контент, которые ведут посетителя к значимому действию."
    },
    {
     "t": "Масштабируемая разработка",
     "d": "Архитектура, которая растёт вместе с бизнесом без дорогих переделок."
    },
    {
     "t": "Постоянная поддержка",
     "d": "Надёжный партнёр после запуска, готовый улучшать и обслуживать."
    }
   ],
   "lead": "Мы объединяем дизайн, разработку и стратегию, чтобы каждый сайт приносил реальную ценность, понятный результат и мастерство, которое чувствуется.",
   "btn": "Начать проект"
  },
  "faq": {
   "eyebrow": "FAQ",
   "title": [
    "Частые",
    "вопросы"
   ],
   "lead": "Не нашли нужный ответ? Напишите нам, и мы ответим.",
   "ask": "Задать вопрос",
   "items": [
    {
     "q": "Что нужно, чтобы начать?",
     "a": "Краткое описание вашего бизнеса, целей и примеры, которые вам нравятся. Наш конфигуратор поможет собрать всё это за несколько минут."
    },
    {
     "q": "Как формируется стоимость?",
     "a": "Каждый проект оценивается индивидуально по объёму: страницы, функциональность, глубина дизайна и интеграции. Выберите пакет или воспользуйтесь конфигуратором и запросите предложение."
    },
    {
     "q": "Вы работаете на армянском, английском и русском?",
     "a": "Да. Мы создаём мультиязычные сайты и можем проектировать и писать интерфейс для армяно-, англо- и русскоязычной аудитории."
    },
    {
     "q": "Можете ли вы переделать мой действующий сайт?",
     "a": "Да. Мы анализируем, что работает, пересматриваем то, что нет, и перестраиваем структуру, дизайн и скорость, сохраняя ваше SEO."
    },
    {
     "q": "Хорошо ли сайт будет работать на телефонах?",
     "a": "Да. Каждый проект проектируется по принципу mobile-first и тестируется на разных устройствах и в браузерах до запуска."
    },
    {
     "q": "Поддерживаете ли вы сайт после запуска?",
     "a": "Да. Мы предлагаем обновления, мониторинг, оптимизацию скорости и постоянные улучшения в рамках плана обслуживания."
    }
   ]
  },
  "start": {
   "title": [
    "Начните сегодня",
    "с VRM"
   ]
  },
  "comm": {
   "c1": {
    "t": "Подписывайтесь в Instagram",
    "d": "Смотрите наши последние работы по дизайну и разработке.",
    "b": "Открыть Instagram"
   },
   "c2": {
    "t": "Отправьте короткое сообщение",
    "d": "Есть вопрос? Напишите нам, и мы ответим.",
    "b": "Написать нам"
   },
   "c3": {
    "t": "Начните свой проект",
    "d": "Расскажите об идее с помощью нашего конфигуратора проектов.",
    "b": "Начать проект"
   }
  }
 }
};
/* v-svc8 + content refinement: all eight services (names, card texts, pop-up content) in hy · en · ru */
(() => {
  const SCOPE = { hy: "Ծառայության ծավալը և ներառված հնարավորությունները որոշվում են ըստ ձեր նախագծի պահանջների և ընտրված փաթեթի։",
    en: "The scope of work and included features depend on your project requirements and selected package.",
    ru: "Объём работ и включённые возможности определяются требованиями вашего проекта и выбранным пакетом." };
  const HDR = { hy: { inc: "Ի՞նչ է ներառում ծառայությունը", aud: "Ո՞ւմ համար է նախատեսված", res: "Ի՞նչ կստանաք արդյունքում" },
    en: { inc: "What’s included?", aud: "Who is it for?", res: "What will you get?" },
    ru: { inc: "Что входит в услугу?", aud: "Для кого предназначена услуга?", res: "Что вы получите?" } };
  const INTRO = { hy: { eyebrow: "ՄԵՐ ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐԸ", title: ["Թվային լուծումներ ձեր բիզնեսի", "և գաղափարների համար։"], lead: "Առաջին գաղափարից մինչև պատրաստի արդյունք՝ ստեղծում ենք լուծումներ ձեր նպատակներին համապատասխան։", learn: "Իմանալ ավելին" },
    en: { eyebrow: "OUR SERVICES", title: ["Digital solutions for your", "business and ideas."], lead: "From the first idea to the finished result, we create solutions that fit your goals.", learn: "Learn more" },
    ru: { eyebrow: "НАШИ УСЛУГИ", title: ["Цифровые решения для вашего", "бизнеса и идей."], lead: "От первой идеи до готового результата — создаём решения, которые соответствуют вашим целям.", learn: "Подробнее" } };
  /* [title, card text, pop-up text, included[], for whom[], result, CTA] */
  const S = {
    hy: [
      ["Կայքերի նախագծում և ստեղծում", "Ստեղծում ենք կայքեր, որոնք ներկայացնում են ձեր բրենդը, ձևավորում վստահություն և օգնում զարգացնել բիզնեսը։",
        "Յուրաքանչյուր բիզնես ունի իր առանձնահատկություններն ու նպատակները։ Մենք ստեղծում ենք կայքեր, որոնք արտահայտում են ձեր բրենդի ինքնությունը, հեշտացնում հաճախորդների հետ կապը և նպաստում ձեր բիզնեսի զարգացմանը։",
        ["Ձեր բիզնեսի կարիքների ուսումնասիրություն", "Կայքի կառուցվածքի և արտաքին տեսքի նախագծում", "Անհատական և ժամանակակից դիզայն", "Հարմարեցում հեռախոսներին, պլանշետներին և համակարգիչներին", "Արագ և հուսալի աշխատանքի ապահովում", "Անհրաժեշտ գործիքների և հնարավորությունների ավելացում", "Կայքի փորձարկում և գործարկում"],
        ["Փոքր և միջին բիզնես", "Ընկերություններ", "Անհատ ձեռնարկատերեր", "Մասնագետներ", "Նորաստեղծ բիզնեսներ", "Անձնական բրենդներ"],
        "Ձեր բիզնեսին համապատասխան, ժամանակակից և օգտագործման համար հարմար կայք, որը կդառնա ձեր թվային ներկայության կարևոր մասը։", "Սկսել նախագիծը"],
      ["Գովազդային էջերի ստեղծում", "Ստեղծում ենք գեղեցիկ և արդյունավետ էջեր՝ ձեր առաջարկը ներկայացնելու և նոր հաճախորդներ ներգրավելու համար։",
        "Երբ ցանկանում եք ներկայացնել կոնկրետ ապրանք, ծառայություն, միջոցառում կամ հատուկ առաջարկ, միշտ չէ, որ անհրաժեշտ է բազմաէջ կայք։ Մենք ստեղծում ենք մեկէջանոց կայքեր, որտեղ անհրաժեշտ ամբողջ տեղեկատվությունը ներկայացված է պարզ, գրավիչ և հասկանալի ձևով։",
        ["Ձեր առաջարկին համապատասխան անհատական դիզայն", "Ապրանքի կամ ծառայության գրավիչ ներկայացում", "Տեղեկատվության պարզ և տրամաբանական դասավորություն", "Պատվերի, գրանցման և կապի հարմար ձևեր", "Սոցիալական ցանցերի և կապի միջոցների միացում", "Հարմարեցում հեռախոսներին և համակարգիչներին", "Էջի փորձարկում և գործարկում"],
        ["Փոքր և միջին բիզնես", "Անհատ ձեռնարկատերեր", "Միջոցառումների կազմակերպիչներ", "Դասընթացներ", "Նոր ապրանքներ և ծառայություններ", "Հատուկ առաջարկներ", "Գովազդային արշավներ"],
        "Ժամանակակից և նպատակային կայք, որը կենտրոնացնում է հաճախորդի ուշադրությունը ձեր առաջարկի վրա և հեշտացնում պատվիրելու, գրանցվելու կամ ձեզ հետ կապ հաստատելու գործընթացը։", "Սկսել նախագիծը"],
      ["Կայքերի դիզայն", "Ստեղծում ենք ինքնատիպ, գեղեցիկ և օգտագործման համար հարմար դիզայն՝ ձեր բրենդին համապատասխան։",
        "Կայքի արտաքին տեսքը հաճախ ձեր բիզնեսի մասին առաջին տպավորությունն է։ Մենք նախագծում ենք գեղեցիկ և մտածված դիզայն, որտեղ յուրաքանչյուր տարր ունի իր նշանակությունը, իսկ այցելուն հեշտությամբ գտնում է իրեն անհրաժեշտ տեղեկատվությունը։",
        ["Բրենդի ոճի և կարիքների ուսումնասիրություն", "Գունային համադրությունների և տառատեսակների ընտրություն", "Կայքի էջերի արտաքին տեսքի նախագծում", "Հարմար և հասկանալի նավիգացիա", "Հեռախոսային և համակարգչային դիզայն", "Դիզայնի ներկայացում և համաձայնեցված փոփոխություններ"],
        ["Նորաստեղծ բիզնեսներ", "Ընկերություններ", "Անձնական բրենդներ", "Գործող կայքերի սեփականատերեր"],
        "Պրոֆեսիոնալ և ինքնատիպ դիզայն, որը համապատասխանում է ձեր բրենդին, գրավում ուշադրությունը և հեշտացնում կայքի օգտագործումը։", "Պատվիրել դիզայն"],
      ["Առցանց խանութների ստեղծում", "Ներկայացրեք ձեր ապրանքները և վաճառեք առցանց՝ գեղեցիկ ու հարմար կայքի միջոցով։",
        "Ձեր խանութը կարող է հասանելի լինել հաճախորդներին նաև առցանց։ Մենք ստեղծում ենք խանութներ, որտեղ ապրանքները ներկայացված են գրավիչ ձևով, իսկ ընտրության և պատվերի գործընթացը պարզ ու հարմար է։",
        ["Խանութի անհատական դիզայն", "Ապրանքների կատալոգ և բաժիններ", "Ապրանքների նկարագրություններ և գներ", "Որոնման և զտման հնարավորություններ", "Գնումների զամբյուղ և պատվերի ձևակերպում", "Վճարման և առաքման համակարգերի միացում՝ ըստ անհրաժեշտության", "Ապրանքների և պատվերների կառավարում"],
        ["Մանրածախ խանութներ", "Հագուստի բրենդներ", "Արտադրողներ", "Գեղեցկության բրենդներ", "Առցանց վաճառողներ"],
        "Ձեր ապրանքները ներկայացնելու և վաճառելու համար նախատեսված առցանց հարթակ, որը հարմար է ինչպես հաճախորդների, այնպես էլ ձեր բիզնեսի համար։", "Ստեղծել առցանց խանութ"],
      ["Կայքերի վերափոխում", "Նոր տեսք, ավելի հարմար օգտագործում և նոր հնարավորություններ ձեր գործող կայքի համար։",
        "Եթե ձեր կայքը հնացել է, դանդաղ է աշխատում կամ այլևս չի համապատասխանում ձեր բիզնեսի մակարդակին, ժամանակն է այն թարմացնելու։ Մենք ուսումնասիրում ենք գործող կայքը և առաջարկում բարելավումներ՝ պահպանելով այն, ինչն արդեն արդյունավետ է աշխատում։",
        ["Գործող կայքի ուսումնասիրություն", "Արտաքին տեսքի ամբողջական կամ մասնակի թարմացում", "Կայքի կառուցվածքի բարելավում", "Արագության և օգտագործման հարմարավետության բարելավում", "Հեռախոսային տարբերակի կատարելագործում", "Նոր հնարավորությունների ավելացում՝ ըստ անհրաժեշտության", "Թարմացված կայքի փորձարկում"],
        ["Գործող կայք ունեցող բիզնեսներ", "Հնացած կայքերի սեփականատերեր", "Վերաբրենդավորում իրականացնող ընկերություններ", "Զարգացող բիզնեսներ"],
        "Թարմացված և ժամանակակից կայք, որն ավելի լավ է ներկայացնում ձեր բիզնեսը և ավելի հարմար է հաճախորդների համար։", "Թարմացնել իմ կայքը"],
      ["Կայքերի սպասարկում և զարգացում", "Հոգում ենք ձեր կայքի բնականոն աշխատանքի, թարմացումների և հետագա զարգացման մասին։",
        "Կայքի գործարկումը համագործակցության ավարտը չէ։ Ձեր բիզնեսի զարգացման հետ փոխվում են նաև կայքի կարիքները։ Մենք օգնում ենք պահպանել կայքի աշխատանքը, կատարել անհրաժեշտ փոփոխություններ և զարգացնել դրա հնարավորությունները։",
        ["Կայքի աշխատանքի պարբերական ստուգում", "Տեխնիկական խնդիրների բացահայտում և լուծում", "Տեքստերի և նկարների թարմացում", "Արագության բարելավում", "Անվտանգության թարմացումներ՝ ըստ կիրառվող համակարգի", "Նոր բաժինների և հնարավորությունների ավելացում՝ ըստ համաձայնության"],
        ["Կայք ունեցող բիզնեսներ", "Առցանց խանութներ", "Պարբերաբար թարմացվող կայքեր", "Երկարաժամկետ գործընկերություն փնտրող ընկերություններ"],
        "Թարմացված և խնամված կայք, որի տեխնիկական հարցերի վրա ավելի քիչ ժամանակ կծախսեք՝ կենտրոնանալով ձեր բիզնեսի զարգացման վրա։", "Քննարկել սպասարկման պայմանները"],
      ["Թվային հրավիրատոմսերի ստեղծում", "Ստեղծում ենք գեղեցիկ և ինքնատիպ թվային հրավիրատոմսեր՝ ձեր կյանքի կարևոր իրադարձությունների համար։",
        "Յուրաքանչյուր կարևոր իրադարձություն արժանի է յուրահատուկ հրավերի։ Մենք ստեղծում ենք անհատական, շարժական և ինտերակտիվ թվային հրավիրատոմսեր, որոնք կարող եք ուղարկել ձեր հյուրերին մեկ հղումով։",
        ["Միջոցառման թեմային համապատասխան անհատական դիզայն", "Գեղեցիկ անիմացիաներ և անցումներ", "Լուսանկարների և երաժշտության ավելացում", "Միջոցառման ամսաթվի հետհաշվարկ", "Անցկացման վայրի ներկայացում քարտեզով", "Հյուրերի մասնակցության հաստատման հնարավորություն", "Հարմարեցում հեռախոսներին և համակարգիչներին", "Անհատական հղում՝ հրավիրատոմսը տարածելու համար"],
        ["Հարսանիք", "Նշանադրություն", "Ծննդյան տարեդարձ", "Մկրտություն", "Կորպորատիվ միջոցառումներ", "Բացման արարողություններ", "Այլ տոնական առիթներ"],
        "Գեղեցիկ և հիշվող թվային հրավիրատոմս, որը կփոխանցի ձեր միջոցառման տրամադրությունը և կհեշտացնի հյուրերին հրավիրելու գործընթացը։", "Պատվիրել հրավիրատոմս"],
      ["Ժամանակակից ինքնակենսագրականների ստեղծում", "Ներկայացրեք ձեր մասնագիտական փորձն ու հմտությունները ժամանակակից, ինքնատիպ և պրոֆեսիոնալ ձևով։",
        "Ձեր ինքնակենսագրականը ձեր մասնագիտական առաջին տպավորությունն է։ Մենք ստեղծում ենք ժամանակակից ինքնակենսագրականներ և անհատական ներկայացուցչական կայքեր, որոնք ընդգծում են ձեր փորձը, ձեռքբերումները և մասնագիտական առավելությունները։",
        ["Մասնագիտությանը համապատասխան անհատական դիզայն", "Աշխատանքային փորձի և կրթության հստակ ներկայացում", "Հմտությունների և ձեռքբերումների ընդգծում", "Բովանդակության կառուցվածքի բարելավում", "Պրոֆեսիոնալ PDF ինքնակենսագրական", "Ինտերակտիվ առցանց ինքնակենսագրական՝ ըստ ցանկության", "Անձնական պորտֆոլիոյի ներկայացում", "Բազմալեզու տարբերակի ստեղծում՝ ըստ անհրաժեշտության"],
        ["Աշխատանք փնտրողներ", "Ուսանողներ", "Սկսնակ մասնագետներ", "Փորձառու մասնագետներ", "Ղեկավարներ", "Ֆրիլանսերներ", "Անձնական բրենդներ"],
        "Պրոֆեսիոնալ և հիշվող ինքնակենսագրական, որը հստակ ներկայացնում է ձեր մասնագիտական արժեքը և օգնում առանձնանալ մյուս թեկնածուներից։", "Պատվիրել ինքնակենսագրական"]
    ],
    en: [
      ["Website Design & Development", "Websites that present your brand, build trust and help your business grow.",
        "Every business has its own character and goals. We create websites that express your brand’s identity, make it easier for customers to reach you and support the growth of your business.",
        ["Understanding your business needs", "Planning the website’s structure and look", "A personal, modern design", "Works well on phones, tablets and computers", "Fast, reliable performance", "The tools and features you need", "Testing and launch"],
        ["Small and medium businesses", "Companies", "Sole entrepreneurs", "Professionals", "New businesses", "Personal brands"],
        "A modern, easy-to-use website made for your business that becomes a key part of your online presence.", "Start a project"],
      ["Landing Page Development", "Beautiful, effective pages that present your offer and attract new customers.",
        "When you want to present a specific product, service, event or special offer, you don’t always need a multi-page website. We create one-page websites that present everything people need to know in a clear, attractive and easy-to-follow way.",
        ["A personal design built around your offer", "An attractive presentation of your product or service", "Clear, logical layout of information", "Easy order, sign-up and contact forms", "Links to your social media and contact channels", "Works well on phones and computers", "Testing and launch"],
        ["Small and medium businesses", "Sole entrepreneurs", "Event organisers", "Courses and trainings", "New products and services", "Special offers", "Advertising campaigns"],
        "A modern, focused page that keeps visitors’ attention on your offer and makes it easy to order, sign up or get in touch.", "Start a project"],
      ["Website Design", "Distinctive, beautiful and easy-to-use design that fits your brand.",
        "How your website looks is often the first impression of your business. We create beautiful, well-considered designs where every element has a purpose and visitors easily find what they are looking for.",
        ["Getting to know your brand’s style and needs", "Choosing colours and typefaces", "Designing the look of each page", "Clear, easy navigation", "Designs for phones and computers", "Presenting the design and making agreed changes"],
        ["New businesses", "Companies", "Personal brands", "Owners of existing websites"],
        "A professional, distinctive design that matches your brand, draws attention and makes your website easy to use.", "Order a design"],
      ["Online Store Development", "Present your products and sell online with a beautiful, easy-to-use website.",
        "Your store can be open to customers online as well. We create stores where products are presented attractively and choosing and ordering is simple and convenient.",
        ["A personal design for your store", "Product catalogue and categories", "Product descriptions and prices", "Search and filters", "Shopping cart and checkout", "Payment and delivery services connected as needed", "Managing products and orders"],
        ["Retail stores", "Fashion brands", "Manufacturers", "Beauty brands", "Online sellers"],
        "An online platform for presenting and selling your products that is convenient both for your customers and for your business.", "Create an online store"],
      ["Website Redesign", "A new look, easier use and new possibilities for your existing website.",
        "If your website looks dated, works slowly or no longer reflects the level of your business, it’s time to refresh it. We review your current website and suggest improvements while keeping what already works well.",
        ["A review of your current website", "A full or partial refresh of its look", "Better structure", "Faster and easier to use", "An improved mobile version", "New features as needed", "Testing the refreshed website"],
        ["Businesses with an existing website", "Owners of dated websites", "Companies going through a rebrand", "Growing businesses"],
        "A refreshed, modern website that presents your business better and is more convenient for your customers.", "Refresh my website"],
      ["Website Maintenance & Improvement", "We look after your website’s smooth operation, updates and further development.",
        "Launching a website is not the end of our work together. As your business grows, your website’s needs change too. We help keep your website running, make the changes you need and expand what it can do.",
        ["Regular checks of how the website works", "Finding and fixing technical issues", "Updating text and images", "Improving speed", "Security updates, depending on the platform used", "New sections and features, as agreed"],
        ["Businesses with a website", "Online stores", "Websites that are updated regularly", "Companies looking for a long-term partner"],
        "A well-kept, up-to-date website, so you spend less time on technical matters and more on growing your business.", "Discuss maintenance terms"],
      ["Digital Invitation Design", "Beautiful, one-of-a-kind digital invitations for the moments that matter most in your life.",
        "Every important occasion deserves an invitation of its own. We design personal, animated and interactive digital invitations that you can send to all your guests with a single link.",
        ["A personal design that matches the theme of your event", "Elegant animations and transitions", "Your photos and music", "A countdown to the event date", "The venue shown on a map", "Guest RSVP", "Works beautifully on phones and computers", "A personal link for sharing the invitation"],
        ["Weddings", "Engagements", "Birthdays", "Christenings", "Corporate events", "Opening ceremonies", "Other celebrations"],
        "A beautiful, memorable digital invitation that carries the mood of your event and makes inviting guests effortless.", "Order an invitation"],
      ["Modern CV & Resume Design", "Present your experience and skills in a modern, distinctive and professional way.",
        "Your CV is your first professional impression. We create modern CVs and personal portfolio websites that bring out your experience, achievements and professional strengths.",
        ["A personal design suited to your profession", "A clear presentation of your work experience and education", "Your skills and achievements brought to the front", "A better-structured content flow", "A professional PDF CV", "An interactive online CV, if you would like one", "A personal portfolio section", "A multilingual version when you need it"],
        ["Job seekers", "Students", "Early-career professionals", "Experienced professionals", "Executives", "Freelancers", "Personal brands"],
        "A professional, memorable CV that shows your value clearly and helps you stand out from other candidates.", "Order a CV"]
    ],
    ru: [
      ["Проектирование и создание сайтов", "Создаём сайты, которые представляют ваш бренд, вызывают доверие и помогают развивать бизнес.",
        "У каждого бизнеса свои особенности и цели. Мы создаём сайты, которые передают индивидуальность вашего бренда, упрощают связь с клиентами и помогают развитию бизнеса.",
        ["Изучение потребностей вашего бизнеса", "Проектирование структуры и внешнего вида сайта", "Индивидуальный современный дизайн", "Удобство на телефонах, планшетах и компьютерах", "Быстрая и надёжная работа", "Нужные инструменты и возможности", "Тестирование и запуск сайта"],
        ["Малый и средний бизнес", "Компании", "Индивидуальные предприниматели", "Специалисты", "Новые проекты", "Личные бренды"],
        "Современный и удобный сайт, созданный под ваш бизнес, который станет важной частью вашего присутствия в интернете.", "Начать проект"],
      ["Создание лендингов", "Создаём красивые и эффективные страницы, чтобы представить ваше предложение и привлечь новых клиентов.",
        "Чтобы представить конкретный товар, услугу, мероприятие или специальное предложение, не всегда нужен многостраничный сайт. Мы создаём одностраничные сайты, где вся нужная информация подана просто, привлекательно и понятно.",
        ["Индивидуальный дизайн под ваше предложение", "Привлекательная подача товара или услуги", "Простая и логичная структура информации", "Удобные формы заказа, регистрации и связи", "Подключение соцсетей и способов связи", "Удобство на телефонах и компьютерах", "Тестирование и запуск страницы"],
        ["Малый и средний бизнес", "Индивидуальные предприниматели", "Организаторы мероприятий", "Курсы и обучение", "Новые товары и услуги", "Специальные предложения", "Рекламные кампании"],
        "Современная целевая страница, которая удерживает внимание клиента на вашем предложении и упрощает заказ, регистрацию или связь с вами.", "Начать проект"],
      ["Дизайн сайтов", "Создаём самобытный, красивый и удобный дизайн, соответствующий вашему бренду.",
        "Внешний вид сайта — часто первое впечатление о вашем бизнесе. Мы создаём красивый и продуманный дизайн, где у каждого элемента есть своё назначение, а посетитель легко находит нужную информацию.",
        ["Изучение стиля и потребностей бренда", "Подбор цветов и шрифтов", "Проектирование внешнего вида страниц", "Удобная и понятная навигация", "Дизайн для телефонов и компьютеров", "Презентация дизайна и согласованные правки"],
        ["Новые проекты", "Компании", "Личные бренды", "Владельцы действующих сайтов"],
        "Профессиональный и самобытный дизайн, который соответствует вашему бренду, привлекает внимание и делает сайт удобным.", "Заказать дизайн"],
      ["Создание интернет-магазинов", "Представьте свои товары и продавайте онлайн с помощью красивого и удобного сайта.",
        "Ваш магазин может быть доступен клиентам и в интернете. Мы создаём магазины, где товары представлены привлекательно, а выбор и оформление заказа — просты и удобны.",
        ["Индивидуальный дизайн магазина", "Каталог и разделы товаров", "Описания и цены товаров", "Поиск и фильтры", "Корзина и оформление заказа", "Подключение оплаты и доставки — при необходимости", "Управление товарами и заказами"],
        ["Розничные магазины", "Бренды одежды", "Производители", "Бренды красоты", "Онлайн-продавцы"],
        "Онлайн-площадка для представления и продажи ваших товаров, удобная и для клиентов, и для вашего бизнеса.", "Создать интернет-магазин"],
      ["Редизайн сайтов", "Новый облик, более удобное использование и новые возможности для вашего сайта.",
        "Если ваш сайт устарел, медленно работает или больше не соответствует уровню вашего бизнеса, пора его обновить. Мы изучаем действующий сайт и предлагаем улучшения, сохраняя то, что уже хорошо работает.",
        ["Анализ действующего сайта", "Полное или частичное обновление внешнего вида", "Улучшение структуры сайта", "Повышение скорости и удобства", "Улучшение мобильной версии", "Новые возможности — при необходимости", "Тестирование обновлённого сайта"],
        ["Компании с действующим сайтом", "Владельцы устаревших сайтов", "Компании в процессе ребрендинга", "Развивающийся бизнес"],
        "Обновлённый современный сайт, который лучше представляет ваш бизнес и удобнее для клиентов.", "Обновить мой сайт"],
      ["Поддержка и развитие сайтов", "Заботимся о стабильной работе вашего сайта, его обновлении и дальнейшем развитии.",
        "Запуск сайта — не конец сотрудничества. Вместе с развитием бизнеса меняются и потребности сайта. Мы помогаем поддерживать его работу, вносить нужные изменения и расширять его возможности.",
        ["Регулярная проверка работы сайта", "Выявление и устранение технических проблем", "Обновление текстов и изображений", "Повышение скорости", "Обновления безопасности — в зависимости от платформы", "Новые разделы и возможности — по согласованию"],
        ["Компании с сайтом", "Интернет-магазины", "Регулярно обновляемые сайты", "Компании, которые ищут долгосрочного партнёра"],
        "Ухоженный и актуальный сайт: вы тратите меньше времени на технические вопросы и больше — на развитие бизнеса.", "Обсудить условия поддержки"],
      ["Создание цифровых приглашений", "Красивые и неповторимые цифровые приглашения для самых важных событий вашей жизни.",
        "Каждое важное событие заслуживает особого приглашения. Мы создаём персональные анимированные и интерактивные цифровые приглашения, которые можно отправить всем гостям одной ссылкой.",
        ["Индивидуальный дизайн в стиле вашего события", "Красивые анимации и переходы", "Ваши фотографии и музыка", "Обратный отсчёт до даты события", "Место проведения на карте", "Подтверждение участия гостями", "Удобно на телефонах и компьютерах", "Персональная ссылка для рассылки приглашения"],
        ["Свадьба", "Помолвка", "День рождения", "Крестины", "Корпоративные мероприятия", "Церемонии открытия", "Другие праздники"],
        "Красивое и запоминающееся цифровое приглашение, которое передаёт настроение вашего события и упрощает приглашение гостей.", "Заказать приглашение"],
      ["Создание современных резюме", "Представьте свой профессиональный опыт и навыки современно, самобытно и профессионально.",
        "Резюме — это ваше первое профессиональное впечатление. Мы создаём современные резюме и персональные сайты-визитки, которые подчёркивают ваш опыт, достижения и профессиональные преимущества.",
        ["Индивидуальный дизайн под вашу профессию", "Чёткое представление опыта работы и образования", "Акцент на навыках и достижениях", "Улучшенная структура содержания", "Профессиональное резюме в PDF", "Интерактивное онлайн-резюме — по желанию", "Раздел с личным портфолио", "Многоязычная версия — при необходимости"],
        ["Соискатели", "Студенты", "Начинающие специалисты", "Опытные специалисты", "Руководители", "Фрилансеры", "Личные бренды"],
        "Профессиональное и запоминающееся резюме, которое ясно показывает вашу ценность как специалиста и помогает выделиться среди других кандидатов.", "Заказать резюме"]
    ]
  };
  const CFGX = {
    hy: { type: { invite: "Թվային հրավիրատոմս", cv: "Ինքնակենսագրական" }, groups: { event: "Միջոցառման տեսակ", evdate: "Միջոցառման ամսաթիվ", ifeat: "Ինտերակտիվ հնարավորություններ", prof: "Մասնագիտություն", cvfmt: "Ցանկալի ձևաչափ" },
      event: { wedding: "Հարսանիք", engage: "Նշանադրություն", bday: "Ծննդյան տարեդարձ", christen: "Մկրտություն", corp: "Կորպորատիվ միջոցառում", opening: "Բացման արարողություն", other: "Այլ առիթ" },
      ifeat: { countdown: "Հետհաշվարկ", map: "Վայրը քարտեզով", rsvp: "Մասնակցության հաստատում", photos: "Լուսանկարներ", music: "Երաժշտություն" },
      cvfmt: { pdf: "PDF ինքնակենսագրական", online: "Առցանց ինքնակենսագրական", both: "Երկուսն էլ" }, profPh: "Օրինակ՝ ֆինանսական վերլուծաբան", err: "Խնդրում ենք ընտրել ծառայության տեսակը։" },
    en: { type: { invite: "Digital invitation", cv: "CV / resume" }, groups: { event: "Event type", evdate: "Event date", ifeat: "Interactive features", prof: "Profession", cvfmt: "Preferred format" },
      event: { wedding: "Wedding", engage: "Engagement", bday: "Birthday", christen: "Christening", corp: "Corporate event", opening: "Opening ceremony", other: "Other occasion" },
      ifeat: { countdown: "Countdown", map: "Venue map", rsvp: "RSVP", photos: "Photos", music: "Music" }, cvfmt: { pdf: "PDF CV", online: "Online CV", both: "Both" }, profPh: "e.g. financial analyst", err: "Please choose the type of service." },
    ru: { type: { invite: "Цифровое приглашение", cv: "Резюме" }, groups: { event: "Тип события", evdate: "Дата события", ifeat: "Интерактивные возможности", prof: "Профессия", cvfmt: "Желаемый формат" },
      event: { wedding: "Свадьба", engage: "Помолвка", bday: "День рождения", christen: "Крестины", corp: "Корпоративное мероприятие", opening: "Церемония открытия", other: "Другой повод" },
      ifeat: { countdown: "Обратный отсчёт", map: "Карта места", rsvp: "Подтверждение участия", photos: "Фотографии", music: "Музыка" }, cvfmt: { pdf: "Резюме в PDF", online: "Онлайн-резюме", both: "Оба варианта" }, profPh: "например, финансовый аналитик", err: "Пожалуйста, выберите тип услуги." }
  };
  Object.keys(S).forEach(l => {
    const V = I18N[l].svc, C = I18N[l].cfg, rows = S[l];
    Object.assign(V, INTRO[l]);
    V.items = rows.map(r => ({ t: r[0], d: r[1] })); V.lead2 = rows.map(r => r[2]); V.inc = rows.map(r => r[3]);
    V.aud = rows.map(r => r[4]); V.res = rows.map(r => r[5]); V.cta = rows.map(r => r[6]);
    V.hdr = HDR[l]; V.scope = SCOPE[l];
    const X = CFGX[l];
    Object.assign(C.opts.type, X.type); Object.assign(C.groups, X.groups);
    C.opts.event = X.event; C.opts.ifeat = X.ifeat; C.opts.cvfmt = X.cvfmt; C.profPh = X.profPh; C.errStepSvc = X.err;
  });
})();

/* =====================================================================
   ART v2 — bespoke animated compositions (SVG / CSS 3D). No stock illustrations.
   ===================================================================== */
const SVG = (vb, inner, cls = "vis") => `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${inner}</svg>`;


/* ---------- bento compositions ---------- */
/* ---------- v25: premium service compositions (HTML/CSS 3D + SVG, no external assets) ---------- */
const vzL = (c, s, h = "") => `<div class="l ${c}" style="${s}">${h}</div>`;
const vzB = (l, t, w, h = 6, c = "") => `<i class="vb ${c}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px"></i>`;
const vzAsm = (z, dx, dy, ez, dl, er = 0) => `--z:${z}px;--dx:${dx}px;--dy:${dy}px;--ez:${ez}px;--er:${er}deg;--dl:${dl}s`;
const VZI = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.4l2.2 11h10.2l2-8.2H6.6"/><circle cx="10" cy="19.4" r="1.3"/><circle cx="17" cy="19.4" r="1.3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-4 4-5.6 7-5.6s5.8 1.6 7 5.6"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9H4z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
  pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>'
};
const VZ = (id, inner) => `<div class="vz vz-${id}" aria-hidden="true"><div class="vz-glow"></div><div class="vz-st"><div class="vz-px"><div class="vz-sc">${inner}<i class="vz-fl"></i></div></div></div></div>`;
const vzWatch = (cls = "") => `<svg class="vw ${cls}" viewBox="0 0 100 132" aria-hidden="true" focusable="false">
  <rect x="33" y="0" width="34" height="44" rx="6" fill="url(#vzStrap)"/><rect x="33" y="88" width="34" height="44" rx="6" fill="url(#vzStrap)"/>
  <path d="M40 8h20M40 14h20M40 112h20M40 118h20" stroke="rgba(176,237,227,.10)" stroke-width="1.2" stroke-linecap="round"/>
  <rect x="78" y="56" width="5" height="14" rx="2.5" fill="url(#vzMetal)"/>
  <rect x="20" y="28" width="60" height="76" rx="20" fill="url(#vzMetal)"/>
  <rect x="24.5" y="32.5" width="51" height="67" rx="16.5" fill="#02090a" stroke="rgba(0,0,0,.9)" stroke-width="1"/>
  <circle cx="50" cy="66" r="19" fill="none" stroke="#0e3430" stroke-width="3.4"/><path d="M50 47a19 19 0 1 1-17.4 11.4" fill="none" stroke="url(#vzRing)" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M50 66V55M50 66l7 4" stroke="#B0EDE3" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="66" r="2" fill="#B0EDE3"/>
  <path d="M25 42c0-7 5-12 12-12h14l-12 22c-4 6-14 3-14-3z" fill="rgba(255,255,255,.07)"/>
  <rect x="20" y="28" width="60" height="76" rx="20" fill="none" stroke="rgba(255,255,255,.22)" stroke-width=".8"/></svg>`;

const BENTO_ART = {
  /* 01 · floating website architecture: layers assemble into a responsive site */
  web: () => VZ("web", `
    ${vzL("gl win asm", `left:92px;top:34px;width:330px;height:186px;${vzAsm(0, 0, 16, -40, 0)}`, `<span class="zdots"><i></i><i></i><i></i></span><i class="url"></i>`)}
    ${vzL("zhero asm", `left:106px;top:76px;width:302px;height:66px;${vzAsm(22, 0, -22, 90, .14)}`, `${vzB(16, 13, 118, 8, "vh")}${vzB(16, 29, 170, 5)}${vzB(16, 40, 104, 5)}<b class="pill" style="left:16px;top:49px;width:56px;height:12px"></b><i class="zorb"></i>`)}
    ${[0, 1, 2].map(i => vzL("cd asm", `left:${106 + i * 106}px;top:152px;width:90px;height:58px;${vzAsm(38, (1 - i) * 30, 36, 130, .28 + i * .1)}`, `<i class="th"></i>${vzB(8, 38, 54, 5, "vh")}${vzB(8, 47, 36, 4)}`)).join("")}
    ${vzL("znav asm", `left:106px;top:46px;width:302px;height:20px;${vzAsm(56, 0, -40, 170, .42)}`, `<b class="zlg"></b>${[0, 1, 2, 3].map(i => vzB(150 + i * 34, 7, 24, 5)).join("")}<b class="pill" style="left:282px;top:5px;width:14px;height:10px"></b>`)}
    ${vzL("gl phone zph", `left:450px;top:56px;width:92px;height:164px;--z:34px`, `<i class="nt"></i><i class="hh"></i>${vzB(10, 62, 58, 6, "vh")}${vzB(10, 74, 70, 4)}<i class="mc" style="top:92px"></i><i class="mc" style="top:124px"></i>`)}`),

  /* 02 · conversion engine: attention → CTA → growth */
  landing: () => VZ("landing", `
    ${vzL("gl lp", `left:34px;top:28px;width:332px;height:190px;--z:0px`, `<span class="zdots"><i></i><i></i><i></i></span><i class="url"></i>
      ${vzB(24, 44, 126, 9, "vh")}${vzB(24, 61, 168, 7, "vh")}${vzB(24, 80, 150, 5)}${vzB(24, 91, 112, 5)}
      <i class="hi"></i><i class="blob"></i>`)}
    ${vzL("cta", `left:58px;top:150px;width:104px;height:34px;--z:28px`, `<b class="cta-b">${VZI.arrow}</b><i class="cta-r"></i>`)}
    ${vzL("gaze", "left:0;top:0;--z:44px", ``)}
    ${[0, 1, 2, 3, 4].map(i => vzL("pt", `left:${150 + i * 22}px;top:${160 - i * 16}px;--z:${40 + i * 6}px;--dl:${i * .9}s`, `<i></i>`)).join("")}
    ${vzL("gl an", `left:388px;top:32px;width:182px;height:128px;--z:56px`, `${vzB(14, 14, 54, 5, "vh")}<b class="zcnt"></b><b class="up">${VZI.up}</b>
      ${[34, 48, 40, 64, 56, 78, 92].map((h, i) => `<i class="zbar" style="left:${14 + i * 22}px;height:${h}px;--i:${i}"></i>`).join("")}
      <svg class="spk" viewBox="0 0 182 128" preserveAspectRatio="none"><path pathLength="1" d="M18 100C40 92 52 96 70 80S104 62 124 54 150 38 168 24"/></svg>`)}
    ${vzL("gl cv", `left:410px;top:174px;width:146px;height:44px;--z:80px`, `<b class="zring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke="#0e3430" stroke-width="4"/><circle class="rg" pathLength="1" cx="18" cy="18" r="14" fill="none" stroke="#B0EDE3" stroke-width="4" stroke-linecap="round" transform="rotate(-90 18 18)"/></svg></b>${vzB(52, 14, 70, 6, "vh")}${vzB(52, 26, 48, 5)}`)}`),

  /* 03 · digital design system: components snap into a polished interface */
  uiux: () => VZ("uiux", `
    ${vzL("gl fr", `left:66px;top:22px;width:416px;height:200px;--z:-6px`)}
    ${vzL("gl zcm asm", `left:76px;top:32px;width:54px;height:180px;${vzAsm(10, -50, 20, 80, 0, -6)}`, `<b class="zlg" style="left:12px;top:12px"></b>${["home", "grid", "user", "pulse"].map((n, i) => `<b class="zic ${i === 0 ? "ion" : ""}" style="top:${44 + i * 30}px">${VZI[n]}</b>`).join("")}`)}
    ${vzL("gl zcm asm", `left:140px;top:32px;width:332px;height:24px;${vzAsm(16, 0, -50, 120, .12, 3)}`, `<i class="vb" style="left:12px;top:8px;width:110px;height:8px;background:rgba(176,237,227,.14)"></i><b class="av"></b>${vzB(262, 9, 20, 6)}`)}
    ${vzL("zcm hb asm", `left:140px;top:62px;width:196px;height:76px;${vzAsm(24, -30, 60, 140, .24, -5)}`, `${vzB(14, 14, 100, 8, "vh")}${vzB(14, 30, 140, 5)}<b class="pill" style="left:14px;top:46px;width:62px;height:18px"></b><i class="zorb"></i>`)}
    ${vzL("gl zcm asm", `left:344px;top:62px;width:128px;height:76px;${vzAsm(30, 40, -46, 160, .36, 6)}`, `<span class="zaa">Aa</span>${vzB(14, 54, 70, 5)}${vzB(14, 63, 44, 4)}`)}
    ${vzL("gl zcm asm", `left:140px;top:146px;width:150px;height:66px;${vzAsm(34, -40, 40, 100, .48, -4)}`, `<b class="pill" style="left:12px;top:12px;width:70px;height:20px"></b><b class="gh" style="left:90px;top:12px;width:48px;height:20px"></b><b class="tg"><i></i></b>${vzB(52, 46, 70, 5)}`)}
    ${vzL("gl zcm asm", `left:298px;top:146px;width:174px;height:66px;${vzAsm(40, 50, 30, 150, .6, 5)}`, `${vzB(12, 12, 60, 5, "vh")}${[0, 1, 2, 3, 4, 5].map(i => `<i class="mb" style="left:${14 + i * 24}px;height:${[16, 26, 20, 34, 28, 40][i]}px"></i>`).join("")}`)}
    ${vzL("zsw", "left:498px;top:46px;width:64px;height:150px;--z:64px", [["#B0EDE3", 0], ["#6FC9BB", .3], ["#278C82", .6], ["#14514B", .9], ["#0C2926", 1.2]].map(([c, d], i) => `<i class="chp" style="top:${i * 30}px;background:${c};--dl:${d}s"></i>`).join(""))}
    ${vzL("curz", "left:0;top:0;--z:90px", `<svg viewBox="0 0 24 24"><path d="M5 3 5 19l4.4-4 3 6.4 2.6-1.2-3-6.2H18z" fill="#EAFBF8" stroke="#050B0B" stroke-width="1.2" stroke-linejoin="round"/></svg>`)}`),

  /* 04 · digital commerce: select → cart → checkout */
  ecom: () => VZ("ecom", `
    ${vzL("gl gh1", "left:12px;top:150px;width:72px;height:82px;--z:-60px", `<i class="th"></i>${vzB(8, 56, 46, 5, "vh")}${vzB(8, 66, 30, 4)}`)}
    ${vzL("gl gh2", "left:520px;top:8px;width:72px;height:66px;--z:-50px", `<i class="th"></i>${vzB(8, 46, 46, 5, "vh")}`)}
    ${vzL("gl pp", "left:38px;top:26px;width:306px;height:194px;--z:0px", `<i class="pod"></i><i class="pedestal"></i>${vzB(166, 24, 98, 8, "vh")}${vzB(166, 42, 70, 5)}<b class="stars">${"<i></i>".repeat(5)}</b>${vzB(166, 100, 62, 11, "vh")}${vzB(166, 118, 90, 5)}<b class="pill add" style="left:166px;top:146px;width:112px;height:28px"><span>${VZI.cart}</span></b><i class="zsel"></i>`)}
    ${vzL("pw", "left:76px;top:56px;width:100px;height:132px;--z:30px", vzWatch("pwv"))}
    ${vzL("fly", "left:98px;top:76px;width:40px;height:52px;--z:90px", vzWatch())}
    ${vzL("gl cp", "left:364px;top:30px;width:204px;height:188px;--z:46px", `<span class="cic">${VZI.cart}</span><b class="bdg">1</b>${vzB(46, 16, 70, 6, "vh")}
      <div class="ci"><span class="cth">${vzWatch()}</span>${vzB(54, 4, 70, 6, "vh")}${vzB(54, 16, 48, 5)}${vzB(54, 30, 34, 7, "vh")}</div>
      ${vzB(14, 108, 176, 1, "")}${vzB(14, 120, 52, 5)}${vzB(150, 118, 40, 7, "vh")}<b class="pill zco" style="left:14px;top:142px;width:176px;height:32px"></b>`)}
    ${vzL("gl zok", "left:380px;top:44px;width:172px;height:160px;--z:84px", `<b class="okc"><svg viewBox="0 0 48 48"><circle pathLength="1" cx="24" cy="24" r="20" fill="none" stroke="#278C82" stroke-width="2.4"/><path pathLength="1" d="m14.5 24.5 6.5 6.5 12.5-14" fill="none" stroke="#B0EDE3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></b>${vzB(46, 98, 80, 7, "vh")}${vzB(30, 114, 112, 5)}<b class="pill" style="left:42px;top:132px;width:88px;height:16px;opacity:.85"></b>`)}`),

  /* 05 · digital transformation: outdated → premium */
  redesign: () => VZ("redesign", `
    ${vzL("gl rw", "left:88px;top:26px;width:424px;height:196px;--z:0px", `
      <div class="old"><div class="ob"><i></i><i></i><i></i><u></u></div><div class="oh"><b></b><b></b><b></b><b></b></div>
        <div class="obn"><i></i></div><div class="osd"><s></s><s></s><s></s><s></s></div>
        <div class="otx"><em></em><em></em><em></em></div><div class="obt"><span></span><span></span></div><div class="ocn"><i>0</i><i>0</i><i>4</i><i>2</i></div></div>
      <div class="nw"><div class="nb"><i></i><i></i><i></i><u></u></div><div class="nn"><b class="zlg"></b>${[0, 1, 2].map(i => vzB(214 + i * 40, 8, 26, 5)).join("")}<b class="pill" style="left:350px;top:4px;width:44px;height:12px"></b></div>
        <div class="nhero">${vzB(0, 8, 150, 10, "vh")}${vzB(0, 26, 190, 10, "vh")}${vzB(0, 48, 160, 5)}${vzB(0, 59, 120, 5)}<b class="pill" style="left:0;top:76px;width:78px;height:22px"></b><i class="norb"></i><i class="nimg"></i></div>
        <div class="ncs">${[0, 1, 2].map(i => `<i class="ncd" style="left:${i * 134}px"><b></b>${vzB(46, 12, 52, 5, "vh")}${vzB(46, 23, 34, 4)}</i>`).join("")}</div></div>
      <i class="div"><b></b></i>`)}
    ${vzL("gl zchip c1", "left:526px;top:44px;width:62px;height:30px;--z:70px", `<b class="up">${VZI.up}</b>${vzB(26, 10, 28, 5, "vh")}${vzB(26, 18, 18, 4)}`)}
    ${vzL("gl zchip c2", "left:10px;top:150px;width:66px;height:30px;--z:60px", `<b class="up">${VZI.pulse}</b>${vzB(26, 10, 30, 5, "vh")}${vzB(26, 18, 20, 4)}`)}`),

  /* 06 · performance & security */
  care: () => VZ("care", `
    ${vzL("gl gg", "left:34px;top:30px;width:172px;height:172px;--z:10px", `<svg viewBox="0 0 172 172"><g stroke="rgba(176,237,227,.22)" stroke-width="1.4" stroke-linecap="round">${Array.from({ length: 24 }, (_, i) => { const a = (i * 15 - 210) * Math.PI / 180, r1 = 70, r2 = i % 3 ? 66 : 62; return `<path d="M${(86 + r1 * Math.cos(a)).toFixed(1)} ${(86 + r1 * Math.sin(a)).toFixed(1)}L${(86 + r2 * Math.cos(a)).toFixed(1)} ${(86 + r2 * Math.sin(a)).toFixed(1)}"/>`; }).join("")}</g>
      <circle cx="86" cy="86" r="54" fill="none" stroke="#0e3430" stroke-width="9"/><circle class="gfg" pathLength="1" cx="86" cy="86" r="54" fill="none" stroke="url(#vzRing)" stroke-width="9" stroke-linecap="round" transform="rotate(-90 86 86)"/></svg>
      <b class="gn"></b>${vzB(62, 112, 48, 5)}`)}
    ${vzL("gl gr", "left:222px;top:30px;width:152px;height:172px;--z:30px", `<svg class="gp" viewBox="0 0 152 70" preserveAspectRatio="none"><path class="gf" d="M6 56 26 48 46 52 66 34 86 40 106 22 126 26 146 10V70H6z"/><path class="gln" pathLength="1" d="M6 56 26 48 46 52 66 34 86 40 106 22 126 26 146 10"/></svg>
      ${[0, 1, 2].map(i => `<div class="hr" style="top:${92 + i * 25}px;--i:${i}"><i class="zhd"></i><i class="hf"></i></div>`).join("")}`)}
    ${vzL("shd", "left:398px;top:14px;width:166px;height:196px;--z:56px", `<svg viewBox="0 0 166 196"><path d="M83 8 150 34v62c0 44-28 76-67 92C44 172 16 140 16 96V34z" fill="url(#vzShield)" stroke="url(#vzShEdge)" stroke-width="2"/>
      <path d="M83 24 135 44v52c0 34-21 60-52 74C52 156 31 130 31 96V44z" fill="rgba(5,11,11,.55)" stroke="rgba(176,237,227,.22)" stroke-width="1"/>
      <path d="M83 8 150 34 83 24 16 34z" fill="rgba(255,255,255,.12)"/>
      <circle class="shr" cx="83" cy="94" r="34" fill="none" stroke="#B0EDE3" stroke-width="1.4"/>
      <path class="shc" pathLength="1" d="m62 96 15 15 29-33" fill="none" stroke="#B0EDE3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`)}`)
};

/* v-svc8: 07 · digital invitation — envelope opens, the card rises, ornaments draw, then it all folds back (9s loop) */
BENTO_ART.invite = () => VZ("invite", `
    ${vzL("ivl ivl1", "left:12px;top:132px;width:140px;height:1px;--z:-30px")}${vzL("ivl ivl2", "left:448px;top:96px;width:140px;height:1px;--z:-30px")}
    ${vzL("gl ivb", "left:160px;top:92px;width:280px;height:142px;--z:0px", `<i class="ivin"></i>`)}
    ${vzL("ivfo", "left:160px;top:28px;width:280px;height:64px;--z:-2px")}
    ${vzL("ivc", "left:178px;top:100px;width:244px;height:126px;--z:6px", `<svg viewBox="0 0 200 112" preserveAspectRatio="none"><path pathLength="1" class="ivo" d="M38 20h46M116 20h46" stroke="#B0EDE3" stroke-width="1.2" stroke-linecap="round"/>
      <circle pathLength="1" class="ivo" cx="100" cy="20" r="8" fill="none" stroke="#B0EDE3" stroke-width="1.2"/><path pathLength="1" class="ivo" d="M96 20h8M100 16v8" stroke="#278C82" stroke-width="1.2" stroke-linecap="round"/>
      <path pathLength="1" class="ivo" d="M30 98c14-8 26-8 40 0s26 8 40 0 26-8 40 0 18 6 20 4" fill="none" stroke="#278C82" stroke-width="1.1" stroke-linecap="round"/>
      <rect pathLength="1" class="ivo" x="8" y="8" width="184" height="96" rx="7" fill="none" stroke="rgba(176,237,227,.22)" stroke-width="1"/></svg>
      ${vzB(76, 42, 92, 8, "vh")}${vzB(58, 60, 128, 5)}${vzB(80, 71, 84, 5)}<b class="pill ivp" style="left:92px;top:86px;width:60px;height:13px"></b>`)}
    ${vzL("ivf", "left:160px;top:92px;width:280px;height:142px;--z:14px", `<svg viewBox="0 0 232 128" preserveAspectRatio="none"><path d="M0 0 116 74 232 0V128H0Z" fill="url(#ivF)"/><path d="M0 128 96 62M232 128 136 62" stroke="rgba(176,237,227,.22)" stroke-width="1"/><path d="M0 0 116 74 232 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/></svg>`)}
    ${vzL("ivfc", "left:160px;top:92px;width:280px;height:84px;--z:16px", `<svg viewBox="0 0 232 74" preserveAspectRatio="none"><path d="M0 0H232L116 74Z" fill="url(#ivC)"/><path d="M0 0 116 74 232 0" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1"/></svg><i class="ivseal"></i>`)}
    ${[[150, 70, 0], [442, 58, .5], [176, 34, 1.1], [420, 150, 1.6], [300, 18, .8], [470, 112, 2.1]].map(([x, y, d]) => vzL("ivpt", `left:${x}px;top:${y}px;--z:${40 + d * 14}px;--dl:${d}s`, `<i></i>`)).join("")}
    ${vzL("gl zchip ivch ivch1", "left:30px;top:52px;width:92px;height:36px;--z:64px", `<b class="up">${VZI.cal}</b>${vzB(30, 11, 36, 5, "vh")}${vzB(30, 20, 24, 4)}`)}
    ${vzL("gl zchip ivch ivch2", "left:474px;top:164px;width:100px;height:36px;--z:58px", `<b class="up">${VZI.pin}</b>${vzB(30, 11, 40, 5, "vh")}${vzB(30, 20, 26, 4)}`)}`);

/* v-svc8: 08 · modern CV — the document forms, profile and sections fill in, skills rise, a check confirms (10s loop) */
BENTO_ART.cv = () => VZ("cv", `
    ${vzL("gl cvb", "left:150px;top:30px;width:196px;height:196px;--z:-46px")}
    ${vzL("gl cvd", "left:200px;top:14px;width:216px;height:214px;--z:0px", `
      <i class="cva"><svg viewBox="0 0 40 40"><circle cx="20" cy="15" r="7" fill="rgba(176,237,227,.22)"/><path d="M7 36c1.5-7.5 6.8-11 13-11s11.5 3.5 13 11" fill="rgba(176,237,227,.22)"/></svg></i>
      <i class="cvr" style="left:64px;top:22px;width:96px;height:8px;--i:0"></i><i class="cvr dim" style="left:64px;top:36px;width:66px;height:5px;--i:1"></i>
      ${[0, 1, 2].map(i => `<i class="cvc" style="left:${64 + i * 38}px;top:48px;--i:${i}"></i>`).join("")}
      <i class="cvh" style="top:74px;--i:0"></i>
      ${[0, 1].map(i => `<i class="cvx" style="top:${88 + i * 22}px;--i:${i}"><b></b><s style="width:${[118, 96][i]}px"></s><s class="dim" style="top:9px;width:${[84, 70][i]}px"></s></i>`).join("")}
      <i class="cvh" style="top:136px;--i:1"></i>
      <i class="cvx ed" style="top:150px;--i:2"><b></b><s style="width:104px"></s><s class="dim" style="top:9px;width:60px"></s></i>
      <i class="cvh" style="top:178px;--i:2"></i>
      ${[0, 1, 2].map(i => `<i class="cvs" style="left:${16 + i * 64}px;top:190px;--i:${i}"><b style="width:${[78, 92, 64][i]}%"></b></i>`).join("")}`)}
    ${vzL("gl cvp", "left:44px;top:120px;width:132px;height:72px;--z:52px", `<b class="zring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke="#0e3430" stroke-width="4"/><circle class="rg" pathLength="1" cx="18" cy="18" r="14" fill="none" stroke="#B0EDE3" stroke-width="4" stroke-linecap="round" transform="rotate(-90 18 18)"/></svg></b>${vzB(52, 22, 62, 6, "vh")}${vzB(52, 36, 44, 5)}${[0, 1].map(i => `<i class="cvm" style="left:14px;top:${54 + i * 8}px;--i:${i}"><b style="width:${[86, 62][i]}%"></b></i>`).join("")}`)}
    ${vzL("gl zok cvok", "left:438px;top:116px;width:78px;height:78px;--z:78px", `<b class="okc"><svg viewBox="0 0 48 48"><circle pathLength="1" cx="24" cy="24" r="20" fill="none" stroke="#278C82" stroke-width="2.4"/><path pathLength="1" d="m14.5 24.5 6.5 6.5 12.5-14" fill="none" stroke="#B0EDE3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></b>`)}`);



/* ---------- site 1: "why" bento visuals (glass tile + connected nodes + pulses) ---------- */
function whyArt(u, glyph) {
  const side = (x, d) => `<circle cx="${x}" cy="75" r="4" fill="#F2F4F3"/><path d="M${x} 75C${x + (d > 0 ? 30 : -30)} 75 ${d > 0 ? 100 : 220} 62 ${d > 0 ? 126 : 194} 62" fill="none" stroke="#66736E" stroke-width="1.2" opacity=".6"/><path class="pulse-l ${d > 0 ? "" : "d2"}" d="M${x} 75C${x + (d > 0 ? 30 : -30)} 75 ${d > 0 ? 100 : 220} 62 ${d > 0 ? 126 : 194} 62"/>`;
  return `<svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><defs><linearGradient id="wt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F7F73"/><stop offset="1" stop-color="#0B2B26"/></linearGradient><radialGradient id="wg${u}"><stop offset="0" stop-color="#2F7F73" stop-opacity=".55"/><stop offset="1" stop-color="#2F7F73" stop-opacity="0"/></radialGradient></defs>
    <circle cx="160" cy="62" r="78" fill="url(#wg${u})"/>${side(28, 1)}${side(292, -1)}
    <g class="wtile"><rect x="126" y="30" width="68" height="64" rx="18" fill="url(#wt${u})" stroke="rgba(190,235,225,.5)"/><rect x="126" y="30" width="68" height="64" rx="18" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1" transform="translate(1 1)"/>
      <g fill="none" stroke="#F2F4F3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${glyph}</g></g></svg>`;
}
const WHY3 = [
  u => whyArt(u, '<circle cx="146" cy="76" r="3.4" fill="#F2F4F3"/><circle cx="174" cy="50" r="3.4" fill="#F2F4F3"/><path d="M146 76C150 50 166 76 174 50"/>'),
  u => whyArt(u, '<path d="M162 40 146 68h12l-4 24 20-30h-13z"/>'),
  u => whyArt(u, '<rect x="150" y="42" width="20" height="40" rx="5"/><path d="M157 76h6"/>'),
  u => whyArt(u, '<path d="M146 46h28l-10 14v16l-8 4V60z"/>'),
  u => whyArt(u, '<path d="m160 44 16 8-16 8-16-8z"/><path d="m144 62 16 8 16-8M144 72l16 8 16-8"/>'),
  u => whyArt(u, '<circle cx="160" cy="62" r="14"/><path d="m153 62 5 5 9-10"/>')
];

/* =====================================================================
   APP v2
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const pad = n => String(n).padStart(2, "0");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)"), mqFine = window.matchMedia("(hover:hover) and (pointer:fine)");
const reduceMotion = () => mqReduce.matches;
const finePointer = () => mqFine.matches;
/* GUESS thresholds: treat <=4 CPU cores, <=4 GB RAM or Save-Data as "low power" → lighter effects. */
const LOWFX = (() => { const c = navigator.connection || {}; return !!c.saveData || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4; })();
if (LOWFX) document.documentElement.classList.add("lowfx");
const get = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
let lang = CONFIG.defaultLang;
const t = p => { const v = get(I18N[lang], p); return v !== undefined ? v : get(I18N.en, p); };
const mem = {};
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } } };
const icon = (id, cls = "ic") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

/* ------------------------------ analytics (consent-gated GA4) ------------------------------ */
let gaLoaded = false;
function track(name, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(Object.assign({ event: name }, params));
  if (gaLoaded && typeof window.gtag === "function") window.gtag("event", name, params);
}
function loadGA() {
  if (gaLoaded || !CONFIG.ga4Id || store.get(CONFIG.storage.consent) !== "granted") return;
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.ga4Id); document.head.appendChild(s);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date()); window.gtag("config", CONFIG.ga4Id, { anonymize_ip: true }); gaLoaded = true;
}

/* ------------------------------ project mockups ------------------------------ */
const I = (w, h) => `<i${h ? ' class="h"' : ""} style="width:${w}%"></i>`;
const NAV = (p, ph) => `<div class="mk-nav"><b class="mk-logo">${esc(p.name.toUpperCase())}</b>${ph ? '<span class="mk-lk"><i style="width:20px"></i></span>' : '<span class="mk-lk"><i></i><i></i><i></i><i></i></span><s class="mk-btn"></s>'}</div>`;
const HERO = rev => `<div class="mk-hero"><div class="mk-t">${I(80, 1)}${I(64, 1)}${I(90)}${I(72)}<s class="mk-btn lg"></s></div><div class="mk-img${rev ? " r2" : ""}"></div></div>`;
/* ------------------------------ project mockups (v10: realistic example sites) ------------------------------ */
/* v4: the six demo pages (~100 KB) live in demos.js and load only when a preview is about to show */
let demosP = null;
const loadDemos = () => demosP || (demosP = new Promise((res, rej) => {
  if (window.VRM_DEMOS) return res(window.VRM_DEMOS);
  const s = document.createElement("script"); s.src = (USE_PATH ? "/" : "") + "assets/js/demos.js"; s.async = true;
  s.onload = () => res(window.VRM_DEMOS || {}); s.onerror = () => { demosP = null; rej(new Error("demos")); }; document.head.appendChild(s);
}));
function pvLoad(pv, force) { const fr = $("iframe", pv); loadDemos().then(D => { if (fr.srcdoc && !force) return; fr.addEventListener("load", () => fr.classList.add("on"), { once: true }); fr.srcdoc = D[pv.dataset.pid] || ""; }).catch(() => {}); }
const PV_W = 1180;
const pvHTML = (p, cls = "") => `<div class="pv ${cls}" data-pid="${p.id}" data-mode="${innerWidth < 700 ? "m" : "d"}">
  <div class="pv-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="pv-url">${esc(p.name)} — <span data-i18n="work.demo"></span></span>
    <div class="pv-ctl" role="group"><button type="button" data-pv-mode="d" aria-pressed="${innerWidth >= 700}" data-i18n="work.desk"></button><button type="button" data-pv-mode="m" aria-pressed="${innerWidth < 700}" data-i18n="work.mob"></button>
    <button type="button" class="pv-x" data-pv-full data-i18n-aria="work.full" aria-label="Full Preview" title="Full Preview">${icon("arrow")}</button></div></div>
  <div class="pv-view"><iframe title="${esc(p.name)}" sandbox="allow-scripts" loading="lazy" tabindex="0"></iframe><div class="pv-hint" aria-hidden="true" data-i18n="work.pvHint"></div></div></div>`;
function pvFit(pv) {
  const view = $(".pv-view", pv), fr = $("iframe", pv), W = view.clientWidth, H = view.clientHeight; if (!W || !H) return;
  let vw, s, left = 0;
  if (pv.dataset.mode === "m") { vw = 390; s = Math.min(1, W / vw, H / 640); left = (W - vw * s) / 2; }
  else if (pv.classList.contains("full") && W >= 900) { vw = W; s = 1; }
  else { vw = PV_W; s = W / vw; }
  fr.style.width = vw + "px"; fr.style.height = (H / s) + "px"; fr.style.transform = `translateX(${left}px) scale(${s})`;
}
const pvRO = new ResizeObserver(es => es.forEach(e => pvFit(e.target.closest(".pv"))));
const pvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const pv = e.target; pvLoad(pv); pvIO.unobserve(pv); } }), { rootMargin: "500px 600px" });
function pvInit(root) { $$(".pv", root).forEach(pv => { pvRO.observe($(".pv-view", pv)); pvFit(pv); if (pv.closest("#pvDlg")) pvLoad(pv, true); else pvIO.observe(pv); }); applyI18n(root); }
let pvOpener = null;
function openPv(pid, opener, mode) {
  const p = PROJECTS.find(x => x.id === pid), d = $("#pvDlg"); if (!p) return; pvOpener = opener;
  d.innerHTML = pvHTML(p, "full").replace('<div class="pv ', '<div class="pv ') ; const pv = $(".pv", d); if (mode) { pv.dataset.mode = mode; $$("[data-pv-mode]", pv).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pvMode === mode))); }
  const x = $(".pv-x", pv); x.removeAttribute("data-pv-full"); x.setAttribute("data-pv-close", ""); x.setAttribute("aria-label", t("work.closePv")); x.title = t("work.closePv"); x.innerHTML = '<span aria-hidden="true" style="font-size:18px;line-height:1">×</span>'; x.removeAttribute("data-i18n-aria");
  d.setAttribute("aria-label", p.name); d.showModal(); document.documentElement.style.overflow = "hidden"; pvInit(d); track("preview_open", { project: pid });
}
function closePv() { const d = $("#pvDlg"); if (d.open) d.close(); }
$("#pvDlg").addEventListener("close", () => { document.documentElement.style.overflow = ""; $("#pvDlg").innerHTML = ""; if (pvOpener && pvOpener.isConnected) pvOpener.focus(); pvOpener = null; });
$("#pvDlg").addEventListener("click", e => { if (e.target.id === "pvDlg") closePv(); });
document.addEventListener("click", e => {
  const m = e.target.closest("[data-pv-mode]"); if (m) { const pv = m.closest(".pv"); pv.dataset.mode = m.dataset.pvMode; $$("[data-pv-mode]", pv).forEach(b => b.setAttribute("aria-pressed", String(b === m))); pvFit(pv); return; }
  if (e.target.closest("[data-pv-close]")) { closePv(); return; }
  const f = e.target.closest("[data-pv-full]"); if (f) { const pv = f.closest(".pv"); openPv(pv.dataset.pid, f, pv.dataset.mode); }
});
addEventListener("message", e => {
  if (e.data === "vrm-pv-esc") closePv();
  else if (e.data === "vrm-pv-scroll") { const fr = $$(".pv iframe").find(f => f.contentWindow === e.source); if (fr) fr.closest(".pv").dataset.scrolled = "1"; }
});
const mkRO = new ResizeObserver(es => es.forEach(e => { const w = e.target, c = w.firstElementChild; if (c && w.clientWidth) c.style.setProperty("--s", (w.clientWidth / +w.dataset.mk).toFixed(4)); }));
const observeMk = root => $$(".mkw", root || document).forEach(w => mkRO.observe(w));

/* ------------------------------ services bento ------------------------------ */
function buildBento() {
  const arts = [BENTO_ART.web(), BENTO_ART.landing(), BENTO_ART.uiux(), BENTO_ART.ecom(), BENTO_ART.redesign("b"), BENTO_ART.care()];
  /* home bento keeps its original six cards */
  $("#bento").innerHTML = SERVICES.slice(0, 6).map((s, i) => `
    <article class="bc b${i + 1} rv" style="--d:${(i % 3) * .08}s">
      <div class="bc-art">${arts[i]}</div>
      <div class="bc-b"><div class="bc-top"><span>${pad(i + 1)}</span></div><h3 data-i18n="svc.items.${i}.t"></h3><p data-i18n="svc.items.${i}.d"></p>
        <a class="more" href="#service-${s.id}" data-route="service-${s.id}"><span data-i18n="svc.learn">Learn More</span><i></i></a></div>
    </article>`).join("");
}

/* ------------------------------ services page: cards that open a pop-up ------------------------------ */
const svcArt = i => BENTO_ART[SERVICES[i].id]("x");
function buildServiceCards() {
  $("#svcX").innerHTML = SERVICES.map((s, i) => `
    <button type="button" class="sx rv" data-svc="${i}" style="--d:${(i % 2) * .08}s" aria-haspopup="dialog">
      <span class="sx-art">${svcArt(i)}</span>
      <span class="sx-b"><span class="sx-n">${pad(i + 1)}</span><span class="sx-t" data-i18n="svc.items.${i}.t"></span><span class="sx-d" data-i18n="svc.items.${i}.d"></span></span>
      <span class="sx-plus" aria-hidden="true"><svg class="ic"><use href="#i-plus"/></svg></span>
    </button>`).join("");
}
/* v-svc8: audience · result · scope (used by the two new services) */
const svcExtra = i => `<p class="eyebrow" style="margin-top:6px">${esc(t("svc.hdr.aud"))}</p><ul class="sd-aud">${t("svc.aud." + i).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="eyebrow" style="margin-top:6px">${esc(t("svc.hdr.res"))}</p><p class="mut">${esc(t("svc.res." + i))}</p><p class="sd-scope">${esc(t("svc.scope"))}</p>`;
let svcOpener = null;
function openSvc(i) {
  const d = $("#svcDlg"), s = SERVICES[i]; svcOpener = document.activeElement;
  d.innerHTML = `<div class="dlg sd"><button class="x" type="button" id="svcClose" aria-label="${esc(t("a11y.dlgClose"))}">${icon("x")}</button>
    <div class="sd-art" aria-hidden="true">${svcArt(i).replace('id="rwx"', 'id="rwxd"').replace('url(#rwx)', 'url(#rwxd)')}</div>
    <div class="sd-b"><p class="eyebrow">${esc(t("sp.eyebrow"))} ${pad(i + 1)}</p><h3 id="svcT">${esc(t("svc.items." + i + ".t"))}</h3><p class="mut">${esc(t("svc.lead2." + i))}</p>
      <p class="eyebrow" style="margin-top:6px">${esc(t("svc.hdr.inc"))}</p>
      <ol class="incl sd-l">${t("svc.inc." + i).map((x, j) => `<li style="animation-delay:${j * .1}s"><b>${pad(j + 1)}</b><span>${esc(x)}</span></li>`).join("")}</ol>
      ${svcExtra(i)}
      <div class="sd-cta"><button type="button" class="btn btn-primary glow" id="svcGo" data-svc-go="${s.id}"${s.cfg ? ` data-cfgtype="${s.cfg}"` : ""}><span>${esc(t("svc.cta." + i))}</span>${icon("arrow", "ic ic-arrow")}</button>
      <a class="btn btn-ghost" href="#service-${s.id}" data-route="service-${s.id}" id="svcPage"><span>${esc(t("svc.learn"))}</span></a></div></div></div>`;
  try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
  track("service_popup", { service: s.id });
}
function closeSvc() { const d = $("#svcDlg"); try { d.close(); } catch (e) { d.removeAttribute("open"); } }
$("#svcDlg").addEventListener("close", () => { if (svcOpener && document.contains(svcOpener)) svcOpener.focus(); svcOpener = null; });
document.addEventListener("click", e => {
  const sx = e.target.closest(".sx"); if (sx) { openSvc(+sx.dataset.svc); return; }
  if (e.target.closest("#svcClose") || e.target.id === "svcDlg") { closeSvc(); return; }
  if (e.target.closest("#svcGo")) { const ct = e.target.closest("#svcGo").dataset.cfgtype; if (ct) cfgPick(ct); svcOpener = null; closeSvc(); goSec("configurator"); return; }
  if (e.target.closest("#svcPage")) { svcOpener = null; closeSvc(); }
});


/* ------------------------------ price calculator (v11) · ALL PRICES ARE DRAFT PLACEHOLDERS ------------------------------ */
const CALC = {
  cur: "$", spread: [0.85, 1.25],
  type: { landing: 450, business: 1000, ecom: 2200, custom: 3000 }, inc: { landing: 1, business: 5, ecom: 8, custom: 5 }, page: 70,
  design: { std: 0, brand: 300, prem: 800 }, anim: { none: 0, sub: 200, cin: 700 },
  feat: { forms: 60, cms: 400, booking: 350, pay: 450, accounts: 500, search: 200, analytics: 120, seo: 250 }, lang: 250,
  maint: { none: 0, basic: 60, prio: 150 }
};
const CT = {
  en: { h: "Estimate your project", l: "Choose what you need. The price updates instantly.", type: "Project type", pages: "Number of pages", design: "Design level", feat: "Features", langs: "Languages", anim: "Animation", maint: "Maintenance (monthly)",
    types: { landing: "Landing page", business: "Business website", ecom: "Online store", custom: "Custom product" }, designs: { std: "Standard", brand: "Custom brand", prem: "Premium" }, anims: { none: "None", sub: "Subtle", cin: "Cinematic" },
    feats: { forms: "Contact forms", cms: "Content management", booking: "Booking", pay: "Online payments", accounts: "User accounts", search: "Search", analytics: "Analytics", seo: "SEO pack" }, ls: { hy: "Armenian", en: "English", ru: "Russian" },
    maints: { none: "None", basic: "Basic", prio: "Priority" }, est: "Estimated price", time: "Estimated timeline", wk: "weeks", mo: "per month after launch", note: "This is an approximate range. The final price is confirmed after a short conversation about your project.", cta: "Request an exact quote", base: "Base", extra: "Extra pages", d: "Design", f: "Features", la: "Languages", an: "Animation" },
  hy: { h: "Հաշվեք ձեր նախագծի արժեքը", l: "Ընտրեք՝ ինչ է պետք։ Գինը թարմացվում է անմիջապես։", type: "Նախագծի տեսակ", pages: "Էջերի քանակ", design: "Դիզայնի մակարդակ", feat: "Ֆունկցիոնալություն", langs: "Լեզուներ", anim: "Անիմացիա", maint: "Սպասարկում (ամսական)",
    types: { landing: "Լենդինգ", business: "Բիզնես կայք", ecom: "Առցանց խանութ", custom: "Անհատական արտադրանք" }, designs: { std: "Ստանդարտ", brand: "Բրենդային", prem: "Պրեմիում" }, anims: { none: "Առանց", sub: "Մեղմ", cin: "Կինոյային" },
    feats: { forms: "Կոնտակտային ձևեր", cms: "Բովանդակության կառավարում", booking: "Ամրագրում", pay: "Առցանց վճարում", accounts: "Օգտատերերի հաշիվներ", search: "Որոնում", analytics: "Վերլուծություն", seo: "SEO փաթեթ" }, ls: { hy: "Հայերեն", en: "Անգլերեն", ru: "Ռուսերեն" },
    maints: { none: "Առանց", basic: "Հիմնական", prio: "Առաջնահերթ" }, est: "Մոտավոր արժեք", time: "Մոտավոր ժամկետ", wk: "շաբաթ", mo: "ամսական՝ թողարկումից հետո", note: "Սա մոտավոր տիրույթ է։ Վերջնական գինը հաստատվում է ձեր նախագծի մասին կարճ զրույցից հետո։", cta: "Պահանջել ճշգրիտ առաջարկ", base: "Հիմք", extra: "Լրացուցիչ էջեր", d: "Դիզայն", f: "Ֆունկցիոնալություն", la: "Լեզուներ", an: "Անիմացիա" },
  ru: { h: "Рассчитайте стоимость проекта", l: "Выберите нужное. Цена обновляется сразу.", type: "Тип проекта", pages: "Количество страниц", design: "Уровень дизайна", feat: "Функциональность", langs: "Языки", anim: "Анимация", maint: "Поддержка (в месяц)",
    types: { landing: "Лендинг", business: "Сайт компании", ecom: "Интернет-магазин", custom: "Индивидуальный продукт" }, designs: { std: "Стандарт", brand: "Брендовый", prem: "Премиум" }, anims: { none: "Нет", sub: "Лёгкая", cin: "Кинематографичная" },
    feats: { forms: "Формы связи", cms: "Управление контентом", booking: "Бронирование", pay: "Онлайн-оплата", accounts: "Аккаунты", search: "Поиск", analytics: "Аналитика", seo: "SEO-пакет" }, ls: { hy: "Армянский", en: "Английский", ru: "Русский" },
    maints: { none: "Нет", basic: "Базовая", prio: "Приоритетная" }, est: "Ориентировочная стоимость", time: "Ориентировочный срок", wk: "нед.", mo: "в месяц после запуска", note: "Это примерный диапазон. Итоговая цена подтверждается после короткого разговора о проекте.", cta: "Запросить точное предложение", base: "База", extra: "Доп. страницы", d: "Дизайн", f: "Функции", la: "Языки", an: "Анимация" }
};
const cs = { type: "business", pages: 5, design: "std", feat: ["forms"], langs: ["hy"], anim: "sub", maint: "none" };
function calcTotals() {
  const c = CALC, base = c.type[cs.type], extraP = Math.max(0, cs.pages - c.inc[cs.type]) * c.page, d = c.design[cs.design], an = c.anim[cs.anim];
  const f = cs.feat.reduce((a, k) => a + c.feat[k], 0), la = Math.max(0, cs.langs.length - 1) * c.lang;
  const sum = base + extraP + d + an + f + la, r = v => Math.round(v / 10) * 10;
  return { base, extraP, d, an, f, la, lo: r(sum * c.spread[0]), hi: r(sum * c.spread[1]), sum, wk: Math.max(1, Math.round(1 + sum / 650)) };
}
function renderCalc() {
  const el = $("#calc"); if (!el) return; const T = CT[lang] || CT.en, c = CALC, fm = n => c.cur + n.toLocaleString("en-US");
  const chips = (g, obj, labels, multi) => `<div class="co" role="group">${Object.keys(obj).map(k => `<button type="button" data-cg="${g}" data-cv="${k}" aria-pressed="${multi ? cs[g].includes(k) : cs[g] === k}">${esc(labels[k])}</button>`).join("")}</div>`;
  const tt = calcTotals(), m = c.maint[cs.maint];
  el.innerHTML = `<div><h3>${esc(T.h)}</h3><p class="cl">${esc(T.l)}</p>
    <div class="cg"><h4>${esc(T.type)}</h4>${chips("type", c.type, T.types)}</div>
    <div class="cg"><h4>${esc(T.pages)}</h4><div class="cr"><input type="range" id="calcPages" min="1" max="20" value="${cs.pages}" aria-label="${esc(T.pages)}"><output id="calcPagesO">${cs.pages}</output></div></div>
    <div class="cg"><h4>${esc(T.design)}</h4>${chips("design", c.design, T.designs)}</div>
    <div class="cg"><h4>${esc(T.feat)}</h4>${chips("feat", c.feat, T.feats, true)}</div>
    <div class="cg"><h4>${esc(T.langs)}</h4>${chips("langs", { hy: 0, en: 0, ru: 0 }, T.ls, true)}</div>
    <div class="cg"><h4>${esc(T.anim)}</h4>${chips("anim", c.anim, T.anims)}</div>
    <div class="cg"><h4>${esc(T.maint)}</h4>${chips("maint", c.maint, T.maints)}</div></div>
  <aside class="cres" aria-live="polite"><span class="cl">${esc(T.est)}</span><div class="tot" id="calcTot">${fm(tt.lo)} – ${fm(tt.hi)}</div>
    <dl id="calcDl"></dl><p class="cl">${esc(T.time)}: <b style="color:var(--text)" id="calcWk"></b></p><p class="cn">${esc(T.note)}</p>
    <button class="btn btn-primary mag" type="button" data-sec="configurator" data-track="cta_click" data-track-label="calc_quote"><span>${esc(T.cta)}</span>${icon("arrow", "ic ic-arrow")}</button></aside>`;
  updateCalc();
}
function updateCalc() {
  const T = CT[lang] || CT.en, c = CALC, fm = n => c.cur + n.toLocaleString("en-US"), tt = calcTotals(), m = c.maint[cs.maint];
  $("#calcTot").textContent = `${fm(tt.lo)} – ${fm(tt.hi)}`;
  $("#calcWk").textContent = `${Math.max(1, tt.wk - 1)}–${tt.wk + 1} ${T.wk}`;
  const rows = [[T.base, tt.base], [T.extra, tt.extraP], [T.d, tt.d], [T.f, tt.f], [T.la, tt.la], [T.an, tt.an]].filter(r => r[1] > 0);
  $("#calcDl").innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${fm(v)}</dd></div>`).join("") + (m ? `<div><dt>${esc(T.maint)}</dt><dd>${fm(m)} · ${esc(T.mo)}</dd></div>` : "");
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-cg]"); if (!b) return; const g = b.dataset.cg, v = b.dataset.cv;
  if (g === "feat" || g === "langs") { const a = cs[g], i = a.indexOf(v); if (i >= 0) { if (g === "langs" && a.length === 1) return; a.splice(i, 1); } else a.push(v); b.setAttribute("aria-pressed", String(a.includes(v))); }
  else { cs[g] = v; $$(`[data-cg="${g}"]`).forEach(x => x.setAttribute("aria-pressed", String(x.dataset.cv === v))); if (g === "type") { cs.pages = Math.max(cs.pages, CALC.inc[v]); const r = $("#calcPages"); r.value = cs.pages; $("#calcPagesO").textContent = cs.pages; } }
  updateCalc();
});
document.addEventListener("input", e => { if (e.target.id === "calcPages") { cs.pages = +e.target.value; $("#calcPagesO").textContent = cs.pages; updateCalc(); } });

/* ------------------------------ pricing (glass cards) ------------------------------ */
let pkg = "", projectRef = "";
function buildPackages() {
  const val = c => c === "i" ? `<b class="y">${icon("check")}<span class="sr" data-i18n="price.inc"></span></b>` : c === "o" ? `<b class="o" data-i18n="price.opt"></b>` : `<b class="n">${icon("dash")}<span class="sr" data-i18n="price.none"></span></b>`;
  $("#pcards").innerHTML = PACKAGES.map((k, i) => `
    <article class="pc${k === "business" ? " on" : ""}" data-pkg="${k}" style="--i:${i}">
      <span class="pc-tag" data-i18n="price.pkgs.${k}.tag"></span><h3 data-i18n="price.pkgs.${k}.n"></h3><p class="pc-d" data-i18n="price.pkgs.${k}.d"></p>
      <button class="btn pcbtn mag" type="button" data-sec="configurator" data-pkg="${k}" data-track="cta_click" data-track-label="request_quote_${k}"><span data-i18n="price.request">Request a Quote</span>${icon("arrow", "ic ic-arrow")}</button>
      <div class="pc-sec" data-i18n="price.inc2"></div>
      <ul class="pc-rows">${CMP_ROWS.map((r, j) => `<li class="${j >= 4 ? "xr" : ""}"><span data-i18n="price.rows.${r.k}"></span>${val(r.v[i])}</li>`).join("")}</ul>
      <button class="pc-vm" type="button" aria-expanded="false"><span data-i18n="price.viewMore">View more</span>${icon("chev")}</button>
    </article>`).join("");
}
function setPackage(k) {
  pkg = PACKAGES.includes(k) ? k : "";
  $$("#pcards .pc").forEach(c => c.classList.toggle("on", c.dataset.pkg === (pkg || "business")));
  const sel = $("#c-pkg"); if (sel) sel.value = pkg;
  renderSummary();
}
function toggleRows(card) {
  const open = card.classList.toggle("open"), b = $(".pc-vm", card), s = $("span", b);
  b.setAttribute("aria-expanded", String(open)); s.dataset.i18n = open ? "price.viewLess" : "price.viewMore"; s.textContent = t(s.dataset.i18n);
}

/* ------------------------------ why VRM + FAQ ------------------------------ */
function buildWhy() {
  $("#wyGrid").innerHTML = WHY3.map((art, i) => `<article class="wy rv" style="--d:${(i % 3) * .08}s"><span class="wy-dots"><i></i><i></i><i></i></span><div class="wy-vis">${art(i)}</div><span class="wy-tag">${pad(i + 1)}</span><h3 data-i18n="why.items.${i}.t"></h3><p data-i18n="why.items.${i}.d"></p></article>`).join("");
}
function buildFaq() {
  $("#faqList").innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<div class="fq"><button type="button" id="fq-${i}" aria-expanded="false" aria-controls="fa-${i}"><span data-i18n="faq.items.${i}.q"></span>${icon("chev")}</button><div class="fa" id="fa-${i}" role="region" aria-labelledby="fq-${i}"><div><p data-i18n="faq.items.${i}.a"></p></div></div></div>`).join("");
}
function toggleFaq(btn) {
  const item = btn.closest(".fq"), open = !item.classList.contains("open");
  $$(".fq.open").forEach(o => { if (o !== item) { o.classList.remove("open"); $("button", o).setAttribute("aria-expanded", "false"); } });
  item.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); if (open) track("faq_open", { q: btn.id });
}

/* ------------------------------ work: horizontal gallery ------------------------------ */
let projFilter = "all";
const hgWrap = $("#hgWrap"), hgStick = $("#hgStick"), hgTrack = $("#hgTrack");
function buildWork() {
  $("#filters").innerHTML = ["all", ...CATS].map(c => `<button class="chip" type="button" data-filter="${c}" aria-pressed="${c === projFilter}" data-i18n="${c === "all" ? "work.all" : "work.cats." + c}"></button>`).join("");
  hgTrack.innerHTML = PROJECTS.map(p => `
    <article class="wc" data-pid="${p.id}" data-cat="${p.cat}">
      ${pvHTML(p)}
      <div class="wc-info"><div><h3 aria-label="${esc(p.name)}">${[...p.name].map((c, i) => `<span aria-hidden="true" style="--c:${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</h3>
        <div class="meta"><span data-i18n="work.cats.${p.cat}"></span><span class="cbadge" data-i18n="work.concept"></span></div><p class="wc-d" data-i18n="work.items.${p.id}"></p></div>
        <a class="go" href="#project-${p.id}" data-route="project-${p.id}" data-i18n-aria="work.view" aria-label="View">${icon("arrow")}</a></div>
    </article>`).join("");
  pvInit(hgTrack);
  $$(".wc", hgTrack).forEach(c => seenIO.observe(c));
}
function setFilter(f) {
  projFilter = f;
  $$("#filters .chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.filter === f)));
  $$(".wc", hgTrack).forEach(c => { c.hidden = !(f === "all" || c.dataset.cat === f); c.classList.remove("seen"); });
  requestAnimationFrame(() => $$(".wc:not([hidden])", hgTrack).forEach((c, i) => setTimeout(() => c.classList.add("seen"), 120 + i * 120)));
  track("filter_projects", { category: f });
}
function layoutGallery() { hgStick.classList.add("native"); }

/* ------------------------------ process ------------------------------ */
/* v26: VRM energy-flow timeline. Dark and still until ~30% of the section is visible, then plays once (~3.4s). */
const PROC_CHECK = '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="m2.4 6.4 2.5 2.5 4.7-5.2"/></svg>';
function buildProcess() {
  const el = $("#proc");
  $(".proc-line", el).innerHTML = '<span class="pl-f"></span><span class="pl-g"></span><span class="pl-p"></span>';
  el.insertAdjacentHTML("beforeend", Array.from({ length: 6 }, (_, i) => `<article class="ps"><span class="pnode" aria-hidden="true"><span class="rg"></span><span class="rg2"></span><span class="wv"></span><span class="core">${PROC_CHECK}</span></span><span class="n">${pad(i + 1)}</span><h3 data-i18n="proc.items.${i}.t"></h3><p data-i18n="proc.items.${i}.d"></p></article>`).join(""));
  el.classList.add("armed");   /* the dim "inactive" look is only applied once JS is running, so content stays readable without it */
  procFlowInit(el);
}
function procFlowInit(el) {
  const steps = $$(".ps", el), fill = $(".pl-f", el), pulse = $(".pl-p", el), mqH = matchMedia("(min-width:1000px)");
  let L = 0, state = 0;   /* 0 waiting, 1 playing, 2 done */
  const measure = () => {
    if (!el.offsetParent) return;
    const a = $(".pnode", steps[0]).getBoundingClientRect(), z = $(".pnode", steps[5]).getBoundingClientRect();
    L = mqH.matches ? z.left - a.left : z.top - a.top;
    if (L > 0) el.style.setProperty("--L", L.toFixed(1) + "px");
  };
  new ResizeObserver(measure).observe(el);
  let tok = 0;
  const reset = () => {
    tok++; state = 0;
    steps.forEach(s => s.classList.remove("on", "ck"));
    el.classList.remove("run", "done");
    fill.style.transform = ""; pulse.style.transform = ""; pulse.style.opacity = "";
  };
  const finish = () => {
    steps.forEach(s => s.classList.add("on", "ck"));
    fill.style.transform = mqH.matches ? "scaleX(1)" : "scaleY(1)";
    el.classList.add("run", "done"); pulse.style.opacity = "0"; state = 2;
  };
  const play = () => {
    if (state) return; state = 1; measure();
    if (reduceMotion()) { finish(); return; }
    const my = ++tok, H = mqH.matches, DUR = 2900, on = [];
    setTimeout(() => {
      if (my !== tok) return;
      el.classList.add("run"); measure();
      const t0 = performance.now();
      const tick = now => {
        if (my !== tok) return;
        const x = Math.min(1, (now - t0) / DUR), p = .5 - .5 * Math.cos(Math.PI * x);
        fill.style.transform = H ? `scaleX(${p.toFixed(4)})` : `scaleY(${p.toFixed(4)})`;
        pulse.style.transform = H ? `translate3d(${(p * L).toFixed(1)}px,0,0)` : `translate3d(0,${(p * L).toFixed(1)}px,0)`;
        steps.forEach((s, i) => { if (!on[i] && p >= i / 5 - .002) { on[i] = 1; s.classList.add("on"); if (i) steps[i - 1].classList.add("ck"); } });
        if (x < 1) requestAnimationFrame(tick);
        else setTimeout(() => { if (my !== tok) return; steps[5].classList.add("ck"); el.classList.add("done"); pulse.style.opacity = "0"; state = 2; }, 420);
      };
      requestAnimationFrame(tick);
    }, 250);
  };
  /* replays on every entry: starts at ~30% visible, resets once the section has left the screen (or the page is hidden) */
  const sec = $("#process");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio >= .29) play();
    else if (!e.isIntersecting || e.intersectionRatio === 0) reset();
  }), { threshold: [0, .3, .6, 1] });
  io.observe(sec);
}

/* ------------------------------ configurator (step-by-step) ------------------------------ */
const cfgDefault = () => ({ type: null, pages: null, design: [], features: [], ecom: false, multi: false, langs: [], anim: null, integ: [], maint: null, budget: null, date: "", flexible: false,
  /* v-svc8 */ event: null, evdate: "", ifeat: [], prof: "", cvfmt: null });
/* v-svc8: invitations and CVs are not websites — they skip the website-only questions */
const SVC_KINDS = ["invite", "cv"];
const cfgKind = () => SVC_KINDS.includes(cfgState.type) ? cfgState.type : "site";
const MULTI_G = ["design", "features", "integ", "langs", "ifeat"];
function cfgPick(v) { if (!CFG.type.includes(v)) return; cfgState.type = v; try { syncConfigUI(); } catch (e) { /* configurator not built yet */ } }
let cfgState = cfgDefault(), step = 0, cfgDone = false;
const TICONS = {
  landing: '<svg viewBox="0 0 100 52"><rect class="ts" x="30" y="4" width="40" height="44" rx="5"/><path class="ts" d="M38 14h24M38 22h16"/><rect class="ts" x="38" y="32" width="24" height="9" rx="4.5"/></svg>',
  business: '<svg viewBox="0 0 100 52"><rect class="ts" x="8" y="8" width="38" height="36" rx="5"/><rect class="ts" x="54" y="8" width="38" height="36" rx="5"/><path class="ts" d="M16 18h22M16 26h14M62 18h22M62 26h14"/></svg>',
  ecom: '<svg viewBox="0 0 100 52"><path class="ts" d="M28 14h40l-5 24H33zM38 14v-3a10 10 0 0 1 20 0v3"/><circle class="ts" cx="38" cy="44" r="2.5"/><circle class="ts" cx="58" cy="44" r="2.5"/></svg>',
  custom: '<svg viewBox="0 0 100 52"><circle class="ts" cx="50" cy="26" r="9"/><circle class="ts" cx="18" cy="12" r="5"/><circle class="ts" cx="82" cy="12" r="5"/><circle class="ts" cx="18" cy="42" r="5"/><circle class="ts" cx="82" cy="42" r="5"/><path class="ts" d="M23 14l19 8M77 14l-19 8M23 40l19-8M77 40l-19-8"/></svg>',
  invite: '<svg viewBox="0 0 100 52"><rect class="ts" x="28" y="12" width="44" height="32" rx="4"/><path class="ts" d="m28 14 22 16 22-16"/><rect class="ts" x="36" y="4" width="28" height="16" rx="2"/></svg>',
  cv: '<svg viewBox="0 0 100 52"><rect class="ts" x="32" y="4" width="36" height="44" rx="4"/><circle class="ts" cx="43" cy="15" r="4.5"/><path class="ts" d="M52 13h10M52 18h6M39 28h22M39 34h16M39 40h20"/></svg>'
};
/* v5: one-screen inquiry form — texts (kept here so the dictionaries above stay untouched) */
(function () {
  const X = {
    hy: { cfg: { eyebrow: "ՀԱՅՏ", lead: "Ընտրեք, թե ինչ եք ուզում, թողեք անունն ու հեռախոսը կամ էլ. փոստը. մենք կկապվենք 24 ժամվա ընթացքում։", submit: "Ուղարկել հայտը" }, groups: { what: "Ի՞նչ եք ուզում ստեղծել" },
      form: { contact: "Հեռախոս կամ էլ. փոստ", contactPh: "+374 XX XXX XXX կամ name@mail.com", note: "Մի քանի բառ նախագծի մասին", name1: "Անուն", reqNote: "պարտադիր դաշտեր", errContact: "Գրեք հեռախոսահամար կամ էլ. փոստ", errContactBad: "Ստուգեք հեռախոսահամարը կամ էլ. փոստը" } },
    en: { cfg: { eyebrow: "REQUEST", lead: "Pick what you need and leave your name and phone or email — we will get back to you within 24 hours.", submit: "Send request" }, groups: { what: "What would you like to create?" },
      form: { contact: "Phone or email", contactPh: "+374 XX XXX XXX or name@mail.com", note: "A few words about the project", name1: "Name", reqNote: "required fields", errContact: "Enter a phone number or an email", errContactBad: "Check the phone number or email" } },
    ru: { cfg: { eyebrow: "ЗАЯВКА", lead: "Выберите, что вам нужно, и оставьте имя и телефон или почту — мы свяжемся с вами в течение 24 часов.", submit: "Отправить заявку" }, groups: { what: "Что вы хотите создать?" },
      form: { contact: "Телефон или эл. почта", contactPh: "+374 XX XXX XXX или name@mail.com", note: "Пара слов о проекте", name1: "Имя", reqNote: "обязательные поля", errContact: "Укажите телефон или эл. почту", errContactBad: "Проверьте телефон или эл. почту" } }
  };
  Object.keys(X).forEach(l => { const L = I18N[l]; if (!L) return; Object.assign(L.cfg, X[l].cfg); L.cfg.groups = Object.assign({}, L.cfg.groups, X[l].groups); L.form = Object.assign({}, L.form, X[l].form); });
})();
const PHONE_OK = v => v.replace(/\D/g, "").length >= 8 && /^[+\d\s()\-]{8,24}$/.test(v);
function buildConfigurator() {
  const opt = (g, v) => `<button class="opt" type="button" data-g="${g}" data-v="${v}" aria-pressed="false" data-i18n="cfg.opts.${g}.${v}"></button>`;
  const grp = (g, n, body, only) => `<div class="grp"${only ? ` data-only="${only}"` : ""} data-g-wrap="${g}"><h4><span data-i18n="cfg.groups.${g}"></span><em>${n}</em></h4>${body}</div>`;
  const sw = (g, key) => `<button class="sw" type="button" data-sw="${g}" aria-pressed="false"><span class="tr"></span><span data-i18n="cfg.${key}"></span></button>`;
  const typeGrp = `<div class="grp" data-g-wrap="type"><h4><span data-i18n="cfg.groups.what"></span></h4><div class="tcards">${CFG.type.map(v => `<button class="tcard" type="button" data-g="type" data-v="${v}" aria-pressed="false">${TICONS[v]}<span data-i18n="cfg.opts.type.${v}"></span></button>`).join("")}</div></div>`;
  const old = [
    grp("type", "01", `<div class="tcards">${CFG.type.map(v => `<button class="tcard" type="button" data-g="type" data-v="${v}" aria-pressed="false">${TICONS[v]}<span data-i18n="cfg.opts.type.${v}"></span></button>`).join("")}</div>`) +
    grp("pages", "02", `<div class="opts">${CFG.pages.map(v => opt("pages", v)).join("")}</div>`, "site") +
    grp("event", "02", `<div class="opts">${CFG.event.map(v => opt("event", v)).join("")}</div>`, "invite") +
    grp("evdate", "03", `<div class="opts"><input class="date" id="cfgEvDate" type="date" aria-labelledby="cfgEvLbl"></div><span id="cfgEvLbl" class="sr" data-i18n="cfg.groups.evdate"></span>`, "invite") +
    grp("prof", "02", `<div class="opts"><input class="date cfg-txt" id="cfgProf" type="text" maxlength="120" autocomplete="organization-title" aria-labelledby="cfgProfLbl"></div><span id="cfgProfLbl" class="sr" data-i18n="cfg.groups.prof"></span>`, "cv") +
    grp("cvfmt", "03", `<div class="opts">${CFG.cvfmt.map(v => opt("cvfmt", v)).join("")}</div>`, "cv") +
    grp("design", "03", `<div class="opts">${CFG.design.map(v => opt("design", v)).join("")}</div>`),
    grp("features", "01", `<div class="opts">${CFG.features.map(v => opt("features", v)).join("")}</div>`, "site") +
    grp("ifeat", "01", `<div class="opts">${CFG.ifeat.map(v => opt("ifeat", v)).join("")}</div>`, "invite") +
    grp("ecom", "02", `<div class="opts">${sw("ecom", "ecomLabel")}</div>`, "site") +
    grp("multi", "03", `<div class="opts">${sw("multi", "multiLabel")}</div><div class="opts sub" id="langSub">${CFG.langs.map(v => opt("langs", v)).join("")}</div>`) +
    grp("anim", "04", `<div class="opts">${CFG.anim.map(v => opt("anim", v)).join("")}</div>`, "site") +
    grp("integ", "05", `<div class="opts">${CFG.integ.map(v => opt("integ", v)).join("")}</div>`, "site"),
    grp("maint", "01", `<div class="opts">${CFG.maint.map(v => opt("maint", v)).join("")}</div>`, "site") +
    grp("budget", "02", `<div class="opts">${CFG.budget.map(v => opt("budget", v)).join("")}</div>`) +
    grp("launch", "03", `<div class="opts"><input class="date" id="cfgDate" type="date" aria-labelledby="cfgDateLbl"><button class="opt" type="button" data-flex="1" aria-pressed="false" data-i18n="cfg.flexible"></button></div><span id="cfgDateLbl" class="sr" data-i18n="cfg.groups.launch"></span>`),
    ""
  ];
  const panels = [typeGrp +
    `<p class="req-note"><b class="req" aria-hidden="true">*</b> <span data-i18n="form.reqNote"></span></p><div class="frm">
      <div class="fld" data-f="name"><label for="c-name"><span data-i18n="form.name1"></span><b class="req" aria-hidden="true">*</b></label><input id="c-name" name="name" required aria-required="true" autocomplete="name" maxlength="120"><div class="msg" role="alert"></div></div>
      <div class="fld" data-f="contact"><label for="c-contact"><span data-i18n="form.contact"></span><b class="req" aria-hidden="true">*</b></label><input id="c-contact" name="contact" required aria-required="true" type="text" autocomplete="tel" maxlength="160" data-i18n-ph="form.contactPh"><div class="msg" role="alert"></div></div>
      <input type="hidden" name="email"><input type="hidden" name="phone"><input type="hidden" name="company"><select id="c-pkg" name="pkg" hidden aria-hidden="true" tabindex="-1"></select>
      <div class="fld full" data-f="message"><label for="c-msg"><span data-i18n="form.note"></span><i data-i18n="form.optional"></i></label><textarea id="c-msg" name="message" maxlength="3000" rows="3"></textarea><div class="msg" role="alert"></div></div>
      <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="fld full" data-f="consent"><label class="chk"><input type="checkbox" id="c-consent" name="consent" required aria-required="true"><span class="bx">${icon("check")}</span><span><b class="req" aria-hidden="true">*</b> <span data-i18n="form.consent"></span> <a href="#privacy" data-route="privacy" data-i18n="form.privacy"></a><span data-i18n="form.end"></span></span></label><div class="msg" role="alert"></div></div>
      <div class="full ts-box" data-ts></div>
      <div class="full alert" id="cfgErr" role="alert"></div></div>`,
    old.join("")];
  $("#cfgMain").innerHTML = `<div id="cfgBody"><div class="steps" id="steps">${[0, 1, 2, 3].map(i => `<div class="stp" data-s="${i}"><b>${i + 1}</b><span id="stpl-${i}" data-i18n="cfg.steps.${i}"></span></div>`).join("")}</div>
    <form id="cfgForm" class="one" novalidate>${panels.map((p, i) => `<div class="sp" data-sp="${i}" tabindex="-1"${i ? " hidden" : ""} role="group" aria-labelledby="stpl-0">${p}</div>`).join("")}
      <p class="stepmsg" id="stepMsg" role="alert"></p>
      <div class="cfg-nav"><button class="btn btn-ghost" type="button" id="cfgBack"><span data-i18n="cfg.back"></span></button><span class="cnt" id="cfgCnt" aria-live="polite"></span><button class="btn btn-primary glow" type="button" id="cfgNext"><span id="cfgNextTxt" data-i18n="cfg.next"></span>${icon("arrow", "ic ic-arrow")}</button></div>
    </form></div>
    <div class="ok" id="cfgOk" tabindex="-1" role="status"><div class="tick">${icon("check")}</div><h3 data-i18n="form.okTitle"></h3><p class="mut" id="okText"></p><p class="ref" id="okRef"></p><p class="mut" id="okDemo"></p><button class="btn btn-ghost" id="cfgAgain" type="button"><span data-i18n="form.again"></span></button></div>`;
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $("#cfgDate").min = today.toISOString().slice(0, 10);
  $("#cfgForm").addEventListener("submit", onSubmit);
  $("#cfgEvDate").min = today.toISOString().slice(0, 10);
  $("#cfgEvDate").addEventListener("change", e => { cfgState.evdate = e.target.value; renderSummary(); });
  $("#cfgProf").addEventListener("input", e => { cfgState.prof = e.target.value.trim(); renderSummary(); });
  showStep(0, false);
}
function buildPkgSelect() {
  const s = $("#c-pkg"); if (!s) return;
  s.innerHTML = `<option value="">${esc(t("form.pkgNone"))}</option>` + PACKAGES.map(k => `<option value="${k}">${esc(t("price.pkgs." + k + ".n") + " — " + t("price.pkgs." + k + ".tag"))}</option>`).join("");
  s.value = pkg;
}
const cfgLabel = (g, v) => t("cfg.opts." + g + "." + v);
const CFG_KEEP = ["type", "design", "multi", "budget", "launch"];
function cfgRows() {
  const s = cfgState, none = t("cfg.sum.none"), yn = b => t("cfg.sum." + (b ? "yes" : "no")), list = (g, a) => a.length ? a.map(v => cfgLabel(g, v)).join(", ") : none;
  return [["type", s.type ? cfgLabel("type", s.type) : none], ["pages", s.pages ? cfgLabel("pages", s.pages) : none], ["design", list("design", s.design)], ["features", list("features", s.features)], ["ecom", yn(s.ecom)],
    ["multi", s.multi ? (s.langs.length ? list("langs", s.langs) : yn(true)) : yn(false)], ["anim", s.anim ? cfgLabel("anim", s.anim) : none], ["integ", list("integ", s.integ)],
    ["maint", s.maint ? cfgLabel("maint", s.maint) : none], ["budget", s.budget ? cfgLabel("budget", s.budget) : none], ["launch", s.flexible ? t("cfg.flexible") : (s.date || none)]].filter(([g]) => cfgKind() === "site" || CFG_KEEP.includes(g))
    .concat(cfgKind() === "invite" ? [["event", s.event ? cfgLabel("event", s.event) : none], ["evdate", s.evdate || none], ["ifeat", list("ifeat", s.ifeat)]] : cfgKind() === "cv" ? [["prof", s.prof || none], ["cvfmt", s.cvfmt ? cfgLabel("cvfmt", s.cvfmt) : none]] : [])
    .map(([g, v]) => [t("cfg.groups." + g), v]);
}
const cfgProgress = () => [cfgState.type, cfgKind() === "site" ? cfgState.pages : cfgState.type, cfgState.budget].filter(Boolean).length / 3;
function renderSummary() {
  const cp = cfgProgress();
  $("#cfgSum").innerHTML = `<h4>${esc(t("cfg.sum.title"))}</h4><div class="prog" role="progressbar" aria-label="${esc(t("cfg.sum.title"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(cp * 100)}" style="--cp:${cp}"><i></i></div>
    <p class="mut" style="font-size:13px">${esc(cp === 1 ? t("cfg.sum.complete") : t("cfg.sum.req"))}</p>
    <dl>${[[t("cfg.sum.pkg"), pkg ? t("price.pkgs." + pkg + ".n") : t("cfg.sum.none")], ...cfgRows(), ...(projectRef ? [["Ref", (PROJECTS.find(p => p.id === projectRef) || {}).name]] : [])].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <button class="link-btn" type="button" id="cfgReset">${esc(t("cfg.sum.reset"))}</button>`;
}
function syncConfigUI() {
  const s = cfgState;
  $$("#cfgForm [data-g]").forEach(b => { const g = b.dataset.g, v = b.dataset.v; b.setAttribute("aria-pressed", String(MULTI_G.includes(g) ? s[g].includes(v) : s[g] === v)); });
  $("#cfgForm").dataset.kind = cfgKind();
  $$("#cfgForm .sp").forEach(sp => { let n = 0; $$(".grp", sp).forEach(g => { const on = !g.dataset.only || g.dataset.only === cfgKind(); const em = $("h4 em", g); if (on && em) em.textContent = pad(++n); }); }); $("#cfgEvDate").value = s.evdate; if ($("#cfgProf").value.trim() !== s.prof) $("#cfgProf").value = s.prof;
  $$("#cfgForm .sw").forEach(b => b.setAttribute("aria-pressed", String(!!s[b.dataset.sw])));
  $("#langSub").classList.toggle("open", s.multi);
  $("[data-flex]").setAttribute("aria-pressed", String(s.flexible)); $("#cfgDate").value = s.date;
  renderSummary();
  if (cfgProgress() === 1 && !cfgDone) { cfgDone = true; track("configurator_complete", { type: s.type, pages: s.pages, budget: s.budget }); }
}
function onCfgClick(e) {
  const o = e.target.closest("[data-g]"), sw = e.target.closest(".sw"), fl = e.target.closest("[data-flex]"), s = cfgState;
  if (o) { const g = o.dataset.g, v = o.dataset.v; if (MULTI_G.includes(g)) { const a = s[g]; a.includes(v) ? a.splice(a.indexOf(v), 1) : a.push(v); } else s[g] = s[g] === v ? null : v; }
  else if (sw) { s[sw.dataset.sw] = !s[sw.dataset.sw]; if (sw.dataset.sw === "multi" && !s.multi) s.langs = []; }
  else if (fl) { s.flexible = !s.flexible; if (s.flexible) s.date = ""; }
  else return;
  $("#stepMsg").textContent = ""; syncConfigUI();
}
function showStep(n, anim = true) {
  step = 0;
  $$("#cfgForm .sp").forEach(p => p.classList.toggle("on", +p.dataset.sp === step));
  $$("#steps .stp").forEach(p => { const i = +p.dataset.s; p.classList.toggle("on", i === step); p.classList.toggle("done", i < step); });
  $("#steps").style.setProperty("--sp", step / 3);
  $("#cfgBack").style.visibility = step === 0 ? "hidden" : "visible";
  const last = true; $("#cfgNextTxt").dataset.i18n = last ? "cfg.submit" : "cfg.next"; $("#cfgNextTxt").textContent = t(last ? "cfg.submit" : "cfg.next");
  $("#cfgCnt").textContent = t("cfg.stepOf").replace("{n}", step + 1).replace("{total}", 4);
  $$("#steps .stp").forEach(p => { if (+p.dataset.s === step) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current"); });
  $("#stepMsg").textContent = ""; syncConfigUI(); buildPkgSelect();
  /* keyboard/screen-reader users: move focus to the new step (Back button disappears on step 1, which used to drop focus) */
  const ae = document.activeElement; if (anim && ae && (ae.id === "cfgNext" || ae.id === "cfgBack" || ae === document.body)) { const sp = $(`#cfgForm .sp[data-sp="${step}"]`); if (sp) sp.focus({ preventScroll: true }); }
  if (anim) track("configurator_step", { step: step + 1 });
}
function stepValid() {
  const s = cfgState;
  return true;   /* v5: nothing is required before the contact fields */
}

/* ------------------------------ lead submission ------------------------------ */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const genRef = () => "VRM-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
function validate(f, withConsent = true) {
  const v = n => f.elements[n].value.trim(), e = {};
  if (f.id === "cfgForm") {
    if (!v("name")) e.name = t("form.errName");
    const c = v("contact");
    if (!c) e.contact = t("form.errContact"); else if (c.includes("@") ? !EMAIL_RE.test(c) : !PHONE_OK(c)) e.contact = t("form.errContactBad");
    f.elements.email.value = c.includes("@") ? c : ""; f.elements.phone.value = c.includes("@") ? "" : c;
    if (withConsent && !f.elements.consent.checked) e.consent = t("form.errConsent");
    return e;
  }
  if (!v("name")) e.name = t("form.errName");
  if (!v("email")) e.email = t("form.errEmail"); else if (!EMAIL_RE.test(v("email"))) e.email = t("form.errEmailBad");
  if (v("message").length < 10) e.message = t("form.errMsg");
  if (withConsent && !f.elements.consent.checked) e.consent = t("form.errConsent");
  return e;
}
function showErrors(root, errs) {
  $$(".fld[data-f]", root).forEach(w => { const k = w.dataset.f, m = errs[k]; w.classList.toggle("err", !!m); $(".msg", w).textContent = m || ""; const inp = $("input,textarea", w); if (inp) inp.setAttribute("aria-invalid", String(!!m)); });
}
class LeadError extends Error { constructor(kind, status) { super(kind); this.kind = kind; this.status = status; } }
/* human-readable text version of a lead, so the e-mail you receive is easy to read (form services show it as a field) */
function leadSummary(p) {
  const L = [`${p.kind === "contact" ? "Quick message" : p.kind === "chat" ? "Chat message" : "Project inquiry"} — ${p.name} <${p.email}>`];
  if (p.phone) L.push("Phone: " + p.phone); if (p.company) L.push("Company: " + p.company);
  if (p.package) L.push("Package: " + p.package); if (p.project_ref) L.push("Reference project: " + p.project_ref);
  if (p.config) cfgRows().forEach(([k, v]) => L.push(k + ": " + v));
  L.push("Language: " + p.language, "", p.message);
  if (p.chat_questions && p.chat_questions.length) L.push("", "Questions asked in the chat:", ...p.chat_questions.map(q => "- " + q));
  return L.join("\n");
}
function leadBody(payload) {
  const b = Object.assign({}, payload, { summary: leadSummary(payload) });
  if (CONFIG.leadProvider === "formspree") { b._subject = `VRM: ${payload.kind === "contact" ? "message" : "inquiry"} from ${payload.name}`; b._replyto = payload.email; if (b.config) b.config = JSON.stringify(b.config); }
  return b;
}
async function submitLead(payload) {
  if (CONFIG.leadEndpoint) {
    if (navigator.onLine === false) throw new LeadError("offline");
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), CONFIG.leadTimeoutMs || 12000);
    let res;
    try { res = await fetch(CONFIG.leadEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(leadBody(payload)), signal: ctrl.signal }); }
    catch (e) { throw new LeadError(e && e.name === "AbortError" ? "timeout" : (navigator.onLine === false ? "offline" : "server")); }
    finally { clearTimeout(to); }
    const j = await res.json().catch(() => ({}));
    if (res.status === 429) throw new LeadError("rate", 429);
    if (res.status === 400 || res.status === 422) throw new LeadError(j && j.error === "captcha" ? "captcha" : "invalid", res.status);
    if (!res.ok || j.ok === false) throw new LeadError("server", res.status);
    return { ok: true, id: j.id || genRef(), demo: false };
  }
  console.warn("[VRM] PREVIEW MODE: CONFIG.leadEndpoint is empty — the inquiry was NOT sent anywhere.");
  try { const k = CONFIG.storage.leads, a = JSON.parse(store.get(k) || "[]"); a.push(payload); store.set(k, JSON.stringify(a.slice(-20))); } catch (e) { /* ignore */ }
  await sleep(750); return { ok: true, id: genRef(), demo: true };   /* preview mode: nothing is sent anywhere */
}
function showSendError(el, kind) {
  const map = { offline: "errOffline", timeout: "errTimeout", rate: "errRate", invalid: "errInvalid", captcha: "errCaptcha", server: "errServer" };
  const msg = t("form." + (map[kind] || "errSend")) || t("form.errSend"), mail = CONFIG.contact.email;
  el.innerHTML = esc(msg) + (mail && kind !== "captcha" ? ` ${esc(t("form.errAlt"))} <a href="mailto:${esc(mail)}">${esc(mail)}</a>` : "");
  el.classList.add("show");
}
/* ---- spam protection: honeypot (website field) + minimum fill time + rate limit + optional Turnstile ---- */
const MIN_FILL_MS = 2500;   /* GUESS: a human cannot fill name+email+message faster than this */
const formShownAt = { cfg: Date.now(), dlg: 0 };
const isBot = (f, key) => !!f.elements.website.value || Date.now() - formShownAt[key] < MIN_FILL_MS;
const TS = { loading: null, ids: new Map() };
function loadTurnstile() {
  if (!CONFIG.turnstileSiteKey) return Promise.resolve(null);
  if (!TS.loading) TS.loading = new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; sc.async = true; sc.onload = () => ok(window.turnstile); sc.onerror = no; document.head.appendChild(sc); }).catch(() => null);
  return TS.loading;
}
function mountTurnstile(form) {
  if (!CONFIG.turnstileSiteKey || !form) return; const box = $("[data-ts]", form); if (!box || TS.ids.has(form.id)) return;
  TS.ids.set(form.id, null);
  loadTurnstile().then(ts => { if (!ts) { TS.ids.delete(form.id); return; } TS.ids.set(form.id, ts.render(box, { sitekey: CONFIG.turnstileSiteKey, theme: "dark", language: lang === "hy" ? "auto" : lang })); });
}
function turnstileToken(form) { const id = TS.ids.get(form.id); return id != null && window.turnstile ? window.turnstile.getResponse(id) : ""; }
function turnstileReset(form) { const id = TS.ids.get(form.id); if (id != null && window.turnstile) try { window.turnstile.reset(id); } catch (e) { /* ignore */ } }
document.addEventListener("focusin", e => { const f = e.target.closest && e.target.closest("#cfgForm,#dlgForm"); if (f) mountTurnstile(f); });
let lastSubmit = 0;
async function onSubmit(ev) {
  ev.preventDefault();
  const f = $("#cfgForm");
  const errs = validate(f); showErrors(f, errs); $("#cfgErr").classList.remove("show");
  const first = Object.keys(errs)[0];
  if (first) { const w = $(`.fld[data-f="${first}"]`, f); (w.querySelector("input,textarea") || w).focus(); return; }
  if (isBot(f, "cfg")) { showOk({ id: genRef(), demo: false }); return; }   /* silent fake success for bots */
  if (Date.now() - lastSubmit < 8000) { showSendError($("#cfgErr"), "rate"); return; }
  const tsTok = turnstileToken(f); if (CONFIG.turnstileSiteKey && !tsTok) { showSendError($("#cfgErr"), "captcha"); return; }
  const btn = $("#cfgNext"), txt = $("#cfgNextTxt");
  btn.disabled = true; txt.textContent = t("form.sending"); btn.insertAdjacentHTML("afterbegin", '<span class="spinner" aria-hidden="true"></span>');
  const s = cfgState, payload = {
    kind: "configurator", name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), phone: f.elements.phone.value.trim(), company: f.elements.company.value.trim(),
    message: f.elements.message.value.trim(), package: f.elements.pkg.value || null, project_ref: projectRef || null,
    config: { type: s.type, pages: s.pages, design: s.design, features: s.features, ecommerce: s.ecom, multilingual: s.multi, languages: s.langs, animations: s.anim, integrations: s.integ, maintenance: s.maint, budget: s.budget, launch_date: s.date || null, launch_flexible: s.flexible,
      event_type: s.event, event_date: s.evdate || null, invite_features: s.ifeat, profession: s.prof || null, cv_format: s.cvfmt },
    language: lang, consent: true, source: "website-v2", page: location.href.split("#")[0], submitted_at: new Date().toISOString()
  };
  if (tsTok) payload["cf-turnstile-response"] = tsTok;
  try { const r = await submitLead(payload); lastSubmit = Date.now(); track("form_submit", { form: "configurator", package: payload.package || "none", language: lang }); showOk(r); }
  catch (err) { showSendError($("#cfgErr"), err && err.kind); track("form_error", { form: "configurator", reason: (err && err.kind) || "unknown" }); }
  finally { turnstileReset(f); btn.disabled = false; txt.textContent = t("cfg.submit"); const sp = $(".spinner", btn); if (sp) sp.remove(); }
}
function showOk(r) {
  $("#okText").textContent = t("form.okText"); $("#okRef").textContent = t("form.ref") + ": " + r.id; $("#okDemo").textContent = r.demo ? t("form.demo") : "";
  $("#cfgBody").hidden = true; const ok = $("#cfgOk"); ok.classList.add("show"); ok.focus();
  $("#cfgForm").reset(); cfgState = cfgDefault(); cfgDone = false; projectRef = ""; setPackage(""); showStep(0, false);
}
function resetConfigurator() { $("#cfgOk").classList.remove("show"); $("#cfgBody").hidden = false; showStep(0, false); }

/* ---- quick contact dialog ---- */
let dlgOpener = null, lastDlgSubmit = 0;
function openDlg() { dlgOpener = document.activeElement; formShownAt.dlg = Date.now(); $("#dlgErr").classList.remove("show"); const d = $("#contactDlg"); $("#dlgBody").hidden = false; $("#dlgOk").classList.remove("show"); showErrors($("#dlgForm"), {}); try { d.showModal(); } catch (e) { d.setAttribute("open", ""); } setTimeout(() => $("#d-name").focus(), 50); track("cta_click", { label: "contact_dialog" }); }
function closeDlg() { const d = $("#contactDlg"); try { d.close(); } catch (e) { d.removeAttribute("open"); } }
$("#contactDlg").addEventListener("close", () => { if (dlgOpener && document.contains(dlgOpener)) dlgOpener.focus(); dlgOpener = null; });
async function onDlgSubmit(ev) {
  ev.preventDefault(); const f = $("#dlgForm"), errs = validate(f); showErrors(f, errs); $("#dlgErr").classList.remove("show");
  const first = Object.keys(errs)[0]; if (first) { const w = $(`.fld[data-f="${first}"]`, f); (w.querySelector("input,textarea") || w).focus(); return; }
  if (isBot(f, "dlg")) { $("#dlgBody").hidden = true; $("#dlgOkTxt").textContent = t("dlg.okText"); $("#dlgOk").classList.add("show"); f.reset(); return; }
  if (Date.now() - lastDlgSubmit < 8000) { showSendError($("#dlgErr"), "rate"); return; }
  const tsTok = turnstileToken(f); if (CONFIG.turnstileSiteKey && !tsTok) { showSendError($("#dlgErr"), "captcha"); return; }
  const btn = $("#dlgBtn"), txt = $("#dlgBtnTxt"); btn.disabled = true; txt.textContent = t("form.sending");
  try {
    const p = { kind: "contact", name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), message: f.elements.message.value.trim(), language: lang, consent: true, source: "website-v2", page: location.href.split("#")[0], submitted_at: new Date().toISOString() };
    if (tsTok) p["cf-turnstile-response"] = tsTok;
    const r = await submitLead(p); lastDlgSubmit = Date.now();
    track("form_submit", { form: "contact", language: lang });
    $("#dlgBody").hidden = true; $("#dlgOkTxt").textContent = t("dlg.okText") + (r.demo ? " " + t("form.demo") : ""); const ok = $("#dlgOk"); ok.classList.add("show"); ok.focus(); f.reset();
  } catch (err) { showSendError($("#dlgErr"), err && err.kind); track("form_error", { form: "contact", reason: (err && err.kind) || "unknown" }); }
  finally { turnstileReset(f); btn.disabled = false; txt.textContent = t("dlg.send"); }
}

/* ------------------------------ footer ------------------------------ */
function fmtPhone(p) { const d = String(p || "").replace(/\D/g, ""); return d.length === 11 && d.startsWith("374") ? `+374 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : String(p || ""); }
function buildFooter() {
  const li = (txt, attrs) => `<li><a ${attrs}>${esc(txt)}</a></li>`;
  $("#footNav").innerHTML = [["home", "home"], ["services", "services"], ["work", "work"], ["process", "process"], ["pricing", "pricing"], ["free", "free"], ["about", "about"]].map(([id, k]) => li(t("nav." + k), `href="#${id}" data-route="${id}"`)).join("");
  $("#footSvc").innerHTML = SERVICES.map((s, i) => li(t("svc.items." + i + ".t"), `href="#service-${s.id}" data-route="service-${s.id}"`)).join("");
  const c = CONFIG.contact, soon = `<span class="ph-v">${esc(t("foot.pending"))}</span>`;
  $("#footContact").innerHTML =
    `<li><span class="lbl">${esc(t("foot.email"))}</span> · ${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : soon}</li>` +
    (c.whatsapp || c.phone ? `<li><span class="lbl">WhatsApp</span> · <a href="https://wa.me/${esc(String(c.whatsapp || c.phone).replace(/\D/g, ""))}" target="_blank" rel="noopener noreferrer" data-track="cta_click" data-track-label="whatsapp_footer">${esc(fmtPhone(c.phone || c.whatsapp))}</a></li>` : "") +
    `<li><span class="lbl">Instagram</span> · <a href="${esc(c.instagram)}" target="_blank" rel="noopener noreferrer" data-track="cta_click" data-track-label="instagram">${esc(c.instagramHandle)}</a></li>` +
    (c.linkedin ? `<li><span class="lbl">LinkedIn</span> · <a href="${esc(c.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>` : "") +
    `<li><button class="lk" type="button" id="openMsg">${esc(t("foot.msg"))}</button></li>`;
}

/* ------------------------------ i18n ------------------------------ */
function applyI18n(root = document) {
  $$("[data-i18n]", root).forEach(el => { const v = t(el.dataset.i18n); if (typeof v === "string" && el.textContent !== v) el.textContent = v; });   /* unchanged text is not repainted */
  $$("[data-i18n-aria]", root).forEach(el => { const v = t(el.dataset.i18nAria); if (typeof v === "string") el.setAttribute("aria-label", v); });
  $$("[data-i18n-words]", root).forEach(el => { const a = t(el.dataset.i18nWords); if (Array.isArray(a)) { let n = 0; el.innerHTML = a.map(l => `<span class="hl">${l.split(" ").map(w => `<span class="w" style="--i:${n++}">${esc(w)}</span>`).join(" ")}</span>`).join(""); } });
  $$("[data-i18n-lines]", root).forEach(el => { const a = t(el.dataset.i18nLines); if (Array.isArray(a)) { const h = a.map((l, i) => `<span class="ln" style="--i:${i}"><span>${esc(l)}</span></span>`).join(""); if (el.innerHTML !== h) el.innerHTML = h; } });
}
function setLang(l, { write = true, announce = false } = {}) {
  if (!CONFIG.langs.includes(l)) l = CONFIG.defaultLang;
  lang = l; document.documentElement.lang = l; applyI18n();
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
  const m = t("meta"); $('meta[name="description"]').setAttribute("content", m.desc); $('meta[property="og:title"]').setAttribute("content", m.title); $('meta[property="og:description"]').setAttribute("content", m.desc);
  buildFooter(); buildPkgSelect(); renderSummary(); setBurgerLabel(); renderCalc();
  if ($("#cfgNextTxt")) { $("#cfgCnt").textContent = t("cfg.stepOf").replace("{n}", step + 1).replace("{total}", 4); $("#cfgNextTxt").textContent = t("cfg.submit"); } $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  if (!isPage(route.name)) renderRoute(); else { document.title = pageTitle(route.name); updateHead(m.desc); }
  store.set(CONFIG.storage.lang, l); if (write) writeHash(true); syncLangQuery(); fixLinks(document); if (announce) track("language_change", { language: l });
}

/* ------------------------------ SEO head sync (v2) ------------------------------ */
const OG_LOCALE = { hy: "hy_AM", en: "en_US", ru: "ru_RU" };
const absUrl = p => CONFIG.baseUrl.replace(/\/+$/, "") + (p.startsWith("/") ? p : "/" + p);
const langUrl = l => absUrl(pathFor(route.name, route.slug)) + (l === CONFIG.defaultLang ? "" : "?lang=" + l);
function setHeadLink(sel, attrs) { let el = $(sel); if (!el) { el = document.createElement("link"); document.head.appendChild(el); } Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); }
function setMeta(attr, key, val) { let el = $(`meta[${attr}="${key}"]`); if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); } el.setAttribute("content", val); }
/* v4: every page has a real URL (/services, /service/web, /privacy …); worker.js serves index.html for those paths.
   Canonical/hreflang point to the page URL. Old hash links (#services, #service-web-en) still work and are rewritten to the path. */
function updateHead(desc) {
  const url = langUrl(lang);
  setHeadLink('link[rel="canonical"]', { rel: "canonical", href: url });
  CONFIG.langs.concat("x-default").forEach(l => setHeadLink(`link[rel="alternate"][hreflang="${l}"]`, { rel: "alternate", hreflang: l, href: langUrl(l === "x-default" ? CONFIG.defaultLang : l) }));
  setMeta("property", "og:url", url); setMeta("property", "og:locale", OG_LOCALE[lang] || "hy_AM");
  setMeta("property", "og:image", absUrl(CONFIG.ogImage)); setMeta("name", "twitter:image", absUrl(CONFIG.ogImage));
  setMeta("property", "og:title", document.title); if (desc) { setMeta("name", "description", desc); setMeta("property", "og:description", desc); }
  const c = CONFIG.contact, ld = { "@context": "https://schema.org", "@type": "Organization", name: CONFIG.brand, slogan: "Value Results Mastery", url: absUrl("/"),
    description: "Premium digital agency: custom websites, landing pages, UI/UX design and e-commerce.", sameAs: [c.instagram, c.linkedin].filter(Boolean) };
  if (c.email) ld.email = c.email; if (c.phone) ld.telephone = c.phone;
  const s = $("#ldOrg"); if (s) s.textContent = JSON.stringify(ld);
}
/* keep ?lang= in the address bar in sync (indexable language URLs); only on http(s), never on file:// previews */
function syncLangQuery() {
  if (!/^https?:$/.test(location.protocol)) return;
  try { const u = new URL(location.href); if (lang === CONFIG.defaultLang) u.searchParams.delete("lang"); else u.searchParams.set("lang", lang); if (u.href !== location.href) history.replaceState(history.state, "", u.href); } catch (e) { /* ignore */ }
}

/* ------------------------------ routing ------------------------------ */
const SECTION_IDS = ["hero", "services", "work", "process", "pricing", "why", "faq", "configurator", "cta", "solutions", "collab", "results", "ba", "finder", "fpv", "industries"];
/* v3/v4: every menu item is its own page. Home = hero + services + work + contact cards (user request), About = Why VRM + FAQ, Start = configurator. */
/* Services and Selected Work have their own pages, so Home no longer repeats them */
const PAGES = { home: ["hero", "solutions", "collab", "results", "ba", "finder", "cta"], services: ["services"], work: ["work"], process: ["process"], pricing: ["pricing"], free: [], about: ["why", "faq"], start: ["configurator"] };
const PAGE_NAV = { home: "home", services: "services", work: "work", process: "process", pricing: "pricing", free: "free", about: "about", start: "cta" };
const SEC_PAGE = {}; Object.entries(PAGES).forEach(([p, ids]) => ids.forEach(id => { SEC_PAGE[id] = p; }));
const isPage = n => Object.prototype.hasOwnProperty.call(PAGES, n);
const pageTitle = n => n === "home" ? t("meta.title") : t("nav." + PAGE_NAV[n]) + " — VRM";
function replayHeads() {
  $$("#v-home > section:not([hidden]) .h2").forEach(h => { h.classList.remove("in"); void h.offsetWidth; io.unobserve(h); io.observe(h); });
}
function setPage(n) {
  const ids = PAGES[n]; let first = true;
  $$("#v-home > section").forEach(sec => { const on = ids.includes(sec.id); sec.hidden = !on; sec.classList.toggle("pg-first", on && first && n !== "home"); if (on) first = false; });
  $("#v-home").dataset.page = n;
  $$("[data-spy]").forEach(a => a.classList.toggle("on", a.dataset.spy === n));
}
let route = { name: "home", slug: null };
const hashFor = (name, slug) => [name, slug].filter(Boolean).join("-") + (lang !== CONFIG.defaultLang ? "-" + lang : "");
const USE_PATH = /^https?:$/.test(location.protocol);
const pathFor = (name, slug) => !name || name === "home" ? "/" : "/" + name + (slug ? "/" + slug : "");
function urlFor(name, slug) {
  const u = new URL(location.href); u.pathname = pathFor(name, slug); u.hash = "";
  if (lang === CONFIG.defaultLang) u.searchParams.delete("lang"); else u.searchParams.set("lang", lang);
  return u.pathname + u.search;
}
function parsePath() {
  const seg = location.pathname.toLowerCase().split("/").filter(Boolean); let l = null;
  try { const q = new URLSearchParams(location.search).get("lang"); if (CONFIG.langs.includes(q)) l = q; } catch (e) { /* ignore */ }
  if (!seg.length) return l ? { lang: l } : {};
  const [name, slug] = seg;
  if (seg.length === 1 && (isPage(name) || name === "privacy" || name === "terms")) return { name, lang: l };
  if (seg.length === 2 && name === "service" && SERVICES.some(s => s.id === slug)) return { name, slug, lang: l };
  if (seg.length === 2 && name === "project" && PROJECTS.some(p => p.id === slug)) return { name, slug, lang: l };
  return { name: "home", lang: l };
}
function parseHash() {
  const raw = location.hash.replace(/^#/, "").toLowerCase(); if (!raw) return USE_PATH ? parsePath() : {};
  const parts = raw.split("-"); let l = null;
  if (parts.length === 1 && CONFIG.langs.includes(parts[0])) return { lang: parts[0] };
  if (parts.length > 1 && CONFIG.langs.includes(parts[parts.length - 1])) l = parts.pop();
  const [name, slug] = parts;
  if (isPage(name) || name === "privacy" || name === "terms") return { name, lang: l };
  if (name === "service" && SERVICES.some(s => s.id === slug)) return { name, slug, lang: l };
  if (name === "project" && PROJECTS.some(p => p.id === slug)) return { name, slug, lang: l };
  if (SECTION_IDS.includes(name)) { const pg = SEC_PAGE[name] || "home"; return { name: pg, section: (PAGES[pg] || [])[0] === name ? null : name, lang: l }; }
  return null;
}
/* real links for crawlers, new tabs and middle-click; clicks are still handled in-page */
function fixLinks(root) {
  if (!USE_PATH) return;
  $$("a[data-route]", root).forEach(a => { const [n, sl] = a.dataset.route.split("-"); a.setAttribute("href", urlFor(n, sl)); });
  $$("a[data-sec]", root).forEach(a => { const id = a.dataset.sec, pg = SEC_PAGE[id]; if (pg && PAGES[pg][0] === id && !a.dataset.pkg && !a.dataset.ref && !a.dataset.cfgtype) a.setAttribute("href", urlFor(pg)); });
}
function writeHash(replace) {
  if (USE_PATH) { const u = urlFor(route.name, route.slug); if (location.pathname + location.search === u && !location.hash) return; try { replace ? history.replaceState(null, "", u) : history.pushState(null, "", u); } catch (e) { /* ignore */ } return; }
  const h = "#" + hashFor(route.name, route.slug); if (location.hash === h) return; try { replace ? history.replaceState(null, "", h) : (location.hash = h); } catch (e) { try { location.hash = h; } catch (_) { /* not writable */ } } }
function showRoute(name, slug, { scroll = true, track: tr = true } = {}) {
  route = { name, slug: slug || null }; const home = isPage(name);
  $("#v-home").hidden = !home; $("#v-detail").hidden = home;
  if (!home) { renderRoute(); $$("[data-spy]").forEach(a => a.classList.remove("on")); }
  else { setPage(name); replayHeads(); document.title = pageTitle(name); updateHead(t("meta.desc")); const v = $("#v-home"); v.style.animation = "none"; void v.offsetWidth; v.style.animation = ""; }
  if (scroll) { try { window.scrollTo(0, 0); } catch (e) { document.documentElement.scrollTop = 0; } }
  if (tr && name === "service") track("service_view", { service: slug }); if (tr && name === "project") track("project_view", { project: slug });
  closeMenu(false);
  if (home) { observeMk(document); layoutGallery(); particlesState(); }
  updateFx(); fixLinks(document);
}
function go(str) { const [name, slug] = str.split("-"); showRoute(name, slug); writeHash(false); const h = isPage(name) ? $("#v-home > section:not([hidden]) h1, #v-home > section:not([hidden]) h2") : $("#v-detail h1"); if (name !== "home" && h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
function goSec(id, pkgKey, ref) {
  const arrive = () => {
    const el = $("#" + id); if (!el) return;
    const sm = reduceMotion() ? "auto" : "smooth";
    if (id === "hero" || PAGES[route.name][0] === id) window.scrollTo({ top: 0, behavior: sm });
    else if (id === "work" && !hgStick.classList.contains("native")) window.scrollTo({ top: hgWrap.getBoundingClientRect().top + scrollY - 2, behavior: sm });
    else el.scrollIntoView({ behavior: sm, block: "start" });
    if (id === "configurator") setTimeout(() => el.focus({ preventScroll: true }), 700);
  };
  if (pkgKey !== undefined) { setPackage(pkgKey); track("package_select", { package: pkgKey }); }
  if (ref !== undefined) { projectRef = ref; renderSummary(); }
  const pg = isPage(route.name) && PAGES[route.name].includes(id) ? route.name : (SEC_PAGE[id] || "home");
  if (route.name !== pg) { showRoute(pg, null, { scroll: true }); writeHash(false); requestAnimationFrame(() => requestAnimationFrame(arrive)); } else arrive();
}
function applyRouteFromHash(first) {
  const r = parseHash(); if (r === null) return;
  if (r.lang && r.lang !== lang) setLang(r.lang, { write: false });
  if (!r.name) { if (!first && route.name !== "home") showRoute("home", null); return; }
  if (r.name !== route.name || r.slug !== route.slug || first) { showRoute(r.name, r.slug, { scroll: !first || !r.section }); if (r.section) setTimeout(() => goSec(r.section), 500); }
}

/* ------------------------------ detail pages ------------------------------ */
const crumbs = (mid, cur) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="#home" data-route="home">${esc(t("legal.home"))}</a><span aria-hidden="true">/</span>${mid ? mid + '<span aria-hidden="true">/</span>' : ""}<span aria-current="page">${esc(cur)}</span></nav>`;
function renderRoute() {
  const d = $("#v-detail"), n = route.name, m = t("meta");
  if (n === "service") {
    const i = SERVICES.findIndex(s => s.id === route.slug), s = SERVICES[i], ni = (i + 1) % SERVICES.length, nx = SERVICES[ni];
    document.title = t("svc.items." + i + ".t") + " — VRM"; updateHead(t("svc.lead2." + i));
    const art = BENTO_ART[s.id]("d");
    d.innerHTML = `<div class="page"><div class="container">
      ${crumbs(`<a href="#services" data-sec="services">${esc(t("nav.services"))}</a>`, t("svc.items." + i + ".t"))}
      <p class="eyebrow" style="margin-top:34px">${esc(t("sp.eyebrow"))} ${pad(i + 1)}</p>
      <h1 class="pg-h1" tabindex="-1" style="margin-top:20px">${esc(t("svc.items." + i + ".t"))}</h1><p class="pg-lead">${esc(t("svc.lead2." + i))}</p>
      <div class="pg-grid"><div><p class="eyebrow">${esc(t("svc.hdr.inc"))}</p>
        <ol class="incl">${t("svc.inc." + i).map((x, j) => `<li style="animation-delay:${j * .12}s"><b>${pad(j + 1)}</b><span>${esc(x)}</span></li>`).join("")}</ol>
        <div class="pg-x">${svcExtra(i)}</div>
        <div class="pg-cta"><a class="btn btn-primary glow mag" href="#configurator" data-sec="configurator"${s.cfg ? ` data-cfgtype="${s.cfg}"` : ""} data-track="cta_click" data-track-label="service_start_${s.id}"><span>${esc(t("svc.cta." + i))}</span>${icon("arrow", "ic ic-arrow")}</a></div></div>
        <div class="big-art">${art}</div></div>
      <div class="pg-nav"><a class="btn btn-ghost" href="#services" data-sec="services">${icon("prev")}<span>${esc(t("sp.back"))}</span></a><a class="btn btn-ghost" href="#service-${nx.id}" data-route="service-${nx.id}"><span>${esc(t("sp.next"))}: ${esc(t("svc.items." + ni + ".t"))}</span>${icon("next")}</a></div></div></div>`;
  } else if (n === "project") {
    const i = PROJECTS.findIndex(p => p.id === route.slug), p = PROJECTS[i], nx = PROJECTS[(i + 1) % PROJECTS.length];
    document.title = p.name + " — VRM"; updateHead(t("work.items." + p.id));
    d.innerHTML = `<div class="page"><div class="container">
      ${crumbs(`<a href="#work" data-sec="work">${esc(t("nav.work"))}</a>`, p.name)}
      <p class="eyebrow" style="margin-top:34px">${esc(t("pp.eyebrow"))} · ${esc(t("work.cats." + p.cat))}</p>
      <h1 class="pg-h1" tabindex="-1" style="margin-top:20px">${esc(p.name)}</h1><p class="pg-lead">${esc(t("work.items." + p.id))}</p>
      <div class="pg-grid"><div><p class="eyebrow">${esc(t("pp.highlights"))}</p>
        <ol class="incl">${t("work.hl." + p.hk).map((x, j) => `<li style="animation-delay:${j * .12}s"><b>${pad(j + 1)}</b><span>${esc(x)}</span></li>`).join("")}</ol>
        <p class="mut" style="margin-top:24px;font-size:14px">${esc(t("pp.note"))}</p>
        <div class="pg-cta"><a class="btn btn-primary glow mag" href="#configurator" data-sec="configurator" data-ref="${p.id}" data-track="cta_click" data-track-label="project_start_${p.id}"><span>${esc(t("pp.start"))}</span>${icon("arrow", "ic ic-arrow")}</a></div></div>
        <div class="proj-vis">${pvHTML(p, "big")}</div></div>
      <div class="pg-nav"><a class="btn btn-ghost" href="#work" data-sec="work">${icon("prev")}<span>${esc(t("pp.back"))}</span></a><a class="btn btn-ghost" href="#project-${nx.id}" data-route="project-${nx.id}"><span>${esc(t("pp.next"))}: ${esc(nx.name)}</span>${icon("next")}</a></div></div></div>`;
    pvInit(d);
  } else {
    const L = t("legal." + n); document.title = L.title + " — VRM"; updateHead(m.desc);
    d.innerHTML = `<div class="page"><div class="container legal">${crumbs("", L.title)}<h1 class="pg-h1" tabindex="-1" style="margin-top:28px">${esc(L.title)}</h1>${L.secs.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join("")}<p class="draft">${esc(L.draft)}</p>
      <div class="pg-nav"><a class="btn btn-ghost" href="#home" data-route="home">${icon("prev")}<span>${esc(t("legal.home"))}</span></a></div></div></div>`;
  }
  applyI18n(d);
}

/* ------------------------------ menu ------------------------------ */
/* v3: the hamburger overlay menu was removed (menu is always visible). Kept as no-ops so older calls stay safe. */
function setBurgerLabel() {}
function closeMenu() {}

/* ------------------------------ global events ------------------------------ */
document.addEventListener("click", e => {
  const tr = e.target.closest("[data-track]"); if (tr) track(tr.dataset.track, { label: tr.dataset.trackLabel || "" });
  const nav = e.target.closest("a[data-route],a[data-sec],button[data-route],button[data-sec]");
  if (nav) { e.preventDefault(); closeMenu(false); if (nav.dataset.cfgtype) cfgPick(nav.dataset.cfgtype); if (nav.dataset.route) { go(nav.dataset.route); return; } goSec(nav.dataset.sec, nav.dataset.pkg, nav.dataset.ref); return; }
  const lb = e.target.closest(".lang button"); if (lb) { setLang(lb.dataset.lang, { announce: true }); return; }
  const fc = e.target.closest("#filters .chip"); if (fc) { setFilter(fc.dataset.filter); return; }
  const vm = e.target.closest(".pc-vm"); if (vm) { toggleRows(vm.closest(".pc")); return; }
  const fq = e.target.closest(".fq > button"); if (fq) { toggleFaq(fq); return; }
  if (e.target.closest("#askBtn") || e.target.closest("#msgBtn")) { openDlg(); return; }
  const pk = e.target.closest(".pc"); if (pk && !e.target.closest("button")) { setPackage(pk.dataset.pkg); return; }
  if (e.target.closest("#cfgNext")) { const f = $("#cfgForm"); if (true) f.requestSubmit ? f.requestSubmit() : onSubmit(e); else if (stepValid()) showStep(step + 1); return; }
  if (e.target.closest("#cfgBack")) { showStep(step - 1); return; }
  if (e.target.closest("#cfgForm")) { onCfgClick(e); return; }
  if (e.target.closest("#cfgReset")) { cfgState = cfgDefault(); cfgDone = false; setPackage(""); showStep(0, false); return; }
  if (e.target.closest("#cfgAgain")) { resetConfigurator(); return; }
  if (e.target.closest("#openMsg")) { openDlg(); return; }
  if (e.target.closest("#dlgX")) { closeDlg(); return; }
  if (e.target.id === "contactDlg") { closeDlg(); return; }
  if (e.target.closest("#cookieSet")) { $("#consent").hidden = false; return; }
  if (e.target.closest("#ckYes")) { store.set(CONFIG.storage.consent, "granted"); $("#consent").hidden = true; loadGA(); track("consent", { analytics: "granted" }); return; }
  if (e.target.closest("#ckNo")) { store.set(CONFIG.storage.consent, "denied"); $("#consent").hidden = true; return; }
});
document.addEventListener("input", e => {
  if (e.target.id === "cfgDate") { cfgState.date = e.target.value; if (cfgState.date) cfgState.flexible = false; syncConfigUI(); }
  const w = e.target.closest(".fld[data-f]"); if (w && w.classList.contains("err")) { w.classList.remove("err"); $(".msg", w).textContent = ""; }
});
document.addEventListener("change", e => { if (e.target.id === "c-pkg") setPackage(e.target.value); if (e.target.id === "c-consent" || e.target.id === "d-consent") { const w = e.target.closest(".fld"); w.classList.remove("err"); $(".msg", w).textContent = ""; } });
$("#dlgForm").addEventListener("submit", onDlgSubmit);

/* ------------------------------ particles ------------------------------ */
/* v2: glow is pre-rendered once into a sprite (was: a new radial gradient per particle per frame),
   fewer particles + lower resolution + 30fps on mobile/low-power, stops on reduced-motion. */
const GLOW = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(122,196,183,1)"); g.addColorStop(1, "rgba(11,43,38,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
/* theme: light-mode sprite (deep forest glow) — VRM-THEME */
const GLOW_L = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(36,103,88,.9)"); g.addColorStop(1, "rgba(36,103,88,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
class Particles {
  constructor(cv, n) { this.cv = cv; this.ctx = cv.getContext("2d"); this.n = n; this.run = false; this.mx = -9999; this.my = -9999; this.ps = []; this.last = 0; this.resize(); new ResizeObserver(() => this.resize()).observe(cv); }
  resize() {
    const r = this.cv.getBoundingClientRect(), small = innerWidth < 720, dpr = Math.min(devicePixelRatio || 1, LOWFX || small ? 1.5 : 2);
    if (Math.abs(r.width - this.w) < 1 && Math.abs(r.height - this.h) < 60 && this.ps.length) return;   /* ignore mobile URL-bar height jitter */
    this.w = r.width; this.h = r.height; this.cv.width = r.width * dpr; this.cv.height = r.height * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(this.n * (small ? .55 : 1) * (LOWFX ? .6 : 1));
    this.ps = Array.from({ length: n }, () => ({ x: Math.random() * this.w, y: Math.random() * this.h, r: Math.random() * 1.5 + .4, v: -(Math.random() * .2 + .05), dx: (Math.random() - .5) * .1, a: Math.random() * .5 + .1, tw: Math.random() * 6.28 }));
    if (!this.run) this.draw();
  }
  draw() {
    const c = this.ctx; c.clearRect(0, 0, this.w, this.h);
    const lt = document.documentElement.dataset.theme === "light", SPR = lt ? GLOW_L : GLOW, RGB = lt ? "31,74,64" : "230,238,235"; /* VRM-THEME */
    for (const p of this.ps) {
      if (this.run) { p.y += p.v; p.x += p.dx; p.tw += .02; const dx = p.x - this.mx, dy = p.y - this.my, d2 = dx * dx + dy * dy; if (d2 < 14000) { const f = (1 - d2 / 14000) * 1.3; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; } if (p.y < -10) p.y = this.h + 10; if (p.x < -10) p.x = this.w + 10; if (p.x > this.w + 10) p.x = -10; }
      const a = p.a * (.65 + .35 * Math.sin(p.tw));
      if (p.r > 1.2) { const s = p.r * 16; c.globalAlpha = a * .4; c.drawImage(SPR, p.x - s / 2, p.y - s / 2, s, s); c.globalAlpha = 1; }
      c.fillStyle = `rgba(${RGB},${a})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill();
    }
  }
  loop(ts) {
    if (!this.run) return; requestAnimationFrame(t2 => this.loop(t2));
    if (LOWFX || innerWidth < 720) { if (ts - this.last < 32) return; this.last = ts; }   /* ~30fps on small/low-power screens */
    this.draw();
  }
  start() { if (this.run || reduceMotion()) return; this.run = true; requestAnimationFrame(t2 => this.loop(t2)); } stop() { this.run = false; }
}
let PH, PP, PC;
function particlesState() {
  [[PH, $("#hero")], [PP, $("#pricing")], [PC, $("#cta")]].forEach(([p, el]) => {
    if (!p || !el) return; const r = el.getBoundingClientRect(), vis = isPage(route.name) && !el.hidden && r.bottom > 0 && r.top < innerHeight && !document.hidden; vis ? p.start() : p.stop();
  });
}

/* ------------------------------ pointer: lighting, tilt, magnetic ------------------------------ */
let lastMag = null;
document.addEventListener("pointermove", e => {
  if (!finePointer() || reduceMotion()) return;
  if (route.name === "home") {
    const hl = $("#hLight"), r = $("#hero").getBoundingClientRect();
    if (r.bottom > 0 && e.clientY < r.bottom) { hl.style.setProperty("--mx", e.clientX + "px"); hl.style.setProperty("--my", (e.clientY - r.top) + "px"); if (PH) { PH.mx = e.clientX; PH.my = e.clientY - r.top; } }
  }
  const pc = e.target.closest(".pc"); if (pc && !pc.classList.contains("on")) { $$("#pcards .pc").forEach(c => c.classList.toggle("on", c === pc)); }
  const bc = e.target.closest(".bc"); if (bc) { const r = bc.getBoundingClientRect(); bc.style.setProperty("--mx", (e.clientX - r.left) + "px"); bc.style.setProperty("--my", (e.clientY - r.top) + "px"); }
  const wv = e.target.closest(".wc-vis"); if (wv) { const r = wv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, ti = $(".wc-tilt", wv); ti.style.setProperty("--ry", (x * 12).toFixed(2) + "deg"); ti.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg"); }
  const m = e.target.closest(".mag"); if (m) { const r = m.getBoundingClientRect(); m.style.transform = `translate(${clamp((e.clientX - r.left - r.width / 2) * .05, -3, 3).toFixed(1)}px,${clamp((e.clientY - r.top - r.height / 2) * .08, -2, 2).toFixed(1)}px)`; lastMag = m; }
  if (lastMag && lastMag !== m) { lastMag.style.transform = ""; lastMag = null; }
}, { passive: true });
document.addEventListener("pointerout", e => { const wv = e.target.closest && e.target.closest(".wc-vis"); if (wv && !wv.contains(e.relatedTarget)) { const ti = $(".wc-tilt", wv); ti.style.setProperty("--rx", "0deg"); ti.style.setProperty("--ry", "0deg"); } });

/* ------------------------------ scroll choreography ------------------------------ */
const nav = $("#nav"), rise = $("#rise3d"), lhCopy = $(".lh-copy");
let ticking = false;
function updateFx() {
  ticking = false;
  const y = scrollY, vh = innerHeight, rm = reduceMotion();
  nav.classList.toggle("scrolled", y > 24);
  if (!isPage(route.name)) return;
  const hp = clamp(y / vh);
  if (!rm) { lhCopy.style.transform = `translate3d(0,${(-hp * 70).toFixed(1)}px,0)`; lhCopy.style.opacity = (1 - clamp(hp * 1.25)).toFixed(3); }

  /* configurator console rises into place in perspective */
  const rr = rise.getBoundingClientRect(), rp = clamp((vh * .85 - rr.top) / (vh * .45)), e = ease(rp), mob = innerWidth < 900;
  if (!rm && rp < .995) { rise.style.transform = `translate3d(0,${lerp(80, 0, e).toFixed(1)}px,0) rotateX(${lerp(mob ? 10 : 26, 0, e).toFixed(2)}deg) scale(${lerp(.92, 1, e).toFixed(4)})`; rise.style.opacity = lerp(.2, 1, clamp(rp * 1.7)).toFixed(3); }
  else { rise.style.transform = ""; rise.style.opacity = ""; }
  /* scroll-spy */
  particlesState();
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateFx); } }, { passive: true });
addEventListener("resize", () => { layoutGallery(); updateFx(); });
document.addEventListener("visibilitychange", particlesState);
mqReduce.addEventListener("change", () => { [PH, PP, PC].forEach(p => p && p.stop()); particlesState(); layoutGallery(); });
/* v2: pause decorative CSS animations in sections that are off-screen */
const fxIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("fx-paused", !e.isIntersecting)), { rootMargin: "120px 0px" });
/* v25: service compositions - fit stage to card, run only while visible, subtle pointer parallax */
const vzRO = new ResizeObserver(es => es.forEach(e => { const el = e.target, w = el.clientWidth, h = el.clientHeight; if (w && h) el.style.setProperty("--k", Math.min(w / 600, h / 240).toFixed(4)); }));
const vzIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("vz-on", e.isIntersecting)), { rootMargin: "60px 0px" });
let vzT = 0;
const vzScan = () => $$(".vz:not([data-vz])").forEach(el => { el.dataset.vz = "1"; vzRO.observe(el); vzIO.observe(el); });
new MutationObserver(() => { cancelAnimationFrame(vzT); vzT = requestAnimationFrame(vzScan); }).observe(document.body, { childList: true, subtree: true });
vzScan();
let vzCur = null;
const vzReset = c => { const v = c && c.querySelector(".vz"); if (v) { v.style.setProperty("--mx", 0); v.style.setProperty("--my", 0); } };
document.addEventListener("pointermove", e => {
  if (!mqFine.matches || mqReduce.matches || e.pointerType !== "mouse") return;
  const c = e.target.closest ? e.target.closest(".sx,.bc,.big-art") : null;
  if (vzCur && vzCur !== c) vzReset(vzCur);
  vzCur = c; if (!c) return;
  const v = c.querySelector(".vz"); if (!v) return;
  const r = c.getBoundingClientRect(), x = e.clientX, y = e.clientY;
  requestAnimationFrame(() => { v.style.setProperty("--mx", ((x - r.left) / r.width * 2 - 1).toFixed(3)); v.style.setProperty("--my", ((y - r.top) / r.height * 2 - 1).toFixed(3)); });
}, { passive: true });
document.addEventListener("pointerleave", () => { vzReset(vzCur); vzCur = null; }, true);

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
const seenIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); } }), { threshold: .22 });
const observeReveals = () => $$(".h2,.rv,#pcards").forEach(el => io.observe(el));

/* ------------------------------ init ------------------------------ */
function init() {
  CONFIG.langs.forEach(l => { if (I18N[l] && I18N_EXTRA[l]) Object.assign(I18N[l].form, I18N_EXTRA[l]); });
  buildBento(); buildServiceCards(); buildPackages(); renderCalc(); buildWork(); buildProcess(); buildWhy(); buildFaq(); buildConfigurator(); buildFooter();
  const r = parseHash() || {}; let qLang = null; try { qLang = new URLSearchParams(location.search).get("lang"); } catch (e) { /* ignore */ }
  if (qLang && !CONFIG.langs.includes(qLang)) qLang = null;
  setLang(r.lang || qLang || (r.name ? CONFIG.defaultLang : (store.get(CONFIG.storage.lang) || CONFIG.defaultLang)), { write: false });
  setPackage(""); observeReveals(); observeMk(document);
  PH = new Particles($("#cvH"), 80); PP = new Particles($("#cvP"), 70); PC = new Particles($("#cvC"), 50);
  $$("#v-home > section").forEach(sec => fxIO.observe(sec));
  applyRouteFromHash(true); if (isPage(route.name)) { setPage(route.name); document.title = pageTitle(route.name); } writeHash(true);
  layoutGallery(); requestAnimationFrame(() => { layoutGallery(); updateFx(); });
  window.addEventListener("hashchange", () => applyRouteFromHash(false));
  window.addEventListener("popstate", () => { if (!location.hash) applyRouteFromHash(false); });
  fixLinks(document);
  const c = store.get(CONFIG.storage.consent); if (!c) setTimeout(() => { $("#consent").hidden = false; }, 3200); else loadGA();
  track("page_view", { language: lang });
}
init();

