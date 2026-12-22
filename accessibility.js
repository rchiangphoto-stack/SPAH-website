/*
 * SPAH self-hosted accessibility widget
 * Free, no external account, no third-party CDN (replaces UserWay, which lapsed).
 * Vanilla JS, no dependencies. Settings persist in localStorage.
 * Features: text size, high contrast, highlight links, readable font,
 * letter/line spacing, pause animations, big cursor, reset.
 */
(function () {
  "use strict";
  if (window.__spahA11yLoaded) return;
  window.__spahA11yLoaded = true;

  var KEY = "spah-a11y";
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { state = {}; }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  // ---- injected stylesheet (effects + widget chrome) ----
  var css = ''
    + ':root{--spah-a11y-accent:#5A7FA6;}'
    // effect classes applied to <html>
    + 'html.a11y-font-1 body{font-size:112%!important;}'
    + 'html.a11y-font-2 body{font-size:125%!important;}'
    + 'html.a11y-font-3 body{font-size:140%!important;}'
    + 'html.a11y-contrast body{background:#000!important;}'
    + 'html.a11y-contrast body *{background-color:#000!important;color:#fff!important;border-color:#fff!important;}'
    + 'html.a11y-contrast body img,html.a11y-contrast body video{filter:grayscale(.2) contrast(1.1);}'
    + 'html.a11y-contrast body a,html.a11y-contrast body a *{color:#ffff00!important;}'
    + 'html.a11y-links a{text-decoration:underline!important;outline:2px solid var(--spah-a11y-accent)!important;outline-offset:2px;}'
    + 'html.a11y-readable body,html.a11y-readable body *{font-family:Verdana,Tahoma,"Segoe UI",Arial,sans-serif!important;letter-spacing:.02em;}'
    + 'html.a11y-spacing body,html.a11y-spacing body *{letter-spacing:.08em!important;word-spacing:.16em!important;line-height:1.9!important;}'
    + 'html.a11y-nomotion *,html.a11y-nomotion *::before,html.a11y-nomotion *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important;}'
    + 'html.a11y-cursor,html.a11y-cursor *{cursor:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'48\' height=\'48\' viewBox=\'0 0 48 48\'%3E%3Cpath d=\'M6 2l30 18-13 3 8 15-5 3-8-15-12 9z\' fill=\'%23000\' stroke=\'%23fff\' stroke-width=\'2\'/%3E%3C/svg%3E") 4 2,auto!important;}'
    // widget chrome
    + '#spah-a11y-btn{position:fixed;bottom:20px;right:20px;z-index:2147483646;width:52px;height:52px;border-radius:50%;background:var(--spah-a11y-accent);border:none;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:transform .15s ease;}'
    + '#spah-a11y-btn:hover{transform:scale(1.08);}'
    + '#spah-a11y-btn:focus-visible{outline:3px solid #2A3442;outline-offset:3px;}'
    + '#spah-a11y-btn svg{width:30px;height:30px;fill:#fff;}'
    + '#spah-a11y-panel{position:fixed;bottom:84px;right:20px;z-index:2147483647;width:300px;max-width:calc(100vw - 32px);max-height:calc(100vh - 120px);overflow:auto;background:#fff;color:#2A3442;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,.28);padding:16px;font-family:Lato,Arial,sans-serif;display:none;}'
    + '#spah-a11y-panel.open{display:block;}'
    + '#spah-a11y-panel h2{font-size:17px;margin:0 0 2px;font-weight:700;}'
    + '#spah-a11y-panel p.sub{font-size:12px;color:#5a626a;margin:0 0 12px;}'
    + '#spah-a11y-panel .a11y-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}'
    + '#spah-a11y-panel button.opt{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:12px 6px;border:1.5px solid #e3e6ea;border-radius:10px;background:#fff;color:#2A3442;font-size:12.5px;font-family:inherit;cursor:pointer;line-height:1.25;}'
    + '#spah-a11y-panel button.opt:hover{border-color:var(--spah-a11y-accent);}'
    + '#spah-a11y-panel button.opt[aria-pressed="true"]{background:var(--spah-a11y-accent);color:#fff;border-color:var(--spah-a11y-accent);}'
    + '#spah-a11y-panel button.opt svg{width:22px;height:22px;}'
    + '#spah-a11y-panel button.opt[aria-pressed="true"] svg{fill:#fff;stroke:#fff;}'
    + '#spah-a11y-reset{margin-top:12px;width:100%;padding:10px;border:none;border-radius:10px;background:#2A3442;color:#fff;font-size:13px;font-family:inherit;cursor:pointer;}'
    + '#spah-a11y-reset:hover{background:#3a475a;}'
    + '#spah-a11y-panel .a11y-close{position:absolute;top:10px;right:12px;border:none;background:none;font-size:20px;line-height:1;color:#5a626a;cursor:pointer;}';

  var style = document.createElement("style");
  style.id = "spah-a11y-style";
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  // ---- options ----
  var ICON = {
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg>',
    contrast: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="#2A3442"/></svg>',
    links: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    readable: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><path d="M4 19V5h9a3 3 0 0 1 0 6H4m0 0h11a3 3 0 0 1 0 6H4"/></svg>',
    spacing: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><path d="M3 8h18M3 16h18M7 4L4 7l3 3M17 4l3 3-3 3"/></svg>',
    nomotion: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 9h2v6H9zM13 9h2v6h-2z" fill="#2A3442"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" fill="none" stroke="#2A3442" stroke-width="2"><path d="M5 3l14 8-6 1.5L16 20l-2.5 1-3-7.5L5 18z" fill="#2A3442"/></svg>'
  };

  // toggles that just add/remove a class
  var toggles = [
    { id: "contrast", cls: "a11y-contrast", label: "High contrast", icon: ICON.contrast },
    { id: "links", cls: "a11y-links", label: "Highlight links", icon: ICON.links },
    { id: "readable", cls: "a11y-readable", label: "Readable font", icon: ICON.readable },
    { id: "spacing", cls: "a11y-spacing", label: "Text spacing", icon: ICON.spacing },
    { id: "nomotion", cls: "a11y-nomotion", label: "Pause motion", icon: ICON.nomotion },
    { id: "cursor", cls: "a11y-cursor", label: "Big cursor", icon: ICON.cursor }
  ];

  function applyAll() {
    var h = document.documentElement;
    // font size (0-3)
    h.classList.remove("a11y-font-1", "a11y-font-2", "a11y-font-3");
    if (state.font) h.classList.add("a11y-font-" + state.font);
    toggles.forEach(function (t) { h.classList.toggle(t.cls, !!state[t.id]); });
  }
  applyAll();

  function build() {
    // button
    var btn = document.createElement("button");
    btn.id = "spah-a11y-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "Accessibility options");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="4" r="2"/><path d="M4 8h16v2h-5.5l1 11h-2l-.8-6h-1.4l-.8 6h-2l1-11H4z"/></svg>';
    document.body.appendChild(btn);

    // panel
    var panel = document.createElement("div");
    panel.id = "spah-a11y-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Accessibility options");
    var html = '<button class="a11y-close" type="button" aria-label="Close">\u00d7</button>'
      + '<h2>Accessibility</h2><p class="sub">Adjust this site to your needs. Your choices are saved on this device.</p>'
      + '<div class="a11y-grid">';
    // text size (cycles)
    html += '<button class="opt" data-act="font" type="button">' + ICON.text + '<span>Text size</span></button>';
    toggles.forEach(function (t) {
      html += '<button class="opt" data-act="toggle" data-id="' + t.id + '" type="button">' + t.icon + '<span>' + t.label + '</span></button>';
    });
    html += '</div><button id="spah-a11y-reset" type="button">Reset all</button>';
    panel.innerHTML = html;
    document.body.appendChild(panel);

    function refresh() {
      var fontBtn = panel.querySelector('[data-act="font"]');
      fontBtn.setAttribute("aria-pressed", state.font ? "true" : "false");
      var span = fontBtn.querySelector("span");
      span.textContent = state.font ? "Text size (" + state.font + ")" : "Text size";
      toggles.forEach(function (t) {
        panel.querySelector('[data-id="' + t.id + '"]').setAttribute("aria-pressed", state[t.id] ? "true" : "false");
      });
    }
    refresh();

    function open(o) {
      panel.classList.toggle("open", o);
      btn.setAttribute("aria-expanded", o ? "true" : "false");
      if (o) panel.querySelector(".a11y-close").focus();
    }

    btn.addEventListener("click", function () { open(!panel.classList.contains("open")); });
    panel.querySelector(".a11y-close").addEventListener("click", function () { open(false); btn.focus(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("open")) { open(false); btn.focus(); }
    });

    panel.addEventListener("click", function (e) {
      var el = e.target.closest("button.opt");
      if (!el) return;
      if (el.getAttribute("data-act") === "font") {
        state.font = ((state.font || 0) + 1) % 4; // 0->1->2->3->0
      } else {
        var id = el.getAttribute("data-id");
        state[id] = !state[id];
      }
      applyAll(); save(); refresh();
    });

    panel.querySelector("#spah-a11y-reset").addEventListener("click", function () {
      state = {}; save(); applyAll(); refresh();
    });
  }

  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build);
})();
