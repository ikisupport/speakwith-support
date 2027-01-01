import{r as h,j as e,L as l,w as x,a as v,u as f,M as y,b,S as k,c as w,O as N,i as S}from"./jsx-runtime-F7w9VrsA.js";import{u as p,R as E,r as L}from"./locale-DIpn9hYC.js";import{u as I,T as g}from"./theme-DrWVvHAC.js";import{u as R}from"./telemetry-D4uyJKwX.js";import{c as C}from"./cx-2dOUpm6k.js";const T=`/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

/* The palette. Inlined into every page's <head> before the deferred
   stylesheet loads, which is what stops a light flash on dark systems.
   styles.css only consumes these via var(--*); this file is the one place
   a colour is defined. Build step: scripts/extract-theme-prelude.mjs. */
:root,
html[data-theme="light"] {
  color-scheme: light;
  --bg: #faf7f0;
  --surface: #fffefb;
  --surface-2: #f2ece0;
  --text: #2b2620;
  --text-dim: #6b6056;
  --accent: #9a5b34;
  --accent-strong: #7f4622;
  --on-accent: #fdf8ee;
  --rule: rgba(43, 38, 32, 0.12);
  --shadow: 0 2px 20px rgba(43, 38, 32, 0.07);
  --shot-edge: rgba(43, 38, 32, 0.28);
  --hero-grad: linear-gradient(160deg, #f2ece0 0%, #faf7f0 60%);
  --max-width: 760px;
}
html[data-theme="dark"] {
  color-scheme: dark;
  --bg: #131418;
  --surface: #1c2025;
  --surface-2: #252a30;
  --text: #f1efe9;
  --text-dim: #a8a399;
  --accent: #f3b54a;
  --accent-strong: #f6c163;
  --on-accent: #15171a;
  --rule: rgba(241, 239, 233, 0.15);
  --shadow: 0 4px 22px rgba(0, 0, 0, 0.30);
  --shot-edge: rgba(255, 255, 255, 0.18);
  --hero-grad: linear-gradient(160deg, #1c2025 0%, #131418 65%);
}
`,P=`/*
 * SPDX-FileCopyrightText: © 2026-Present IKI Systems
 * SPDX-License-Identifier: LicenseRef-Proprietary
 */

// Resolve and apply the saved theme before first paint, so the page never
// flashes the wrong palette. Inlined into every page's <head> verbatim by
// scripts/extract-theme-prelude.mjs, ahead of any React code: it must run
// synchronously and cannot be a module.
(function () {
  var choice = "system";
  try {
    var key = "speakwith-theme";
    var raw = localStorage.getItem(key);
    if (raw == null) {
      var legacy = localStorage.getItem("lifebond-theme");
      if (legacy != null) {
        localStorage.setItem(key, legacy);
        localStorage.removeItem("lifebond-theme");
        raw = legacy;
      }
    }
    if (raw === "system" || raw === "light" || raw === "dark") {
      choice = raw;
    }
  } catch (e) {}
  var resolved = choice === "system"
    ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : choice;
  document.documentElement.setAttribute("data-theme", resolved);
})();
`,u="speakwith-chunk-reload-at",D=1e4;function M(){h.useEffect(()=>{const t=n=>{let c=0;try{c=Number(sessionStorage.getItem(u)??"0")}catch{}if(!(Date.now()-c<D)){try{sessionStorage.setItem(u,String(Date.now()))}catch{}location.assign(n)}},a=n=>{n.preventDefault(),t(location.href)},s=n=>{j(n.reason)&&t(location.href)};return window.addEventListener("vite:preloadError",a),window.addEventListener("unhandledrejection",s),()=>{window.removeEventListener("vite:preloadError",a),window.removeEventListener("unhandledrejection",s)}},[])}function j(t){if(t&&t.name==="ChunkLoadError")return!0;const a=(t instanceof Error?t.message:String(t??"")).toLowerCase();return a.includes("dynamically imported module")||a.includes("failed to fetch dynamically")||a.includes("loading chunk")||a.includes("importing a module script failed")}const H="_nav_dbj9s_9",O="_nav__inner_dbj9s_18",W="_wordmark_dbj9s_27",A="_wordmark__icon_dbj9s_39",$="_nav__links_dbj9s_55",B="_active_dbj9s_73",F="_nav__controls_dbj9s_87",K="_theme_dbj9s_94",X="_locale__summary_dbj9s_111",U="_locale__chevron_dbj9s_135",Y="_locale_dbj9s_81",z="_locale__panel_dbj9s_143",q="_locale__list_dbj9s_156",J="_locale__note_dbj9s_183",r={nav:H,nav__inner:O,wordmark:W,wordmark__icon:A,nav__links:$,active:B,nav__controls:F,theme:K,locale__summary:X,locale__chevron:U,locale:Y,locale__panel:z,locale__list:q,"locale__link--current":"_locale__link--current_dbj9s_175",locale__note:J};function V(){const t=p(),{copy:a}=t,{themeChoice:s,setTheme:n}=I(),c=h.useRef(null);h.useEffect(()=>{c.current?.removeAttribute("open")},[t.page,t.locale.code]);const _=o=>o===""?t.page==="":t.page===o||t.page.startsWith(`${o}/`),i=o=>_(o)?{className:r.active,"aria-current":"page"}:{};return e.jsx("header",{className:r.nav,children:e.jsxs("div",{className:`container ${r.nav__inner}`,children:[e.jsxs(l,{className:r.wordmark,to:t.path(""),"aria-label":"SpeakWith home",children:[e.jsx("img",{className:r.wordmark__icon,src:"/brand-icon.svg",alt:"","aria-hidden":"true",width:44,height:44}),a.nav.wordmark]}),e.jsxs("nav",{className:r.nav__links,"aria-label":"Primary",children:[e.jsx(l,{to:t.path(""),...i(""),children:a.nav.links.home}),e.jsx(l,{to:t.path("guides"),...i("guides"),children:a.nav.links.guides}),e.jsx(l,{to:t.path("privacy"),...i("privacy"),children:a.nav.links.privacy}),e.jsx(l,{to:t.path("terms"),...i("terms"),children:a.nav.links.terms}),e.jsx(l,{to:t.path("pricing"),...i("pricing"),children:a.nav.links.pricing})]}),e.jsxs("div",{className:r.nav__controls,children:[e.jsxs("label",{className:r.theme,children:[e.jsx("span",{className:"visually-hidden",children:a.nav.theme.label}),e.jsxs("select",{value:s,onChange:o=>n(o.target.value),"aria-label":a.nav.theme.label,children:[e.jsx("option",{value:"system",children:a.nav.theme.system}),e.jsx("option",{value:"light",children:a.nav.theme.light}),e.jsx("option",{value:"dark",children:a.nav.theme.dark})]})]}),t.multilingual&&e.jsxs("details",{className:r.locale,ref:c,children:[e.jsxs("summary",{className:r.locale__summary,children:[e.jsxs("svg",{className:r.locale__globe,viewBox:"0 0 24 24",width:"16",height:"16","aria-hidden":"true",focusable:"false",children:[e.jsx("circle",{cx:"12",cy:"12",r:"10",fill:"none",stroke:"currentColor",strokeWidth:"1.6"}),e.jsx("ellipse",{cx:"12",cy:"12",rx:"4",ry:"10",fill:"none",stroke:"currentColor",strokeWidth:"1.6"}),e.jsx("path",{d:"M2 12h20M4.5 7h15M4.5 17h15",fill:"none",stroke:"currentColor",strokeWidth:"1.6"})]}),e.jsxs("span",{className:"visually-hidden",children:[a.app.localeSwitcher.label,":"]}),e.jsx("span",{className:r.locale__current,lang:t.locale.htmlLang,children:t.locale.endonym}),e.jsx("svg",{className:r.locale__chevron,viewBox:"0 0 16 16",width:"14",height:"14","aria-hidden":"true",focusable:"false",children:e.jsx("path",{d:"M3.5 6l4.5 4.5L12.5 6",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round"})})]}),e.jsxs("div",{className:r.locale__panel,children:[e.jsx("ul",{className:r.locale__list,"aria-label":a.app.localeSwitcher.label,children:t.switcherLinks.map(o=>e.jsx("li",{children:e.jsx("a",{href:o.href,lang:o.locale.htmlLang,hrefLang:o.locale.htmlLang,"aria-current":o.current?"true":void 0,className:o.current?r["locale__link--current"]:void 0,children:o.locale.endonym})},o.locale.code))}),!t.pageIsLocalized&&e.jsx("p",{className:r.locale__note,children:a.app.localeSwitcher.legalNote})]})]})]})]})})}const G="_footer_87fj0_7",Q="_footer__inner_87fj0_14",Z="_footer__links_87fj0_19",ee="_footer__credits_87fj0_42",te="_footer__fine_87fj0_61",d={footer:G,footer__inner:Q,footer__links:Z,footer__credits:ee,"footer__credits-label":"_footer__credits-label_87fj0_47",footer__fine:te};function ae(){const t=p(),{copy:a}=t,[s,n]=h.useState(2027);h.useEffect(()=>n(new Date().getFullYear()),[]);const c=a.app.footer.copyrightHtml.replace("{{year}}",String(s)).replace("{{ikiSystemsHome}}",a.links.ikiSystemsHome),_=E.some(i=>i.path==="release-history");return e.jsx("footer",{className:d.footer,children:e.jsxs("div",{className:`container ${d.footer__inner}`,children:[e.jsxs("nav",{className:d.footer__links,"aria-label":"Footer",children:[e.jsx(l,{to:t.path(""),children:a.app.footer.links.home}),e.jsx(l,{to:t.path("automation"),children:a.app.footer.links.automation}),e.jsx(l,{to:t.path("guides"),children:a.app.footer.links.guides}),_&&e.jsx(l,{to:t.path("release-history"),children:a.app.footer.links.releaseHistory}),e.jsx(l,{to:t.path("privacy"),children:a.app.footer.links.privacy}),e.jsx(l,{to:t.path("terms"),children:a.app.footer.links.terms}),e.jsx(l,{to:t.path("contact"),children:a.app.footer.links.contact})]}),e.jsx("p",{children:a.app.footer.tagline}),e.jsxs("p",{className:d.footer__credits,children:[e.jsx("span",{className:d["footer__credits-label"],children:a.app.footer.builtOn.label}),a.app.footer.builtOn.components]}),e.jsxs("p",{className:d.footer__credits,children:[e.jsx("span",{className:d["footer__credits-label"],children:a.app.footer.builtOn.researchLabel}),e.jsx("a",{href:a.app.footer.builtOn.ctaUrl,target:"_blank",rel:"noopener noreferrer",children:a.app.footer.builtOn.citation})]}),e.jsx("p",{className:d.footer__fine,dangerouslySetInnerHTML:{__html:c}})]})})}const se="_shell_detsc_13",re={shell:se},oe="_err_6e0wk_10",ne="_err__mark_6e0wk_15",le="_err__lead_6e0wk_22",ce="_err__actions_6e0wk_28",m={err:oe,err__mark:ne,err__lead:le,err__actions:ce},fe=()=>[{rel:"icon",type:"image/svg+xml",href:"/favicon.svg?v=20260925b"},{rel:"icon",type:"image/png",href:"/favicon-32.png?v=20260925b",sizes:"32x32"},{rel:"apple-touch-icon",href:"/apple-touch-icon.png?v=20260925b"}];function ge({children:t}){const{pathname:a}=f(),{locale:s}=L(a);return e.jsxs("html",{lang:s.htmlLang,suppressHydrationWarning:!0,children:[e.jsxs("head",{children:[e.jsx("meta",{charSet:"utf-8"}),e.jsx("meta",{name:"viewport",content:"width=device-width, initial-scale=1"}),e.jsx("meta",{name:"theme-color",content:"#131418",id:"meta-theme-color"}),e.jsx("style",{id:"theme-tokens",dangerouslySetInnerHTML:{__html:T}}),e.jsx("script",{dangerouslySetInnerHTML:{__html:P}}),e.jsx(y,{}),e.jsx(b,{})]}),e.jsxs("body",{children:[t,e.jsx(k,{}),e.jsx(w,{})]})]})}const je=x(function(){return R(),M(),ie(),e.jsx(g,{children:e.jsxs("app-root",{className:re.shell,children:[e.jsx(V,{}),e.jsx("main",{children:e.jsx(N,{})}),e.jsx(ae,{}),!1]})})});function ie(){const{hash:t,key:a}=f();h.useEffect(()=>{if(!t)return;const s=document.getElementById(decodeURIComponent(t.slice(1)));s&&s.scrollIntoView()},[t,a])}const xe=v(function({error:a}){return e.jsx(g,{children:e.jsx(de,{error:a})})});function de({error:t}){const a=p(),s=a.copy.error,n=S(t)?t:null,c=j(t),_=n?`${n.status} ${n.statusText}`:s.heading,i=c?s.leadStaleChunk:n?s.leadRequest:s.lead;return e.jsx("main",{children:e.jsxs("section",{className:C("container",m.err),children:[e.jsx("p",{className:m.err__mark,"aria-hidden":"true",children:"⚠"}),e.jsx("h1",{children:_}),e.jsx("p",{className:m.err__lead,children:i}),e.jsxs("div",{className:m.err__actions,children:[e.jsx("button",{type:"button",className:"button button--primary",onClick:()=>location.reload(),children:s.reload}),e.jsx(l,{className:"button button--ghost",to:a.path(""),children:s.home})]}),!1]})})}export{xe as ErrorBoundary,ge as Layout,je as default,fe as links};
