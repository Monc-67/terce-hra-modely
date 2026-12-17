/* Meme Terče – celá hra v jednom souboru.
   Načítá ji krátká startovací stránka (Gemini / Google Sites).
   3D modely zbraní (CC-BY 4.0, Sketchfab): "Pistol" – h1ggs, "PPSh-41" – Artem Goyko,
   "The Degtyaryov machine gun (DP-27/DP-28)" – TheDevilsEye. */
(function () {
  var STYLE = "\n    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');\n\n    *, *::before, *::after {\n      box-sizing: border-box;\n      user-select: none;\n      -webkit-user-select: none;\n    }\n\n    html, body {\n      margin: 0;\n      padding: 0;\n      width: 100%;\n      height: 100%;\n      overflow: hidden;\n      background-color: #7dd3fc;\n      font-family: 'Inter', system-ui, -apple-system, sans-serif;\n      color: #f8fafc;\n    }\n\n    #game-canvas {\n      display: block;\n      width: 100%;\n      height: 100%;\n      cursor: crosshair;\n      touch-action: none;\n    }\n\n    #crosshair {\n      position: fixed;\n      top: 50%;\n      left: 50%;\n      width: 26px;\n      height: 26px;\n      transform: translate(-50%, -50%);\n      pointer-events: none;\n      z-index: 20;\n      transition: transform 0.08s ease-out;\n    }\n\n    #crosshair.hit {\n      transform: translate(-50%, -50%) scale(1.35);\n    }\n\n    #crosshair::before,\n    #crosshair::after {\n      content: '';\n      position: absolute;\n      background: rgba(255, 255, 255, 0.94);\n      box-shadow: 0 0 6px rgba(0, 0, 0, 0.9);\n      border-radius: 9999px;\n    }\n\n    #crosshair::before {\n      top: 50%;\n      left: 0;\n      right: 0;\n      height: 2px;\n      transform: translateY(-50%);\n    }\n\n    #crosshair::after {\n      left: 50%;\n      top: 0;\n      bottom: 0;\n      width: 2px;\n      transform: translateX(-50%);\n    }\n\n    .crosshair-dot {\n      position: absolute;\n      top: 50%;\n      left: 50%;\n      width: 5px;\n      height: 5px;\n      background: #facc15;\n      border-radius: 9999px;\n      transform: translate(-50%, -50%);\n      box-shadow: 0 0 8px rgba(250, 204, 21, 0.95);\n    }\n\n    #hit-flash {\n      position: fixed;\n      inset: 0;\n      pointer-events: none;\n      z-index: 15;\n      opacity: 0;\n      background: radial-gradient(circle, rgba(250, 204, 21, 0) 55%, rgba(250, 204, 21, 0.24) 100%);\n      transition: opacity 0.12s ease-out;\n    }\n\n    #minimap-canvas {\n      width: 184px;\n      height: 184px;\n      border-radius: 14px;\n      background: rgba(15, 23, 42, 0.88);\n      border: 1px solid rgba(148, 163, 184, 0.32);\n      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);\n      backdrop-filter: blur(8px);\n    }\n\n    @media (max-width: 640px) {\n      #minimap-canvas {\n        width: 132px;\n        height: 132px;\n      }\n    }\n\n    /* ===== Dotykové ovládání ===== */\n    #touch-controls {\n      display: none;\n      position: fixed;\n      inset: 0;\n      z-index: 15;\n      touch-action: none;\n      user-select: none;\n      -webkit-user-select: none;\n    }\n    #touch-controls.show { display: block; }\n    #tc-move-zone {\n      position: absolute;\n      left: 0;\n      bottom: 0;\n      width: 42%;\n      height: 70%;\n    }\n    #tc-look-zone {\n      position: absolute;\n      right: 0;\n      top: 0;\n      width: 58%;\n      height: 100%;\n    }\n    #tc-stick-base {\n      position: absolute;\n      width: 124px;\n      height: 124px;\n      margin: -62px 0 0 -62px;\n      border-radius: 50%;\n      background: rgba(15, 23, 42, 0.35);\n      border: 2px solid rgba(248, 250, 252, 0.35);\n      left: 90px;\n      top: calc(100% - 100px);\n      pointer-events: none;\n    }\n    #tc-stick-knob {\n      position: absolute;\n      width: 56px;\n      height: 56px;\n      left: 34px;\n      top: 34px;\n      border-radius: 50%;\n      background: rgba(251, 191, 36, 0.75);\n      box-shadow: 0 0 12px rgba(251, 191, 36, 0.5);\n    }\n    .tc-btn {\n      position: absolute;\n      width: 58px;\n      height: 58px;\n      border-radius: 50%;\n      background: rgba(15, 23, 42, 0.55);\n      border: 2px solid rgba(248, 250, 252, 0.4);\n      color: #f8fafc;\n      font: 800 20px/1 Inter, sans-serif;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: center;\n      gap: 2px;\n      touch-action: none;\n    }\n    .tc-btn small { font-size: 9px; font-weight: 700; opacity: 0.85; }\n    .tc-btn.on { background: rgba(251, 191, 36, 0.8); color: #0f172a; }\n    .tc-btn.pressed { transform: scale(0.92); background: rgba(251, 191, 36, 0.6); }\n    #tc-fire { width: 86px; height: 86px; right: 26px; bottom: 34px; background: rgba(220, 38, 38, 0.6); font-size: 30px; }\n    #tc-aim { right: 124px; bottom: 26px; }\n    #tc-jump { right: 30px; bottom: 134px; }\n    #tc-crouch { right: 98px; bottom: 102px; }\n    #tc-reload { right: 168px; bottom: 90px; }\n    #tc-switch { right: 192px; bottom: 22px; }\n    #tc-heal { right: 120px; bottom: 170px; }\n    body.touch-mode #pointer-tip { display: none; }\n    body.touch-mode #weapon-bar { top: 4px; bottom: auto; translate: none; transform: translateX(-50%) scale(0.7); transform-origin: top center; max-width: 340px; }\n    /* horní lišta a minimapa na mobilu nezachytávají dotyky – reagují jen jejich tlačítka */\n    body.touch-mode #hud, body.touch-mode #hud > div, body.touch-mode #weapon-bar, body.touch-mode #weapon-bar * { pointer-events: none !important; }\n    body.touch-mode #hud button, body.touch-mode #btn-reload { pointer-events: auto !important; }\n    #tc-heal.ready { background: rgba(34, 197, 94, 0.85); border-color: #bbf7d0; box-shadow: 0 0 16px rgba(34, 197, 94, 0.7); animation: tcPulse 0.9s ease-in-out infinite; }\n    @keyframes tcPulse { 50% { transform: scale(1.1); } }\n    #tc-heal-msg { position: fixed; left: 50%; top: 58%; transform: translateX(-50%); z-index: 22; padding: 6px 14px; border-radius: 12px; background: rgba(2,6,23,0.85); border: 1px solid #4ade80; color: #bbf7d0; font: 800 14px Inter, sans-serif; pointer-events: none; opacity: 0; transition: opacity 0.25s; }\n    #tc-heal-msg.show { opacity: 1; }\n    /* nízké obrazovky (telefon na šířku + lišty prohlížeče) */\n    @media (max-height: 360px) {\n      .tc-btn { width: 48px; height: 48px; font-size: 17px; }\n      .tc-btn small { font-size: 8px; }\n      #tc-fire { width: 72px; height: 72px; right: 16px; bottom: 18px; font-size: 26px; }\n      #tc-aim { right: 98px; bottom: 12px; }\n      #tc-switch { right: 156px; bottom: 12px; }\n      #tc-crouch { right: 86px; bottom: 70px; }\n      #tc-reload { right: 144px; bottom: 66px; }\n      #tc-jump { right: 22px; bottom: 100px; }\n      #tc-heal { right: 82px; bottom: 126px; }\n      #tc-stick-base { width: 104px; height: 104px; margin: -52px 0 0 -52px; left: 72px; top: calc(100% - 76px); }\n      #tc-stick-knob { left: 26px; top: 26px; width: 50px; height: 50px; }\n      body.touch-mode #minimap-canvas { width: 70px !important; height: 70px !important; }\n    }\n    body.touch-mode #weapon-bar .weapon-btn,\n    body.touch-mode #weapon-bar .weapon-btn + .weapon-btn,\n    body.touch-mode #weapon-bar .h-6.w-px { display: none; }\n    body.touch-mode #minimap-canvas { width: 92px !important; height: 92px !important; pointer-events: none; }\n    body.touch-mode #hud { padding: 6px; }\n    #tc-switch small { max-width: 54px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n    body.touch-mode #game-canvas { cursor: default; }\n    #rotate-hint {\n      display: none;\n      position: fixed;\n      inset: 0;\n      z-index: 60;\n      background: rgba(2, 6, 23, 0.92);\n      color: #f8fafc;\n      font: 800 22px/1.4 Inter, sans-serif;\n      align-items: center;\n      justify-content: center;\n      text-align: center;\n      padding: 24px;\n    }\n    #rotate-hint.show { display: flex; }\n    /* na výšku: lišta se zdravím pod horní lištou, aby se nepřekrývala */\n    @media (orientation: portrait) {\n      body.touch-mode #weapon-bar { top: 64px; }\n      body.touch-mode #hud .text-lg { font-size: 15px; }\n    }\n    #qr-overlay { display: none; }\n    #qr-overlay.show { display: flex; }\n    #qr-box img, #qr-box svg { width: 220px; height: 220px; image-rendering: pixelated; }\n  ";
  var MARKUP = "\n  <canvas id=\"game-canvas\"></canvas>\n  <div id=\"hit-flash\"></div>\n\n  <!-- Zaměřovací kříž -->\n  <div id=\"crosshair\" class=\"hidden\">\n    <div class=\"crosshair-dot\"></div>\n  </div>\n\n  <!-- Popisek při pohledu na lékárničku -->\n  <div id=\"heal-prompt\" class=\"hidden fixed top-1/2 left-1/2 -translate-x-1/2 translate-y-6 px-3.5 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/70 text-emerald-300 font-extrabold text-sm pointer-events-none z-20 shadow-xl\"></div>\n\n  <!-- Horní HUD během hry -->\n  <div id=\"hud\" class=\"hidden fixed top-0 left-0 right-0 p-3 sm:p-4 z-20 pointer-events-none flex items-start justify-between gap-3\">\n    <div class=\"pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3 bg-slate-900/85 border border-slate-700/70 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-xl\">\n      <div>\n        <div class=\"text-[10px] uppercase tracking-wider text-slate-400 font-semibold\">Skóre</div>\n        <div id=\"hud-score\" class=\"text-lg sm:text-xl font-extrabold text-amber-300 leading-tight\">0</div>\n      </div>\n      <div class=\"h-7 w-px bg-slate-700/80\"></div>\n      <div>\n        <div class=\"text-[10px] uppercase tracking-wider text-slate-400 font-semibold\">Čas</div>\n        <div id=\"hud-time\" class=\"text-lg sm:text-xl font-extrabold text-white leading-tight\">120s</div>\n      </div>\n      <div class=\"h-7 w-px bg-slate-700/80\"></div>\n      <div>\n        <div class=\"text-[10px] uppercase tracking-wider text-slate-400 font-semibold\">Terče</div>\n        <div id=\"hud-hits\" class=\"text-lg sm:text-xl font-extrabold text-emerald-400 leading-tight\">0</div>\n      </div>\n      <div id=\"combo-badge\" class=\"hidden px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold\">\n        KOMBO <span id=\"hud-combo\">x1</span>\n      </div>\n    </div>\n\n    <div class=\"pointer-events-auto flex flex-col items-end gap-2\">\n      <div class=\"flex items-center gap-2\">\n        <button id=\"btn-sound\" type=\"button\" title=\"Přepnout zvuk\" class=\"px-3 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700/70 backdrop-blur-md text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 cursor-pointer\">\n          <span id=\"sound-icon\">🔊</span>\n          <span class=\"hidden sm:inline\" id=\"sound-label\">Zvuk</span>\n        </button>\n        <button id=\"btn-fullscreen\" type=\"button\" title=\"Celá obrazovka\" class=\"hidden px-3 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700/70 backdrop-blur-md text-xs sm:text-sm font-semibold text-slate-100 transition cursor-pointer\">⛶</button>\n        <button id=\"btn-pause\" type=\"button\" title=\"Pauza (Esc / P)\" class=\"px-3 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700/70 backdrop-blur-md text-xs sm:text-sm font-semibold transition cursor-pointer\">\n          ⏸ Pauza\n        </button>\n      </div>\n      <canvas id=\"minimap-canvas\" width=\"184\" height=\"184\"></canvas>\n    </div>\n  </div>\n\n  <!-- Spodní lišta se zbraněmi, zásobníkem, nízkým health barem hráče a nápovědou -->\n  <div id=\"weapon-bar\" class=\"hidden fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1.5 w-full max-w-3xl px-3\">\n    <div class=\"pointer-events-auto w-full max-w-xs bg-slate-900/85 border border-slate-700/80 backdrop-blur-md px-3 py-1 rounded-xl shadow-lg\">\n      <div class=\"flex items-center justify-between text-[11px] font-bold mb-0.5 leading-none\">\n        <span class=\"text-rose-300 uppercase tracking-wider\">❤️ Zdraví</span>\n        <span id=\"hud-hp-text\" class=\"text-white font-extrabold\">100 / 100</span>\n      </div>\n      <div class=\"w-full h-1.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700/70\">\n        <div id=\"hud-hp-bar\" class=\"h-full w-full bg-gradient-to-r from-rose-500 via-red-500 to-emerald-400 transition-all duration-150\"></div>\n      </div>\n    </div>\n\n    <div class=\"pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-slate-900/85 border border-slate-700/80 backdrop-blur-md p-1.5 rounded-2xl shadow-2xl\">\n      <button id=\"btn-weapon-1\" type=\"button\" class=\"weapon-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition bg-amber-400 text-slate-950 shadow cursor-pointer\">\n        <span class=\"px-1.5 py-0.5 rounded bg-slate-950/20 text-[11px]\">1</span>\n        <span>Pistole</span>\n        <span id=\"badge-ammo-pistol\" class=\"px-1.5 py-0.5 rounded bg-slate-950/25 text-[11px] font-extrabold\">12/12</span>\n      </button>\n      <button id=\"btn-weapon-2\" type=\"button\" class=\"weapon-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition text-slate-200 hover:bg-slate-800 cursor-pointer\">\n        <span class=\"px-1.5 py-0.5 rounded bg-slate-700 text-[11px]\">2</span>\n        <span>PPŠ-41</span>\n        <span id=\"badge-ammo-ppsh\" class=\"px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[11px] font-extrabold\">3 250b</span>\n      </button>\n      <button id=\"btn-weapon-3\" type=\"button\" class=\"weapon-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition text-slate-200 hover:bg-slate-800 cursor-pointer\">\n        <span class=\"px-1.5 py-0.5 rounded bg-slate-700 text-[11px]\">3</span>\n        <span>DP-27</span>\n        <span id=\"badge-ammo-dp27\" class=\"px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 text-[11px] font-extrabold\">7 500b</span>\n      </button>\n\n      <div class=\"h-6 w-px bg-slate-700/80 mx-0.5\"></div>\n\n      <div class=\"flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/75 border border-slate-700/70\">\n        <span class=\"text-[11px] uppercase tracking-wider text-slate-400 font-semibold\">Náboje</span>\n        <span id=\"hud-ammo\" class=\"text-sm sm:text-base font-extrabold text-amber-300\">12 / 12</span>\n        <button id=\"btn-reload\" type=\"button\" title=\"Přebít (R)\" class=\"ml-1 px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-slate-200 transition cursor-pointer\">\n          R • Přebít\n        </button>\n      </div>\n    </div>\n\n    <div id=\"pointer-tip\" class=\"text-[11px] sm:text-xs text-slate-100 bg-slate-950/80 border border-slate-800 px-3 py-1 rounded-full backdrop-blur-sm text-center\">\n      WASD/Šipky: pohyb • Space: skok • E: lékárnička • Levý Ctrl: přikrčení • Levý Shift: běh • R: přebít • 1/2/3 nebo kolečko: zbraň\n    </div>\n  </div>\n\n  <!-- Dotykové ovládání (mobil) -->\n  <div id=\"touch-controls\">\n    <div id=\"tc-look-zone\"></div>\n    <div id=\"tc-move-zone\"><div id=\"tc-stick-base\"><div id=\"tc-stick-knob\"></div></div></div>\n    <button id=\"tc-fire\" class=\"tc-btn\" type=\"button\">🔥</button>\n    <button id=\"tc-aim\" class=\"tc-btn\" type=\"button\">🎯<small>Mířit</small></button>\n    <button id=\"tc-jump\" class=\"tc-btn\" type=\"button\">⤒<small>Skok</small></button>\n    <button id=\"tc-crouch\" class=\"tc-btn\" type=\"button\">⤓<small>Krčit</small></button>\n    <button id=\"tc-reload\" class=\"tc-btn\" type=\"button\">↻<small>Přebít</small></button>\n    <button id=\"tc-switch\" class=\"tc-btn\" type=\"button\">⇄<small>Zbraň</small></button>\n    <button id=\"tc-heal\" class=\"tc-btn\" type=\"button\">✚<small>Lék</small></button>\n  </div>\n  <div id=\"tc-heal-msg\"></div>\n  <div id=\"rotate-hint\">\n    <div>\n      <div style=\"font-size:40px\">📱↻</div>\n      <div>Otoč telefon na šířku</div>\n      <div style=\"font:600 13px/1.4 Inter,sans-serif;opacity:.75;margin:8px 0 16px\">Když se obrazovka neotáčí, zapni na telefonu automatické otáčení.</div>\n      <button id=\"btn-rotate-lock\" type=\"button\" style=\"display:block;width:100%;margin:0 auto 10px;padding:12px 18px;border-radius:14px;border:0;background:#fbbf24;color:#0f172a;font:800 15px Inter,sans-serif\">↻ Otočit na šířku</button>\n      <button id=\"btn-rotate-skip\" type=\"button\" style=\"display:block;width:100%;margin:0 auto;padding:10px 18px;border-radius:14px;border:1px solid #475569;background:transparent;color:#e2e8f0;font:700 14px Inter,sans-serif\">Hrát i na výšku</button>\n    </div>\n  </div>\n\n  <!-- QR kód hry -->\n  <div id=\"qr-overlay\" class=\"fixed inset-0 z-50 items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm\">\n    <div class=\"bg-slate-900 border border-slate-700 rounded-3xl p-6 text-center space-y-3 shadow-2xl max-w-sm w-full\">\n      <h2 class=\"text-xl font-extrabold text-white\">📱 Hraj na mobilu</h2>\n      <p class=\"text-sm text-slate-300\">Naskenuj QR kód fotoaparátem telefonu.</p>\n      <div id=\"qr-box\" class=\"mx-auto bg-white rounded-2xl p-3 inline-block\"></div>\n      <p id=\"qr-url\" class=\"text-[11px] text-slate-400 break-all\"></p>\n      <button id=\"btn-qr-close\" type=\"button\" class=\"w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm cursor-pointer\">Zavřít</button>\n    </div>\n  </div>\n\n  <!-- Původní úvodní menu -->\n  <div id=\"menu-overlay\" class=\"fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto\">\n    <div class=\"w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-auto\">\n      <div class=\"space-y-2\">\n        <div class=\"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider\">\n          Školní 3D Projekt • Three.js\n        </div>\n        <h1 class=\"text-2xl sm:text-4xl font-extrabold tracking-tight text-white\">\n          Meme Terče: Bunkr, Chodby a Zahrada\n        </h1>\n        <p class=\"text-sm sm:text-base text-slate-300 leading-relaxed\">\n          Procházejte denním komplexem místností, chodeb a slunečné zahrady, skákejte na <strong>Mezerník</strong>, krčte se na <strong>Levý Ctrl</strong>, běhejte na <strong>Levý Shift</strong> a sestřelujte meme terče i nepřátelský dron se zónovým bonusem až <strong>+100 % za střed</strong>.\n        </p>\n      </div>\n\n      <div class=\"bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4\">\n        <img id=\"meme-preview\" src=\"\" alt=\"Náhled terče\" class=\"w-24 h-24 rounded-2xl object-cover border-2 border-amber-400/70 bg-slate-950 shrink-0 shadow-md\" />\n        <div class=\"flex-1 space-y-2 text-center sm:text-left\">\n          <div class=\"text-sm font-bold text-white\">Aktuální terč</div>\n          <p id=\"meme-status\" class=\"text-xs text-slate-300\">\n            Používá se vestavěný záložní terč. Můžete nahrát vlastní terčové obrázky.\n          </p>\n          <div class=\"flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1\">\n            <label class=\"cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs sm:text-sm font-semibold transition\">\n              <span>🖼️ Nahrát vlastní terče</span>\n              <input id=\"meme-file-input\" type=\"file\" accept=\"image/*\" multiple class=\"hidden\" />\n            </label>\n            <button id=\"btn-reset-meme\" type=\"button\" class=\"px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 text-xs font-semibold transition cursor-pointer\">\n              Výchozí terč\n            </button>\n          </div>\n        </div>\n      </div>\n\n      <div class=\"grid grid-cols-1 sm:grid-cols-2 gap-3\">\n        <div class=\"bg-slate-800/50 border border-slate-700/70 rounded-2xl p-3.5\">\n          <label for=\"select-duration\" class=\"block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5\">Délka kola</label>\n          <select id=\"select-duration\" class=\"w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-amber-400\">\n            <option value=\"90\">90 sekund (Rychlé kolo)</option>\n            <option value=\"120\" selected>120 sekund (Standard)</option>\n            <option value=\"180\">180 sekund (Maraton)</option>\n          </select>\n        </div>\n\n        <div class=\"bg-slate-800/50 border border-slate-700/70 rounded-2xl p-3.5\">\n          <label for=\"select-difficulty\" class=\"block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5\">Tempo a pohyb terčů</label>\n          <select id=\"select-difficulty\" class=\"w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-amber-400\">\n            <option value=\"chill\">Klidná (Snazší trefování)</option>\n            <option value=\"normal\" selected>Klasická (Vyvážená akce)</option>\n            <option value=\"chaos\">Chaos (Rychlejší terče)</option>\n          </select>\n        </div>\n      </div>\n\n      <div class=\"grid grid-cols-1 sm:grid-cols-2 gap-3\">\n        <div class=\"bg-slate-800/50 border border-slate-700/70 rounded-2xl p-3.5\">\n          <label for=\"select-controls\" class=\"block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5\">Ovládání</label>\n          <select id=\"select-controls\" class=\"w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-semibold text-white focus:outline-none focus:border-amber-400\">\n            <option value=\"auto\">Automaticky</option>\n            <option value=\"pc\">PC – myš a klávesnice</option>\n            <option value=\"mobile\">Mobil – dotykové</option>\n          </select>\n          <p id=\"controls-detected\" class=\"text-[11px] text-slate-400 mt-1.5\"></p>\n        </div>\n        <button id=\"btn-qr\" type=\"button\" class=\"bg-slate-800/50 hover:bg-slate-800 border border-slate-700/70 rounded-2xl p-3.5 text-left cursor-pointer transition\">\n          <span class=\"block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5\">Hrát na mobilu</span>\n          <span class=\"block text-sm font-bold text-white\">📱 Ukázat QR kód</span>\n        </button>\n      </div>\n\n      <div class=\"text-xs text-slate-400 bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 leading-relaxed\">\n        <strong class=\"text-slate-200\">Ovládání:</strong> <span class=\"text-slate-200\">W A S D</span> nebo <span class=\"text-slate-200\">Šipky</span> = pohyb • <span class=\"text-slate-200\">Space</span> = skok • <span class=\"text-slate-200\">Levý Ctrl</span> = přikrčení • <span class=\"text-slate-200\">Levý Shift</span> = běh • <span class=\"text-slate-200\">Levý klik</span> = střelba • <span class=\"text-slate-200\">Pravý klik</span> = zoom • <span class=\"text-slate-200\">R</span> = přebití • <span class=\"text-slate-200\">1 / 2 / 3</span> nebo <span class=\"text-slate-200\">kolečko</span> = zbraň • <span class=\"text-slate-200\">P / Esc</span> = pauza.\n      </div>\n\n      <button id=\"btn-start\" type=\"button\" class=\"w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-base sm:text-lg shadow-lg shadow-amber-500/20 transition transform active:scale-[0.99] cursor-pointer\">\n        ▶ Spustit hru\n      </button>\n      <button id=\"btn-newwin\" type=\"button\" class=\"hidden w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm transition cursor-pointer\">\n        🖥 Hrát v novém okně – lepší ovládání myší\n      </button>\n      <p class=\"text-[10px] leading-snug text-slate-500 text-center\">\n        3D modely zbraní (CC-BY 4.0, Sketchfab): „Pistol“ – h1ggs, „PPSh-41“ – Artem Goyko,\n        „The Degtyaryov machine gun (DP-27/DP-28)“ – TheDevilsEye. Modely byly zmenšeny a upraveny.\n      </p>\n    </div>\n  </div>\n\n  <!-- Modální okno pauzy -->\n  <div id=\"pause-overlay\" class=\"hidden fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm\">\n    <div class=\"w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 text-center space-y-5 shadow-2xl\">\n      <h2 class=\"text-2xl font-extrabold text-white\">Hra pozastavena</h2>\n      <p class=\"text-sm text-slate-300\">Můžete pokračovat v aktuálním kole nebo se vrátit do hlavního menu a změnit terčový obrázek či nastavení.</p>\n      <div class=\"flex flex-col sm:flex-row gap-3\">\n        <button id=\"btn-resume\" type=\"button\" class=\"flex-1 py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition cursor-pointer\">\n          ▶ Pokračovat\n        </button>\n        <button id=\"btn-restart-pause\" type=\"button\" class=\"flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm transition cursor-pointer\">\n          ↻ Od začátku\n        </button>\n        <button id=\"btn-menu-pause\" type=\"button\" class=\"py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-bold text-sm transition cursor-pointer\">\n          Menu\n        </button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Obrazovka konce kola (Game Over) -->\n  <div id=\"gameover-overlay\" class=\"hidden fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md\">\n    <div class=\"w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 text-center space-y-5 shadow-2xl\">\n      <div class=\"inline-block px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase\">\n        Kolo dokončeno\n      </div>\n      <h2 id=\"gameover-title\" class=\"text-3xl font-extrabold text-white\">Výsledky</h2>\n\n      <div class=\"grid grid-cols-2 gap-3 text-left\">\n        <div class=\"bg-slate-800/70 border border-slate-700/70 rounded-2xl p-3.5\">\n          <div class=\"text-xs text-slate-400\">Konečné skóre</div>\n          <div id=\"final-score\" class=\"text-2xl font-extrabold text-amber-300\">0</div>\n        </div>\n        <div class=\"bg-slate-800/70 border border-slate-700/70 rounded-2xl p-3.5\">\n          <div class=\"text-xs text-slate-400\">Nejlepší skóre</div>\n          <div id=\"final-best\" class=\"text-2xl font-extrabold text-emerald-400\">0</div>\n        </div>\n        <div class=\"bg-slate-800/70 border border-slate-700/70 rounded-2xl p-3.5\">\n          <div class=\"text-xs text-slate-400\">Sestřelené terče</div>\n          <div id=\"final-hits\" class=\"text-xl font-bold text-white\">0</div>\n        </div>\n        <div class=\"bg-slate-800/70 border border-slate-700/70 rounded-2xl p-3.5\">\n          <div class=\"text-xs text-slate-400\">Přesnost střelby</div>\n          <div id=\"final-accuracy\" class=\"text-xl font-bold text-sky-300\">0%</div>\n        </div>\n      </div>\n\n      <div class=\"flex flex-col sm:flex-row gap-3 pt-1\">\n        <button id=\"btn-play-again\" type=\"button\" class=\"flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold text-sm transition cursor-pointer\">\n          ↻ Hrát znovu\n        </button>\n        <button id=\"btn-back-menu\" type=\"button\" class=\"py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-sm transition cursor-pointer\">\n          Hlavní menu\n        </button>\n      </div>\n    </div>\n  </div>\n\n  <div id=\"fallback-error\" class=\"hidden fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950 text-center\">\n    <div class=\"max-w-md bg-slate-900 border border-rose-500/40 rounded-3xl p-6 space-y-3\">\n      <h2 class=\"text-xl font-bold text-rose-400\">Nepodařilo se načíst knihovnu Three.js</h2>\n      <p class=\"text-sm text-slate-300\">Hra vyžaduje připojení k internetu pro načtení Three.js z CDN. Zkontrolujte připojení a obnovte stránku.</p>\n    </div>\n  </div>\n";
  var LIBS = ["https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js", "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"];

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement('script');
      el.src = src;
      el.onload = resolve;
      el.onerror = function () { reject(src); };
      document.head.appendChild(el);
    });
  }

  function showError(msg) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#020617;color:#f8fafc;font:600 16px sans-serif;padding:24px;text-align:center;z-index:99';
    d.textContent = msg;
    document.body.appendChild(d);
  }

  function boot() {
    if (!document.querySelector('meta[name="viewport"]')) {
      var mv = document.createElement('meta');
      mv.name = 'viewport';
      mv.content = 'width=device-width, initial-scale=1.0';
      document.head.appendChild(mv);
    }
    var st = document.createElement('style');
    st.textContent = STYLE;
    document.head.appendChild(st);
    document.body.insertAdjacentHTML('afterbegin', MARKUP);
    LIBS.reduce(function (p, src) {
      return p.then(function () { return loadScript(src); });
    }, Promise.resolve()).then(function () {
      startGame();
    }).catch(function (src) {
      showError('Nepodařilo se načíst knihovnu: ' + src + ' – zkontroluj připojení k internetu.');
    });
  }

  function startGame() {
    // ===== NASTAVENÍ PRO WEB (Google Sites) =====
    // Adresa složky s 3D modely zbraní na GitHubu (přes jsDelivr). Nahraď TVUJ-UCET svým uživatelským jménem.
    const MODEL_BASE_URL = 'https://cdn.jsdelivr.net/gh/Monc-67/terce-hra-modely@main/';
    const MODEL_FILES = { pistol: 'pistol.glb', ppsh: 'ppsh.glb', dp27: 'dp27.glb' };
    // Adresa publikované stránky na Google Sites – z ní se vytvoří QR kód v menu.
    const GAME_PAGE_URL = (window.TERCE_CONFIG && window.TERCE_CONFIG.pageUrl) || 'https://sites.google.com/view/TVOJE-STRANKA';

    const GAME_CONFIG = {
      playerRadius: 0.65,
      playerEyeHeight: 1.72,
      crouchEyeHeight: 1.02,
      walkSpeed: 6.2,
      sprintSpeed: 10.6,
      crouchSpeed: 3.3,
      jumpVelocity: 7.4,
      gravity: 19.5,
      mouseSensitivity: 0.00125,
      adsSensitivityFactor: 0.55,
      defaultFov: 72,
      zoomFov: 44,
      maxTargets: 26,
      respawnDelay: 0.45,
      playerMaxHp: 100,
      healRespawnDelay: 16.0,
      droneMaxHp: 140,
      droneSpeed: 3.1,
      droneAttackInterval: 2.35,
      droneDamage: 12,
      droneRespawnDelay: 8.0,
      bestScoreKey: 'meme_3d_rooms_best_score_v1'
    };

    const DIFFICULTIES = {
      chill: { speedMult: 0.65, scoreMult: 0.85, bobAmp: 0.14 },
      normal: { speedMult: 1.0, scoreMult: 1.0, bobAmp: 0.24 },
      chaos: { speedMult: 1.48, scoreMult: 1.35, bobAmp: 0.36 }
    };

    const WEAPON_ORDER = ['pistol', 'ppsh', 'dp27'];
    const WEAPON_UNLOCK_SCORES = {
      pistol: 0,
      ppsh: 3250,
      dp27: 7500
    };

    /* Vlastnosti zbraní:
       magSize          – náboje v zásobníku
       reloadDuration   – délka přebíjení (s)
       fireInterval     – pauza mezi výstřely (s); menší = rychlejší střelba
       spread           – základní rozptyl (zlomek šířky obrazovky; 0.01 = max ±0,5 %), při míření ×0.45
       recoilSpreadMult – o kolik se rozptyl zvětší s každou ranou v dávce (0.23 = +23 % základního rozptylu za ránu)
       maxBloom         – strop zvětšení rozptylu (1.3 = rozptyl může vyrůst nejvýš na 2,3× základní)
       recoilRecovery   – jak rychle se zbraň uklidní (počet "ran" za sekundu, o které klesne nahromaděný ráz)
       recoilClimb      – o kolik hlaveň trvale vyskočí nahoru za každou ránu (radiány; 0.01 ≈ 0,57°), sčítá se
       recoilYaw        – náhodné uhýbání do stran za ránu (radiány), sčítá se
       recoilZ          – cuknutí modelu zbraně dozadu (jen vzhled)
       recoilPitch      – krátké poskočení pohledu při výstřelu (rychle se vrátí)
       pitchFreq        – výška tónu výstřelu (Hz), noiseDur – délka zvuku výstřelu (s)
       pointsPerHit     – základní body za terč */
    const RECOIL_MAX_CLIMB = 0.14; // nejvyšší možné vyskočení hlavně (≈ 8°)

    const WEAPONS = {
      pistol: {
        id: 'pistol',
        name: 'Pistole',
        magSize: 12,
        reloadDuration: 0.72,
        fireInterval: 0.28,
        spread: 0.010,
        recoilSpreadMult: 0.06,
        pointsPerHit: 100,
        recoilZ: 0.11,
        recoilPitch: 0.07,
        // Sčítaný zpětný ráz (viz popis u WEAPONS):
        recoilClimb: 0.012,
        recoilYaw: 0.002,
        maxBloom: 0.5,
        recoilRecovery: 7.6,
        pitchFreq: 210,
        noiseDur: 0.09
      },
      ppsh: {
        id: 'ppsh',
        name: 'PPŠ-41',
        magSize: 30,
        reloadDuration: 1.35,
        fireInterval: 0.075,
        spread: 0.014,
        recoilSpreadMult: 0.08,
        pointsPerHit: 100,
        recoilZ: 0.075,
        recoilPitch: 0.045,
        recoilClimb: 0.004,
        recoilYaw: 0.002,
        maxBloom: 0.6,
        recoilRecovery: 7,
        pitchFreq: 135,
        noiseDur: 0.065
      },
      dp27: {
        id: 'dp27',
        name: 'DP-27',
        magSize: 47,
        reloadDuration: 2.35,
        fireInterval: 0.115,
        spread: 0.045,
        recoilSpreadMult: 0.5,
        pointsPerHit: 100,
        recoilZ: 0.185,
        recoilPitch: 0.125,
        recoilClimb: 0.011,
        recoilYaw: 0.006,
        maxBloom: 1.6,
        recoilRecovery: 3.5,
        pitchFreq: 105,
        noiseDur: 0.11
      }
    };

    // Nastavení 3D modelů zbraní (natočení, velikost, poloha v ruce a při míření)
    const WEAPON_MODEL_CFG = {
      pistol: { rotX: 0, rotY: Math.PI, span: 0.27, muzzleY: 0.80, hip: { x: 0.20, y: -0.19, z: -0.40 }, ads: { x: 0.0, y: -0.090, z: -0.34 } },
      ppsh: { rotX: 0, rotY: -Math.PI / 2, span: 0.80, muzzleY: 0.62, hip: { x: 0.21, y: -0.20, z: -0.42 }, ads: { x: 0.0, y: -0.085, z: -0.30 } },
      dp27: { rotX: -0.252, rotY: 0, span: 1.02, muzzleY: 0.47, hip: { x: 0.22, y: -0.21, z: -0.46 }, ads: { x: 0.0, y: -0.092, z: -0.40 } }
    };
    const WEAPON_LAYER = 1;

    function safeReadBestScore() {
      try {
        const raw = localStorage.getItem(GAME_CONFIG.bestScoreKey);
        const parsed = Number(raw || 0);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
      } catch (_) {
        return 0;
      }
    }

    function safeWriteBestScore(val) {
      try {
        localStorage.setItem(GAME_CONFIG.bestScoreKey, String(val));
      } catch (_) {}
    }

    const state = {
      phase: 'menu',
      score: 0,
      bestScore: safeReadBestScore(),
      hits: 0,
      shotsFired: 0,
      combo: 0,
      timeLeft: 120,
      duration: 120,
      difficulty: 'normal',
      playerHp: GAME_CONFIG.playerMaxHp,
      playerMaxHp: GAME_CONFIG.playerMaxHp,
      currentWeapon: 'pistol',
      ammo: {
        pistol: WEAPONS.pistol.magSize,
        ppsh: WEAPONS.ppsh.magSize,
        dp27: WEAPONS.dp27.magSize
      },
      isReloading: false,
      reloadTimer: 0,
      reloadDuration: 1,
      fireCooldown: 0,
      isFiring: false,
      isAiming: false,
      isSprinting: false,
      isCrouching: false,
      crouchToggleActive: false,
      isGrounded: true,
      verticalVelocity: 0,
      currentEyeHeight: GAME_CONFIG.playerEyeHeight,
      soundEnabled: true,
      pointerLocked: false,
      yaw: 0,
      pitch: 0,
      walkBobTimer: 0,
      recoilOffset: 0,
      recoilPitchOffset: 0,
      recoilHeat: 0,
      recoilClimb: 0,
      recoilYawDrift: 0,
      shotHeatBefore: 0,
      sinceShot: 9,
      weaponSwitchAnim: 0,
      lastFrameTime: performance.now(),
      respawnTimer: 0
    };

    const keys = new Set();
    const joystickInput = { x: 0, y: 0 };

    class SoundFX {
      constructor() {
        this.ctx = null;
      }

      ensureContext() {
        if (!state.soundEnabled) return null;
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      }

      playShot(weaponKey) {
        const ctx = this.ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const spec = WEAPONS[weaponKey];

        const bufferSize = Math.floor(ctx.sampleRate * spec.noiseDur);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(
          weaponKey === 'dp27' ? 680 : weaponKey === 'ppsh' ? 950 : 1400,
          now
        );
        filter.Q.value = 0.8;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(weaponKey === 'dp27' ? 0.24 : weaponKey === 'ppsh' ? 0.16 : 0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + spec.noiseDur);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);

        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(spec.pitchFreq, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + spec.noiseDur);

        oscGain.gain.setValueAtTime(0.2, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + spec.noiseDur);

        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + spec.noiseDur);
      }

      playHit(comboCount) {
        const ctx = this.ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        const pitchBoost = Math.min(comboCount * 35, 350);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520 + pitchBoost, now);
        osc.frequency.exponentialRampToValueAtTime(880 + pitchBoost, now + 0.11);

        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      }

      playSwitch() {
        const ctx = this.ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.setValueAtTime(460, now + 0.04);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      }

      playReload() {
        const ctx = this.ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.setValueAtTime(360, now + 0.08);
        osc.frequency.setValueAtTime(520, now + 0.16);

        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      }

      playEmpty() {
        const ctx = this.ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(160, now);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      }

      playJump() {
        const ctx = this.ensureContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(155, now);
        osc.frequency.exponentialRampToValueAtTime(295, now + 0.11);

        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    }

    const soundFX = new SoundFX();

    function createDefaultMemeCanvas() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#facc15');
      grad.addColorStop(0.55, '#f97316');
      grad.addColorStop(1, '#ea580c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      const rings = [
        { r: 238, color: 'rgba(120, 53, 15, 0.24)' },
        { r: 194, color: 'rgba(255, 255, 255, 0.16)' },
        { r: 152, color: 'rgba(154, 52, 18, 0.22)' }
      ];
      rings.forEach((ring) => {
        ctx.beginPath();
        ctx.arc(256, 256, ring.r, 0, Math.PI * 2);
        ctx.fillStyle = ring.color;
        ctx.fill();
      });

      ctx.fillStyle = '#fefce8';
      ctx.beginPath();
      ctx.arc(256, 256, 118, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(216, 236, 16, 24, -0.14, 0, Math.PI * 2);
      ctx.ellipse(296, 236, 16, 24, 0.14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(190, 204);
      ctx.lineTo(234, 218);
      ctx.moveTo(322, 204);
      ctx.lineTo(278, 218);
      ctx.stroke();

      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(212, 274);
      ctx.lineTo(300, 274);
      ctx.quadraticCurveTo(294, 326, 256, 326);
      ctx.quadraticCurveTo(218, 326, 212, 274);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 54px Inter, sans-serif';
      ctx.strokeText('Když tě trefí', 256, 78);
      ctx.fillText('Když tě trefí', 256, 78);

      ctx.lineWidth = 5;
      ctx.fillStyle = '#0f172a';
      [154, 174, 266, 286].forEach((xSpike) => {
        ctx.beginPath();
        ctx.moveTo(xSpike - 8, 434);
        ctx.lineTo(xSpike, 404);
        ctx.lineTo(xSpike + 8, 434);
        ctx.closePath();
        ctx.fill();
      });

      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#fde047';
      ctx.font = '900 56px Inter, sans-serif';
      ctx.strokeText('MEME TERČ!', 256, 476);
      ctx.fillText('MEME TERČ!', 256, 476);

      return c;
    }

    const defaultMemeDataUrl = createDefaultMemeCanvas().toDataURL('image/png');
    let uploadedMemeDataUrls = [];
    let currentMemeIndex = 0;
    let memeTexture = null;

    const dom = {
      canvas: document.getElementById('game-canvas'),
      hitFlash: document.getElementById('hit-flash'),
      crosshair: document.getElementById('crosshair'),
      hud: document.getElementById('hud'),
      hudScore: document.getElementById('hud-score'),
      hudTime: document.getElementById('hud-time'),
      hudHits: document.getElementById('hud-hits'),
      comboBadge: document.getElementById('combo-badge'),
      hudCombo: document.getElementById('hud-combo'),
      minimapCanvas: document.getElementById('minimap-canvas'),
      weaponBar: document.getElementById('weapon-bar'),
      btnWeapon1: document.getElementById('btn-weapon-1'),
      btnWeapon2: document.getElementById('btn-weapon-2'),
      btnWeapon3: document.getElementById('btn-weapon-3'),
      badgeAmmoPistol: document.getElementById('badge-ammo-pistol'),
      badgeAmmoPpsh: document.getElementById('badge-ammo-ppsh'),
      badgeAmmoDp27: document.getElementById('badge-ammo-dp27'),
      hudAmmo: document.getElementById('hud-ammo'),
      hudHpText: document.getElementById('hud-hp-text'),
      hudHpBar: document.getElementById('hud-hp-bar'),
      healPrompt: document.getElementById('heal-prompt'),
      btnReload: document.getElementById('btn-reload'),
      pointerTip: document.getElementById('pointer-tip'),
      btnSound: document.getElementById('btn-sound'),
      soundIcon: document.getElementById('sound-icon'),
      soundLabel: document.getElementById('sound-label'),
      btnPause: document.getElementById('btn-pause'),
      menuOverlay: document.getElementById('menu-overlay'),
      memePreview: document.getElementById('meme-preview'),
      memeStatus: document.getElementById('meme-status'),
      memeFileInput: document.getElementById('meme-file-input'),
      btnResetMeme: document.getElementById('btn-reset-meme'),
      selectDuration: document.getElementById('select-duration'),
      selectDifficulty: document.getElementById('select-difficulty'),
      btnStart: document.getElementById('btn-start'),
      pauseOverlay: document.getElementById('pause-overlay'),
      btnResume: document.getElementById('btn-resume'),
      btnRestartPause: document.getElementById('btn-restart-pause'),
      btnMenuPause: document.getElementById('btn-menu-pause'),
      gameoverOverlay: document.getElementById('gameover-overlay'),
      gameoverTitle: document.getElementById('gameover-title'),
      finalScore: document.getElementById('final-score'),
      finalBest: document.getElementById('final-best'),
      finalHits: document.getElementById('final-hits'),
      finalAccuracy: document.getElementById('final-accuracy'),
      btnPlayAgain: document.getElementById('btn-play-again'),
      btnBackMenu: document.getElementById('btn-back-menu'),
      fallbackError: document.getElementById('fallback-error')
    };

    const targets = [];
    const healPickups = [];
    let enemyDrone = null;

    function getActiveMemeUrl() {
      if (uploadedMemeDataUrls.length > 0) {
        return uploadedMemeDataUrls[currentMemeIndex % uploadedMemeDataUrls.length];
      }
      return defaultMemeDataUrl;
    }

    function applyMemeImageToScene(dataUrl) {
      if (dom.memePreview) {
        dom.memePreview.src = dataUrl;
      }
      if (typeof THREE === 'undefined') return;
      const img = new Image();
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.needsUpdate = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        if (renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function') {
          tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }
        if (THREE.sRGBEncoding) {
          tex.encoding = THREE.sRGBEncoding;
        }
        memeTexture = tex;
        targets.forEach((t) => {
          if (t.frontMesh && t.frontMesh.material) {
            t.frontMesh.material.map = memeTexture;
            t.frontMesh.material.needsUpdate = true;
          }
          if (t.backMesh && t.backMesh.material) {
            t.backMesh.material.map = memeTexture;
            t.backMesh.material.needsUpdate = true;
          }
        });
      };
      img.src = dataUrl;
    }

    let scene = null;
    let camera = null;
    let renderer = null;
    let webglAvailable = true;
    const worldGroup = new THREE.Group();
    const targetsGroup = new THREE.Group();
    const effectsGroup = new THREE.Group();
    const weaponHolder = new THREE.Group();

    const wallBoxes = [];
    const obstacleColliders = [];
    const roomWalkZones = [];
    const gardenZones = [];
    const healSpawnSlots = [];
    const hitEffects = [];
    const enemyProjectiles = [];
    const weaponRoots = {
      pistol: new THREE.Group(),
      ppsh: new THREE.Group(),
      dp27: new THREE.Group()
    };
    const muzzleFlashes = {};
    const muzzleLights = {};
    const weaponModelLoaded = {};

    const WALL_H = 4.4;
    const WALL_T = 0.8;
    const SPAWN_POS = { x: 0, z: 21 };

    function createWolfFloorTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1b2230';
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = '#2d374b';
      ctx.lineWidth = 3;
      for (let i = 0; i <= 256; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
      }

      ctx.fillStyle = '#242d3f';
      ctx.fillRect(8, 8, 48, 48);
      ctx.fillRect(136, 136, 48, 48);

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(24, 24);
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createGrassTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#2f6f34';
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 650; i++) {
        const gx = (i * 37) % 256;
        const gy = (i * 73) % 256;
        ctx.fillStyle = i % 3 === 0 ? '#3b873f' : (i % 2 === 0 ? '#265c2b' : '#4aa14b');
        ctx.fillRect(gx, gy, 3, 6);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(12, 12);
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createWolfWallTexture(accentColor = '#7f1d1d') {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');

      ctx.fillStyle = '#232b3a';
      ctx.fillRect(0, 0, 256, 256);

      ctx.fillStyle = '#2e384b';
      for (let r = 0; r < 6; r++) {
        const y = r * 36;
        const shift = (r % 2) * 32;
        for (let col = -1; col < 5; col++) {
          ctx.fillRect(col * 64 + shift + 2, y + 2, 60, 32);
        }
      }

      ctx.fillStyle = '#141a26';
      ctx.fillRect(0, 212, 256, 44);

      ctx.fillStyle = accentColor;
      ctx.fillRect(0, 204, 256, 10);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(0, 0, 256, 8);

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 1);
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function registerObstacle(minX, maxX, minZ, maxZ, minY = 0, maxY = WALL_H) {
      obstacleColliders.push({ minX, maxX, minZ, maxZ, minY, maxY });
    }

    function addWallSpan(minX, maxX, minZ, maxZ, h = WALL_H, accentHex = '#7f1d1d') {
      const w = Math.max(0.2, maxX - minX);
      const d = Math.max(0.2, maxZ - minZ);
      const cx = (minX + maxX) / 2;
      const cz = (minZ + maxZ) / 2;

      const mat = new THREE.MeshStandardMaterial({
        map: createWolfWallTexture(accentHex),
        roughness: 0.76,
        metalness: 0.16,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(cx, h / 2, cz);
      worldGroup.add(mesh);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w * 1.005, 0.14, d * 1.005),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          roughness: 0.65,
          metalness: 0.35
        })
      );
      trim.position.set(cx, h - 0.07, cz);
      worldGroup.add(trim);

      wallBoxes.push({ minX, maxX, minZ, maxZ });
      registerObstacle(minX, maxX, minZ, maxZ, 0, h + 0.14);
    }

    function addGardenFenceSpan(minX, maxX, minZ, maxZ, h = 1.15) {
      const w = Math.max(0.2, maxX - minX);
      const d = Math.max(0.2, maxZ - minZ);
      const cx = (minX + maxX) / 2;
      const cz = (minZ + maxZ) / 2;

      const fence = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
          color: 0x57534e,
          roughness: 0.85,
          metalness: 0.08
        })
      );
      fence.position.set(cx, h / 2, cz);
      worldGroup.add(fence);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w * 1.04, 0.12, d * 1.04),
        new THREE.MeshStandardMaterial({
          color: 0x78716c,
          roughness: 0.75,
          metalness: 0.1
        })
      );
      cap.position.set(cx, h + 0.06, cz);
      worldGroup.add(cap);

      wallBoxes.push({ minX, maxX, minZ, maxZ });
      registerObstacle(minX, maxX, minZ, maxZ, 0, h + 0.12);
    }

    function addTree(x, z, scale = 1.0) {
      const trunkH = 2.2 * scale;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, trunkH, 10),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
      );
      trunk.position.set(x, trunkH / 2, z);
      worldGroup.add(trunk);

      const foliageMat1 = new THREE.MeshStandardMaterial({ color: 0x2d7a32, roughness: 0.82 });
      const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x3c9441, roughness: 0.8 });

      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 1), foliageMat1);
      crown1.position.set(x, trunkH + 0.9 * scale, z);
      worldGroup.add(crown1);

      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 1), foliageMat2);
      crown2.position.set(x + 0.45 * scale, trunkH + 1.65 * scale, z - 0.25 * scale);
      worldGroup.add(crown2);

      const r = 0.36 * scale;
      wallBoxes.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r });
      registerObstacle(x - r, x + r, z - r, z + r, 0, trunkH + 1.8 * scale);
    }

    function addBush(x, z, scale = 1.0) {
      const bush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.75 * scale, 1),
        new THREE.MeshStandardMaterial({ color: 0x3b8c3b, roughness: 0.85 })
      );
      bush.position.set(x, 0.55 * scale, z);
      worldGroup.add(bush);
      const r = 0.52 * scale;
      registerObstacle(x - r, x + r, z - r, z + r, 0, 1.05 * scale);
    }

    function addCeiling(x, z, w, d) {
      const ceil = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.28, d),
        new THREE.MeshStandardMaterial({
          color: 0x161c29,
          roughness: 0.88,
          metalness: 0.18,
          side: THREE.DoubleSide
        })
      );
      ceil.position.set(x, WALL_H + 0.14, z);
      worldGroup.add(ceil);

      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w, 0.45), 0.26, d),
        new THREE.MeshStandardMaterial({
          color: 0x2c3649,
          roughness: 0.75,
          metalness: 0.28
        })
      );
      beam.position.set(x, WALL_H - 0.1, z);
      worldGroup.add(beam);
    }

    // ===================== PROPS A DEKORACE (vymodelováno v kódu) =====================
    const decorAnim = [];
    const _texCache = {};
    const _matCache = {};
    const _geoCache = {};

    function seededRand(seed) {
      let s = seed >>> 0 || 1;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function canvasTex(key, w, h, draw, repX = 1, repY = 1) {
      if (_texCache[key]) return _texCache[key];
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      draw(c.getContext('2d'), w, h);
      const tex = new THREE.CanvasTexture(c);
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      if (repX !== 1 || repY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repX, repY);
      }
      _texCache[key] = tex;
      return tex;
    }

    function mat(key, params) {
      if (!_matCache[key]) _matCache[key] = new THREE.MeshStandardMaterial(params);
      return _matCache[key];
    }

    function geo(key, make) {
      if (!_geoCache[key]) _geoCache[key] = make();
      return _geoCache[key];
    }

    function shinyMat(key, params) {
      const m = mat(key, params);
      if (!m.envMap) {
        const env = getWeaponEnvMap();
        if (env) {
          m.envMap = env;
          m.envMapIntensity = params.envMapIntensity || 0.7;
          m.needsUpdate = true;
        }
      }
      return m;
    }

    function addMesh(geometry, material, x, y, z, parent = worldGroup) {
      const m = new THREE.Mesh(geometry, material);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }

    function solidBox(minX, maxX, minZ, maxZ, h, inWallBoxes = true) {
      if (inWallBoxes) wallBoxes.push({ minX, maxX, minZ, maxZ });
      registerObstacle(minX, maxX, minZ, maxZ, 0, h);
    }

    function faceRotY(face) {
      return face === 'E' ? Math.PI / 2 : face === 'W' ? -Math.PI / 2 : face === 'N' ? Math.PI : 0;
    }

    function faceVec(face) {
      return face === 'E' ? [1, 0] : face === 'W' ? [-1, 0] : face === 'N' ? [0, -1] : [0, 1];
    }

    // Skupina umístěná na vnitřní ploše zdi: (x, z) je osa zdi, face = směr do místnosti
    function wallGroup(x, z, face, y, inset = 0.42) {
      const [fx, fz] = faceVec(face);
      const g = new THREE.Group();
      g.position.set(x + fx * inset, y, z + fz * inset);
      g.rotation.y = faceRotY(face);
      worldGroup.add(g);
      return g;
    }

    // ---------- Textury ----------
    function woodGrain(ctx, w, h, base, dark, plankH, rnd, vertical = false) {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const n = Math.ceil((vertical ? w : h) / plankH);
      for (let i = 0; i < n; i++) {
        const shade = 0.82 + rnd() * 0.3;
        ctx.fillStyle = `rgba(0,0,0,${(1 - shade) * 0.9 + 0.05})`;
        if (vertical) ctx.fillRect(i * plankH, 0, plankH, h);
        else ctx.fillRect(0, i * plankH, w, plankH);
        ctx.strokeStyle = dark;
        ctx.globalAlpha = 0.35;
        for (let k = 0; k < 7; k++) {
          ctx.beginPath();
          if (vertical) {
            const xx = i * plankH + rnd() * plankH;
            ctx.moveTo(xx, 0);
            ctx.bezierCurveTo(xx + rnd() * 6 - 3, h * 0.3, xx + rnd() * 6 - 3, h * 0.7, xx, h);
          } else {
            const yy = i * plankH + rnd() * plankH;
            ctx.moveTo(0, yy);
            ctx.bezierCurveTo(w * 0.3, yy + rnd() * 6 - 3, w * 0.7, yy + rnd() * 6 - 3, w, yy);
          }
          ctx.lineWidth = 1 + rnd();
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        if (vertical) ctx.fillRect(i * plankH, 0, 2, h);
        else ctx.fillRect(0, i * plankH, w, 2);
      }
    }

    function crateTexture(accentHex) {
      const accent = '#' + accentHex.toString(16).padStart(6, '0');
      return canvasTex('crate' + accentHex, 256, 256, (ctx, w, h) => {
        const rnd = seededRand(accentHex);
        woodGrain(ctx, w, h, '#9a6b3c', '#4a2c12', 32, rnd);
        ctx.fillStyle = '#6b4423';
        const b = 26;
        ctx.fillRect(0, 0, w, b);
        ctx.fillRect(0, h - b, w, b);
        ctx.fillRect(0, 0, b, h);
        ctx.fillRect(w - b, 0, b, h);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-w * 0.7, -13, w * 1.4, 26);
        ctx.restore();
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.lineWidth = 3;
        ctx.strokeRect(b, b, w - 2 * b, h - 2 * b);
        ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
        ctx.fillStyle = '#2b2b2b';
        [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.font = 'bold 34px Impact, Arial Black, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.85;
        ctx.fillText('MEME', w / 2, h / 2 - 6);
        ctx.font = 'bold 20px Impact, Arial Black, sans-serif';
        ctx.fillText('KŘEHKÉ ☺', w / 2, h / 2 + 20);
        ctx.globalAlpha = 1;
      });
    }

    function drumTexture(colorHex) {
      const col = '#' + colorHex.toString(16).padStart(6, '0');
      return canvasTex('drum' + colorHex, 256, 128, (ctx, w, h) => {
        const rnd = seededRand(colorHex + 7);
        ctx.fillStyle = col;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) {
          ctx.fillStyle = `rgba(0,0,0,${rnd() * 0.18})`;
          ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 2 + rnd() * 18);
        }
        for (let i = 0; i < 25; i++) {
          ctx.fillStyle = `rgba(120,60,20,${0.2 + rnd() * 0.3})`;
          ctx.beginPath();
          ctx.arc(rnd() * w, rnd() * h, 1 + rnd() * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f5f5f4';
        ctx.fillRect(w * 0.08, h * 0.36, w * 0.26, h * 0.3);
        ctx.fillStyle = '#111';
        ctx.font = 'bold 22px Arial Black, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('☢', w * 0.21, h * 0.6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(w * 0.55, h * 0.4, w * 0.35, h * 0.22);
        ctx.fillStyle = '#111';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('NEPÍT', w * 0.725, h * 0.56);
      });
    }

    function staveTexture() {
      return canvasTex('staves', 256, 128, (ctx, w, h) => {
        woodGrain(ctx, w, h, '#8a5a2b', '#3b230f', 21, seededRand(42), true);
      });
    }

    function stoneTexture() {
      return canvasTex('stone', 128, 256, (ctx, w, h) => {
        const rnd = seededRand(9);
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          const v = 120 + rnd() * 70;
          ctx.fillStyle = `rgba(${v},${v},${v + 6},0.35)`;
          ctx.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 2 + rnd() * 4);
        }
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        for (let i = 0; i < 6; i++) ctx.fillRect(i * (w / 6), 0, 2, h);
      });
    }

    function tableWoodTexture() {
      return canvasTex('tablewood', 256, 256, (ctx, w, h) => {
        woodGrain(ctx, w, h, '#7a4a24', '#3a200c', 42, seededRand(5));
      });
    }

    function rugTexture(variant) {
      const pal = [
        ['#7f1d1d', '#d4a017', '#1e3a8a'],
        ['#14532d', '#e5c07b', '#7f1d1d'],
        ['#1e3a8a', '#e5e7eb', '#b45309']
      ][variant % 3];
      return canvasTex('rug' + variant, 256, 512, (ctx, w, h) => {
        ctx.fillStyle = pal[0];
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = pal[1];
        ctx.lineWidth = 10;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.lineWidth = 3;
        ctx.strokeRect(30, 30, w - 60, h - 60);
        ctx.fillStyle = pal[2];
        for (let y = 50; y < h - 50; y += 36) {
          for (let x = 50; x < w - 50; x += 36) {
            ctx.save();
            ctx.translate(x + 8, y + 8);
            ctx.rotate(Math.PI / 4);
            ctx.fillRect(-6, -6, 12, 12);
            ctx.restore();
          }
        }
        ctx.fillStyle = pal[1];
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, 60, 95, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal[0];
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, 44, 76, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 54px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = pal[1];
        ctx.fillText('☺', w / 2, h / 2);
      });
    }

    function bannerTexture(variant) {
      const sets = [
        { bg: '#991b1b', fg: '#facc15', sym: '☺' },
        { bg: '#1e3a8a', fg: '#e5e7eb', sym: '⚔' },
        { bg: '#14532d', fg: '#fde68a', sym: '♛' },
        { bg: '#3f0f40', fg: '#f9a8d4', sym: '★' }
      ];
      const st = sets[variant % sets.length];
      return canvasTex('banner' + variant, 256, 512, (ctx, w, h) => {
        ctx.fillStyle = st.bg;
        ctx.fillRect(0, 0, w, h);
        const grd = ctx.createLinearGradient(0, 0, w, 0);
        grd.addColorStop(0, 'rgba(0,0,0,0.35)');
        grd.addColorStop(0.5, 'rgba(255,255,255,0.08)');
        grd.addColorStop(1, 'rgba(0,0,0,0.35)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = st.fg;
        ctx.lineWidth = 12;
        ctx.strokeRect(18, 10, w - 36, h - 60);
        ctx.fillStyle = st.fg;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.42, 78, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = st.bg;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.42, 64, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 96px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = st.fg;
        ctx.fillText(st.sym, w / 2, h * 0.43);
        // zubatý spodní okraj
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(w / 2, h - 46);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      });
    }

    function paintingTexture(variant) {
      return canvasTex('paint' + variant, 320, 256, (ctx, w, h) => {
        const rnd = seededRand(100 + variant);
        if (variant % 4 === 0) {
          // hory a slunce
          const sky = ctx.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, '#f59e0b');
          sky.addColorStop(0.6, '#fde68a');
          sky.addColorStop(1, '#a3e635');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#fff7ed';
          ctx.beginPath();
          ctx.arc(w * 0.72, h * 0.32, 26, 0, Math.PI * 2);
          ctx.fill();
          ['#57534e', '#44403c', '#365314'].forEach((c, i) => {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * (0.45 + i * 0.15) + Math.sin(x * 0.03 + i * 2) * 26 * (1 - i * 0.3) + rnd() * 8);
            ctx.lineTo(w, h);
            ctx.fill();
          });
        } else if (variant % 4 === 1) {
          // portrét "Mona Meme"
          ctx.fillStyle = '#3f2a14';
          ctx.fillRect(0, 0, w, h);
          const bg = ctx.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h / 2, w * 0.6);
          bg.addColorStop(0, '#6b7c3a');
          bg.addColorStop(1, '#2b1d0e');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#1c1917';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.98, 95, 80, 0, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.45, 62, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1c1917';
          ctx.beginPath();
          ctx.arc(w / 2 - 22, h * 0.4, 7, 0, Math.PI * 2);
          ctx.arc(w / 2 + 22, h * 0.4, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#1c1917';
          ctx.beginPath();
          ctx.arc(w / 2 + 6, h * 0.5, 26, 0.2, Math.PI * 0.7);
          ctx.stroke();
        } else if (variant % 4 === 2) {
          // moře a loď
          const sky = ctx.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, '#1e3a8a');
          sky.addColorStop(0.55, '#93c5fd');
          sky.addColorStop(0.56, '#1d4ed8');
          sky.addColorStop(1, '#0c1e4a');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          for (let i = 0; i < 30; i++) {
            ctx.beginPath();
            const yy = h * 0.6 + rnd() * h * 0.4;
            const xx = rnd() * w;
            ctx.moveTo(xx, yy);
            ctx.lineTo(xx + 14, yy);
            ctx.stroke();
          }
          ctx.fillStyle = '#451a03';
          ctx.beginPath();
          ctx.moveTo(w * 0.3, h * 0.6);
          ctx.lineTo(w * 0.7, h * 0.6);
          ctx.lineTo(w * 0.64, h * 0.7);
          ctx.lineTo(w * 0.36, h * 0.7);
          ctx.fill();
          ctx.fillRect(w * 0.49, h * 0.2, 5, h * 0.4);
          ctx.fillStyle = '#f5f5f4';
          ctx.beginPath();
          ctx.moveTo(w * 0.51, h * 0.22);
          ctx.lineTo(w * 0.66, h * 0.52);
          ctx.lineTo(w * 0.51, h * 0.52);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(w * 0.485, h * 0.26);
          ctx.lineTo(w * 0.36, h * 0.52);
          ctx.lineTo(w * 0.485, h * 0.52);
          ctx.fill();
        } else {
          // terč – abstraktní obraz
          ctx.fillStyle = '#f5f5f4';
          ctx.fillRect(0, 0, w, h);
          ['#dc2626', '#f5f5f4', '#dc2626', '#f5f5f4', '#dc2626'].forEach((c, i) => {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, 110 - i * 22, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.fillStyle = '#111';
          ctx.font = 'italic bold 22px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('„Já, terč"', w / 2, h - 14);
        }
        // patina
        const v = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.7);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(40,20,0,0.45)');
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, w, h);
      });
    }

    function posterTexture(variant) {
      return canvasTex('poster' + variant, 256, 320, (ctx, w, h) => {
        const rnd = seededRand(300 + variant);
        ctx.fillStyle = '#f1ead2';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 26px Arial Black, sans-serif';
        ctx.textAlign = 'center';
        if (variant === 0) {
          ctx.fillText('CHEMIE', w / 2, 36);
          const cols = ['#fca5a5', '#fcd34d', '#86efac', '#93c5fd', '#c4b5fd'];
          for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 9; c++) {
              if ((r === 0 && c > 0 && c < 8) || (r < 3 && c > 1 && c < 7 && r > 0)) continue;
              ctx.fillStyle = cols[(r + c) % cols.length];
              ctx.fillRect(14 + c * 25.5, 56 + r * 34, 22, 30);
              ctx.fillStyle = '#111';
              ctx.font = 'bold 11px Arial';
              ctx.fillText(String.fromCharCode(65 + Math.floor(rnd() * 26)) + 'x', 25 + c * 25.5, 76 + r * 34);
            }
          }
        } else {
          ctx.fillText('POZOR!', w / 2, 40);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(w / 2, 70);
          ctx.lineTo(w - 40, 230);
          ctx.lineTo(40, 230);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 8;
          ctx.stroke();
          ctx.fillStyle = '#111';
          ctx.font = 'bold 90px Arial Black';
          ctx.fillText('!', w / 2, 210);
          ctx.font = 'bold 18px Arial';
          ctx.fillText('MEME RADIACE', w / 2, 272);
          ctx.fillText('NEDOTÝKAT SE', w / 2, 296);
        }
      });
    }

    function mapSheetTexture() {
      return canvasTex('mapsheet', 512, 320, (ctx, w, h) => {
        const rnd = seededRand(77);
        ctx.fillStyle = '#e8d9a8';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(120,80,30,0.25)';
        for (let x = 0; x < w; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.fillStyle = '#9cb17a';
        ctx.beginPath();
        ctx.moveTo(40, 60);
        for (let a = 0; a < Math.PI * 2; a += 0.3) ctx.lineTo(220 + Math.cos(a) * (150 + rnd() * 30), 170 + Math.sin(a) * (100 + rnd() * 20));
        ctx.fill();
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 2; a += 0.35) ctx.lineTo(410 + Math.cos(a) * (60 + rnd() * 20), 120 + Math.sin(a) * (50 + rnd() * 15));
        ctx.fill();
        ctx.strokeStyle = '#b91c1c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(120, 230);
        ctx.quadraticCurveTo(260, 120, 380, 130);
        ctx.stroke();
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.moveTo(392, 130);
        ctx.lineTo(370, 118);
        ctx.lineTo(372, 144);
        ctx.fill();
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 26px Georgia';
        ctx.fillText('OPERACE MEME', 150, 40);
        ctx.font = 'bold 30px Arial';
        ctx.fillText('✕', 395, 140);
      });
    }

    function glowTexture() {
      return canvasTex('glow', 64, 64, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(255,220,150,1)');
        g.addColorStop(0.35, 'rgba(255,150,40,0.45)');
        g.addColorStop(1, 'rgba(255,120,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    }

    // ---------- Oheň (pochodně, svíčky, krb) ----------
    function addFlame(parent, x, y, z, size = 1) {
      const outer = new THREE.Mesh(
        geo('flameOuter', () => new THREE.ConeGeometry(0.07, 0.24, 8)),
        mat('flameOuter', { color: 0xff7a1a, emissive: 0xff5a00, emissiveIntensity: 1.6, transparent: true, opacity: 0.85 })
      );
      outer.position.set(x, y + 0.11 * size, z);
      outer.scale.setScalar(size);
      parent.add(outer);
      const inner = new THREE.Mesh(
        geo('flameInner', () => new THREE.ConeGeometry(0.04, 0.15, 8)),
        mat('flameInner', { color: 0xfff1a8, emissive: 0xffd34d, emissiveIntensity: 2.0 })
      );
      inner.position.set(x, y + 0.08 * size, z);
      inner.scale.setScalar(size);
      parent.add(inner);
      const glowMat = new THREE.SpriteMaterial({
        map: glowTexture(),
        color: 0xffb35a,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.75,
        fog: true
      });
      const glow = new THREE.Sprite(glowMat);
      glow.position.set(x, y + 0.12 * size, z);
      glow.scale.setScalar(0.9 * size);
      parent.add(glow);
      decorAnim.push({ type: 'flame', outer, inner, glow, size, phase: Math.random() * 10 });
    }

    // ---------- Props ----------
    function addCrate(x, z, w, h, d, accentHex = 0xb91c1c) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        mat('crate' + accentHex, { map: crateTexture(accentHex), roughness: 0.82, metalness: 0.02 })
      );
      crate.position.set(x, h / 2, z);
      worldGroup.add(crate);
      solidBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
      healSpawnSlots.push({ x, y: h + 0.16, z });
    }

    function addCrateStack(x, z, s = 1.0, accentHex = 0xd97706) {
      const c = 1.05 * s;
      [[-0.56, -0.02], [0.56, 0.03]].forEach(([ox, oz]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(c, c, c), mat('crate' + accentHex, { map: crateTexture(accentHex), roughness: 0.82, metalness: 0.02 }));
        m.position.set(x + ox * s, c / 2, z + oz * s);
        m.rotation.y = ox * 0.08;
        worldGroup.add(m);
      });
      const top = new THREE.Mesh(new THREE.BoxGeometry(c * 0.92, c * 0.92, c * 0.92), mat('crate' + accentHex, { map: crateTexture(accentHex), roughness: 0.82, metalness: 0.02 }));
      top.position.set(x + 0.1 * s, c + c * 0.46, z);
      top.rotation.y = 0.3;
      worldGroup.add(top);
      solidBox(x - 1.12 * s, x + 1.12 * s, z - c / 2 - 0.05, z + c / 2 + 0.05, c * 1.92);
    }

    function drumProfile(radius, height, bulge) {
      const pts = [];
      const n = 24;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        let r = radius * (1 + bulge * Math.sin(Math.PI * t));
        // žebra sudu
        if (bulge === 0 && (Math.abs(t - 0.33) < 0.025 || Math.abs(t - 0.66) < 0.025)) r *= 1.035;
        pts.push(new THREE.Vector2(r, t * height));
      }
      return pts;
    }

    function addBarrel(x, z, radius = 0.42, height = 1.15, colorHex = 0x991b1b) {
      const body = new THREE.Mesh(
        geo('drum' + radius + '_' + height, () => new THREE.LatheGeometry(drumProfile(radius, height, 0), 24)),
        shinyMat('drum' + colorHex, { map: drumTexture(colorHex), roughness: 0.55, metalness: 0.45 })
      );
      body.position.set(x, 0, z);
      body.rotation.y = Math.random() * Math.PI * 2;
      worldGroup.add(body);
      const lidMat = shinyMat('drumLid' + colorHex, { color: colorHex, roughness: 0.5, metalness: 0.55 });
      const lid = addMesh(geo('drumLid' + radius, () => new THREE.CylinderGeometry(radius * 0.97, radius * 0.97, 0.02, 24)), lidMat, x, height - 0.012, z);
      lid.rotation.y = body.rotation.y;
      const rim = addMesh(geo('drumRim' + radius, () => new THREE.TorusGeometry(radius * 0.98, 0.022, 6, 24)), lidMat, x, height, z);
      rim.rotation.x = Math.PI / 2;
      addMesh(geo('drumCap', () => new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10)), mat('darkIron', { color: 0x27272a, roughness: 0.5, metalness: 0.7 }), x + radius * 0.5, height + 0.01, z);
      const r = radius * 0.95;
      solidBox(x - r, x + r, z - r, z + r, height);
      healSpawnSlots.push({ x, y: height + 0.17, z });
    }

    function addWoodBarrel(x, z, s = 1.0, onSide = false) {
      const radius = 0.38 * s;
      const height = 1.0 * s;
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        geo('wbarrel' + s, () => new THREE.LatheGeometry(drumProfile(radius, height, 0.16), 20)),
        mat('staves', { map: staveTexture(), roughness: 0.85 })
      );
      g.add(body);
      const hoopMat = shinyMat('hoop', { color: 0x3f3f46, roughness: 0.45, metalness: 0.75 });
      [0.1, 0.32, 0.68, 0.9].forEach((t) => {
        const rr = radius * (1 + 0.16 * Math.sin(Math.PI * t)) + 0.006;
        const hoop = new THREE.Mesh(geo('hoop' + s + t, () => new THREE.TorusGeometry(rr, 0.018 * s, 5, 22)), hoopMat);
        hoop.rotation.x = Math.PI / 2;
        hoop.position.y = t * height;
        g.add(hoop);
      });
      const top = new THREE.Mesh(geo('wbtop' + s, () => new THREE.CircleGeometry(radius * 0.98, 20)), mat('tableWood', { map: tableWoodTexture(), roughness: 0.8 }));
      top.rotation.x = -Math.PI / 2;
      top.position.y = height - 0.02;
      g.add(top);
      if (onSide) {
        g.rotation.z = Math.PI / 2;
        g.position.set(x + height / 2, radius * 1.16, z);
        solidBox(x - height / 2, x + height / 2, z - radius, z + radius, radius * 2.3);
      } else {
        g.position.set(x, 0, z);
        solidBox(x - radius, x + radius, z - radius, z + radius, height);
        healSpawnSlots.push({ x, y: height + 0.14, z });
      }
      worldGroup.add(g);
    }

    function addChair(x, z, rotY = 0) {
      const g = new THREE.Group();
      const wood = mat('chairWood', { map: tableWoodTexture(), roughness: 0.75, color: 0xb08060 });
      const seat = new THREE.Mesh(geo('chairSeat', () => new THREE.BoxGeometry(0.46, 0.05, 0.46)), wood);
      seat.position.y = 0.47;
      g.add(seat);
      const back = new THREE.Mesh(geo('chairBack', () => new THREE.BoxGeometry(0.46, 0.5, 0.05)), wood);
      back.position.set(0, 0.75, -0.21);
      g.add(back);
      [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(geo('chairLeg', () => new THREE.CylinderGeometry(0.022, 0.026, 0.47, 6)), wood);
        leg.position.set(lx, 0.235, lz);
        g.add(leg);
      });
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      worldGroup.add(g);
      registerObstacle(x - 0.24, x + 0.24, z - 0.24, z + 0.24, 0, 0.5);
    }

    function addCandle(x, y, z, parent = worldGroup) {
      addMesh(geo('candle', () => new THREE.CylinderGeometry(0.028, 0.03, 0.16, 8)), mat('wax', { color: 0xfef3c7, roughness: 0.6, emissive: 0x3b2a10, emissiveIntensity: 0.3 }), x, y + 0.08, z, parent);
      addFlame(parent, x, y + 0.16, z, 0.32);
    }

    function addTableItems(x, z, w, d, h, kind) {
      const top = h + 0.05;
      if (kind === 'map') {
        const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, d * 0.8), mat('mapsheet', { map: mapSheetTexture(), roughness: 0.9 }));
        sheet.rotation.x = -Math.PI / 2;
        sheet.position.set(x, top + 0.003, z);
        worldGroup.add(sheet);
        addCandle(x + w * 0.38, top, z - d * 0.32);
        const pin = mat('pinRed', { color: 0xdc2626, roughness: 0.4 });
        [[-0.3, 0.1], [0.2, -0.15], [0.5, 0.05]].forEach(([px, pz]) => addMesh(geo('pin', () => new THREE.ConeGeometry(0.025, 0.08, 6)), pin, x + px, top + 0.04, z + pz));
      } else if (kind === 'lab') {
        const glass = mat('glass', { color: 0xbfe3ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35 });
        const liquids = [0x22c55e, 0xa855f7, 0x38bdf8, 0xf97316];
        for (let i = 0; i < 5; i++) {
          const px = x - w * 0.36 + i * (w * 0.16);
          const pz = z + (i % 2 ? 0.18 : -0.12);
          const lc = liquids[i % liquids.length];
          addMesh(geo('flask', () => new THREE.CylinderGeometry(0.03, 0.08, 0.2, 10)), glass, px, top + 0.1, pz);
          addMesh(geo('flaskLiquid', () => new THREE.CylinderGeometry(0.045, 0.074, 0.1, 10)), mat('liquid' + lc, { color: lc, emissive: lc, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), px, top + 0.055, pz);
        }
      } else if (kind === 'books') {
        const cols = [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x78350f];
        for (let i = 0; i < 3; i++) {
          const b = addMesh(geo('tableBook', () => new THREE.BoxGeometry(0.28, 0.06, 0.2)), mat('book' + cols[i], { color: cols[i], roughness: 0.8 }), x - 0.45, top + 0.03 + i * 0.06, z + 0.1);
          b.rotation.y = i * 0.3;
        }
        addCandle(x + w * 0.3, top, z - 0.1);
      } else if (kind === 'feast') {
        const plate = mat('plate', { color: 0xe7e5e4, roughness: 0.35 });
        const gold = shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 });
        const n = Math.max(2, Math.floor(w / 0.9));
        for (let i = 0; i < n; i++) {
          const px = x - w / 2 + (i + 0.5) * (w / n);
          [-1, 1].forEach((sd) => {
            addMesh(geo('plateG', () => new THREE.CylinderGeometry(0.15, 0.12, 0.02, 14)), plate, px, top + 0.01, z + sd * d * 0.3);
            addMesh(geo('goblet', () => new THREE.CylinderGeometry(0.04, 0.025, 0.14, 8)), gold, px + 0.2, top + 0.07, z + sd * d * 0.22);
          });
          if (i % 2 === 0) addCandle(px, top, z);
        }
        addMesh(geo('roast', () => new THREE.SphereGeometry(0.2, 10, 8)), mat('roast', { color: 0x8b4513, roughness: 0.6 }), x, top + 0.12, z).scale.set(1.4, 0.7, 1);
      } else {
        const doc = new THREE.Mesh(geo('doc', () => new THREE.BoxGeometry(0.42, 0.01, 0.3)), mat('paper', { color: 0xf8fafc, roughness: 0.9 }));
        doc.position.set(x - w * 0.25, top + 0.005, z + 0.05);
        doc.rotation.y = 0.22;
        worldGroup.add(doc);
        addMesh(geo('mug', () => new THREE.CylinderGeometry(0.05, 0.045, 0.1, 10)), mat('mug', { color: 0x9a3412, roughness: 0.5 }), x - w * 0.35, top + 0.05, z - d * 0.25);
        addCandle(x + w * 0.38, top, z - d * 0.28);
      }
    }

    function addTable(x, z, w = 2.0, d = 1.1, h = 0.85, opts = {}) {
      const items = opts.items || 'misc';
      const wood = mat('tableWood', { map: tableWoodTexture(), roughness: 0.72 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), wood);
      top.position.set(x, h, z);
      worldGroup.add(top);
      const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.12, d - 0.16), mat('tableDark', { color: 0x4a2a12, roughness: 0.8 }));
      apron.position.set(x, h - 0.1, z);
      worldGroup.add(apron);
      const lx = w / 2 - 0.14;
      const lz = d / 2 - 0.14;
      const legGeo = geo('tleg' + h, () => new THREE.CylinderGeometry(0.045, 0.06, h - 0.04, 8));
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([ox, oz]) => {
        addMesh(legGeo, mat('tableDark', { color: 0x4a2a12, roughness: 0.8 }), x + ox, (h - 0.04) / 2, z + oz);
      });
      addTableItems(x, z, w, d, h, items);

      solidBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 0.06);
      // Pozice na desce stolu pro léčivé balíčky (položené přímo na desce stolu)
      healSpawnSlots.push({ x: x + 0.32, y: h + 0.05 + 0.11, z: z - 0.08 });

      if (opts.chairs !== false) {
        const n = Math.max(1, Math.floor(w / 1.0));
        for (let i = 0; i < n; i++) {
          const px = x - w / 2 + (i + 0.5) * (w / n);
          addChair(px + (Math.random() - 0.5) * 0.1, z - d / 2 - 0.36, (Math.random() - 0.5) * 0.3);
          addChair(px + (Math.random() - 0.5) * 0.1, z + d / 2 + 0.36, Math.PI + (Math.random() - 0.5) * 0.3);
        }
      }
    }

    function addShelf(x, z, w = 2.4, d = 0.65, h = 2.0, kind = 'books') {
      const frame = mat('shelfFrame', { map: tableWoodTexture(), color: 0x8a6040, roughness: 0.78 });
      [-w / 2 + 0.05, w / 2 - 0.05].forEach((ox) => {
        addMesh(geo('shelfSide' + h + d, () => new THREE.BoxGeometry(0.08, h, d)), frame, x + ox, h / 2, z);
      });
      addMesh(new THREE.BoxGeometry(w, 0.08, d), frame, x, h - 0.04, z);
      const levels = [0.35, 0.95, 1.55];
      levels.forEach((sy) => addMesh(new THREE.BoxGeometry(w - 0.1, 0.05, d), frame, x, sy, z));
      addMesh(new THREE.BoxGeometry(w - 0.1, 0.05, d), frame, x, 0.05, z);

      // Místa, kde se objevují léčivé balíčky – tam nic nedáváme
      const slotA = { x: x - w * 0.22, lvl: 0 };
      const slotB = { x: x + w * 0.22, lvl: 1 };
      const rnd = seededRand(Math.floor(x * 13 + z * 7 + 1000));
      const fillLevels = [0.05, 0.35, 0.95, 1.55];
      if (kind === 'books') {
        const bookGeo = geo('book', () => new THREE.BoxGeometry(1, 1, 1));
        const count = 120;
        const inst = new THREE.InstancedMesh(bookGeo, mat('bookInst', { roughness: 0.75, color: 0xffffff }), count);
        const dummy = new THREE.Object3D();
        const colors = [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x78350f, 0x581c87, 0x334155, 0xa16207, 0x0f766e];
        let k = 0;
        fillLevels.forEach((ly, li) => {
          let px = x - w / 2 + 0.12;
          while (px < x + w / 2 - 0.14 && k < count) {
            const bw = 0.04 + rnd() * 0.05;
            const bh = 0.24 + rnd() * 0.2;
            const near = (slotA.lvl === li - 1 && Math.abs(px - slotA.x) < 0.3) || (slotB.lvl === li - 1 && Math.abs(px - slotB.x) < 0.3);
            if (!near && rnd() > 0.06) {
              dummy.position.set(px + bw / 2, ly + 0.025 + bh / 2, z);
              dummy.rotation.set(0, 0, rnd() < 0.08 ? 0.25 : 0);
              dummy.scale.set(bw, bh, d * 0.62);
              dummy.updateMatrix();
              inst.setMatrixAt(k, dummy.matrix);
              inst.setColorAt(k, new THREE.Color(colors[Math.floor(rnd() * colors.length)]));
              k++;
            }
            px += bw + 0.005;
          }
        });
        inst.count = k;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        worldGroup.add(inst);
      } else {
        // sklad / laboratoř: krabice, sklenice, lahve
        fillLevels.forEach((ly, li) => {
          let px = x - w / 2 + 0.2;
          while (px < x + w / 2 - 0.25) {
            const near = (slotA.lvl === li - 1 && Math.abs(px - slotA.x) < 0.32) || (slotB.lvl === li - 1 && Math.abs(px - slotB.x) < 0.32);
            if (!near) {
              if (kind === 'lab') {
                const lc = [0x22c55e, 0x38bdf8, 0xa855f7, 0xf97316][Math.floor(rnd() * 4)];
                addMesh(geo('jar', () => new THREE.CylinderGeometry(0.07, 0.07, 0.2, 10)), mat('jarGlass', { color: 0xdbeafe, transparent: true, opacity: 0.4, roughness: 0.1 }), px, ly + 0.125, z);
                addMesh(geo('jarLiquid', () => new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10)), mat('liquid' + lc, { color: lc, emissive: lc, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), px, ly + 0.085, z);
              } else {
                const bs = 0.2 + rnd() * 0.14;
                const b = addMesh(geo('sbox', () => new THREE.BoxGeometry(1, 1, 1)), mat('cardboard', { color: 0xb8915a, roughness: 0.9 }), px, ly + 0.025 + bs / 2, z);
                b.scale.set(bs * 1.2, bs, Math.min(d * 0.8, bs * 1.3));
                b.rotation.y = (rnd() - 0.5) * 0.3;
              }
            }
            px += 0.28 + rnd() * 0.12;
          }
        });
      }

      solidBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h);
      // Pozice v policích regálu pro léčivé balíčky (lehce vysunuté dopředu a výš nad policí pro lepší viditelnost)
      healSpawnSlots.push({ x: x - w * 0.22, y: 0.38 + 0.14, z: z + (z < 0 ? 0.14 : -0.14) });
      healSpawnSlots.push({ x: x + w * 0.22, y: 0.98 + 0.14, z: z + (z < 0 ? 0.14 : -0.14) });
    }

    function addPillar(x, z, r = 0.45) {
      const stone = mat('pillarStone', { map: stoneTexture(), roughness: 0.88 });
      const shaft = new THREE.Mesh(geo('pillarShaft' + r, () => new THREE.CylinderGeometry(r * 0.82, r * 0.9, WALL_H - 0.7, 16)), stone);
      shaft.position.set(x, WALL_H / 2, z);
      worldGroup.add(shaft);
      const capGeo = geo('pillarCap' + r, () => new THREE.BoxGeometry(r * 2.3, 0.35, r * 2.3));
      addMesh(capGeo, stone, x, 0.175, z);
      addMesh(capGeo, stone, x, WALL_H - 0.175, z);
      const ringMat = shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 });
      [0.55, WALL_H - 0.55].forEach((yy) => {
        const ring = addMesh(geo('pillarRing' + r, () => new THREE.TorusGeometry(r * 0.88, 0.035, 6, 20)), ringMat, x, yy, z);
        ring.rotation.x = Math.PI / 2;
      });
      solidBox(x - r * 1.15, x + r * 1.15, z - r * 1.15, z + r * 1.15, WALL_H + 0.2);
    }

    function addArmor(x, z, face = 'S') {
      const g = new THREE.Group();
      const steel = shinyMat('armorSteel', { color: 0xb8c0cc, roughness: 0.28, metalness: 0.95, envMapIntensity: 1.0 });
      const darkSteel = shinyMat('armorDark', { color: 0x4b5563, roughness: 0.4, metalness: 0.85 });
      const red = mat('plume', { color: 0xb91c1c, roughness: 0.8 });
      const stoneM = mat('pillarStone', { map: stoneTexture(), roughness: 0.88 });
      const base = new THREE.Mesh(geo('armorBase', () => new THREE.BoxGeometry(0.8, 0.22, 0.6)), stoneM);
      base.position.y = 0.11;
      g.add(base);
      [-0.13, 0.13].forEach((lx) => {
        const leg = new THREE.Mesh(geo('armorLeg', () => new THREE.CylinderGeometry(0.075, 0.06, 0.8, 10)), steel);
        leg.position.set(lx, 0.62, 0);
        g.add(leg);
        const knee = new THREE.Mesh(geo('armorKnee', () => new THREE.SphereGeometry(0.085, 10, 8)), darkSteel);
        knee.position.set(lx, 0.64, 0.04);
        g.add(knee);
        const boot = new THREE.Mesh(geo('armorBoot', () => new THREE.BoxGeometry(0.13, 0.08, 0.25)), darkSteel);
        boot.position.set(lx, 0.26, 0.04);
        g.add(boot);
      });
      const skirt = new THREE.Mesh(geo('armorSkirt', () => new THREE.CylinderGeometry(0.2, 0.25, 0.22, 12)), darkSteel);
      skirt.position.y = 1.08;
      g.add(skirt);
      const torso = new THREE.Mesh(
        geo('armorTorso', () => new THREE.LatheGeometry([new THREE.Vector2(0.17, 0), new THREE.Vector2(0.21, 0.12), new THREE.Vector2(0.25, 0.35), new THREE.Vector2(0.24, 0.48), new THREE.Vector2(0.12, 0.55)], 14)),
        steel
      );
      torso.position.y = 1.18;
      torso.scale.z = 0.75;
      g.add(torso);
      [-0.3, 0.3].forEach((ax) => {
        const sh = new THREE.Mesh(geo('armorShoulder', () => new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2)), darkSteel);
        sh.position.set(ax, 1.66, 0);
        g.add(sh);
        const arm = new THREE.Mesh(geo('armorArm', () => new THREE.CylinderGeometry(0.06, 0.05, 0.6, 8)), steel);
        arm.position.set(ax * 1.05, 1.36, 0.03);
        arm.rotation.z = ax > 0 ? 0.12 : -0.12;
        g.add(arm);
      });
      const helm = new THREE.Mesh(geo('armorHelm', () => new THREE.CylinderGeometry(0.12, 0.14, 0.26, 14)), steel);
      helm.position.y = 1.86;
      g.add(helm);
      const dome = new THREE.Mesh(geo('armorDome', () => new THREE.SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), steel);
      dome.position.y = 1.99;
      g.add(dome);
      const visor = new THREE.Mesh(geo('armorVisor', () => new THREE.BoxGeometry(0.2, 0.025, 0.02)), mat('visorDark', { color: 0x050505 }));
      visor.position.set(0, 1.9, 0.135);
      g.add(visor);
      const plume = new THREE.Mesh(geo('armorPlume', () => new THREE.ConeGeometry(0.06, 0.3, 8)), red);
      plume.position.set(0, 2.16, -0.03);
      plume.rotation.x = -0.4;
      g.add(plume);
      // halapartna
      const shaft = new THREE.Mesh(geo('halberdShaft', () => new THREE.CylinderGeometry(0.018, 0.018, 2.3, 6)), mat('darkWood', { color: 0x3b2410, roughness: 0.8 }));
      shaft.position.set(0.36, 1.3, 0.12);
      g.add(shaft);
      const blade = new THREE.Mesh(geo('halberdBlade', () => new THREE.ConeGeometry(0.06, 0.32, 4)), steel);
      blade.position.set(0.36, 2.6, 0.12);
      g.add(blade);
      const axe = new THREE.Mesh(geo('halberdAxe', () => new THREE.BoxGeometry(0.02, 0.2, 0.22)), steel);
      axe.position.set(0.36, 2.32, 0.22);
      g.add(axe);
      g.position.set(x, 0, z);
      g.rotation.y = faceRotY(face);
      worldGroup.add(g);
      solidBox(x - 0.42, x + 0.42, z - 0.42, z + 0.42, 2.2);
    }

    function addPottedPlant(x, z, s = 1.0) {
      const pot = new THREE.Mesh(
        geo('pot', () => new THREE.LatheGeometry([new THREE.Vector2(0.16, 0), new THREE.Vector2(0.24, 0.45), new THREE.Vector2(0.27, 0.48), new THREE.Vector2(0.27, 0.52), new THREE.Vector2(0.22, 0.5)], 14)),
        mat('terracotta', { color: 0xb45309, roughness: 0.85 })
      );
      pot.position.set(x, 0, z);
      pot.scale.setScalar(s);
      worldGroup.add(pot);
      const leafMat = mat('leaf', { color: 0x2f7d32, roughness: 0.7, side: THREE.DoubleSide });
      const leafMat2 = mat('leaf2', { color: 0x4caf50, roughness: 0.7, side: THREE.DoubleSide });
      const leafGeo = geo('leafCone', () => new THREE.ConeGeometry(0.07, 0.7, 4));
      const rnd = seededRand(Math.floor(x * 31 + z * 17 + 99));
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + rnd() * 0.4;
        const tilt = 0.35 + rnd() * 0.6;
        const leaf = new THREE.Mesh(leafGeo, i % 2 ? leafMat : leafMat2);
        leaf.position.set(x + Math.cos(a) * 0.1 * s, (0.75 + rnd() * 0.2) * s, z + Math.sin(a) * 0.1 * s);
        leaf.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
        leaf.scale.set(s * (1 + rnd() * 0.4), s * (0.8 + rnd() * 0.6), s * 0.25);
        worldGroup.add(leaf);
      }
      solidBox(x - 0.28 * s, x + 0.28 * s, z - 0.28 * s, z + 0.28 * s, 0.55 * s, false);
    }

    function addChandelier(x, z, ringR = 0.75) {
      const g = new THREE.Group();
      const iron = shinyMat('chandIron', { color: 0x2b2b2b, roughness: 0.4, metalness: 0.85 });
      const gold = shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 });
      const chain = new THREE.Mesh(geo('chain', () => new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6)), iron);
      chain.position.y = WALL_H - 0.45;
      g.add(chain);
      const ring = new THREE.Mesh(geo('chandRing' + ringR, () => new THREE.TorusGeometry(ringR, 0.04, 6, 28)), gold);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = WALL_H - 0.92;
      g.add(ring);
      const hub = new THREE.Mesh(geo('chandHub', () => new THREE.SphereGeometry(0.12, 12, 8)), gold);
      hub.position.y = WALL_H - 0.92;
      g.add(hub);
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const spoke = new THREE.Mesh(geo('spoke' + ringR, () => new THREE.CylinderGeometry(0.012, 0.012, ringR, 5)), iron);
        spoke.rotation.z = Math.PI / 2;
        spoke.rotation.y = -a;
        spoke.position.set(Math.cos(a) * ringR / 2, WALL_H - 0.92, Math.sin(a) * ringR / 2);
        g.add(spoke);
        addCandle(Math.cos(a) * ringR, WALL_H - 0.9, Math.sin(a) * ringR, g);
      }
      g.position.set(x, 0, z);
      worldGroup.add(g);
    }

    function addRug(x, z, w, d, variant = 0, rotY = 0) {
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat('rug' + variant, { map: rugTexture(variant), color: 0xbdbdbd, roughness: 0.95 }));
      rug.rotation.x = -Math.PI / 2;
      rug.rotation.z = rotY;
      rug.position.set(x, 0.014, z);
      worldGroup.add(rug);
    }

    function addSandbags(x, z, len = 2.4, alongX = true) {
      const bagMat = mat('sandbag', { color: 0x30261a, roughness: 1.0 });
      const bagGeo = geo('sandbag', () => new THREE.SphereGeometry(0.5, 10, 6));
      const per = Math.max(2, Math.round(len / 0.55));
      for (let row = 0; row < 3; row++) {
        const cnt = per - (row === 2 ? 1 : 0);
        for (let i = 0; i < cnt; i++) {
          const t = -len / 2 + (i + 0.5 + (row % 2) * 0.5) * (len / per);
          const bag = new THREE.Mesh(bagGeo, bagMat);
          bag.scale.set(alongX ? 0.58 : 0.4, 0.3, alongX ? 0.4 : 0.58);
          bag.position.set(x + (alongX ? t : 0), 0.14 + row * 0.25, z + (alongX ? 0 : t));
          bag.rotation.set((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.12);
          worldGroup.add(bag);
        }
      }
      const hw = alongX ? len / 2 + 0.1 : 0.2;
      const hd = alongX ? 0.2 : len / 2 + 0.1;
      solidBox(x - hw, x + hw, z - hd, z + hd, 0.82);
    }

    function addWeaponRack(x, z, face = 'S') {
      const g = new THREE.Group();
      const wood = mat('rackWood', { map: tableWoodTexture(), color: 0x9a7050, roughness: 0.78 });
      const iron = shinyMat('gunIron', { color: 0x30343a, roughness: 0.35, metalness: 0.85 });
      const stock = mat('gunStock', { color: 0x6b3a1a, roughness: 0.6 });
      [-0.9, 0.9].forEach((px) => {
        const post = new THREE.Mesh(geo('rackPost', () => new THREE.BoxGeometry(0.08, 1.7, 0.08)), wood);
        post.position.set(px, 0.85, -0.12);
        g.add(post);
      });
      [0.25, 1.25].forEach((py) => {
        const bar = new THREE.Mesh(geo('rackBar', () => new THREE.BoxGeometry(1.9, 0.07, 0.24)), wood);
        bar.position.set(0, py, -0.04);
        g.add(bar);
      });
      for (let i = 0; i < 5; i++) {
        const px = -0.7 + i * 0.35;
        const gun = new THREE.Group();
        const st = new THREE.Mesh(geo('rackStock', () => new THREE.BoxGeometry(0.06, 0.45, 0.11)), stock);
        st.position.y = 0.22;
        gun.add(st);
        const body = new THREE.Mesh(geo('rackBody', () => new THREE.BoxGeometry(0.05, 0.5, 0.07)), iron);
        body.position.y = 0.66;
        gun.add(body);
        const barrel = new THREE.Mesh(geo('rackBarrel', () => new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6)), iron);
        barrel.position.y = 1.18;
        gun.add(barrel);
        const mag = new THREE.Mesh(geo('rackMag', () => new THREE.BoxGeometry(0.04, 0.16, 0.05)), iron);
        mag.position.set(0, 0.62, 0.07);
        mag.rotation.x = 0.2;
        gun.add(mag);
        gun.position.set(px, 0.22, 0.02);
        gun.rotation.x = -0.12;
        g.add(gun);
      }
      g.position.set(x, 0, z);
      g.rotation.y = faceRotY(face);
      worldGroup.add(g);
      const along = face === 'S' || face === 'N';
      solidBox(x - (along ? 1.0 : 0.3), x + (along ? 1.0 : 0.3), z - (along ? 0.3 : 1.0), z + (along ? 0.3 : 1.0), 1.75);
    }

    function addBunkBed(x, z, alongZ = true) {
      const g = new THREE.Group();
      const frame = mat('bedFrame', { color: 0x2f3a2c, roughness: 0.55, metalness: 0.4 });
      const mattress = mat('mattress', { color: 0x6b7a5c, roughness: 0.95 });
      const pillow = mat('pillow', { color: 0xe7e5e4, roughness: 0.9 });
      const blanket = mat('blanket', { color: 0x4d5b3a, roughness: 0.95 });
      [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]].forEach(([px, pz]) => {
        const p = new THREE.Mesh(geo('bedPost', () => new THREE.BoxGeometry(0.06, 1.85, 0.06)), frame);
        p.position.set(px, 0.925, pz);
        g.add(p);
      });
      [0.4, 1.45].forEach((py) => {
        const m = new THREE.Mesh(geo('bedMat', () => new THREE.BoxGeometry(0.86, 0.14, 1.95)), mattress);
        m.position.set(0, py, 0);
        g.add(m);
        const pl = new THREE.Mesh(geo('bedPillow', () => new THREE.BoxGeometry(0.55, 0.1, 0.32)), pillow);
        pl.position.set(0, py + 0.12, -0.76);
        g.add(pl);
        const bl = new THREE.Mesh(geo('bedBlanket', () => new THREE.BoxGeometry(0.9, 0.05, 1.1)), blanket);
        bl.position.set(0, py + 0.09, 0.38);
        g.add(bl);
        [-0.45, 0.45].forEach((px) => {
          const rail = new THREE.Mesh(geo('bedRail', () => new THREE.BoxGeometry(0.05, 0.06, 2.0)), frame);
          rail.position.set(px, py - 0.06, 0);
          g.add(rail);
        });
      });
      g.position.set(x, 0, z);
      if (!alongZ) g.rotation.y = Math.PI / 2;
      worldGroup.add(g);
      const hw = alongZ ? 0.5 : 1.05;
      const hd = alongZ ? 1.05 : 0.5;
      solidBox(x - hw, x + hw, z - hd, z + hd, 1.9);
    }

    function addFootlocker(x, z, alongX = true) {
      const g = new THREE.Group();
      const box = new THREE.Mesh(geo('locker', () => new THREE.BoxGeometry(0.8, 0.42, 0.45)), mat('lockerGreen', { color: 0x3f5135, roughness: 0.7, metalness: 0.2 }));
      box.position.y = 0.21;
      g.add(box);
      const trimM = shinyMat('lockerTrim', { color: 0x8b8f94, roughness: 0.4, metalness: 0.8 });
      const band = new THREE.Mesh(geo('lockerBand', () => new THREE.BoxGeometry(0.82, 0.05, 0.47)), trimM);
      band.position.y = 0.36;
      g.add(band);
      const lock = new THREE.Mesh(geo('lockerLock', () => new THREE.BoxGeometry(0.08, 0.08, 0.02)), shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 }));
      lock.position.set(0, 0.3, 0.235);
      g.add(lock);
      g.position.set(x, 0, z);
      if (!alongX) g.rotation.y = Math.PI / 2;
      worldGroup.add(g);
      const hw = alongX ? 0.42 : 0.25;
      const hd = alongX ? 0.25 : 0.42;
      solidBox(x - hw, x + hw, z - hd, z + hd, 0.44);
      healSpawnSlots.push({ x, y: 0.6, z });
    }

    function addLabVat(x, z) {
      const steel = shinyMat('vatSteel', { color: 0x9ca3af, roughness: 0.35, metalness: 0.85 });
      addMesh(geo('vatBase', () => new THREE.CylinderGeometry(0.62, 0.7, 0.4, 20)), steel, x, 0.2, z);
      addMesh(geo('vatTop', () => new THREE.CylinderGeometry(0.62, 0.55, 0.3, 20)), steel, x, 2.45, z);
      const liquid = addMesh(geo('vatLiquid', () => new THREE.CylinderGeometry(0.5, 0.5, 1.9, 20)), mat('vatLiquid', { color: 0x0b6b28, emissive: 0x15803d, emissiveIntensity: 1.6, transparent: true, opacity: 0.92 }), x, 1.35, z);
      addMesh(geo('vatGlass', () => new THREE.CylinderGeometry(0.56, 0.56, 2.0, 20, 1, true)), mat('vatGlass', { color: 0xd1fae5, roughness: 0.05, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }), x, 1.4, z);
      const pipe = addMesh(geo('vatPipe', () => new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8)), steel, x, 3.4, z);
      pipe.rotation.z = 0;
      // bublinky
      const bubMat = mat('bubble', { color: 0xbbf7d0, emissive: 0x86efac, emissiveIntensity: 1.2, transparent: true, opacity: 0.8 });
      for (let i = 0; i < 6; i++) {
        const b = addMesh(geo('bubble', () => new THREE.SphereGeometry(0.05, 8, 6)), bubMat, x + (Math.random() - 0.5) * 0.6, 0.5 + Math.random() * 1.6, z + (Math.random() - 0.5) * 0.6);
        decorAnim.push({ type: 'bubble', mesh: b, baseX: x, baseZ: z, speed: 0.4 + Math.random() * 0.5 });
      }
      decorAnim.push({ type: 'pulse', mesh: liquid, phase: Math.random() * 6 });
      solidBox(x - 0.72, x + 0.72, z - 0.72, z + 0.72, 2.6);
    }

    function addFilingCabinet(x, z, face = 'S') {
      const g = new THREE.Group();
      const m = shinyMat('cabinet', { color: 0x5b6470, roughness: 0.45, metalness: 0.6 });
      const body = new THREE.Mesh(geo('cabBody', () => new THREE.BoxGeometry(0.55, 1.35, 0.6)), m);
      body.position.y = 0.675;
      g.add(body);
      const handleM = shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 });
      for (let i = 0; i < 4; i++) {
        const line = new THREE.Mesh(geo('cabLine', () => new THREE.BoxGeometry(0.5, 0.012, 0.01)), mat('visorDark', { color: 0x050505 }));
        line.position.set(0, 0.32 * i + 0.05, 0.301);
        g.add(line);
        const h = new THREE.Mesh(geo('cabHandle', () => new THREE.BoxGeometry(0.16, 0.03, 0.03)), handleM);
        h.position.set(0, 0.32 * i + 0.2, 0.31);
        g.add(h);
      }
      g.position.set(x, 0, z);
      g.rotation.y = faceRotY(face);
      worldGroup.add(g);
      solidBox(x - 0.32, x + 0.32, z - 0.32, z + 0.32, 1.36);
      healSpawnSlots.push({ x, y: 1.52, z });
    }

    function addFireplace(x, z, face = 'W') {
      const g = new THREE.Group();
      const stoneM = mat('fireStone', { map: stoneTexture(), color: 0x6e6862, roughness: 0.9 });
      const back = new THREE.Mesh(geo('fpBack', () => new THREE.BoxGeometry(2.6, 2.2, 0.5)), stoneM);
      back.position.set(0, 1.1, -0.15);
      g.add(back);
      [-1.1, 1.1].forEach((px) => {
        const side = new THREE.Mesh(geo('fpSide', () => new THREE.BoxGeometry(0.45, 1.3, 0.8)), stoneM);
        side.position.set(px, 0.65, 0.15);
        g.add(side);
      });
      const mantel = new THREE.Mesh(geo('fpMantel', () => new THREE.BoxGeometry(2.9, 0.22, 0.95)), mat('pillarStone', { map: stoneTexture(), roughness: 0.88 }));
      mantel.position.set(0, 1.4, 0.15);
      g.add(mantel);
      const hole = new THREE.Mesh(geo('fpHole', () => new THREE.BoxGeometry(1.75, 1.25, 0.05)), mat('soot', { color: 0x0c0a09, roughness: 1 }));
      hole.position.set(0, 0.63, 0.12);
      g.add(hole);
      const logM = mat('log', { color: 0x3b2410, roughness: 0.9, emissive: 0x401000, emissiveIntensity: 0.5 });
      [-0.25, 0.25].forEach((px) => {
        const log = new THREE.Mesh(geo('fpLog', () => new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8)), logM);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = px * 1.4;
        log.position.set(px * 0.3, 0.12, 0.3);
        g.add(log);
      });
      [-0.35, 0, 0.35].forEach((px, i) => addFlame(g, px, 0.15, 0.32, i === 1 ? 2.4 : 1.7));
      [0.5, 0, -0.5].forEach((px) => addCandle(px, 1.51, 0.3, g));
      const fireLight = new THREE.PointLight(0xff8a3d, 1.3, 11, 2);
      fireLight.position.set(0, 0.8, 0.9);
      g.add(fireLight);
      decorAnim.push({ type: 'light', light: fireLight, base: 1.3, phase: Math.random() * 10 });
      const [fx, fz] = faceVec(face);
      g.position.set(x + fx * 0.6, 0, z + fz * 0.6);
      g.rotation.y = faceRotY(face);
      worldGroup.add(g);
      const cx = x + fx * 0.75;
      const cz = z + fz * 0.75;
      const along = face === 'S' || face === 'N';
      solidBox(cx - (along ? 1.45 : 0.5), cx + (along ? 1.45 : 0.5), cz - (along ? 0.5 : 1.45), cz + (along ? 0.5 : 1.45), 2.2);
    }

    // ---------- Dekorace na zdech ----------
    // Portrét ve Velkém sále (fotka vložená přímo v kódu, zmenšená)
    const PORTRAIT_IMG = 'data:image/jpeg;base64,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';

    // Znak pro prapor ve Velkém sále (výřez z dodané vlajky)
    const FLAG_EMBLEM_IMG = 'data:image/png;base64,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';

    function flagBannerTexture() {
      if (_texCache.flagBanner) return _texCache.flagBanner;
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 512;
      const ctx = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c);
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      const paint = (img) => {
        ctx.clearRect(0, 0, 256, 512);
        ctx.fillStyle = '#dd0000';
        ctx.fillRect(0, 0, 256, 512);
        if (img) ctx.drawImage(img, 18, 120, 220, 220);
        // jemné záhyby látky
        const grd = ctx.createLinearGradient(0, 0, 256, 0);
        grd.addColorStop(0, 'rgba(0,0,0,0.3)');
        grd.addColorStop(0.5, 'rgba(255,255,255,0.06)');
        grd.addColorStop(1, 'rgba(0,0,0,0.3)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, 256, 512);
        // zubatý spodní okraj jako u ostatních praporů
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.moveTo(0, 512);
        ctx.lineTo(128, 466);
        ctx.lineTo(256, 512);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        tex.needsUpdate = true;
      };
      paint(null);
      const img = new Image();
      img.onload = () => paint(img);
      img.src = FLAG_EMBLEM_IMG;
      _texCache.flagBanner = tex;
      return tex;
    }

    function addFlagBanner(x, z, face, y = 2.3, w = 1.3, h = 2.6) {
      const g = wallGroup(x, z, face, y, 0.44);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('flagBanner', { map: flagBannerTexture(), roughness: 0.9, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      cloth.position.set(0, -0.05, 0.03);
      g.add(cloth);
      const gold = shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 });
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, w + 0.3, 8), gold);
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, h / 2 - 0.02, 0.06);
      g.add(rod);
      [-1, 1].forEach((sd) => {
        const knob = new THREE.Mesh(geo('bannerKnob', () => new THREE.SphereGeometry(0.045, 8, 6)), gold);
        knob.position.set(sd * (w / 2 + 0.15), h / 2 - 0.02, 0.06);
        g.add(knob);
      });
    }

    function addPortrait(x, z, face, y = 2.35, w = 1.35, h = 1.93) {
      const g = wallGroup(x, z, face, y);
      const frameMat = shinyMat('frameGold', { color: 0xb8860b, roughness: 0.4, metalness: 0.75 });
      const dark = mat('portraitBack', { color: 0x2a1a0e, roughness: 0.7 });
      const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, h + 0.34, 0.05), dark);
      back.position.z = 0.025;
      g.add(back);
      // vyřezávaný zlatý rám ze čtyř lišt
      const t = 0.13;
      [[0, h / 2 + t / 2, w + 2 * t, t], [0, -h / 2 - t / 2, w + 2 * t, t], [-w / 2 - t / 2, 0, t, h], [w / 2 + t / 2, 0, t, h]].forEach(([px, py, bw, bh]) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.09), frameMat);
        bar.position.set(px, py, 0.07);
        g.add(bar);
      });
      const photoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
      try {
        new THREE.TextureLoader().load(PORTRAIT_IMG, (tex) => {
          if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
          photoMat.map = tex;
          photoMat.needsUpdate = true;
        });
      } catch (_) {}
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
      photo.position.z = 0.056;
      g.add(photo);
      // malá mosazná lampička nad obrazem
      const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.3), frameMat);
      lampArm.position.set(0, h / 2 + 0.3, 0.17);
      g.add(lampArm);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.5, 12), frameMat);
      lampShade.rotation.z = Math.PI / 2;
      lampShade.position.set(0, h / 2 + 0.26, 0.32);
      g.add(lampShade);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.06), mat('lampGlow', { color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: 1.5 }));
      bulb.position.set(0, h / 2 + 0.21, 0.33);
      g.add(bulb);
    }

    function addTorch(x, z, face, y = 2.35) {
      const g = wallGroup(x, z, face, y);
      const iron = shinyMat('torchIron', { color: 0x2b2b2b, roughness: 0.45, metalness: 0.8 });
      const plate = new THREE.Mesh(geo('torchPlate', () => new THREE.BoxGeometry(0.16, 0.3, 0.04)), iron);
      plate.position.set(0, -0.12, 0.02);
      g.add(plate);
      const arm = new THREE.Mesh(geo('torchArm', () => new THREE.BoxGeometry(0.04, 0.04, 0.22)), iron);
      arm.position.set(0, -0.15, 0.12);
      g.add(arm);
      const stick = new THREE.Mesh(geo('torchStick', () => new THREE.CylinderGeometry(0.035, 0.025, 0.42, 8)), mat('darkWood', { color: 0x3b2410, roughness: 0.8 }));
      stick.position.set(0, -0.05, 0.22);
      stick.rotation.x = 0.25;
      g.add(stick);
      const cup = new THREE.Mesh(geo('torchCup', () => new THREE.CylinderGeometry(0.07, 0.045, 0.1, 10)), iron);
      cup.position.set(0, 0.14, 0.27);
      g.add(cup);
      addFlame(g, 0, 0.17, 0.27, 1.0);
    }

    function addBanner(x, z, face, variant = 0, y = 2.25, w = 1.1, h = 2.3) {
      const g = wallGroup(x, z, face, y, 0.44);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('banner' + variant, { map: bannerTexture(variant), roughness: 0.92, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      cloth.position.set(0, -0.05, 0.03);
      g.add(cloth);
      const rod = new THREE.Mesh(geo('bannerRod' + w, () => new THREE.CylinderGeometry(0.025, 0.025, w + 0.3, 8)), shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 }));
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, h / 2 - 0.02, 0.06);
      g.add(rod);
      [-1, 1].forEach((sd) => {
        const knob = new THREE.Mesh(geo('bannerKnob', () => new THREE.SphereGeometry(0.045, 8, 6)), shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 }));
        knob.position.set(sd * (w / 2 + 0.15), h / 2 - 0.02, 0.06);
        g.add(knob);
      });
    }

    function addPainting(x, z, face, variant = 0, y = 2.3, w = 1.3, h = 1.0) {
      const g = wallGroup(x, z, face, y);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.06), shinyMat('frameGold', { color: 0xb8860b, roughness: 0.4, metalness: 0.75 }));
      frame.position.z = 0.03;
      g.add(frame);
      const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('painting' + variant, { map: paintingTexture(variant), roughness: 0.8 }));
      canvas.position.z = 0.065;
      g.add(canvas);
    }

    function addPoster(x, z, face, variant = 0, y = 2.0) {
      const g = wallGroup(x, z, face, y);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), mat('poster' + variant, { map: posterTexture(variant), roughness: 0.9 }));
      p.position.z = 0.012;
      g.add(p);
    }

    function addWindow(x, z, face, y = 2.3) {
      const g = wallGroup(x, z, face, y, 0.405);
      const stoneM = mat('pillarStone', { map: stoneTexture(), roughness: 0.88 });
      const frameTop = new THREE.Mesh(geo('winFrameH', () => new THREE.BoxGeometry(1.4, 0.16, 0.14)), stoneM);
      frameTop.position.set(0, 0.85, 0.05);
      g.add(frameTop);
      const sill = frameTop.clone();
      sill.position.set(0, -0.85, 0.08);
      g.add(sill);
      [-0.62, 0.62].forEach((px) => {
        const s = new THREE.Mesh(geo('winFrameV', () => new THREE.BoxGeometry(0.16, 1.85, 0.14)), stoneM);
        s.position.set(px, 0, 0.05);
        g.add(s);
      });
      const sky = new THREE.Mesh(geo('winSky', () => new THREE.PlaneGeometry(1.1, 1.55)), mat('winSky', { color: 0xbfe3ff, emissive: 0x9fd0ff, emissiveIntensity: 0.85, roughness: 1 }));
      sky.position.z = 0.0;
      g.add(sky);
      const bars = shinyMat('torchIron', { color: 0x2b2b2b, roughness: 0.45, metalness: 0.8 });
      [-0.33, 0, 0.33].forEach((px) => {
        const b = new THREE.Mesh(geo('winBar', () => new THREE.CylinderGeometry(0.018, 0.018, 1.6, 6)), bars);
        b.position.set(px, 0, 0.04);
        g.add(b);
      });
      const hb = new THREE.Mesh(geo('winBarH', () => new THREE.CylinderGeometry(0.018, 0.018, 1.15, 6)), bars);
      hb.rotation.z = Math.PI / 2;
      hb.position.set(0, 0.2, 0.04);
      g.add(hb);
    }

    function addShieldDecor(x, z, face, variant = 0, y = 2.45) {
      const g = wallGroup(x, z, face, y);
      const steel = shinyMat('armorSteel', { color: 0xb8c0cc, roughness: 0.28, metalness: 0.95, envMapIntensity: 1.0 });
      [-0.6, 0.6].forEach((rz) => {
        const sword = new THREE.Mesh(geo('swordBlade', () => new THREE.BoxGeometry(0.06, 1.3, 0.015)), steel);
        sword.rotation.z = rz;
        sword.position.z = 0.02;
        g.add(sword);
        const guard = new THREE.Mesh(geo('swordGuard', () => new THREE.BoxGeometry(0.26, 0.04, 0.03)), shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 }));
        guard.position.set(Math.sin(-rz) * -0.48, -0.48 * Math.cos(rz), 0.03);
        guard.rotation.z = rz;
        g.add(guard);
      });
      const shield = new THREE.Mesh(geo('shield', () => new THREE.CylinderGeometry(0.36, 0.36, 0.05, 20)), mat('shield' + variant, { map: bannerTexture(variant), roughness: 0.6 }));
      shield.rotation.x = Math.PI / 2;
      shield.position.z = 0.06;
      g.add(shield);
      const rim = new THREE.Mesh(geo('shieldRim', () => new THREE.TorusGeometry(0.36, 0.025, 6, 20)), shinyMat('gold', { color: 0xd4a017, roughness: 0.3, metalness: 0.9 }));
      rim.position.z = 0.085;
      g.add(rim);
    }

    // ---------- Animace (plameny, bublinky, krb) ----------
    function updateDecorAnim(t, dt) {
      for (let i = 0; i < decorAnim.length; i++) {
        const a = decorAnim[i];
        if (a.type === 'flame') {
          const f = 1 + Math.sin(t * 13 + a.phase) * 0.12 + Math.sin(t * 23 + a.phase * 2) * 0.08;
          a.outer.scale.set(a.size * (2 - f) * 0.95, a.size * f, a.size * (2 - f) * 0.95);
          a.inner.scale.set(a.size, a.size * (0.9 + (f - 1) * 1.5), a.size);
          a.glow.material.opacity = 0.55 + (f - 1) * 1.2;
        } else if (a.type === 'light') {
          a.light.intensity = a.base * (0.85 + Math.sin(t * 9 + a.phase) * 0.1 + Math.sin(t * 17 + a.phase) * 0.06);
        } else if (a.type === 'bubble') {
          a.mesh.position.y += a.speed * dt;
          if (a.mesh.position.y > 2.25) {
            a.mesh.position.y = 0.45;
            a.mesh.position.x = a.baseX + (Math.random() - 0.5) * 0.6;
            a.mesh.position.z = a.baseZ + (Math.random() - 0.5) * 0.6;
          }
        } else if (a.type === 'pulse') {
          a.mesh.material.emissiveIntensity = 1.5 + Math.sin(t * 2 + a.phase) * 0.35;
        }
      }
    }

    // ---------- Rozmístění props a dekorací po mapě ----------
    function decorateMap() {
      // --- Vstupní kasárna (-7..7, 15..27), dveře: sever x -2.6..2.6, východ z 21.4..26.6
      addBunkBed(-5.9, 19.4, true);
      addBunkBed(-5.9, 23.9, true);
      addFootlocker(-4.85, 19.4, false);
      addFootlocker(-4.85, 23.9, false);
      addBanner(-4.8, 15, 'S', 0);
      addBanner(4.8, 15, 'S', 0);
      addTorch(-7, 26, 'E');
      addTorch(7, 17.0, 'W');
      addPainting(0, 27, 'N', 1, 2.3, 1.2, 1.0);
      addTorch(-2.6, 27, 'N');
      addTorch(2.6, 27, 'N');
      addShieldDecor(5.2, 27, 'N', 1);
      addPottedPlant(6.2, 16.0);
      addRug(0, 21, 2.4, 8.5, 0);

      // --- Velký sál (-11..11, -7..11)
      addPillar(-5.5, -3.0);
      addPillar(5.5, -3.0);
      addPillar(-5.5, 7.6);
      addPillar(5.5, 7.6);
      addChandelier(0, 2.2, 0.9);
      addRug(0, 2, 3.0, 15, 0);
      addArmor(-10.0, -1.7, 'E');
      addArmor(-10.0, 5.9, 'E');
      addArmor(10.0, -1.7, 'W');
      addArmor(10.0, 5.9, 'W');
      // velké prapory souměrně: na každé stěně dva (po obou stranách průchodu), každý má protějšek naproti
      [-5.0, 5.0].forEach((fx) => {
        addFlagBanner(fx, -7, 'S');
        addFlagBanner(fx, 11, 'N');
      });
      [-3.6, 7.6].forEach((fz) => {
        addFlagBanner(-11, fz, 'E');
        addFlagBanner(11, fz, 'W');
      });
      // menší prapory těsně u průchodů na severu a jihu
      [-3.25, 3.25].forEach((bx) => {
        addBanner(bx, -7, 'S', 0);
        addBanner(bx, 11, 'N', 0);
      });
      addTorch(-11, -4.8, 'E');
      addTorch(-11, 8.7, 'E');
      addTorch(11, -4.8, 'W');
      addTorch(11, 8.7, 'W');
      addPottedPlant(-9.8, 9.8, 1.1);
      addPottedPlant(9.8, 9.8, 1.1);
      addPottedPlant(-9.9, -5.9, 1.1);

      // --- Západní sklad (-31..-15, -5..9)
      addCrateStack(-29.0, 7.6, 1.0, 0xd97706);
      addCrateStack(-17.6, -3.6, 0.95, 0xdc2626);
      addWoodBarrel(-16.4, 7.8, 1.0);
      addWoodBarrel(-17.3, 7.9, 0.95);
      addWoodBarrel(-16.6, 6.9, 1.0, true);
      addSandbags(-29.6, 2.2, 2.4, false);
      addTorch(-31, -1.5, 'E');
      addTorch(-31, 5.5, 'E');
      addPoster(-15, 7.2, 'W', 1);
      addWindow(-28, 9, 'N');
      addWindow(-18, -5, 'S');

      // --- Severní velitelství (-10..10, -28..-14)
      addPortrait(0, -28, 'S', 2.35);
      addBanner(-3.2, -28, 'S', 2);
      addBanner(3.2, -28, 'S', 2);
      addTorch(-6.5, -28, 'S');
      addTorch(6.5, -28, 'S');
      addArmor(-8.9, -26.9, 'S');
      addFilingCabinet(-9.25, -17.0, 'E');
      addFilingCabinet(-9.25, -17.7, 'E');
      addFilingCabinet(-9.25, -18.4, 'E');
      addPainting(-10, -22.5, 'E', 0, 2.3, 1.3, 1.0);
      addTorch(10, -16.4, 'W');
      addTorch(-2.6, -14, 'N');
      addTorch(2.6, -14, 'N');
      addPottedPlant(8.9, -27.0, 1.1);
      addRug(0, -20.5, 4.2, 6.0, 2, Math.PI / 2);

      // --- Jihozápadní laboratoř (-31..-15, 13..27)
      addLabVat(-17.6, 25.0);
      addLabVat(-17.6, 22.2);
      addBarrel(-29.8, 25.6, 0.42, 1.15, 0x3f6212);
      addBarrel(-28.9, 25.9, 0.42, 1.15, 0x3f6212);
      addPoster(-31, 23.5, 'E', 0, 2.1);
      addPoster(-15, 18, 'W', 1, 2.1);
      addWindow(-23, 27, 'N');
      addTorch(-27.5, 13, 'S');
      addTorch(-18.5, 13, 'S');
      addTable(-23.0, 24.8, 2.4, 1.0, 0.9, { items: 'lab', chairs: false });

      // --- Severozápadní archiv (-31..-16, -25..-11)
      addShelf(-27.6, -24.1, 2.4, 0.6, 2.05, 'books');
      addShelf(-19.4, -24.1, 2.4, 0.6, 2.05, 'books');
      addShelf(-30.0, -14.6, 1.8, 0.55, 2.05, 'books');
      addCandleStand(-23.5, -24.1);
      addPainting(-31, -19.5, 'E', 2, 2.3, 1.3, 1.0);
      addTorch(-16, -14.0, 'W');
      addTorch(-16, -18.6, 'W');
      addTorch(-31, -13.2, 'E');
      addRug(-23.5, -18, 3.4, 5.0, 1, Math.PI / 2);
      addFilingCabinet(-17.0, -12.0, 'S');

      // --- Chodby: pochodně
      addTorch(-2.6, 13, 'E');
      addTorch(2.6, -10.5, 'W');
      addTorch(-13, -0.6, 'S');
      addTorch(13, 4.6, 'N');
      addTorch(-25.6, 11, 'E');
      addTorch(-20.4, -8, 'W');
      addTorch(11, 21.4, 'S');
      addTorch(12, -20.4, 'N');

      // --- NOVÁ: Jihovýchodní zbrojnice (15..29, 20..32), dveře na západě z 21.4..26.6
      addWeaponRack(22.0, 31.0, 'N');
      addWeaponRack(28.0, 26.0, 'W');
      addWeaponRack(18.0, 31.0, 'N');
      addCrate(26.6, 21.4, 1.4, 1.0, 1.3, 0x65a30d);
      addCrate(27.6, 30.6, 1.2, 0.9, 1.2, 0x65a30d);
      addSandbags(21.5, 25.5, 3.0, true);
      addTable(19.0, 21.4, 1.8, 0.9, 0.85, { items: 'misc', chairs: false });
      addShieldDecor(22.0, 20, 'S', 1);
      addShieldDecor(29, 22.5, 'W', 3);
      addBanner(25.5, 20, 'S', 1);
      addBanner(18.5, 32, 'N', 1, 2.6, 0.9, 1.6);
      addBanner(25.0, 32, 'N', 3, 2.6, 0.9, 1.6);
      addTorch(15, 29.5, 'E');
      addTorch(29, 29.5, 'W');
      addTorch(15, 20.6, 'E');

      // --- NOVÁ: Severovýchodní hodovní síň (14..30, -32..-18), dveře na západě z -25.6..-20.4
      addTable(22.0, -25.0, 7.0, 1.4, 0.86, { items: 'feast', chairs: true });
      addFireplace(30, -25.0, 'W');
      addChandelier(19.0, -25.0, 0.6);
      addChandelier(25.0, -25.0, 0.6);
      addRug(22.0, -25.0, 4.0, 9.5, 0, Math.PI / 2);
      addBanner(18.0, -32, 'S', 0);
      addBanner(22.0, -32, 'S', 2);
      addBanner(26.0, -32, 'S', 0);
      addPainting(20.0, -18, 'N', 0, 2.3, 1.4, 1.0);
      addPainting(25.5, -18, 'N', 2, 2.3, 1.4, 1.0);
      addTorch(14, -19.4, 'E');
      addTorch(14, -30.6, 'E');
      addTorch(30, -21.7, 'W');
      addTorch(30, -28.3, 'W');
      addArmor(28.9, -31.0, 'N');
      addArmor(28.9, -19.0, 'S');
      addPottedPlant(15.1, -31.0, 1.1);
      addWoodBarrel(15.2, -19.2, 1.0);

      // --- Zahrada: piknikový stůl (místo pro lékárničku)
      addTable(27.5, -3.5, 1.9, 1.0, 0.82, { items: 'misc', chairs: true });
    }

    function addCandleStand(x, z) {
      const iron = shinyMat('chandIron', { color: 0x2b2b2b, roughness: 0.4, metalness: 0.85 });
      addMesh(geo('standBase', () => new THREE.CylinderGeometry(0.22, 0.28, 0.08, 12)), iron, x, 0.04, z);
      addMesh(geo('standPole', () => new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8)), iron, x, 0.8, z);
      addMesh(geo('standBar', () => new THREE.BoxGeometry(0.6, 0.03, 0.03)), iron, x, 1.55, z);
      [-0.28, 0, 0.28].forEach((px) => addCandle(x + px, 1.57, z));
      solidBox(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 1.6, false);
    }

    function addBench(x, z, rotY = 0) {
      const group = new THREE.Group();
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.72 });
      const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.75 });

      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.55), woodMat);
      seat.position.set(0, 0.48, 0);
      group.add(seat);

      const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.07), woodMat);
      back.position.set(0, 0.74, -0.22);
      back.rotation.x = -0.14;
      group.add(back);

      [-0.72, 0.72].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.5), ironMat);
        leg.position.set(lx, 0.24, 0);
        group.add(leg);
      });

      group.position.set(x, 0, z);
      group.rotation.y = rotY;
      worldGroup.add(group);

      const cos = Math.abs(Math.cos(rotY));
      const sin = Math.abs(Math.sin(rotY));
      const hw = (1.8 * cos + 0.62 * sin) / 2;
      const hd = (1.8 * sin + 0.62 * cos) / 2;
      wallBoxes.push({
        minX: x - hw,
        maxX: x + hw,
        minZ: z - hd,
        maxZ: z + hd
      });
      registerObstacle(x - hw, x + hw, z - hd, z + hd, 0, 0.92);
    }

    function addLanternPost(x, z) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.09, 2.7, 10),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.75 })
      );
      pole.position.set(x, 1.35, z);
      worldGroup.add(pole);

      const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.34, 0.28),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.55,
          roughness: 0.3
        })
      );
      bulb.position.set(x, 2.75, z);
      worldGroup.add(bulb);

      wallBoxes.push({
        minX: x - 0.16,
        maxX: x + 0.16,
        minZ: z - 0.16,
        maxZ: z + 0.16
      });
      registerObstacle(x - 0.16, x + 0.16, z - 0.16, z + 0.16, 0, 2.9);
    }

    function buildRoomsAndCorridors() {
      if (!scene) return;
      while (worldGroup.children.length > 0) {
        worldGroup.remove(worldGroup.children[0]);
      }
      wallBoxes.length = 0;
      obstacleColliders.length = 0;
      roomWalkZones.length = 0;
      gardenZones.length = 0;
      healSpawnSlots.length = 0;
      decorAnim.length = 0;

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(110, 110),
        new THREE.MeshStandardMaterial({
          map: createWolfFloorTexture(),
          roughness: 0.82,
          metalness: 0.12,
          side: THREE.DoubleSide
        })
      );
      floor.rotation.x = -Math.PI / 2;
      worldGroup.add(floor);

      const gardenFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 34),
        new THREE.MeshStandardMaterial({
          map: createGrassTexture(),
          roughness: 0.9,
          metalness: 0.04,
          side: THREE.DoubleSide
        })
      );
      gardenFloor.rotation.x = -Math.PI / 2;
      gardenFloor.position.set(27, 0.01, 1);
      worldGroup.add(gardenFloor);

      const pathMesh = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.03, 18),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
      );
      pathMesh.position.set(17.5, 0.015, 2);
      worldGroup.add(pathMesh);

      const gZone = { minX: 16.2, maxX: 37.5, minZ: -14.5, maxZ: 16.5 };
      gardenZones.push(gZone);
      roomWalkZones.push(gZone);

      const rooms = [
        { name: 'Vstupní kasárna', minX: -7, maxX: 7, minZ: 15, maxZ: 27, lightHex: 0xfffbeb },
        { name: 'Velký sál', minX: -11, maxX: 11, minZ: -7, maxZ: 11, lightHex: 0xfef9c3 },
        { name: 'Západní sklad', minX: -31, maxX: -15, minZ: -5, maxZ: 9, lightHex: 0xffedd5 },
        { name: 'Severní velitelství', minX: -10, maxX: 10, minZ: -28, maxZ: -14, lightHex: 0xfef2f2 },
        { name: 'Jihozápadní laboratoř', minX: -31, maxX: -15, minZ: 13, maxZ: 27, lightHex: 0xe0f2fe },
        { name: 'Severozápadní archiv', minX: -31, maxX: -16, minZ: -25, maxZ: -11, lightHex: 0xf3e8ff },
        { name: 'Jihovýchodní zbrojnice', minX: 15, maxX: 29, minZ: 20, maxZ: 32, lightHex: 0xfff1d6 },
        { name: 'Severovýchodní hodovní síň', minX: 14, maxX: 30, minZ: -32, maxZ: -18, lightHex: 0xffe4c4 }
      ];

      const corridors = [
        { minX: -2.6, maxX: 2.6, minZ: 11, maxZ: 15 },
        { minX: -2.6, maxX: 2.6, minZ: -14, maxZ: -7 },
        { minX: -15, maxX: -11, minZ: -0.6, maxZ: 4.6 },
        { minX: 11, maxX: 15, minZ: -0.6, maxZ: 4.6 },
        { minX: -25.6, maxX: -20.4, minZ: 9, maxZ: 13 },
        { minX: -25.6, maxX: -20.4, minZ: -11, maxZ: -5 },
        { minX: 7, maxX: 15, minZ: 21.4, maxZ: 26.6 },
        { minX: 10, maxX: 14, minZ: -25.6, maxZ: -20.4 }
      ];

      rooms.forEach((r) => {
        const w = r.maxX - r.minX;
        const d = r.maxZ - r.minZ;
        const cx = (r.minX + r.maxX) / 2;
        const cz = (r.minZ + r.maxZ) / 2;

        roomWalkZones.push({
          minX: r.minX + 1.1,
          maxX: r.maxX - 1.1,
          minZ: r.minZ + 1.1,
          maxZ: r.maxZ - 1.1
        });
        addCeiling(cx, cz, w + WALL_T, d + WALL_T);

        const light = new THREE.PointLight(r.lightHex, 0.72, 24);
        light.position.set(cx, WALL_H - 0.55, cz);
        worldGroup.add(light);
      });

      corridors.forEach((c) => {
        const w = c.maxX - c.minX;
        const d = c.maxZ - c.minZ;
        const cx = (c.minX + c.maxX) / 2;
        const cz = (c.minZ + c.maxZ) / 2;

        roomWalkZones.push({
          minX: c.minX + 0.85,
          maxX: c.maxX - 0.85,
          minZ: c.minZ + 0.85,
          maxZ: c.maxZ - 0.85
        });
        addCeiling(cx, cz, w + WALL_T, d + WALL_T);
      });

      const ht = WALL_T / 2;

      addWallSpan(-7 - ht, 7 + ht, 27 - ht, 27 + ht, WALL_H, '#991b1b');
      addWallSpan(-7 - ht, -7 + ht, 15 - ht, 27 + ht, WALL_H, '#991b1b');
      addWallSpan(7 - ht, 7 + ht, 15 - ht, 21.4, WALL_H, '#991b1b');
      addWallSpan(7 - ht, 7 + ht, 26.6, 27 + ht, WALL_H, '#991b1b');
      addWallSpan(-7 - ht, -2.6, 15 - ht, 15 + ht, WALL_H, '#991b1b');
      addWallSpan(2.6, 7 + ht, 15 - ht, 15 + ht, WALL_H, '#991b1b');

      addWallSpan(-11 - ht, -2.6, 11 - ht, 11 + ht, WALL_H, '#7f1d1d');
      addWallSpan(2.6, 11 + ht, 11 - ht, 11 + ht, WALL_H, '#7f1d1d');
      addWallSpan(-11 - ht, -2.6, -7 - ht, -7 + ht, WALL_H, '#7f1d1d');
      addWallSpan(2.6, 11 + ht, -7 - ht, -7 + ht, WALL_H, '#7f1d1d');
      addWallSpan(-11 - ht, -11 + ht, -7 - ht, -0.6, WALL_H, '#7f1d1d');
      addWallSpan(-11 - ht, -11 + ht, 4.6, 11 + ht, WALL_H, '#7f1d1d');
      addWallSpan(11 - ht, 11 + ht, -7 - ht, -0.6, WALL_H, '#7f1d1d');
      addWallSpan(11 - ht, 11 + ht, 4.6, 11 + ht, WALL_H, '#7f1d1d');

      // Dveře do laboratoře (jih) a archivu (sever) – dřív tu byla plná zeď
      addWallSpan(-31 - ht, -25.6, 9 - ht, 9 + ht, WALL_H, '#9a3412');
      addWallSpan(-20.4, -15 + ht, 9 - ht, 9 + ht, WALL_H, '#9a3412');
      addWallSpan(-31 - ht, -25.6, -5 - ht, -5 + ht, WALL_H, '#9a3412');
      addWallSpan(-20.4, -15 + ht, -5 - ht, -5 + ht, WALL_H, '#9a3412');
      addWallSpan(-31 - ht, -31 + ht, -5 - ht, 9 + ht, WALL_H, '#9a3412');
      addWallSpan(-15 - ht, -15 + ht, -5 - ht, -0.6, WALL_H, '#9a3412');
      addWallSpan(-15 - ht, -15 + ht, 4.6, 9 + ht, WALL_H, '#9a3412');

      addWallSpan(-10 - ht, 10 + ht, -28 - ht, -28 + ht, WALL_H, '#881337');
      addWallSpan(-10 - ht, -10 + ht, -28 - ht, -14 + ht, WALL_H, '#881337');
      addWallSpan(10 - ht, 10 + ht, -28 - ht, -25.6, WALL_H, '#881337');
      addWallSpan(10 - ht, 10 + ht, -20.4, -14 + ht, WALL_H, '#881337');
      addWallSpan(-10 - ht, -2.6, -14 - ht, -14 + ht, WALL_H, '#881337');
      addWallSpan(2.6, 10 + ht, -14 - ht, -14 + ht, WALL_H, '#881337');

      addWallSpan(-2.6 - ht, -2.6 + ht, 11, 15, WALL_H, '#7f1d1d');
      addWallSpan(2.6 - ht, 2.6 + ht, 11, 15, WALL_H, '#7f1d1d');

      addWallSpan(-2.6 - ht, -2.6 + ht, -14, -7, WALL_H, '#7f1d1d');
      addWallSpan(2.6 - ht, 2.6 + ht, -14, -7, WALL_H, '#7f1d1d');

      // 5) Jihozápadní laboratoř: x[-31..-15], z[13..27], průchod na z=13 x[-25.6..-20.4]
      addWallSpan(-31 - ht, -15 + ht, 27 - ht, 27 + ht, WALL_H, '#0369a1');
      addWallSpan(-31 - ht, -31 + ht, 13 - ht, 27 + ht, WALL_H, '#0369a1');
      addWallSpan(-15 - ht, -15 + ht, 13 - ht, 27 + ht, WALL_H, '#0369a1');
      addWallSpan(-31 - ht, -25.6, 13 - ht, 13 + ht, WALL_H, '#0369a1');
      addWallSpan(-20.4, -15 + ht, 13 - ht, 13 + ht, WALL_H, '#0369a1');
      addWallSpan(-25.6 - ht, -25.6 + ht, 9, 13, WALL_H, '#0369a1');
      addWallSpan(-20.4 - ht, -20.4 + ht, 9, 13, WALL_H, '#0369a1');

      // 6) Severozápadní archiv: x[-31..-16], z[-25..-11], průchod na z=-11 x[-25.6..-20.4]
      addWallSpan(-31 - ht, -16 + ht, -25 - ht, -25 + ht, WALL_H, '#6d28d9');
      addWallSpan(-31 - ht, -31 + ht, -25 - ht, -11 + ht, WALL_H, '#6d28d9');
      addWallSpan(-16 - ht, -16 + ht, -25 - ht, -11 + ht, WALL_H, '#6d28d9');
      addWallSpan(-31 - ht, -25.6, -11 - ht, -11 + ht, WALL_H, '#6d28d9');
      addWallSpan(-20.4, -16 + ht, -11 - ht, -11 + ht, WALL_H, '#6d28d9');
      addWallSpan(-25.6 - ht, -25.6 + ht, -11, -5, WALL_H, '#6d28d9');
      addWallSpan(-20.4 - ht, -20.4 + ht, -11, -5, WALL_H, '#6d28d9');

      // Zajištění čistých průchodů mezi místnostmi a chodbami
      addWallSpan(-15, -11, -0.6 - ht, -0.6 + ht, WALL_H, '#9a3412');
      addWallSpan(-15, -11, 4.6 - ht, 4.6 + ht, WALL_H, '#9a3412');

      addWallSpan(11, 15, -0.6 - ht, -0.6 + ht, WALL_H, '#991b1b');
      addWallSpan(11, 15, 4.6 - ht, 4.6 + ht, WALL_H, '#991b1b');

      // Jihovýchodní zbrojnice (15..29, 20..32) + chodba z kasáren
      addWallSpan(15 - ht, 29 + ht, 20 - ht, 20 + ht, WALL_H, '#57534e');
      addWallSpan(15 - ht, 29 + ht, 32 - ht, 32 + ht, WALL_H, '#57534e');
      addWallSpan(29 - ht, 29 + ht, 20 - ht, 32 + ht, WALL_H, '#57534e');
      addWallSpan(15 - ht, 15 + ht, 20 - ht, 21.4, WALL_H, '#57534e');
      addWallSpan(15 - ht, 15 + ht, 26.6, 32 + ht, WALL_H, '#57534e');
      addWallSpan(7, 15, 21.4 - ht, 21.4 + ht, WALL_H, '#991b1b');
      addWallSpan(7, 15, 26.6 - ht, 26.6 + ht, WALL_H, '#991b1b');

      // Severovýchodní hodovní síň (14..30, -32..-18) + chodba z velitelství
      addWallSpan(14 - ht, 30 + ht, -32 - ht, -32 + ht, WALL_H, '#78350f');
      addWallSpan(14 - ht, 30 + ht, -18 - ht, -18 + ht, WALL_H, '#78350f');
      addWallSpan(30 - ht, 30 + ht, -32 - ht, -18 + ht, WALL_H, '#78350f');
      addWallSpan(14 - ht, 14 + ht, -32 - ht, -25.6, WALL_H, '#78350f');
      addWallSpan(14 - ht, 14 + ht, -20.4, -18 + ht, WALL_H, '#78350f');
      addWallSpan(10, 14, -25.6 - ht, -25.6 + ht, WALL_H, '#881337');
      addWallSpan(10, 14, -20.4 - ht, -20.4 + ht, WALL_H, '#881337');

      const ft = 0.25;
      addGardenFenceSpan(15 - ft, 39 + ft, 18 - ft, 18 + ft, 1.15);
      addGardenFenceSpan(15 - ft, 39 + ft, -16 - ft, -16 + ft, 1.15);
      addGardenFenceSpan(39 - ft, 39 + ft, -16 - ft, 18 + ft, 1.15);
      addGardenFenceSpan(15 - ft, 15 + ft, 4.6, 18 + ft, 1.15);
      addGardenFenceSpan(15 - ft, 15 + ft, -16 - ft, -0.6, 1.15);

      addTree(22.5, -9.5, 1.15);
      addTree(32.5, -8.0, 1.0);
      addTree(23.5, 11.5, 1.1);
      addTree(33.0, 10.5, 1.2);
      addBush(20.0, 7.5, 1.0);
      addBush(28.5, -12.0, 1.15);
      addBush(35.0, 2.0, 1.05);
      addBush(27.0, 13.5, 0.95);

      addCrate(-2.8, 0.8, 1.5, 1.2, 1.5, 0xd97706);
      addCrate(3.1, -0.5, 1.6, 1.25, 1.4, 0xdc2626);
      addCrate(-23.5, -1.5, 1.8, 1.3, 1.5, 0xd97706);
      addCrate(-20.0, 5.2, 1.5, 1.15, 1.5, 0xca8a04);
      addCrate(-4.5, -21.0, 1.7, 1.25, 1.5, 0xe11d48);
      addCrate(4.5, -21.0, 1.7, 1.25, 1.5, 0xe11d48);

      addBarrel(-4.8, 18.2, 0.42, 1.15, 0x991b1b);
      addBarrel(4.9, 18.5, 0.42, 1.15, 0x3f6212);
      addBarrel(-28.4, -2.5, 0.44, 1.18, 0x991b1b);
      addBarrel(-28.4, -1.2, 0.44, 1.18, 0x1d4ed8);

      addTable(0.0, -22.5, 2.2, 1.15, 0.86, { items: 'map', chairs: false });
      addTable(-7.8, 6.5, 1.9, 1.05, 0.84);
      addTable(-23.0, 20.5, 2.2, 1.1, 0.86, { items: 'lab' });
      addTable(-23.5, -18.0, 2.1, 1.1, 0.86, { items: 'books' });

      addShelf(-28.2, -4.1, 2.6, 0.65, 2.05, 'storage');
      addShelf(7.6, -6.1, 2.4, 0.65, 2.0);
      addShelf(-29.8, 19.5, 2.4, 0.65, 2.0, 'lab');
      addShelf(-17.4, -22.0, 2.4, 0.65, 2.0);
      addLanternPost(17.6, 6.8);
      addLanternPost(17.6, -3.2);
      addLanternPost(31.0, 0.5);

      decorateMap();
    }

    function checkCircleBoxCollision(x, z, radius, box) {
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      return (dx * dx + dz * dz) < (radius * radius);
    }

    function isPositionBlocked(x, z, radius) {
      for (let i = 0; i < wallBoxes.length; i++) {
        if (checkCircleBoxCollision(x, z, radius, wallBoxes[i])) {
          return true;
        }
      }
      return false;
    }

    // Vrátí nejvyšší pochozí povrch pod hráčem v daném bodě a výšce (umožňuje vyskočit na bedny, stoly i další objekty)
    function getSupportSurfaceHeight(x, z, currentFeetY, radius) {
      let bestY = 0;
      const stepTolerance = 1.75; // Maximální výška stupně/předmětu, na který lze vyskočit
      for (let i = 0; i < obstacleColliders.length; i++) {
        const box = obstacleColliders[i];
        const topY = box.maxY || 0;
        if (topY <= 0.05) continue;
        // Menší poloměr opory zamezí zachytávání těsně u vnější hrany při přechodu dolů
        if (!checkCircleBoxCollision(x, z, radius * 0.34, box)) continue;
        if (currentFeetY + 0.32 >= topY && topY <= currentFeetY + stepTolerance) {
          if (topY > bestY) {
            bestY = topY;
          }
        }
      }
      return bestY;
    }

    function moveEntityWithCollisions(pos, dx, dz, radius, feetY = 0) {
      const stepTolerance = 1.75;

      const isBlockedAt = (nx, nz, checkFeetY) => {
        for (let i = 0; i < obstacleColliders.length; i++) {
          const box = obstacleColliders[i];
          if (!checkCircleBoxCollision(nx, nz, radius * 0.78, box)) continue;
          const topY = box.maxY || 0;
          // Pokud stojíme na předmětu nebo jsme nad jeho horní plochou (při výskoku/sestupu), neblokujeme
          if (topY > 0.05 && checkFeetY >= topY - 0.42 && topY <= checkFeetY + stepTolerance) {
            continue;
          }
          // Průchod pod vysokou překážkou při skrčení
          if ((box.minY || 0) > checkFeetY + 0.95) {
            continue;
          }
          return true;
        }
        return false;
      };

      const startFeetY = Math.max(0, feetY);
      const nextX = pos.x + dx;
      if (!isBlockedAt(nextX, pos.z, startFeetY)) {
        pos.x = nextX;
      }
      const afterXFeetY = getSupportSurfaceHeight(pos.x, pos.z, startFeetY, radius);
      const nextZ = pos.z + dz;
      if (!isBlockedAt(pos.x, nextZ, Math.max(startFeetY, afterXFeetY))) {
        pos.z = nextZ;
      }
    }

    function intersects3DAABB(point, box, pad = 0.08) {
      return (
        point.x >= box.minX - pad &&
        point.x <= box.maxX + pad &&
        point.y >= box.minY - pad &&
        point.y <= box.maxY + pad &&
        point.z >= box.minZ - pad &&
        point.z <= box.maxZ + pad
      );
    }

    function hasClearLineOfSight(startPos, endPos, stepSize = 0.35) {
      const dx = endPos.x - startPos.x;
      const dy = endPos.y - startPos.y;
      const dz = endPos.z - startPos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist <= stepSize) return true;

      const steps = Math.ceil(dist / stepSize);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = startPos.x + dx * t;
        const py = startPos.y + dy * t;
        const pz = startPos.z + dz * t;
        for (let b = 0; b < obstacleColliders.length; b++) {
          if (intersects3DAABB({ x: px, y: py, z: pz }, obstacleColliders[b], 0.06)) {
            return false;
          }
        }
      }
      return true;
    }

    function spawnEnemyProjectile(originPos, targetPos, opts = {}) {
      if (!scene) return;
      const dirX = targetPos.x - originPos.x;
      const dirY = targetPos.y - originPos.y;
      const dirZ = targetPos.z - originPos.z;
      const len = Math.hypot(dirX, dirY, dirZ) || 1;
      const speed = opts.speed || 15.5;
      const color = opts.color || 0xff3b30;

      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(opts.size || 0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(),
        color,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      glow.scale.setScalar(0.75);
      mesh.add(glow);
      const tail = new THREE.Mesh(
        new THREE.CylinderGeometry((opts.size || 0.11) * 0.9, 0.0, 0.7, 6, 1, true),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      tail.rotation.x = Math.PI / 2;
      tail.position.z = -0.35;
      const tailPivot = new THREE.Group();
      tailPivot.add(tail);
      mesh.add(tailPivot);
      mesh.position.set(originPos.x, originPos.y, originPos.z);
      effectsGroup.add(mesh);
      mesh.updateMatrixWorld(true);
      tailPivot.lookAt(originPos.x + dirX, originPos.y + dirY, originPos.z + dirZ);

      enemyProjectiles.push({
        mesh,
        vx: (dirX / len) * speed,
        vy: (dirY / len) * speed,
        vz: (dirZ / len) * speed,
        damage: opts.damage,
        life: 3.2
      });
    }

    function clearEnemyProjectiles() {
      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        effectsGroup.remove(enemyProjectiles[i].mesh);
      }
      enemyProjectiles.length = 0;
    }

    function buildFallbackPistol(group) {
      const metal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.78 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.85 });
      const grip = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7, metalness: 0.1 });
      const glowSight = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.27), metal);
      body.position.set(0, 0, -0.05);
      group.add(body);

      const slide = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.052, 0.30), dark);
      slide.position.set(0, 0.05, -0.06);
      group.add(slide);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 10), metal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.05, -0.23);
      group.add(barrel);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.08), grip);
      handle.position.set(0, -0.09, 0.04);
      handle.rotation.x = 0.24;
      group.add(handle);

      const rearLeft = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.018), dark);
      rearLeft.position.set(-0.021, 0.085, 0.065);
      group.add(rearLeft);

      const rearRight = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.018), dark);
      rearRight.position.set(0.021, 0.085, 0.065);
      group.add(rearRight);

      const rearDotL = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), glowSight);
      rearDotL.position.set(-0.021, 0.088, 0.055);
      group.add(rearDotL);

      const rearDotR = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), glowSight);
      rearDotR.position.set(0.021, 0.088, 0.055);
      group.add(rearDotR);

      const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.024, 0.016), dark);
      frontPost.position.set(0, 0.086, -0.195);
      group.add(frontPost);

      const frontDot = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 8), glowSight);
      frontDot.position.set(0, 0.09, -0.186);
      group.add(frontDot);

      const flash = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 })
      );
      flash.position.set(0, 0.05, -0.28);
      flash.visible = false;
      group.add(flash);
      muzzleFlashes.pistol = flash;
    }

    function buildFallbackPpsh(group) {
      const wood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65, metalness: 0.08 });
      const steel = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.78 });
      const drumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.82 });

      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.11, 0.36), wood);
      stock.position.set(0, -0.035, 0.16);
      stock.rotation.x = 0.08;
      group.add(stock);

      const forend = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.062, 0.2), wood);
      forend.position.set(0, -0.015, -0.13);
      group.add(forend);

      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 14), steel);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(0, 0.03, -0.31);
      group.add(shroud);

      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.075, 20), drumMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0, -0.085, -0.11);
      group.add(drum);

      const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.02, 0.016), steel);
      rearSight.position.set(0, 0.072, -0.12);
      group.add(rearSight);

      const frontHood = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0045, 8, 16), steel);
      frontHood.position.set(0, 0.072, -0.46);
      group.add(frontHood);

      const frontBlade = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.018, 0.01), drumMat);
      frontBlade.position.set(0, 0.074, -0.46);
      group.add(frontBlade);

      const flash = new THREE.Mesh(
        new THREE.SphereGeometry(0.072, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfdba74, transparent: true, opacity: 0.92 })
      );
      flash.position.set(0, 0.03, -0.51);
      flash.visible = false;
      group.add(flash);
      muzzleFlashes.ppsh = flash;
    }

    function buildFallbackDp27(group) {
      const wood = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.68, metalness: 0.08 });
      const iron = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.82 });

      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.12, 0.38), wood);
      stock.position.set(0, -0.03, 0.2);
      group.add(stock);

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.09, 0.34), iron);
      body.position.set(0, 0.015, -0.05);
      group.add(body);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.48, 12), iron);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 0.025, -0.42);
      group.add(barrel);

      const panMag = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.035, 24), iron);
      panMag.position.set(0, 0.085, -0.08);
      group.add(panMag);

      const rearLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.014), iron);
      rearLeaf.position.set(0, 0.112, 0.04);
      group.add(rearLeaf);

      const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.028, 0.012), iron);
      frontPost.position.set(0, 0.058, -0.62);
      group.add(frontPost);

      [-0.06, 0.06].forEach((xOff) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8), iron);
        leg.position.set(xOff, -0.065, -0.56);
        leg.rotation.x = 0.28;
        group.add(leg);
      });

      const flash = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
      );
      flash.position.set(0, 0.025, -0.68);
      flash.visible = false;
      group.add(flash);
      muzzleFlashes.dp27 = flash;
    }

    let weaponEnvMap = null;
    function getWeaponEnvMap() {
      if (weaponEnvMap || !renderer || !THREE.PMREMGenerator) return weaponEnvMap;
      try {
        // Jednoduché "studio" prostředí, aby se kov zbraní měl v čem odrážet
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x3a3530);
        const addPanel = (color, x, y, z, w, h) => {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
          m.position.set(x, y, z);
          m.lookAt(0, 0, 0);
          envScene.add(m);
        };
        addPanel(0xfff4e0, 0, 6, 0, 8, 8);
        addPanel(0xffd9a0, 6, 2, 3, 4, 3);
        addPanel(0xb0c4ff, -6, 2, -2, 4, 3);
        addPanel(0x6b4a2f, 0, -5, 0, 10, 10);
        const pmrem = new THREE.PMREMGenerator(renderer);
        weaponEnvMap = pmrem.fromScene(envScene, 0.04).texture;
        pmrem.dispose();
      } catch (_) {
        weaponEnvMap = null;
      }
      return weaponEnvMap;
    }

    function setWeaponLayer(obj) {
      obj.traverse((o) => {
        o.layers.set(WEAPON_LAYER);
        o.frustumCulled = false;
      });
    }

    function applyLoadedWeaponModel(weaponKey, model) {
      const cfg = WEAPON_MODEL_CFG[weaponKey];
      const targetGroup = weaponRoots[weaponKey];
      if (!cfg || !targetGroup) return;

      const pivot = new THREE.Group();
      pivot.rotation.set(cfg.rotX, cfg.rotY, 0);
      pivot.add(model);
      const wrapper = new THREE.Group();
      wrapper.add(pivot);
      wrapper.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(wrapper);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = cfg.span / (Math.max(size.x, size.y, size.z) || 1);
      wrapper.scale.setScalar(scale);
      wrapper.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(wrapper);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      wrapper.position.sub(center);
      scaledBox.translate(center.clone().negate());

      const env = getWeaponEnvMap();
      model.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (env) {
            m.envMap = env;
            m.envMapIntensity = 0.9;
          }
          if (typeof m.metalness === 'number') m.metalness = Math.min(m.metalness, 0.85);
          m.needsUpdate = true;
        });
      });

      // Odstraníme náhradní kostičkový model, ale ponecháme záblesk z hlavně
      const flash = muzzleFlashes[weaponKey];
      for (let i = targetGroup.children.length - 1; i >= 0; i--) {
        const ch = targetGroup.children[i];
        if (ch !== flash) targetGroup.remove(ch);
      }
      targetGroup.add(wrapper);

      const h = scaledBox.max.y - scaledBox.min.y;
      const muzzlePos = new THREE.Vector3(0, scaledBox.min.y + h * cfg.muzzleY, scaledBox.min.z - 0.03);
      if (flash) {
        flash.position.copy(muzzlePos);
        flash.geometry = new THREE.IcosahedronGeometry(weaponKey === 'pistol' ? 0.032 : 0.048, 0);
        flash.material = new THREE.MeshBasicMaterial({
          color: 0xffc35c,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
      }
      setWeaponLayer(targetGroup);
      weaponModelLoaded[weaponKey] = true;
    }

    function loadEmbeddedWeaponModel(weaponKey) {
      if (typeof THREE === 'undefined' || typeof THREE.GLTFLoader === 'undefined') return;
      const el = document.getElementById('glb-' + weaponKey);
      if (!el) {
        // model není vložený v HTML -> stáhneme ho z internetu; při chybě zůstane náhradní model
        if (!MODEL_BASE_URL || MODEL_BASE_URL.indexOf('TVUJ-UCET') !== -1 || !MODEL_FILES[weaponKey]) return;
        try {
          new THREE.GLTFLoader().load(
            MODEL_BASE_URL + MODEL_FILES[weaponKey],
            (gltf) => {
              if (gltf && gltf.scene) applyLoadedWeaponModel(weaponKey, gltf.scene);
            },
            undefined,
            (err) => console.warn('Model zbraně se nestáhl:', weaponKey, err)
          );
        } catch (err) {
          console.warn('Model zbraně se nestáhl:', weaponKey, err);
        }
        return;
      }
      try {
        const bin = atob(el.textContent.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        new THREE.GLTFLoader().parse(
          bytes.buffer,
          '',
          (gltf) => {
            if (gltf && gltf.scene) applyLoadedWeaponModel(weaponKey, gltf.scene);
          },
          (err) => console.warn('Model zbraně se nenačetl:', weaponKey, err)
        );
      } catch (err) {
        console.warn('Model zbraně se nenačetl:', weaponKey, err);
      }
    }

    function updateActiveWeaponVisibility() {
      WEAPON_ORDER.forEach((key) => {
        const grp = weaponRoots[key];
        if (grp) {
          grp.visible = (key === state.currentWeapon);
        }
      });
    }

    function setupWeapons() {
      if (!camera) return;
      while (weaponHolder.children.length > 0) {
        weaponHolder.remove(weaponHolder.children[0]);
      }

      weaponRoots.pistol = new THREE.Group();
      weaponRoots.ppsh = new THREE.Group();
      weaponRoots.dp27 = new THREE.Group();

      buildFallbackPistol(weaponRoots.pistol);
      buildFallbackPpsh(weaponRoots.ppsh);
      buildFallbackDp27(weaponRoots.dp27);

      // Jedno sdílené světlo záblesku (posouvá se k hlavni aktuální zbraně)
      const ml = new THREE.PointLight(0xffc46b, 0, 4.5, 2);
      ml.position.set(0, 0, -0.5);
      weaponHolder.add(ml);
      WEAPON_ORDER.forEach((key) => {
        muzzleLights[key] = ml;
        setWeaponLayer(weaponRoots[key]);
        weaponHolder.add(weaponRoots[key]);
        loadEmbeddedWeaponModel(key);
      });
      ml.layers.enableAll();

      // Měkké světlo jen pro zbraň, aby byla vidět i v tmavších místnostech
      const gunKey = new THREE.DirectionalLight(0xfff1dc, 0.55);
      gunKey.position.set(-0.6, 1.0, 0.6);
      gunKey.layers.set(WEAPON_LAYER);
      weaponHolder.add(gunKey);
      weaponHolder.add(gunKey.target);

      const hip0 = WEAPON_MODEL_CFG[state.currentWeapon] ? WEAPON_MODEL_CFG[state.currentWeapon].hip : { x: 0.24, y: -0.22, z: -0.36 };
      weaponHolder.position.set(hip0.x, hip0.y, hip0.z);
      camera.add(weaponHolder);
      updateActiveWeaponVisibility();
    }

    function pickSpawnLocation() {
      for (let attempt = 0; attempt < 50; attempt++) {
        const zone = roomWalkZones[Math.floor(Math.random() * roomWalkZones.length)];
        if (!zone) break;
        const x = zone.minX + Math.random() * Math.max(0.2, zone.maxX - zone.minX);
        const z = zone.minZ + Math.random() * Math.max(0.2, zone.maxZ - zone.minZ);
        if (!isPositionBlocked(x, z, 0.75) && Math.hypot(x - SPAWN_POS.x, z - SPAWN_POS.z) > 4.0) {
          return { x, z };
        }
      }
      return { x: 0, z: 2 };
    }

    function createTargetMeshEntity() {
      if (!scene) return null;
      const root = new THREE.Group();
      const pos = pickSpawnLocation();
      root.position.set(pos.x, 0, pos.z);

      const targetSize = 1.24;
      const discGeo = new THREE.PlaneGeometry(targetSize, targetSize);
      const frontMat = new THREE.MeshBasicMaterial({
        map: memeTexture || null,
        color: memeTexture ? 0xffffff : 0xfacc15,
        side: THREE.FrontSide
      });
      const backMat = new THREE.MeshBasicMaterial({
        map: memeTexture || null,
        color: memeTexture ? 0xffffff : 0xf97316,
        side: THREE.FrontSide
      });

      const frontMesh = new THREE.Mesh(discGeo, frontMat);
      frontMesh.position.set(0, 1.58, 0.03);
      root.add(frontMesh);

      const backMesh = new THREE.Mesh(discGeo, backMat);
      backMesh.position.set(0, 1.58, -0.03);
      backMesh.rotation.y = Math.PI;
      root.add(backMesh);

      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(targetSize + 0.08, targetSize + 0.08, 0.28),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.set(0, 1.58, 0);
      root.add(hitBox);

      const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.normal;
      const speed = (1.15 + Math.random() * 1.1) * diff.speedMult;
      const angle = Math.random() * Math.PI * 2;

      const entity = {
        root,
        frontMesh,
        backMesh,
        hitBox,
        halfSize: targetSize / 2,
        vx: Math.cos(angle) * speed,
        vz: Math.sin(angle) * speed,
        bobPhase: Math.random() * Math.PI * 2,
        active: true
      };

      hitBox.userData.targetEntity = entity;
      frontMesh.userData.targetEntity = entity;
      backMesh.userData.targetEntity = entity;

      targetsGroup.add(root);
      targets.push(entity);
      return entity;
    }

    function populateTargets() {
      while (targetsGroup.children.length > 0) {
        targetsGroup.remove(targetsGroup.children[0]);
      }
      targets.length = 0;

      for (let i = 0; i < GAME_CONFIG.maxTargets; i++) {
        createTargetMeshEntity();
      }
    }

    function getHealTierConfig(tierIndex) {
      if (tierIndex === 2) {
        return { amount: 60, color: 0x10b981, emissive: 0x059669, scale: 1.22, label: '+60 HP' };
      }
      if (tierIndex === 1) {
        return { amount: 40, color: 0x22c55e, emissive: 0x16a34a, scale: 1.08, label: '+40 HP' };
      }
      return { amount: 20, color: 0x4ade80, emissive: 0x22c55e, scale: 0.94, label: '+20 HP' };
    }

    function createHealPickupAtSlot(slot, tierIndex) {
      if (!scene || !slot) return null;
      const cfg = getHealTierConfig(tierIndex);
      const root = new THREE.Group();
      root.position.set(slot.x, slot.y, slot.z);

      const boxMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.emissive,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        metalness: 0.15
      });
      const crossMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

      const caseMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.32 * cfg.scale, 0.22 * cfg.scale, 0.26 * cfg.scale),
        boxMat
      );
      root.add(caseMesh);

      const barH = new THREE.Mesh(
        new THREE.BoxGeometry(0.16 * cfg.scale, 0.05 * cfg.scale, 0.28 * cfg.scale),
        crossMat
      );
      root.add(barH);

      const barV = new THREE.Mesh(
        new THREE.BoxGeometry(0.05 * cfg.scale, 0.16 * cfg.scale, 0.28 * cfg.scale),
        crossMat
      );
      root.add(barV);

      const pickup = {
        root,
        baseX: slot.x,
        baseY: slot.y,
        baseZ: slot.z,
        amount: cfg.amount,
        label: cfg.label,
        phase: Math.random() * Math.PI * 2,
        active: true,
        respawnTimer: 0
      };

      effectsGroup.add(root);
      healPickups.push(pickup);
      return pickup;
    }

    function populateHealPickups() {
      for (let i = healPickups.length - 1; i >= 0; i--) {
        effectsGroup.remove(healPickups[i].root);
      }
      healPickups.length = 0;

      // Rozdělení podle místností, aby v každé byla aspoň jedna lékárnička
      const groups = {};
      healSpawnSlots.forEach((slot) => {
        const loc = navLocate(slot);
        const key = loc ? (loc.room || 'chodba') : 'jinde';
        (groups[key] = groups[key] || []).push(slot);
      });
      const picked = [];
      const rest = [];
      Object.keys(groups).forEach((key) => {
        const g = groups[key].sort(() => Math.random() - 0.5);
        picked.push(g.shift());
        rest.push(...g);
      });
      rest.sort(() => Math.random() - 0.5);
      while (picked.length < 10 && rest.length) picked.push(rest.shift());
      picked.sort(() => Math.random() - 0.5);
      for (let i = 0; i < picked.length; i++) {
        const tier = i % 3; // 0 = +20 HP, 1 = +40 HP, 2 = +60 HP
        createHealPickupAtSlot(picked[i], tier);
      }
    }

    function spawnHealPopup(label) {
      const badge = document.createElement('div');
      badge.textContent = `💚 ${label}`;
      badge.className = 'fixed top-20 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-xl bg-emerald-950/90 border border-emerald-400/70 text-emerald-300 font-extrabold text-lg pointer-events-none z-20 shadow-xl transition duration-500';
      document.body.appendChild(badge);
      requestAnimationFrame(() => {
        badge.style.transform = 'translate(-50%, -26px) scale(1.05)';
        badge.style.opacity = '0';
      });
      setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 650);
    }

    // Aktualizuje šířku a barvu health baru nad modelem dronu podle zbývajícího zdraví
    function updateDroneHpBarMesh(drone) {
      if (!drone || !drone.hpFillMesh) return;
      const maxHp = Math.max(1, drone.maxHp || GAME_CONFIG.droneMaxHp);
      const ratio = Math.max(0, Math.min(1, (drone.hp || 0) / maxHp));
      drone.hpFillMesh.scale.x = Math.max(0.0001, ratio);
      const innerWidth = Math.max(0.01, (drone.hpFrameWidth || 0.96) - 0.03);
      drone.hpFillMesh.position.x = -(innerWidth * (1 - ratio)) / 2;

      if (drone.hpFillMesh.material && drone.hpFillMesh.material.color) {
        if (ratio > 0.55) {
          drone.hpFillMesh.material.color.setHex(0xef4444);
        } else if (ratio > 0.25) {
          drone.hpFillMesh.material.color.setHex(0xf97316);
        } else {
          drone.hpFillMesh.material.color.setHex(0xfacc15);
        }
      }
    }

    // Vybere bezpečný bod v náhodné místnosti mimo zdi, nábytek a bezprostřední blízkost hráče
    function pickRandomRoomSpawnPoint() {
      const indoorRooms = [
        { minX: -5.5, maxX: 5.5, minZ: 16.5, maxZ: 25.5 },
        { minX: -9.0, maxX: 9.0, minZ: -5.5, maxZ: 9.5 },
        { minX: -29.0, maxX: -16.5, minZ: -3.5, maxZ: 7.5 },
        { minX: -8.5, maxX: 8.5, minZ: -26.5, maxZ: -15.5 },
        { minX: -29.0, maxX: -17.0, minZ: 14.5, maxZ: 25.5 },
        { minX: -29.0, maxX: -18.0, minZ: -23.5, maxZ: -12.5 },
        { minX: 16.5, maxX: 27.5, minZ: 21.5, maxZ: 30.5 },
        { minX: 15.5, maxX: 28.5, minZ: -30.5, maxZ: -19.5 }
      ];

      for (let attempt = 0; attempt < 60; attempt++) {
        const rm = indoorRooms[Math.floor(Math.random() * indoorRooms.length)];
        const x = rm.minX + Math.random() * Math.max(0.4, rm.maxX - rm.minX);
        const z = rm.minZ + Math.random() * Math.max(0.4, rm.maxZ - rm.minZ);
        const distPlayer = camera ? Math.hypot(x - camera.position.x, z - camera.position.z) : 999;
        if (!isPositionBlocked(x, z, 0.75) && distPlayer > 5.0) {
          return { x, z };
        }
      }

      return { x: 0, z: 2.0 };
    }

    function resetDroneToGarden() {
      if (!enemyDrone) return;
      enemyDrone.hp = enemyDrone.maxHp;
      enemyDrone.shield = enemyDrone.shieldMax || 0;
      enemyDrone.burstLeft = 0;
      enemyDrone.active = true;
      enemyDrone.respawnTimer = 0;
      enemyDrone.attackTimer = 1.4;
      enemyDrone.hoverPhase = 0;
      enemyDrone.root.position.set(27.0, 2.0, 2.0);
      enemyDrone.root.visible = true;
      updateDroneHpBarMesh(enemyDrone);
    }

    function respawnDroneInRandomRoom() {
      if (!enemyDrone) return;
      state.droneSpawnCount = (state.droneSpawnCount || 1) + 1;
      const heavyNext = state.droneSpawnCount >= (state.nextHeavyDrone || 2);
      if (heavyNext) state.nextHeavyDrone = state.droneSpawnCount + 3 + Math.floor(Math.random() * 2);
      configureDroneVariant(heavyNext ? 'heavy' : 'normal');
      if (heavyNext) spawnDroneWarning();
      const pt = pickRandomRoomSpawnPoint();
      const baseEye = camera ? Math.max(1.45, camera.position.y - 0.1) : 1.95;
      enemyDrone.hp = enemyDrone.maxHp;
      enemyDrone.shield = enemyDrone.shieldMax || 0;
      enemyDrone.burstLeft = 0;
      enemyDrone.active = true;
      enemyDrone.respawnTimer = 0;
      enemyDrone.attackTimer = 1.3;
      enemyDrone.hoverPhase = 0;
      enemyDrone.root.position.set(pt.x, baseEye, pt.z);
      enemyDrone.root.visible = true;
      updateDroneHpBarMesh(enemyDrone);
    }

    // Navigace dronu: graf místností a chodeb, dron letí přes dveře do místnosti s hráčem
    const NAV_ROOMS = [
      { id: 'kas', minX: -7, maxX: 7, minZ: 15, maxZ: 27 },
      { id: 'hall', minX: -11, maxX: 11, minZ: -7, maxZ: 11 },
      { id: 'sklad', minX: -31, maxX: -15, minZ: -5, maxZ: 9 },
      { id: 'vel', minX: -10, maxX: 10, minZ: -28, maxZ: -14 },
      { id: 'lab', minX: -31, maxX: -15, minZ: 13, maxZ: 27 },
      { id: 'arch', minX: -31, maxX: -16, minZ: -25, maxZ: -11 },
      { id: 'garden', minX: 15, maxX: 39, minZ: -16, maxZ: 18 },
      { id: 'zbroj', minX: 15, maxX: 29, minZ: 20, maxZ: 32 },
      { id: 'hod', minX: 14, maxX: 30, minZ: -32, maxZ: -18 }
    ];
    // Spoj dvou místností chodbou: gateA/gateB = střed dveří na hranici místnosti A/B
    const NAV_LINKS = [
      { a: 'kas', b: 'hall', rect: { minX: -2.6, maxX: 2.6, minZ: 11, maxZ: 15 }, gateA: { x: 0, z: 15 }, gateB: { x: 0, z: 11 } },
      { a: 'hall', b: 'vel', rect: { minX: -2.6, maxX: 2.6, minZ: -14, maxZ: -7 }, gateA: { x: 0, z: -7 }, gateB: { x: 0, z: -14 } },
      { a: 'hall', b: 'sklad', rect: { minX: -15, maxX: -11, minZ: -0.6, maxZ: 4.6 }, gateA: { x: -11, z: 2 }, gateB: { x: -15, z: 2 } },
      { a: 'hall', b: 'garden', rect: { minX: 11, maxX: 15, minZ: -0.6, maxZ: 4.6 }, gateA: { x: 11, z: 2 }, gateB: { x: 15, z: 2 } },
      { a: 'sklad', b: 'lab', rect: { minX: -25.6, maxX: -20.4, minZ: 9, maxZ: 13 }, gateA: { x: -23, z: 9 }, gateB: { x: -23, z: 13 } },
      { a: 'sklad', b: 'arch', rect: { minX: -25.6, maxX: -20.4, minZ: -11, maxZ: -5 }, gateA: { x: -23, z: -5 }, gateB: { x: -23, z: -11 } },
      { a: 'kas', b: 'zbroj', rect: { minX: 7, maxX: 15, minZ: 21.4, maxZ: 26.6 }, gateA: { x: 7, z: 24 }, gateB: { x: 15, z: 24 } },
      { a: 'vel', b: 'hod', rect: { minX: 10, maxX: 14, minZ: -25.6, maxZ: -20.4 }, gateA: { x: 10, z: -23 }, gateB: { x: 14, z: -23 } }
    ];
    NAV_LINKS.forEach((l) => {
      const dx = l.gateB.x - l.gateA.x;
      const dz = l.gateB.z - l.gateA.z;
      const len = Math.hypot(dx, dz) || 1;
      l.ux = dx / len;
      l.uz = dz / len;
    });

    function navLocate(p) {
      for (let i = 0; i < NAV_LINKS.length; i++) {
        const r = NAV_LINKS[i].rect;
        if (p.x >= r.minX && p.x <= r.maxX && p.z >= r.minZ && p.z <= r.maxZ) return { link: NAV_LINKS[i] };
      }
      for (let i = 0; i < NAV_ROOMS.length; i++) {
        const r = NAV_ROOMS[i];
        if (p.x >= r.minX && p.x <= r.maxX && p.z >= r.minZ && p.z <= r.maxZ) return { room: r.id };
      }
      return null;
    }

    // BFS: vrátí {dist, link} = počet přechodů a první spoj na cestě
    function navRoute(fromId, toId) {
      if (fromId === toId) return { dist: 0, link: null };
      const prev = { [fromId]: null };
      const queue = [fromId];
      while (queue.length) {
        const cur = queue.shift();
        for (let i = 0; i < NAV_LINKS.length; i++) {
          const l = NAV_LINKS[i];
          const nxt = l.a === cur ? l.b : l.b === cur ? l.a : null;
          if (nxt && !(nxt in prev)) {
            prev[nxt] = { room: cur, link: l };
            queue.push(nxt);
          }
        }
      }
      if (!(toId in prev)) return null;
      let step = toId;
      let dist = 1;
      while (prev[step].room !== fromId) {
        step = prev[step].room;
        dist++;
      }
      return { dist, link: prev[step].link };
    }

    function computeDroneNavigationGoal(dronePos, playerPos) {
      const direct = { x: playerPos.x, z: playerPos.z };
      const dLoc = navLocate(dronePos);
      const pLoc = navLocate(playerPos);
      if (!dLoc || !pLoc) return direct;

      // hráč stojí v chodbě -> cílem je bližší z obou místností
      let targetRoom = pLoc.room;
      if (!targetRoom) {
        const l = pLoc.link;
        if (dLoc.link === l || dLoc.room === l.a || dLoc.room === l.b) return direct;
        const da = Math.hypot(playerPos.x - l.gateA.x, playerPos.z - l.gateA.z);
        targetRoom = da < Math.hypot(playerPos.x - l.gateB.x, playerPos.z - l.gateB.z) ? l.a : l.b;
      }

      // dron v chodbě -> proletí ven tou stranou, která je blíž k hráči
      if (dLoc.link) {
        const l = dLoc.link;
        const rA = navRoute(l.a, targetRoom);
        const rB = navRoute(l.b, targetRoom);
        const goB = rB && (!rA || rB.dist < rA.dist);
        return goB
          ? { x: l.gateB.x + l.ux * 1.3, z: l.gateB.z + l.uz * 1.3 }
          : { x: l.gateA.x - l.ux * 1.3, z: l.gateA.z - l.uz * 1.3 };
      }

      if (dLoc.room === targetRoom) return direct;
      const route = navRoute(dLoc.room, targetRoom);
      if (!route || !route.link) return direct;
      const l = route.link;
      // vletí do dveří na své straně
      return l.a === dLoc.room
        ? { x: l.gateA.x + l.ux * 0.6, z: l.gateA.z + l.uz * 0.6 }
        : { x: l.gateB.x - l.ux * 0.6, z: l.gateB.z - l.uz * 0.6 };
    }

    function createEnemyDroneEntity() {
      if (!scene) return null;
      if (enemyDrone && enemyDrone.root && enemyDrone.root.parent) {
        enemyDrone.root.parent.remove(enemyDrone.root);
      }

      const root = new THREE.Group();
      const bodyGroup = new THREE.Group();
      root.add(bodyGroup);

      const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.78 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.55 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
      const rotorMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.3,
        metalness: 0.85,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide
      });

      const hull = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.32, 0.96), armorMat);
      bodyGroup.add(hull);

      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.64), accentMat);
      topPlate.position.set(0, 0.2, -0.04);
      bodyGroup.add(topPlate);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), eyeMat);
      eye.position.set(0, -0.01, -0.49);
      bodyGroup.add(eye);

      const rotors = [];
      const armOffsets = [
        [-0.58, 0.06, -0.54],
        [0.58, 0.06, -0.54],
        [-0.58, 0.06, 0.54],
        [0.58, 0.06, 0.54]
      ];
      armOffsets.forEach(([ax, ay, az]) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.08), armorMat);
        arm.position.set(ax * 0.65, ay - 0.02, az * 0.65);
        arm.rotation.y = Math.atan2(ax, az);
        bodyGroup.add(arm);

        const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10), accentMat);
        motor.position.set(ax, ay + 0.02, az);
        bodyGroup.add(motor);

        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.015, 0.06), rotorMat);
        blade.position.set(ax, ay + 0.09, az);
        bodyGroup.add(blade);
        rotors.push(blade);
      });

      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.72, 1.45),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      bodyGroup.add(hitBox);

      const hpBarGroup = new THREE.Group();
      hpBarGroup.position.set(0, 0.42, 0);
      root.add(hpBarGroup);

      const hpFrameWidth = 0.96;
      const hpFrameHeight = 0.07;
      const bgMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(hpFrameWidth, hpFrameHeight),
        new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
      );
      hpBarGroup.add(bgMesh);

      const fillGeo = new THREE.PlaneGeometry(hpFrameWidth - 0.03, hpFrameHeight - 0.025);
      const fillMesh = new THREE.Mesh(
        fillGeo,
        new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
      );
      fillMesh.position.set(0, 0, 0.01);
      hpBarGroup.add(fillMesh);

      // Díly těžké varianty (skryté u běžného drona)
      const heavyParts = new THREE.Group();
      heavyParts.visible = false;
      bodyGroup.add(heavyParts);
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.35, metalness: 0.85 });
      [-0.47, 0.47].forEach((sx) => {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.82), armorMat);
        plate.position.set(sx, 0, 0);
        heavyParts.add(plate);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.84), goldMat);
        stripe.position.set(sx, 0.1, 0);
        heavyParts.add(stripe);
        const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.5, 10), goldMat);
        cannon.rotation.x = Math.PI / 2;
        cannon.position.set(sx * 0.55, -0.2, -0.32);
        heavyParts.add(cannon);
      });
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), goldMat);
      crest.position.set(0, 0.36, 0.05);
      heavyParts.add(crest);

      // Energetický štít
      const shieldMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        wireframe: false
      });
      const shieldMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 2), shieldMat);
      shieldMesh.visible = false;
      root.add(shieldMesh);
      const shieldWire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.07, 1),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      shieldMesh.add(shieldWire);

      // Ukazatel štítu nad ukazatelem zdraví
      const shieldFill = new THREE.Mesh(
        new THREE.PlaneGeometry(hpFrameWidth - 0.03, 0.035),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
      );
      shieldFill.position.set(0, 0.075, 0.01);
      shieldFill.visible = false;
      hpBarGroup.add(shieldFill);

      const drone = {
        root,
        bodyGroup,
        heavyParts,
        shieldMesh,
        shieldFill,
        armorMat,
        eyeMat,
        eye,
        variant: 'normal',
        shield: 0,
        shieldMax: 0,
        shieldRegenDelay: 0,
        shieldFlash: 0,
        hitFlash: 0,
        burstLeft: 0,
        burstTimer: 0,
        seesPlayer: false,
        sightCheckTimer: 0,
        strafeTimer: 0,
        strafeSign: 1,
        hitBox,
        hpBarGroup,
        hpFillMesh: fillMesh,
        hpFrameWidth,
        rotors,
        hp: GAME_CONFIG.droneMaxHp,
        maxHp: GAME_CONFIG.droneMaxHp,
        active: true,
        respawnTimer: 0,
        attackTimer: 1.5,
        hoverPhase: 0
      };

      hitBox.userData.droneEntity = drone;
      effectsGroup.add(root);
      enemyDrone = drone;
      resetDroneToGarden();
      return drone;
    }

    const DRONE_VARIANTS = {
      normal: { maxHp: GAME_CONFIG.droneMaxHp, shield: 0, projSpeed: 16.5, damage: GAME_CONFIG.droneDamage, interval: GAME_CONFIG.droneAttackInterval, burst: 1, speedMult: 1.0, keepDist: 8.0, lead: 0.5, score: 450, color: 0xff3b30, scale: 1.0 },
      heavy: { maxHp: 300, shield: 200, projSpeed: 27.5, damage: 9, interval: 2.0, burst: 3, speedMult: 1.15, keepDist: 6.5, lead: 0.85, score: 900, color: 0xff2bd6, scale: 1.25 }
    };

    function droneCfg(d) {
      return DRONE_VARIANTS[(d && d.variant) || 'normal'] || DRONE_VARIANTS.normal;
    }

    function configureDroneVariant(variant) {
      const d = enemyDrone;
      if (!d) return;
      d.variant = DRONE_VARIANTS[variant] ? variant : 'normal';
      const cfg = droneCfg(d);
      d.maxHp = cfg.maxHp;
      d.hp = cfg.maxHp;
      d.shieldMax = cfg.shield;
      d.shield = cfg.shield;
      d.burstLeft = 0;
      d.bodyGroup.scale.setScalar(cfg.scale);
      d.heavyParts.visible = d.variant === 'heavy';
      d.eyeMat.color.setHex(d.variant === 'heavy' ? 0xff2bd6 : 0xff2a2a);
      d.hpBarGroup.position.y = d.variant === 'heavy' ? 0.62 : 0.42;
      updateDroneShieldVisual(d);
      updateDroneHpBarMesh(d);
    }

    function updateDroneShieldVisual(d) {
      if (!d || !d.shieldMesh) return;
      const has = d.shieldMax > 0 && d.shield > 0.5;
      d.shieldMesh.visible = has;
      d.shieldFill.visible = d.shieldMax > 0;
      const ratio = d.shieldMax > 0 ? Math.max(0, d.shield / d.shieldMax) : 0;
      d.shieldFill.scale.x = Math.max(0.001, ratio);
      d.shieldFill.position.x = -(1 - ratio) * 0.465;
      d.shieldMesh.material.opacity = 0.1 + ratio * 0.16 + d.shieldFlash * 0.45;
      // barva štítu: plný = modrý, slábnoucí = fialový, skoro prasklý = červený
      const cr = 0.22 + (1 - ratio) * 0.78;
      const cg = 0.74 * ratio;
      const cb = 0.97 * ratio + 0.2 * (1 - ratio);
      d.shieldMesh.material.color.setRGB(cr, cg, cb);
      d.shieldMesh.children[0].material.color.setRGB(Math.min(1, cr + 0.15), Math.min(1, cg + 0.1), Math.min(1, cb + 0.1));
      d.shieldFill.material.color.setRGB(cr, cg, cb);
      d.shieldMesh.scale.setScalar((d.variant === 'heavy' ? 1.25 : 1) * (1 + d.shieldFlash * 0.06));
    }

    function applyDroneDamage(d, dmg, point) {
      if (d.shieldMax > 0 && d.shield > 0) {
        const absorbed = Math.min(d.shield, dmg);
        d.shield -= absorbed;
        dmg -= absorbed;
        d.shieldFlash = 1;
        if (d.shield <= 0.5) {
          d.shield = 0;
          // štít praskl
          for (let i = 0; i < 2; i++) spawnHitBurst(d.root.position);
          playDroneSound('shieldBreak', d.root.position);
        }
      }
      d.shieldRegenDelay = 3.5;
      if (dmg > 0) {
        d.hp = Math.max(0, d.hp - dmg);
        d.hitFlash = 1;
      }
      updateDroneShieldVisual(d);
    }

    function updateDroneEffects(d, dt) {
      if (!d) return;
      if (d.shieldMax > 0) {
        d.shieldRegenDelay -= dt;
        if (d.shieldRegenDelay <= 0 && d.shield < d.shieldMax) {
          d.shield = Math.min(d.shieldMax, d.shield + 41.6 * dt);
        }
        d.shieldMesh.rotation.y += dt * 0.6;
        d.shieldMesh.rotation.x += dt * 0.25;
      }
      d.shieldFlash = Math.max(0, d.shieldFlash - dt * 4);
      d.hitFlash = Math.max(0, d.hitFlash - dt * 6);
      d.armorMat.emissive.setRGB(d.hitFlash * 0.9, d.hitFlash * 0.9, d.hitFlash * 0.9);
      const eyePulse = 1 + d.hitFlash * 0.4 + (d.burstLeft > 0 ? 0.3 : 0);
      d.eye.scale.setScalar(eyePulse);
      updateDroneShieldVisual(d);
    }

    const playerVelocity = { x: 0, z: 0, px: null, pz: null };
    function trackPlayerVelocity(dt) {
      if (!camera) return;
      if (playerVelocity.px !== null && dt > 0) {
        const vx = (camera.position.x - playerVelocity.px) / dt;
        const vz = (camera.position.z - playerVelocity.pz) / dt;
        const k = Math.min(1, dt * 8);
        if (Math.hypot(vx, vz) < 30) {
          playerVelocity.x += (vx - playerVelocity.x) * k;
          playerVelocity.z += (vz - playerVelocity.z) * k;
        }
      }
      playerVelocity.px = camera.position.x;
      playerVelocity.pz = camera.position.z;
    }

    function droneFireShot(d) {
      const cfg = droneCfg(d);
      const o = d.root.position;
      const dist = Math.hypot(camera.position.x - o.x, camera.position.z - o.z);
      const t = (dist / cfg.projSpeed) * cfg.lead;
      const spread = d.variant === 'heavy' ? 0.35 : 0.5;
      spawnEnemyProjectile(
        { x: o.x, y: o.y - 0.05, z: o.z },
        {
          x: camera.position.x + playerVelocity.x * t + (Math.random() - 0.5) * spread,
          y: camera.position.y - 0.18 + (Math.random() - 0.5) * spread * 0.4,
          z: camera.position.z + playerVelocity.z * t + (Math.random() - 0.5) * spread
        },
        { speed: cfg.projSpeed, damage: cfg.damage, color: cfg.color, size: d.variant === 'heavy' ? 0.09 : 0.11 }
      );
      playDroneSound(d.variant === 'heavy' ? 'heavyShot' : 'shot', o);
    }

    function playDroneSound(kind, pos) {
      const ctx = soundFX.ensureContext();
      if (!ctx || !camera) return;
      try {
        const dist = Math.hypot(camera.position.x - pos.x, camera.position.z - pos.z);
        const vol = Math.max(0.02, 0.16 * (1 - Math.min(1, dist / 30)));
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        if (kind === 'shieldBreak') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(900, now);
          osc.frequency.exponentialRampToValueAtTime(90, now + 0.35);
          gain.gain.setValueAtTime(vol * 1.4, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        } else {
          osc.type = 'square';
          const f0 = kind === 'heavyShot' ? 620 : 980;
          osc.frequency.setValueAtTime(f0, now);
          osc.frequency.exponentialRampToValueAtTime(f0 * 0.25, now + 0.12);
          gain.gain.setValueAtTime(vol * 0.5, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        }
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
      } catch (_) {}
    }

    function applyLookPitch(delta) {
      // pohyb dolů nejdřív "spotřebuje" vyskočení hlavně (jako stahování zbraně v reálu)
      if (delta < 0 && state.recoilClimb > 0) {
        const absorb = Math.min(state.recoilClimb, -delta);
        state.recoilClimb -= absorb;
        delta += absorb;
      }
      state.pitch += delta;
    }

    function damagePlayer(amount) {
      if (state.phase !== 'playing') return;
      state.playerHp = Math.max(0, state.playerHp - amount);
      if (dom.hitFlash) {
        dom.hitFlash.style.background = 'radial-gradient(circle, rgba(239, 68, 68, 0) 48%, rgba(239, 68, 68, 0.42) 100%)';
        dom.hitFlash.style.opacity = '1';
        setTimeout(() => {
          if (dom.hitFlash) {
            dom.hitFlash.style.opacity = '0';
            dom.hitFlash.style.background = 'radial-gradient(circle, rgba(250, 204, 21, 0) 55%, rgba(250, 204, 21, 0.24) 100%)';
          }
        }, 160);
      }
      updateHud();
      if (state.playerHp <= 0) {
        endCurrentRound();
      }
    }

    // Vyskakovací body u místa zásahu (drží se terče na obrazovce, stoupají a mizí)
    const scorePopups = [];
    let scorePopupLayer = null;
    let lastPopupTime = 0;
    let popupStack = 0;

    function spawnScorePopup(points, bonusPct = 0, worldPos = null, label = '') {
      if (!scorePopupLayer) {
        scorePopupLayer = document.createElement('div');
        scorePopupLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:21;overflow:hidden';
        document.body.appendChild(scorePopupLayer);
      }
      const style = bonusPct >= 100
        ? { c: '#fde047', b: '#facc15', size: 30 }
        : bonusPct >= 50
          ? { c: '#fdba74', b: '#fb923c', size: 25 }
          : bonusPct >= 20
            ? { c: '#f8fafc', b: '#94a3b8', size: 22 }
            : label === 'DRON'
              ? { c: '#fca5a5', b: '#ef4444', size: 26 }
              : { c: '#cbd5e1', b: '#475569', size: 19 };
      const el = document.createElement('div');
      el.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap;text-align:center;font-family:Inter,sans-serif;font-weight:800;' +
        'padding:2px 10px;border-radius:12px;background:rgba(2,6,23,0.78);border:2px solid ' + style.b + ';color:' + style.c + ';' +
        'font-size:' + style.size + 'px;line-height:1.15;text-shadow:0 2px 6px rgba(0,0,0,0.6);will-change:transform,opacity';
      const top = (label ? '<div style="font-size:' + Math.round(style.size * 0.5) + 'px;letter-spacing:0.08em">' + label + (bonusPct > 0 ? ' +' + bonusPct + ' %' : '') + '</div>' : '');
      el.innerHTML = top + '+' + points;
      scorePopupLayer.appendChild(el);

      const now = performance.now();
      popupStack = now - lastPopupTime < 350 ? (popupStack + 1) % 4 : 0;
      lastPopupTime = now;
      scorePopups.push({
        el,
        pos: worldPos,
        age: 0,
        life: bonusPct >= 100 ? 1.35 : 1.05,
        stack: popupStack,
        jitter: (Math.random() - 0.5) * 24,
        big: bonusPct >= 100
      });
    }

    function updateScorePopups(dt) {
      for (let i = scorePopups.length - 1; i >= 0; i--) {
        const p = scorePopups[i];
        p.age += dt;
        if (p.age >= p.life) {
          if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
          scorePopups.splice(i, 1);
          continue;
        }
        let sx = window.innerWidth / 2;
        let sy = window.innerHeight / 2 - 40;
        if (p.pos && camera) {
          const v = p.pos.clone().project(camera);
          if (v.z < 1) {
            sx = (v.x + 1) / 2 * window.innerWidth;
            sy = (1 - v.y) / 2 * window.innerHeight;
          }
        }
        const t = p.age / p.life;
        const rise = 30 + t * 55 + p.stack * 30;
        const pop = p.age < 0.12 ? 0.6 + (p.age / 0.12) * (p.big ? 0.7 : 0.5) : (p.big ? 1.3 : 1.1) - Math.min(0.2, (p.age - 0.12) * 0.6);
        p.el.style.transform = 'translate(' + (sx + p.jitter) + 'px,' + (sy - rise) + 'px) translate(-50%,-100%) scale(' + pop.toFixed(3) + ')';
        p.el.style.opacity = t < 0.65 ? '1' : String(Math.max(0, 1 - (t - 0.65) / 0.35));
      }
    }

    function isWeaponUnlocked(key) {
      const req = WEAPON_UNLOCK_SCORES[key] || 0;
      return state.score >= req;
    }

    function spawnDroneWarning() {
      const badge = document.createElement('div');
      badge.textContent = '⚠ Přilétá těžký dron se štítem!';
      badge.className = 'fixed top-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-fuchsia-950/90 border border-fuchsia-400/70 text-fuchsia-200 font-extrabold text-sm pointer-events-none z-20 shadow-xl transition duration-700';
      document.body.appendChild(badge);
      setTimeout(() => {
        badge.style.transform = 'translate(-50%, -14px)';
        badge.style.opacity = '0';
      }, 1600);
      setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 2400);
    }

    function spawnUnlockNotice(label) {
      const badge = document.createElement('div');
      badge.textContent = `🔓 Odemčeno: ${label}`;
      badge.className = 'fixed top-24 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-400/60 text-emerald-300 font-extrabold text-sm pointer-events-none z-20 shadow-xl transition duration-500';
      document.body.appendChild(badge);
      requestAnimationFrame(() => {
        badge.style.transform = 'translate(-50%, -14px)';
        badge.style.opacity = '0';
      });
      setTimeout(() => {
        if (badge.parentNode) badge.parentNode.removeChild(badge);
      }, 900);
    }

    function syncWeaponUnlocks() {
      if (state.currentWeapon !== 'pistol' && !isWeaponUnlocked(state.currentWeapon)) {
        state.currentWeapon = 'pistol';
        state.isReloading = false;
        state.reloadTimer = 0;
        updateActiveWeaponVisibility();
      }
    }

    function spawnHitBurst(worldPos) {
      if (!scene) return;
      const palette = [0xfacc15, 0xf97316, 0x38bdf8, 0xf43f5e];
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.11, 0.11),
          new THREE.MeshBasicMaterial({ color: palette[i % palette.length] })
        );
        mesh.position.copy(worldPos);
        const speed = 2.0 + Math.random() * 3.2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.65;
        effectsGroup.add(mesh);
        hitEffects.push({
          mesh,
          vx: Math.sin(phi) * Math.cos(theta) * speed,
          vy: Math.cos(phi) * speed + 1.4,
          vz: Math.sin(phi) * Math.sin(theta) * speed,
          life: 0.45 + Math.random() * 0.2
        });
      }
    }

    function selectWeapon(key) {
      if (!WEAPONS[key] || state.currentWeapon === key) return;
      if (!isWeaponUnlocked(key)) {
        soundFX.playEmpty();
        updateHud();
        return;
      }
      state.currentWeapon = key;
      state.isReloading = false;
      state.reloadTimer = 0;
      state.weaponSwitchAnim = 1.0;
      updateActiveWeaponVisibility();
      soundFX.playSwitch();
      updateHud();
    }

    function cycleWeapon(dir = 1) {
      const idx = WEAPON_ORDER.indexOf(state.currentWeapon);
      for (let step = 1; step <= WEAPON_ORDER.length; step++) {
        const nextIdx = (idx + dir * step + WEAPON_ORDER.length * 4) % WEAPON_ORDER.length;
        const candidate = WEAPON_ORDER[nextIdx];
        if (isWeaponUnlocked(candidate)) {
          selectWeapon(candidate);
          return;
        }
      }
    }

    function beginReload() {
      if (state.isReloading) return;
      const spec = WEAPONS[state.currentWeapon];
      if (!spec || state.ammo[state.currentWeapon] >= spec.magSize) return;
      state.isReloading = true;
      state.reloadDuration = spec.reloadDuration;
      state.reloadTimer = spec.reloadDuration;
      soundFX.playReload();
      updateHud();
    }

    function fireWeaponOnce() {
      if (state.phase !== 'playing') return;
      if (state.isReloading || state.fireCooldown > 0) return;

      const key = state.currentWeapon;
      const spec = WEAPONS[key];
      if (!spec) return;

      if (state.ammo[key] <= 0) {
        soundFX.playEmpty();
        beginReload();
        return;
      }

      state.ammo[key] -= 1;
      state.fireCooldown = spec.fireInterval + Math.max(-0.034, Math.min(0, state.fireCooldown));
      state.shotsFired += 1;
      state.recoilOffset = spec.recoilZ;
      state.recoilPitchOffset = spec.recoilPitch;
      // sčítaný zpětný ráz
      state.shotHeatBefore = state.recoilHeat;
      state.recoilHeat = Math.min(state.recoilHeat + 1, 30);
      const heatF = Math.min(1, state.recoilHeat / 8);
      const climbStep = (spec.recoilClimb || 0) * (state.isAiming ? 0.75 : 1) * (0.7 + heatF * 0.6);
      state.recoilClimb = Math.min(RECOIL_MAX_CLIMB, state.recoilClimb + climbStep);
      state.recoilYawDrift = Math.max(-0.05, Math.min(0.05,
        state.recoilYawDrift + (Math.random() - 0.5) * 2 * (spec.recoilYaw || 0) * (0.5 + heatF)));
      state.sinceShot = 0;
      soundFX.playShot(key);

      const flash = muzzleFlashes[key];
      const mLight = muzzleLights[key];
      if (flash) {
        flash.visible = true;
        flash.rotation.z = Math.random() * Math.PI;
        flash.scale.setScalar(0.8 + Math.random() * 0.5);
      }
      if (mLight) {
        if (flash) mLight.position.copy(flash.position);
        mLight.intensity = 2.2;
      }
      setTimeout(() => {
        if (flash) flash.visible = false;
        if (mLight) mLight.intensity = 0;
      }, 55);

      if (scene && camera) {
        // rozptyl roste s každou ranou v dávce (až do stropu maxBloom)
        const bloom = Math.min(spec.maxBloom || 0, (spec.recoilSpreadMult || 0) * state.shotHeatBefore);
        const totalSpread = spec.spread * (1 + bloom);
        const aimSpread = state.isAiming ? totalSpread * 0.45 : totalSpread;
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(
          new THREE.Vector2(
            (Math.random() - 0.5) * aimSpread,
            (Math.random() - 0.5) * aimSpread
          ),
          camera
        );
        raycaster.far = 85;

        const hitTargets = [];
        targets.forEach((t) => {
          if (t.active && t.hitBox) {
            hitTargets.push(t.hitBox);
          }
        });
        if (enemyDrone && enemyDrone.active && enemyDrone.hitBox) {
          hitTargets.push(enemyDrone.hitBox);
        }

        const hits = raycaster.intersectObjects(hitTargets, false);
        let hitSomething = false;

        for (let i = 0; i < hits.length; i++) {
          const hit = hits[i];
          if (!hasClearLineOfSight(camera.position, hit.point, 0.35)) {
            break;
          }

          const droneEntity = hit.object && hit.object.userData ? hit.object.userData.droneEntity : null;
          if (droneEntity && droneEntity.active) {
            hitSomething = true;
            // poškození proti dronu: PPŠ-41 = 160/s, DP-27 = 330/s, pistole = 100/s
            const dmg = key === 'dp27' ? 330 * WEAPONS.dp27.fireInterval : key === 'ppsh' ? 160 * WEAPONS.ppsh.fireInterval : 28;
            applyDroneDamage(droneEntity, dmg, hit.point);
            updateDroneHpBarMesh(droneEntity);
            spawnHitBurst(hit.point);

            if (droneEntity.hp <= 0) {
              droneEntity.active = false;
              droneEntity.root.visible = false;
              droneEntity.respawnTimer = GAME_CONFIG.droneRespawnDelay;

              const prevScore = state.score;
              const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.normal;
              const gained = Math.round(droneCfg(droneEntity).score * diff.scoreMult);
              state.score += gained;
              state.hits += 1;
              state.combo += 1;

              if (state.score > state.bestScore) {
                state.bestScore = state.score;
                safeWriteBestScore(state.bestScore);
              }
              if (prevScore < WEAPON_UNLOCK_SCORES.ppsh && state.score >= WEAPON_UNLOCK_SCORES.ppsh) {
                spawnUnlockNotice('PPŠ-41');
              }
              if (prevScore < WEAPON_UNLOCK_SCORES.dp27 && state.score >= WEAPON_UNLOCK_SCORES.dp27) {
                spawnUnlockNotice('DP-27');
              }
              syncWeaponUnlocks();
              soundFX.playHit(state.combo + 2);
              spawnScorePopup(gained, 0, droneEntity.root.position.clone(), 'DRON');
            } else {
              soundFX.playHit(state.combo);
            }
            break;
          }

          const entity = hit.object && hit.object.userData ? hit.object.userData.targetEntity : null;
          if (entity && entity.active) {
            hitSomething = true;
            entity.active = false;
            entity.root.visible = false;

            const localPt = entity.root.worldToLocal(hit.point.clone());
            const halfSpan = entity.halfSize || 0.62;
            const normDist = Math.min(1, Math.hypot(localPt.x, localPt.y - 1.58) / halfSpan);
            // zóny odpovídají kresbě terče: střed obličeje, obličej, vnitřní kruhy, okraj
            let zoneBonusPct = 0;
            let zoneLabel = '';
            if (normDist <= 0.15) {
              zoneBonusPct = 100;
              zoneLabel = 'STŘED!';
            } else if (normDist <= 0.46) {
              zoneBonusPct = 50;
              zoneLabel = 'Obličej';
            } else if (normDist <= 0.76) {
              zoneBonusPct = 20;
              zoneLabel = 'Kruh';
            }

            const prevScore = state.score;
            state.hits += 1;
            state.combo += 1;
            const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.normal;
            const comboBonus = Math.min(state.combo - 1, 10) * 15;
            const basePts = (spec.pointsPerHit + comboBonus) * diff.scoreMult;
            const gained = Math.round(basePts * (1 + zoneBonusPct / 100));
            state.score += gained;

            if (state.score > state.bestScore) {
              state.bestScore = state.score;
              safeWriteBestScore(state.bestScore);
            }
            if (prevScore < WEAPON_UNLOCK_SCORES.ppsh && state.score >= WEAPON_UNLOCK_SCORES.ppsh) {
              spawnUnlockNotice('PPŠ-41');
            }
            if (prevScore < WEAPON_UNLOCK_SCORES.dp27 && state.score >= WEAPON_UNLOCK_SCORES.dp27) {
              spawnUnlockNotice('DP-27');
            }
            syncWeaponUnlocks();

            if (uploadedMemeDataUrls.length > 1) {
              currentMemeIndex = (currentMemeIndex + 1) % uploadedMemeDataUrls.length;
              applyMemeImageToScene(getActiveMemeUrl());
            }

            soundFX.playHit(state.combo);
            spawnHitBurst(hit.point);
            spawnScorePopup(gained, zoneBonusPct, hit.point.clone(), zoneLabel);
            break;
          }
        }

        if (hitSomething) {
          if (dom.crosshair) {
            dom.crosshair.classList.add('hit');
            setTimeout(() => dom.crosshair.classList.remove('hit'), 110);
          }
          if (dom.hitFlash) {
            dom.hitFlash.style.opacity = '1';
            setTimeout(() => {
              dom.hitFlash.style.opacity = '0';
            }, 110);
          }
        } else {
          state.combo = 0;
        }
      }

      if (state.ammo[key] <= 0) {
        beginReload();
      }
      updateHud();
    }

    function drawMinimap() {
      const mm = dom.minimapCanvas;
      if (!mm || !camera) return;
      const ctx = mm.getContext('2d');
      if (!ctx) return;

      const w = mm.width;
      const h = mm.height;
      ctx.clearRect(0, 0, w, h);

      const scale = (w - 16) / 76;
      const mapX = (wx) => w / 2 + wx * scale;
      const mapY = (wz) => h / 2 + wz * scale;

      ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
      roomWalkZones.forEach((z) => {
        ctx.fillRect(
          mapX(z.minX),
          mapY(z.minZ),
          (z.maxX - z.minX) * scale,
          (z.maxZ - z.minZ) * scale
        );
      });

      ctx.fillStyle = 'rgba(34, 197, 94, 0.35)';
      gardenZones.forEach((g) => {
        ctx.fillRect(
          mapX(g.minX),
          mapY(g.minZ),
          (g.maxX - g.minX) * scale,
          (g.maxZ - g.minZ) * scale
        );
      });

      ctx.fillStyle = '#cbd5e1';
      wallBoxes.forEach((b) => {
        ctx.fillRect(
          mapX(b.minX),
          mapY(b.minZ),
          Math.max(1.5, (b.maxX - b.minX) * scale),
          Math.max(1.5, (b.maxZ - b.minZ) * scale)
        );
      });

      ctx.fillStyle = '#facc15';
      targets.forEach((t) => {
        if (!t.active) return;
        ctx.beginPath();
        ctx.arc(mapX(t.root.position.x), mapY(t.root.position.z), 3.0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#4ade80';
      healPickups.forEach((hItem) => {
        if (!hItem.active) return;
        ctx.fillRect(mapX(hItem.root.position.x) - 2.5, mapY(hItem.root.position.z) - 2.5, 5, 5);
      });

      if (enemyDrone && enemyDrone.active) {
        ctx.fillStyle = enemyDrone.variant === 'heavy' ? '#e879f9' : '#ef4444';
        ctx.beginPath();
        ctx.arc(mapX(enemyDrone.root.position.x), mapY(enemyDrone.root.position.z), 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      const px = mapX(camera.position.x);
      const pz = mapY(camera.position.z);
      const lx = px - Math.sin(state.yaw) * 12;
      const ly = pz - Math.cos(state.yaw) * 12;

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, pz);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, pz, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    function requestPointerLockSafe() {
      if (touchMode) return;
      if (!dom.canvas || !dom.canvas.requestPointerLock) {
        setPointerLockFailed();
        return;
      }
      if (dom.canvas && dom.canvas.requestPointerLock && document.pointerLockElement !== dom.canvas) {
        try {
          const prom = dom.canvas.requestPointerLock();
          if (prom && typeof prom.catch === 'function') {
            prom.catch(() => setPointerLockFailed());
          }
        } catch (_) {
          setPointerLockFailed();
        }
      }
    }

    function exitPointerLockSafe() {
      if (document.pointerLockElement && document.exitPointerLock) {
        try {
          document.exitPointerLock();
        } catch (_) {}
      }
    }

    function startNewRound() {
      state.duration = Number(dom.selectDuration && dom.selectDuration.value) || 120;
      // 1. dron je běžný, těžký přiletí jako 3. nebo 4. a pak zase každý 3.–4.
      state.droneSpawnCount = 1;
      state.nextHeavyDrone = 3 + Math.floor(Math.random() * 2);
      configureDroneVariant('normal');
      state.difficulty = (dom.selectDifficulty && dom.selectDifficulty.value) || 'normal';
      state.phase = 'playing';
      state.score = 0;
      state.hits = 0;
      state.shotsFired = 0;
      state.combo = 0;
      state.timeLeft = state.duration;
      state.playerHp = GAME_CONFIG.playerMaxHp;
      state.playerMaxHp = GAME_CONFIG.playerMaxHp;
      state.currentWeapon = 'pistol';
      state.ammo.pistol = WEAPONS.pistol.magSize;
      state.ammo.ppsh = WEAPONS.ppsh.magSize;
      state.ammo.dp27 = WEAPONS.dp27.magSize;
      state.isReloading = false;
      state.reloadTimer = 0;
      state.fireCooldown = 0;
      state.isFiring = false;
      state.isAiming = false;
      state.isSprinting = false;
      state.isCrouching = false;
      state.crouchToggleActive = false;
      state.isGrounded = true;
      state.verticalVelocity = 0;
      state.currentEyeHeight = GAME_CONFIG.playerEyeHeight;
      state.yaw = 0;
      state.pitch = 0;
      state.recoilOffset = 0;
      state.recoilPitchOffset = 0;
      state.recoilHeat = 0;
      state.recoilClimb = 0;
      state.recoilYawDrift = 0;
      state.respawnTimer = 0;
      state.lastFrameTime = performance.now();

      if (camera) {
        camera.position.set(SPAWN_POS.x, GAME_CONFIG.playerEyeHeight, SPAWN_POS.z);
        camera.fov = GAME_CONFIG.defaultFov;
        camera.updateProjectionMatrix();
      }

      updateActiveWeaponVisibility();
      populateTargets();
      populateHealPickups();
      resetDroneToGarden();
      clearEnemyProjectiles();
      updateHud();

      if (dom.menuOverlay) dom.menuOverlay.classList.add('hidden');
      if (dom.pauseOverlay) dom.pauseOverlay.classList.add('hidden');
      if (dom.gameoverOverlay) dom.gameoverOverlay.classList.add('hidden');
      if (dom.hud) dom.hud.classList.remove('hidden');
      if (dom.weaponBar) dom.weaponBar.classList.remove('hidden');
      if (dom.crosshair) dom.crosshair.classList.remove('hidden');

      soundFX.ensureContext();
      requestPointerLockSafe();
    }

    function pauseCurrentRound() {
      if (state.phase !== 'playing') return;
      state.phase = 'paused';
      state.isFiring = false;
      state.isAiming = false;
      exitPointerLockSafe();
      if (dom.pauseOverlay) dom.pauseOverlay.classList.remove('hidden');
      if (dom.crosshair) dom.crosshair.classList.add('hidden');
    }

    function resumeCurrentRound() {
      if (state.phase !== 'paused') return;
      state.phase = 'playing';
      state.lastFrameTime = performance.now();
      if (dom.pauseOverlay) dom.pauseOverlay.classList.add('hidden');
      if (dom.crosshair) dom.crosshair.classList.remove('hidden');
      requestPointerLockSafe();
    }

    function returnToMainMenu() {
      state.phase = 'menu';
      state.isFiring = false;
      state.isAiming = false;
      exitPointerLockSafe();
      if (dom.hud) dom.hud.classList.add('hidden');
      if (dom.weaponBar) dom.weaponBar.classList.add('hidden');
      if (dom.crosshair) dom.crosshair.classList.add('hidden');
      if (dom.pauseOverlay) dom.pauseOverlay.classList.add('hidden');
      if (dom.gameoverOverlay) dom.gameoverOverlay.classList.add('hidden');
      if (dom.hud) dom.hud.classList.add('hidden');
      if (dom.weaponBar) dom.weaponBar.classList.add('hidden');
      if (dom.crosshair) dom.crosshair.classList.add('hidden');
      if (dom.healPrompt) dom.healPrompt.classList.add('hidden');
      if (dom.menuOverlay) dom.menuOverlay.classList.remove('hidden');
    }

    function endCurrentRound() {
      state.phase = 'gameover';
      state.isFiring = false;
      state.isAiming = false;
      exitPointerLockSafe();

      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        safeWriteBestScore(state.bestScore);
      }

      const acc = state.shotsFired > 0
        ? Math.round((state.hits / state.shotsFired) * 100)
        : 0;

      if (dom.gameoverTitle) {
        dom.gameoverTitle.textContent = state.playerHp <= 0 ? 'Byl jsi vyřazen dronem!' : 'Výsledky';
      }
      if (dom.finalScore) dom.finalScore.textContent = String(state.score);
      if (dom.finalBest) dom.finalBest.textContent = String(state.bestScore);
      if (dom.finalHits) dom.finalHits.textContent = String(state.hits);
      if (dom.finalAccuracy) dom.finalAccuracy.textContent = `${acc}%`;

      if (dom.hud) dom.hud.classList.add('hidden');
      if (dom.weaponBar) dom.weaponBar.classList.add('hidden');
      if (dom.crosshair) dom.crosshair.classList.add('hidden');
      if (dom.healPrompt) dom.healPrompt.classList.add('hidden');
      if (dom.gameoverOverlay) dom.gameoverOverlay.classList.remove('hidden');
    }

    function toggleSound() {
      state.soundEnabled = !state.soundEnabled;
      if (dom.soundIcon) dom.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
      if (dom.soundLabel) dom.soundLabel.textContent = state.soundEnabled ? 'Zvuk' : 'Ztlumeno';
      if (state.soundEnabled) soundFX.ensureContext();
    }

    function stepSimulation(dt) {
      if (state.phase !== 'playing') return;

      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        updateHud();
        endCurrentRound();
        return;
      }

      if (!camera) return;

      const turnSpeed = state.isAiming ? 1.3 : 2.15;
      if (keys.has('ArrowLeft')) state.yaw += turnSpeed * dt;
      if (keys.has('ArrowRight')) state.yaw -= turnSpeed * dt;

      let forward = 0;
      let strafe = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) forward += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) forward -= 1;
      if (keys.has('KeyD')) strafe += 1;
      if (keys.has('KeyA')) strafe -= 1;

      forward += joystickInput.y;
      strafe += joystickInput.x;

      state.isCrouching = Boolean(state.crouchToggleActive);
      const moving = Math.hypot(forward, strafe) > 0.05;
      state.isSprinting = keys.has('ShiftLeft') && moving && !state.isAiming && !state.isCrouching;

      let moveSpeed = GAME_CONFIG.walkSpeed;
      if (state.isCrouching) {
        moveSpeed = GAME_CONFIG.crouchSpeed;
      } else if (state.isAiming) {
        moveSpeed = GAME_CONFIG.walkSpeed * 0.65;
      } else if (state.isSprinting) {
        moveSpeed = GAME_CONFIG.sprintSpeed;
      }

      if (moving) {
        const mag = Math.hypot(forward, strafe);
        const nf = forward / mag;
        const ns = strafe / mag;

        const fx = -Math.sin(state.yaw);
        const fz = -Math.cos(state.yaw);
        const rx = Math.cos(state.yaw);
        const rz = -Math.sin(state.yaw);

        const dx = (fx * nf + rx * ns) * moveSpeed * dt;
        const dz = (fz * nf + rz * ns) * moveSpeed * dt;
        const currentFeetY = Math.max(0, camera.position.y - state.currentEyeHeight);
        moveEntityWithCollisions(camera.position, dx, dz, GAME_CONFIG.playerRadius, currentFeetY);

        const freq = state.isCrouching ? 6.2 : (state.isSprinting ? 14.5 : 9.2);
        state.walkBobTimer += dt * freq;
      } else {
        state.walkBobTimer += dt * 1.6;
      }

      const supportY = getSupportSurfaceHeight(
        camera.position.x,
        camera.position.z,
        Math.max(0, camera.position.y - state.currentEyeHeight),
        GAME_CONFIG.playerRadius
      );

      if (keys.has('Space') && state.isGrounded) {
        state.crouchToggleActive = false;
        state.isCrouching = false;
        state.verticalVelocity = GAME_CONFIG.jumpVelocity;
        state.isGrounded = false;
        soundFX.playJump();
      }

      let groundHeight = Math.max(0, camera.position.y - state.currentEyeHeight);
      if (!state.isGrounded || state.verticalVelocity > 0) {
        state.verticalVelocity -= GAME_CONFIG.gravity * dt;
        groundHeight += state.verticalVelocity * dt;
        if (groundHeight <= supportY) {
          groundHeight = supportY;
          state.verticalVelocity = 0;
          state.isGrounded = true;
        } else if (groundHeight > 4.2) {
          groundHeight = 4.2;
          if (state.verticalVelocity > 0) state.verticalVelocity = 0;
        }
      } else {
        // Plynulé klesnutí při přechodu přes hranu předmětu na nižší podklad
        if (groundHeight > supportY + 0.01) {
          groundHeight = Math.max(supportY, groundHeight - GAME_CONFIG.gravity * 0.75 * dt);
          state.isGrounded = (groundHeight <= supportY + 0.01);
        } else {
          groundHeight = supportY;
          state.verticalVelocity = 0;
          state.isGrounded = true;
        }
      }

      const targetEyeHeight = state.isCrouching
        ? GAME_CONFIG.crouchEyeHeight
        : GAME_CONFIG.playerEyeHeight;
      state.currentEyeHeight += (targetEyeHeight - state.currentEyeHeight) * Math.min(1, dt * 14);

      const bobAmp = state.isCrouching ? 0.025 : (state.isSprinting ? 0.075 : 0.045);
      const bobY = moving ? Math.sin(state.walkBobTimer) * bobAmp : Math.sin(state.walkBobTimer) * 0.01;
      camera.position.y = groundHeight + state.currentEyeHeight + bobY;

      if (state.isReloading) {
        state.reloadTimer -= dt;
        if (state.reloadTimer <= 0) {
          state.reloadTimer = 0;
          state.isReloading = false;
          const curSpec = WEAPONS[state.currentWeapon];
          if (curSpec) {
            state.ammo[state.currentWeapon] = curSpec.magSize;
          }
          updateHud();
        }
      }

      if (state.fireCooldown > -0.1) {
        state.fireCooldown -= dt;
      }

      state.recoilOffset += (0 - state.recoilOffset) * Math.min(1, dt * 18);
      state.recoilPitchOffset += (0 - state.recoilPitchOffset) * Math.min(1, dt * 16);
      // nahromaděný ráz postupně klesá; hlaveň se vrací, až hráč přestane střílet
      const curSpec = WEAPONS[state.currentWeapon];
      state.sinceShot += dt;
      // po puštění spouště se zbraň uklidní 2× rychleji
      const recov = (curSpec.recoilRecovery || 5) * (state.sinceShot > 0.12 ? 2 : 1);
      state.recoilHeat = Math.max(0, state.recoilHeat - recov * dt);
      if (state.sinceShot > 0.12) {
        const back = Math.min(1, dt * 5);
        state.recoilClimb -= state.recoilClimb * back;
        state.recoilYawDrift -= state.recoilYawDrift * back;
      }
      if (dom.crosshair) {
        const bloomNow = Math.min(curSpec.maxBloom || 0, (curSpec.recoilSpreadMult || 0) * state.recoilHeat);
        dom.crosshair.style.scale = (1 + bloomNow * 0.6).toFixed(3);
      }
      state.weaponSwitchAnim += (0 - state.weaponSwitchAnim) * Math.min(1, dt * 14);

      const targetFov = state.isAiming ? GAME_CONFIG.zoomFov : GAME_CONFIG.defaultFov;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 14);
        camera.updateProjectionMatrix();
      }

      camera.rotation.order = 'YXZ';
      camera.rotation.y = state.yaw + state.recoilYawDrift;
      camera.rotation.x = Math.max(
        -Math.PI * 0.45,
        Math.min(Math.PI * 0.45, state.pitch + state.recoilPitchOffset + state.recoilClimb)
      );

      const wcfg = WEAPON_MODEL_CFG[state.currentWeapon];
      const useModelPos = wcfg && weaponModelLoaded[state.currentWeapon];
      const baseWeaponPos = state.isAiming
        ? (useModelPos ? wcfg.ads : { x: 0.0, y: -0.145, z: -0.32 })
        : (useModelPos ? wcfg.hip : { x: 0.24, y: -0.22, z: -0.36 });
      const bobX = moving ? Math.cos(state.walkBobTimer * 0.5) * 0.012 : 0;
      const bobWY = moving ? Math.abs(Math.sin(state.walkBobTimer)) * 0.012 : 0;
      const reloadDrop = state.isReloading ? Math.sin((1 - state.reloadTimer / Math.max(0.01, state.reloadDuration)) * Math.PI) * -0.12 : 0;

      weaponHolder.position.x += (baseWeaponPos.x + bobX - weaponHolder.position.x) * Math.min(1, dt * 16);
      weaponHolder.position.y += (baseWeaponPos.y - bobWY + reloadDrop - state.weaponSwitchAnim * 0.08 - weaponHolder.position.y) * Math.min(1, dt * 16);
      weaponHolder.position.z += (baseWeaponPos.z + state.recoilOffset - weaponHolder.position.z) * Math.min(1, dt * 20);
      weaponHolder.rotation.x = state.recoilPitchOffset * 0.65 + (state.isReloading ? -0.35 : 0);

      const diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.normal;

      if (state.isFiring) {
        fireWeaponOnce();
      }

      let activeCount = 0;
      for (let i = 0; i < targets.length; i++) {
        if (targets[i].active) activeCount += 1;
      }
      if (activeCount < GAME_CONFIG.maxTargets) {
        state.respawnTimer += dt;
        if (state.respawnTimer >= GAME_CONFIG.respawnDelay) {
          state.respawnTimer = 0;
          const inactive = targets.find((t) => !t.active);
          if (inactive) {
            const p = pickSpawnLocation();
            inactive.root.position.set(p.x, 0, p.z);
            inactive.active = true;
            inactive.root.visible = true;
          } else {
            createTargetMeshEntity();
          }
        }
      }

      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        if (!t.active) continue;

        const nx = t.root.position.x + t.vx * dt;
        const nz = t.root.position.z + t.vz * dt;

        if (isPositionBlocked(nx, t.root.position.z, 0.72)) {
          t.vx = -t.vx;
        } else {
          t.root.position.x = nx;
        }

        if (isPositionBlocked(t.root.position.x, nz, 0.72)) {
          t.vz = -t.vz;
        } else {
          t.root.position.z = nz;
        }

        const dxP = camera.position.x - t.root.position.x;
        const dzP = camera.position.z - t.root.position.z;
        t.root.rotation.y = Math.atan2(dxP, dzP);

        t.bobPhase += dt * 3.0;
        const bobOffset = Math.sin(t.bobPhase) * 0.08;
        t.frontMesh.position.y = 1.58 + bobOffset;
        t.backMesh.position.y = 1.58 + bobOffset;
        t.hitBox.position.y = 1.58 + bobOffset;
      }

      for (let i = 0; i < healPickups.length; i++) {
        const hpItem = healPickups[i];
        if (!hpItem.active) {
          hpItem.respawnTimer -= dt;
          if (hpItem.respawnTimer <= 0) {
            const nextTier = Math.floor(Math.random() * 3);
            const cfg = getHealTierConfig(nextTier);
            hpItem.amount = cfg.amount;
            hpItem.label = cfg.label;
            hpItem.active = true;
            hpItem.root.visible = true;
          }
          continue;
        }

        // Lékárnička leží přímo na povrchu stolu či police bez vznášení
        hpItem.root.position.set(hpItem.baseX, hpItem.baseY, hpItem.baseZ);
      }

      if (enemyDrone) {
        if (!enemyDrone.active) {
          enemyDrone.respawnTimer -= dt;
          if (enemyDrone.respawnTimer <= 0) {
            respawnDroneInRandomRoom();
          }
        } else {
          enemyDrone.hoverPhase += dt * 4.2;
          const baseHoverY = Math.max(1.45, camera.position.y - 0.12);
          const desiredY = baseHoverY + Math.sin(enemyDrone.hoverPhase) * 0.12;
          enemyDrone.root.position.y += (desiredY - enemyDrone.root.position.y) * Math.min(1, dt * 8);

          const navGoal = computeDroneNavigationGoal(enemyDrone.root.position, camera.position);
          const toGoalX = navGoal.x - enemyDrone.root.position.x;
          const toGoalZ = navGoal.z - enemyDrone.root.position.z;
          const goalDist = Math.hypot(toGoalX, toGoalZ);

          trackPlayerVelocity(dt);
          const dCfg = droneCfg(enemyDrone);
          const dDx = camera.position.x - enemyDrone.root.position.x;
          const dDz = camera.position.z - enemyDrone.root.position.z;
          const dDist = Math.hypot(dDx, dDz) || 1;
          enemyDrone.sightCheckTimer -= dt;
          if (enemyDrone.sightCheckTimer <= 0) {
            enemyDrone.sightCheckTimer = 0.2;
            enemyDrone.seesPlayer = dDist < 30 && hasClearLineOfSight(
              { x: enemyDrone.root.position.x, y: enemyDrone.root.position.y, z: enemyDrone.root.position.z },
              { x: camera.position.x, y: camera.position.y - 0.15, z: camera.position.z },
              0.35
            );
          }
          let mvX = 0;
          let mvZ = 0;
          if (enemyDrone.seesPlayer && dDist < 16) {
            // vidí hráče: drží odstup a krouží do strany, aby se hůř trefoval
            enemyDrone.strafeTimer -= dt;
            if (enemyDrone.strafeTimer <= 0) {
              enemyDrone.strafeTimer = 1.4 + Math.random() * 1.8;
              enemyDrone.strafeSign = Math.random() < 0.5 ? -1 : 1;
            }
            const ux = dDx / dDist;
            const uz = dDz / dDist;
            const radial = Math.max(-1, Math.min(1, (dDist - dCfg.keepDist) / 3));
            mvX = ux * radial - uz * enemyDrone.strafeSign * 0.85;
            mvZ = uz * radial + ux * enemyDrone.strafeSign * 0.85;
          } else if (goalDist > 0.35) {
            mvX = toGoalX / goalDist;
            mvZ = toGoalZ / goalDist;
          }
          const mvLen = Math.hypot(mvX, mvZ);
          if (mvLen > 0.01) {
            const mvScale = Math.min(1, mvLen) / mvLen;
            const dirX = mvX * mvScale;
            const dirZ = mvZ * mvScale;
            const speed = GAME_CONFIG.droneSpeed * dCfg.speedMult * (0.85 + diff.speedMult * 0.15);
            const stepX = dirX * speed * dt;
            const stepZ = dirZ * speed * dt;

            const prevX = enemyDrone.root.position.x;
            const prevZ = enemyDrone.root.position.z;
            moveEntityWithCollisions(enemyDrone.root.position, stepX, stepZ, 0.58, 1.5);

            const movedDist = Math.hypot(
              enemyDrone.root.position.x - prevX,
              enemyDrone.root.position.z - prevZ
            );
            if (movedDist < speed * dt * 0.35) {
              enemyDrone.strafeSign = -enemyDrone.strafeSign;
              const perpX = -dirZ;
              const perpZ = dirX;
              const sideSign = Math.sin(enemyDrone.hoverPhase * 0.5) >= 0 ? 1 : -1;
              moveEntityWithCollisions(
                enemyDrone.root.position,
                perpX * sideSign * speed * 0.85 * dt,
                perpZ * sideSign * speed * 0.85 * dt,
                0.58,
                1.5
              );
            }
          }

          const lookDx = camera.position.x - enemyDrone.root.position.x;
          const lookDz = camera.position.z - enemyDrone.root.position.z;
          enemyDrone.bodyGroup.rotation.y = Math.atan2(-lookDx, -lookDz);

          if (enemyDrone.hpBarGroup) {
            enemyDrone.hpBarGroup.lookAt(camera.position);
          }

          for (let r = 0; r < enemyDrone.rotors.length; r++) {
            enemyDrone.rotors[r].rotation.y += 38 * dt;
          }

          enemyDrone.attackTimer -= dt;
          if (enemyDrone.burstLeft > 0) {
            enemyDrone.burstTimer -= dt;
            if (enemyDrone.burstTimer <= 0) {
              droneFireShot(enemyDrone);
              enemyDrone.burstLeft -= 1;
              enemyDrone.burstTimer = 0.14;
            }
          } else if (enemyDrone.attackTimer <= 0) {
            if (enemyDrone.seesPlayer) {
              droneFireShot(enemyDrone);
              enemyDrone.burstLeft = dCfg.burst - 1;
              enemyDrone.burstTimer = 0.14;
              enemyDrone.attackTimer = dCfg.interval;
            } else {
              enemyDrone.attackTimer = 0.45;
            }
          }
          updateDroneEffects(enemyDrone, dt);
        }
      }

      // Kontrola pohledu na lékárničku pro zobrazení nápovědy kolik HP doplní + (E)
      if (dom.healPrompt) {
        let lookedHeal = null;
        let bestScore = Infinity;
        const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
        for (let i = 0; i < healPickups.length; i++) {
          const hpItem = healPickups[i];
          if (!hpItem.active) continue;
          const itemPos = new THREE.Vector3(
            hpItem.root.position.x,
            hpItem.root.position.y + 0.08,
            hpItem.root.position.z
          );
          const toItem = new THREE.Vector3(
            itemPos.x - camera.position.x,
            itemPos.y - camera.position.y,
            itemPos.z - camera.position.z
          );
          const dist = toItem.length();
          if (dist > 5.4 || dist < 0.05) continue;
          toItem.divideScalar(dist);
          const align = camDir.dot(toItem);
          // U lékárniček v regálech míří pohled často přes hranu police, proto kontrolujeme překážky jen před samotnou lékárničkou
          const stopDist = Math.max(0.2, dist - 0.55);
          const dx = itemPos.x - camera.position.x;
          const dy = itemPos.y - camera.position.y;
          const dz = itemPos.z - camera.position.z;
          let occluded = false;
          const steps = Math.ceil(stopDist / 0.35);
          for (let s = 1; s < steps; s++) {
            const t = (s / steps) * (stopDist / dist);
            const pt = {
              x: camera.position.x + dx * t,
              y: camera.position.y + dy * t,
              z: camera.position.z + dz * t
            };
            for (let b = 0; b < obstacleColliders.length; b++) {
              if (intersects3DAABB(pt, obstacleColliders[b], 0.04)) {
                occluded = true;
                break;
              }
            }
            if (occluded) break;
          }

          if (align > 0.86 && !occluded) {
            const rank = (1 - align) * 10 + dist * 0.08;
            if (rank < bestScore) {
              bestScore = rank;
              lookedHeal = hpItem;
            }
          }
        }

        if (lookedHeal) {
          dom.healPrompt.textContent = `${lookedHeal.label} ${touchMode ? '(✚ Lék)' : '(E)'}`;
          dom.healPrompt.classList.remove('hidden');
        } else {
          dom.healPrompt.classList.add('hidden');
        }
      }

      for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
        const proj = enemyProjectiles[i];
        proj.life -= dt;
        if (proj.life <= 0) {
          effectsGroup.remove(proj.mesh);
          enemyProjectiles.splice(i, 1);
          continue;
        }

        const nextPos = {
          x: proj.mesh.position.x + proj.vx * dt,
          y: proj.mesh.position.y + proj.vy * dt,
          z: proj.mesh.position.z + proj.vz * dt
        };

        let hitObstacle = nextPos.y <= 0.05;
        if (!hitObstacle) {
          for (let b = 0; b < obstacleColliders.length; b++) {
            if (intersects3DAABB(nextPos, obstacleColliders[b], 0.05)) {
              hitObstacle = true;
              break;
            }
          }
        }

        if (hitObstacle) {
          effectsGroup.remove(proj.mesh);
          enemyProjectiles.splice(i, 1);
          continue;
        }

        proj.mesh.position.set(nextPos.x, nextPos.y, nextPos.z);

        const distToPlayer = Math.hypot(
          nextPos.x - camera.position.x,
          nextPos.y - (camera.position.y - 0.25),
          nextPos.z - camera.position.z
        );
        if (distToPlayer < 0.72) {
          effectsGroup.remove(proj.mesh);
          enemyProjectiles.splice(i, 1);
          damagePlayer(proj.damage != null ? proj.damage : GAME_CONFIG.droneDamage);
        }
      }

      for (let i = hitEffects.length - 1; i >= 0; i--) {
        const ef = hitEffects[i];
        ef.life -= dt;
        if (ef.life <= 0) {
          effectsGroup.remove(ef.mesh);
          hitEffects.splice(i, 1);
          continue;
        }
        ef.vy -= 9.8 * dt;
        ef.mesh.position.x += ef.vx * dt;
        ef.mesh.position.y += ef.vy * dt;
        ef.mesh.position.z += ef.vz * dt;
        ef.mesh.rotation.x += 5 * dt;
        ef.mesh.rotation.y += 5 * dt;
      }

      if (dom.hudTime) {
        dom.hudTime.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
      }
      drawMinimap();
    }

    function renderLoop(now) {
      try {
        const currentNow = typeof now === 'number' && Number.isFinite(now) ? now : performance.now();
        const prevNow = Number.isFinite(state.lastFrameTime) ? state.lastFrameTime : currentNow;
        const dt = Math.min(0.05, Math.max(0.001, (currentNow - prevNow) / 1000));
        state.lastFrameTime = currentNow;

        stepSimulation(dt);
        updateDecorAnim(currentNow / 1000, dt);
        updateTouchUI();
        updateScorePopups(dt);

        if (renderer && scene && camera && webglAvailable) {
          try {
            camera.layers.set(0);
            renderer.autoClear = true;
            renderer.render(scene, camera);
            renderer.autoClear = false;
            renderer.clearDepth();
            camera.layers.set(WEAPON_LAYER);
            const savedBg = scene.background;
            scene.background = null;
            renderer.render(scene, camera);
            scene.background = savedBg;
            renderer.autoClear = true;
            camera.layers.set(0);
          } catch (_) {
            webglAvailable = false;
          }
        }

        if (!webglAvailable && dom.canvas) {
          const ctx = dom.canvas.getContext('2d');
          if (ctx) {
            const w = Math.max(1, window.innerWidth);
            const h = Math.max(1, window.innerHeight);
            if (dom.canvas.width !== w || dom.canvas.height !== h) {
              dom.canvas.width = w;
              dom.canvas.height = h;
            }
            ctx.fillStyle = '#090d16';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 20px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('WebGL není v tomto okně dostupné', w / 2, h / 2);
          }
        }
      } catch (_) {}

      requestAnimationFrame(renderLoop);
    }

    function tryPickupHeal() {
      if (state.phase !== 'playing' || !camera) return;
    // Sebere nejbližší lékárničku v dosahu klávesou E
    let nearestIdx = -1;
    let bestDist = 2.4;
    for (let i = 0; i < healPickups.length; i++) {
      const hpItem = healPickups[i];
      if (!hpItem.active) continue;
      const d = Math.hypot(
        camera.position.x - hpItem.root.position.x,
        camera.position.z - hpItem.root.position.z
      );
      if (d <= bestDist) {
        bestDist = d;
        nearestIdx = i;
      }
    }
    if (nearestIdx !== -1 && state.playerHp < state.playerMaxHp) {
      const picked = healPickups[nearestIdx];
      state.playerHp = Math.min(state.playerMaxHp, state.playerHp + picked.amount);
      picked.active = false;
      picked.root.visible = false;
      picked.respawnTimer = GAME_CONFIG.healRespawnDelay;
      soundFX.playHit(1);
      spawnHealPopup(picked.label);
      updateHud();
    } else if (nearestIdx !== -1 && state.playerHp >= state.playerMaxHp) {
      soundFX.playEmpty();
    }
    }


    // ===================== MOBIL / DOTYKOVÉ OVLÁDÁNÍ =====================
    const CONTROLS_KEY = 'terce_ovladani_v1';
    let touchMode = false;
    let portraitAllowed = false;
    let pointerLockFailed = false;
    const TOUCH_LOOK_SENS = 0.0058;

    function readControlsPref() {
      try {
        return localStorage.getItem(CONTROLS_KEY) || 'auto';
      } catch (_) {
        return 'auto';
      }
    }

    function saveControlsPref(v) {
      try {
        localStorage.setItem(CONTROLS_KEY, v);
      } catch (_) {}
    }

    function detectTouchDevice() {
      try {
        const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        const noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;
        return !!(coarse || (noHover && (navigator.maxTouchPoints || 0) > 0));
      } catch (_) {
        return false;
      }
    }

    function applyControlsMode() {
      const sel = document.getElementById('select-controls');
      const pref = sel ? sel.value : readControlsPref();
      const detected = detectTouchDevice();
      touchMode = pref === 'mobile' || (pref === 'auto' && detected);
      document.body.classList.toggle('touch-mode', touchMode);
      const info = document.getElementById('controls-detected');
      if (info) {
        info.textContent = pref === 'auto'
          ? 'Rozpoznáno: ' + (detected ? 'mobil / tablet' : 'počítač')
          : 'Nastaveno ručně';
      }
      if (renderer) {
        // na mobilu menší rozlišení vykreslování = plynulejší hra
        renderer.setPixelRatio(touchMode ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), false);
      }
      if (touchMode) exitPointerLockSafe();
      const nw = document.getElementById('btn-newwin');
      if (nw) {
        nw.classList.toggle('hidden', !nw.dataset.inframe);
        nw.textContent = touchMode ? '📱 Hrát přes celou obrazovku' : '🖥 Hrát v novém okně – lepší ovládání myší';
        if (touchMode) {
          nw.classList.add('bg-amber-400', 'text-slate-950');
          nw.classList.remove('bg-slate-800', 'text-white');
        } else {
          nw.classList.remove('bg-amber-400', 'text-slate-950');
          nw.classList.add('bg-slate-800', 'text-white');
        }
      }
      const fsb = document.getElementById('btn-fullscreen');
      if (fsb && fsb.dataset.mode === 'newwin') fsb.classList.toggle('hidden', !touchMode);
    }

    function setPointerLockFailed() {
      if (pointerLockFailed) return;
      pointerLockFailed = true;
      if (dom.pointerTip) {
        dom.pointerTip.textContent = 'Rozhlížení: drž PRAVÉ tlačítko a táhni myší (nebo střílej levým) • Z = míření • šipky ←/→ = otáčení • Lepší ovládání: tlačítko „Hrát v novém okně“ v menu';
      }
    }

    function nearestHealIndex() {
      if (!camera) return -1;
      let idx = -1;
      let best = 2.4;
      for (let i = 0; i < healPickups.length; i++) {
        const h = healPickups[i];
        if (!h.active) continue;
        const d = Math.hypot(camera.position.x - h.root.position.x, camera.position.z - h.root.position.z);
        if (d <= best) {
          best = d;
          idx = i;
        }
      }
      return idx;
    }

    let healMsgTimer = null;
    function showHealMsg(text) {
      const el = document.getElementById('tc-heal-msg');
      if (!el) return;
      el.textContent = text;
      el.classList.add('show');
      clearTimeout(healMsgTimer);
      healMsgTimer = setTimeout(() => el.classList.remove('show'), 1300);
    }

    function isDevicePortrait() {
      try {
        if (screen.orientation && typeof screen.orientation.type === 'string') {
          return screen.orientation.type.indexOf('portrait') === 0;
        }
        if (typeof window.orientation === 'number') {
          return Math.abs(window.orientation) !== 90;
        }
        if (screen.width && screen.height) return screen.height > screen.width;
      } catch (_) {}
      return window.innerHeight > window.innerWidth * 1.05;
    }

    function updateTouchUI() {
      const playing = state.phase === 'playing';
      const tc = document.getElementById('touch-controls');
      if (tc) tc.classList.toggle('show', touchMode && playing);
      const rh = document.getElementById('rotate-hint');
      if (rh) rh.classList.toggle('show', touchMode && playing && !portraitAllowed && isDevicePortrait());
      const aimBtn = document.getElementById('tc-aim');
      if (aimBtn) aimBtn.classList.toggle('on', !!state.isAiming);
      const swLabel = document.querySelector('#tc-switch small');
      const wName = WEAPONS[state.currentWeapon] ? WEAPONS[state.currentWeapon].name : 'Zbraň';
      if (swLabel && swLabel.textContent !== wName) swLabel.textContent = wName;
      const healBtn = document.getElementById('tc-heal');
      if (healBtn && touchMode && state.phase === 'playing') {
        healBtn.classList.toggle('ready', nearestHealIndex() !== -1 && state.playerHp < state.playerMaxHp);
      }
      const crBtn = document.getElementById('tc-crouch');
      if (crBtn) crBtn.classList.toggle('on', !!state.crouchToggleActive);
    }

    function lookByDelta(dx, dy) {
      const sens = TOUCH_LOOK_SENS * (state.isAiming ? GAME_CONFIG.adsSensitivityFactor : 1);
      state.yaw -= dx * sens;
      applyLookPitch(-dy * sens);
      const limit = Math.PI * 0.44;
      state.pitch = Math.max(-limit, Math.min(limit, state.pitch));
    }

    function findTouch(list, id) {
      for (let i = 0; i < list.length; i++) if (list[i].identifier === id) return list[i];
      return null;
    }

    function bindTouchControls() {
      const opt = { passive: false };
      const moveZone = document.getElementById('tc-move-zone');
      const lookZone = document.getElementById('tc-look-zone');
      const base = document.getElementById('tc-stick-base');
      const knob = document.getElementById('tc-stick-knob');
      const R = 52;
      let moveId = null;
      let moveOrigin = null;
      const looks = {};

      const resetStick = () => {
        moveId = null;
        joystickInput.x = 0;
        joystickInput.y = 0;
        keys.delete('ShiftLeft');
        if (knob) {
          knob.style.left = '34px';
          knob.style.top = '34px';
        }
        if (base) {
          base.style.left = '90px';
          base.style.top = 'calc(100% - 100px)';
        }
      };

      if (moveZone) {
        moveZone.addEventListener('touchstart', (e) => {
          e.preventDefault();
          soundFX.ensureContext();
          if (moveId !== null) return;
          const t = e.changedTouches[0];
          moveId = t.identifier;
          const rect = moveZone.getBoundingClientRect();
          moveOrigin = { x: t.clientX, y: t.clientY };
          if (base) {
            base.style.left = (t.clientX - rect.left) + 'px';
            base.style.top = (t.clientY - rect.top) + 'px';
          }
        }, opt);
        moveZone.addEventListener('touchmove', (e) => {
          e.preventDefault();
          const t = findTouch(e.changedTouches, moveId);
          if (!t || !moveOrigin) return;
          let dx = t.clientX - moveOrigin.x;
          let dy = t.clientY - moveOrigin.y;
          const len = Math.hypot(dx, dy);
          if (len > R) {
            dx = (dx / len) * R;
            dy = (dy / len) * R;
          }
          joystickInput.x = dx / R;
          joystickInput.y = -dy / R;
          // vytlačení páčky až na kraj = běh
          if (len > R * 1.25 && joystickInput.y > 0.6) keys.add('ShiftLeft');
          else keys.delete('ShiftLeft');
          if (knob) {
            knob.style.left = (34 + dx) + 'px';
            knob.style.top = (34 + dy) + 'px';
          }
        }, opt);
        const endMove = (e) => {
          if (findTouch(e.changedTouches, moveId)) resetStick();
        };
        moveZone.addEventListener('touchend', endMove, opt);
        moveZone.addEventListener('touchcancel', endMove, opt);
      }

      const startLook = (e) => {
        e.preventDefault();
        soundFX.ensureContext();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          looks[t.identifier] = { x: t.clientX, y: t.clientY };
        }
      };
      const moveLook = (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const last = looks[t.identifier];
          if (!last) continue;
          lookByDelta(t.clientX - last.x, t.clientY - last.y);
          last.x = t.clientX;
          last.y = t.clientY;
        }
      };
      const endLook = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) delete looks[e.changedTouches[i].identifier];
      };
      if (lookZone) {
        lookZone.addEventListener('touchstart', startLook, opt);
        lookZone.addEventListener('touchmove', moveLook, opt);
        lookZone.addEventListener('touchend', endLook, opt);
        lookZone.addEventListener('touchcancel', endLook, opt);
      }

      const bindBtn = (id, onDown, onUp, lookWhileHeld) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('touchstart', (e) => {
          e.preventDefault();
          e.stopPropagation();
          soundFX.ensureContext();
          el.classList.add('pressed');
          if (lookWhileHeld) startLook(e);
          if (state.phase === 'playing') onDown();
        }, opt);
        if (lookWhileHeld) el.addEventListener('touchmove', moveLook, opt);
        const up = (e) => {
          e.preventDefault();
          el.classList.remove('pressed');
          if (lookWhileHeld) endLook(e);
          if (onUp) onUp();
        };
        el.addEventListener('touchend', up, opt);
        el.addEventListener('touchcancel', up, opt);
      };

      // střelba: podržením střílí, tažením prstu po tlačítku se zároveň rozhlížíš
      bindBtn('tc-fire', () => {
        state.isFiring = true;
        fireWeaponOnce();
      }, () => {
        state.isFiring = false;
      }, true);
      bindBtn('tc-aim', () => {
        state.isAiming = !state.isAiming;
      });
      bindBtn('tc-jump', () => keys.add('Space'), () => keys.delete('Space'));
      bindBtn('tc-crouch', () => {
        state.crouchToggleActive = !state.crouchToggleActive;
      });
      bindBtn('tc-reload', () => beginReload());
      bindBtn('tc-switch', () => cycleWeapon(1));
      bindBtn('tc-heal', () => {
        const hp0 = state.playerHp;
        const near = nearestHealIndex() !== -1;
        tryPickupHeal();
        if (state.playerHp === hp0) {
          showHealMsg(!near ? 'Žádná lékárnička poblíž' : 'Máš plné zdraví');
        }
      });

      window.addEventListener('blur', () => {
        state.isFiring = false;
        resetStick();
      });

      // volba ovládání v menu
      const sel = document.getElementById('select-controls');
      if (sel) {
        sel.value = readControlsPref();
        sel.addEventListener('change', () => {
          saveControlsPref(sel.value);
          applyControlsMode();
        });
      }

      // celá obrazovka – jen kde ji prohlížeč (a vložená stránka) dovolí
      const fsBtn = document.getElementById('btn-fullscreen');
      const root = document.documentElement;
      const fsReq = root.requestFullscreen || root.webkitRequestFullscreen;
      const fsEnabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
      let inFrameFs = false;
      try {
        inFrameFs = window.self !== window.top;
      } catch (_) {
        inFrameFs = true;
      }
      if (fsBtn && inFrameFs && !(fsReq && fsEnabled)) {
        // ve vložené stránce celou obrazovku nejde zapnout -> tlačítko otevře hru na samostatné stránce
        fsBtn.dataset.mode = 'newwin';
        fsBtn.title = 'Hrát přes celou obrazovku';
        fsBtn.addEventListener('click', () => {
          const url = (window.TERCE_CONFIG && window.TERCE_CONFIG.fullUrl) || 'https://monc-67.github.io/terce-hra-modely/';
          try {
            window.open(url, '_blank', 'noopener');
          } catch (_) {}
        });
      } else if (fsBtn && fsReq && fsEnabled) {
        fsBtn.classList.remove('hidden');
        fsBtn.addEventListener('click', () => {
          try {
            if (document.fullscreenElement || document.webkitFullscreenElement) {
              (document.exitFullscreen || document.webkitExitFullscreen).call(document);
            } else {
              const p = fsReq.call(root);
              if (p && p.catch) p.catch(() => {});
            }
          } catch (_) {}
        });
      }

      // QR kód
      const qrBtn = document.getElementById('btn-qr');
      const qrOverlay = document.getElementById('qr-overlay');
      const qrClose = document.getElementById('btn-qr-close');
      if (qrBtn && qrOverlay) {
        qrBtn.addEventListener('click', () => {
          const box = document.getElementById('qr-box');
          const urlEl = document.getElementById('qr-url');
          const url = GAME_PAGE_URL;
          if (box) {
            box.innerHTML = '';
            if (typeof qrcode === 'function' && url && url.indexOf('TVOJE-STRANKA') === -1) {
              try {
                const qr = qrcode(0, 'M');
                qr.addData(url);
                qr.make();
                box.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
              } catch (_) {
                box.textContent = 'QR kód se nepodařilo vytvořit.';
              }
            } else {
              box.innerHTML = '<div style="width:220px;padding:20px;color:#0f172a;font:600 13px Inter,sans-serif">Doplň adresu stránky do GAME_PAGE_URL v kódu hry.</div>';
            }
          }
          if (urlEl) urlEl.textContent = url;
          qrOverlay.classList.add('show');
        });
      }
      if (qrClose && qrOverlay) qrClose.addEventListener('click', () => qrOverlay.classList.remove('show'));

      document.addEventListener('pointerlockerror', () => setPointerLockFailed());

      // výzva k otočení telefonu
      const rotSkip = document.getElementById('btn-rotate-skip');
      if (rotSkip) rotSkip.addEventListener('click', () => {
        portraitAllowed = true;
        updateTouchUI();
      });
      const rotLock = document.getElementById('btn-rotate-lock');
      if (rotLock) {
        const canLock = !!(screen.orientation && screen.orientation.lock) && !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
        if (!canLock) rotLock.style.display = 'none';
        rotLock.addEventListener('click', async () => {
          try {
            const el = document.documentElement;
            const req = el.requestFullscreen || el.webkitRequestFullscreen;
            if (!document.fullscreenElement) await req.call(el);
            await screen.orientation.lock('landscape');
          } catch (_) {
            // na tomhle zařízení to nejde (např. iPhone nebo vložená stránka) -> hrát na výšku
            portraitAllowed = true;
          }
          updateTouchUI();
        });
      }

      // klávesa Z = míření (hodí se, když pravé tlačítko slouží k rozhlížení)
      window.addEventListener('keydown', (e) => {
        if (e.code === 'KeyZ' && state.phase === 'playing') state.isAiming = true;
      });

      // ve vložené stránce (Google Sites) nabídnout hru v samostatném okně
      const newWinBtn = document.getElementById('btn-newwin');
      let inFrame = false;
      try {
        inFrame = window.self !== window.top;
      } catch (_) {
        inFrame = true;
      }
      const fullUrl = (window.TERCE_CONFIG && window.TERCE_CONFIG.fullUrl) || 'https://monc-67.github.io/terce-hra-modely/';
      if (newWinBtn) {
        newWinBtn.addEventListener('click', () => {
          try {
            window.open(fullUrl, '_blank', 'noopener');
          } catch (_) {}
        });
        newWinBtn.dataset.inframe = inFrame ? '1' : '';
      }
      window.addEventListener('resize', updateTouchUI);
      applyControlsMode();
    }

    function bindAllEvents() {
      if (dom.memeFileInput) {
        dom.memeFileInput.addEventListener('change', (e) => {
          const files = Array.from((e.target && e.target.files) || []);
          if (!files.length) return;
          uploadedMemeDataUrls = [];
          currentMemeIndex = 0;

          let loadedCount = 0;
          files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const result = ev.target && ev.target.result;
              if (typeof result === 'string') {
                uploadedMemeDataUrls.push(result);
              }
              loadedCount += 1;
              if (loadedCount === files.length && uploadedMemeDataUrls.length > 0) {
                applyMemeImageToScene(uploadedMemeDataUrls[0]);
                if (dom.memeStatus) {
                  dom.memeStatus.textContent = `Načteno vlastních terčů: ${uploadedMemeDataUrls.length}.`;
                }
              }
            };
            reader.readAsDataURL(file);
          });
        });
      }

      if (dom.btnResetMeme) {
        dom.btnResetMeme.addEventListener('click', () => {
          uploadedMemeDataUrls = [];
          currentMemeIndex = 0;
          if (dom.memeFileInput) dom.memeFileInput.value = '';
          applyMemeImageToScene(defaultMemeDataUrl);
          if (dom.memeStatus) {
            dom.memeStatus.textContent = 'Obnoven vestavěný výchozí meme terč.';
          }
        });
      }

      if (dom.btnStart) dom.btnStart.addEventListener('click', startNewRound);
      if (dom.btnPause) dom.btnPause.addEventListener('click', pauseCurrentRound);
      if (dom.btnResume) dom.btnResume.addEventListener('click', resumeCurrentRound);
      if (dom.btnRestartPause) dom.btnRestartPause.addEventListener('click', startNewRound);
      if (dom.btnMenuPause) dom.btnMenuPause.addEventListener('click', returnToMainMenu);
      if (dom.btnPlayAgain) dom.btnPlayAgain.addEventListener('click', startNewRound);
      if (dom.btnBackMenu) dom.btnBackMenu.addEventListener('click', returnToMainMenu);
      if (dom.btnSound) dom.btnSound.addEventListener('click', toggleSound);

      if (dom.btnWeapon1) dom.btnWeapon1.addEventListener('click', () => selectWeapon('pistol'));
      if (dom.btnWeapon2) dom.btnWeapon2.addEventListener('click', () => selectWeapon('ppsh'));
      if (dom.btnWeapon3) dom.btnWeapon3.addEventListener('click', () => selectWeapon('dp27'));
      if (dom.btnReload) dom.btnReload.addEventListener('click', beginReload);

      window.addEventListener('keydown', (e) => {
        const wasAlreadyDown = keys.has(e.code);
        keys.add(e.code);

        if (e.code === 'KeyP') {
          if (state.phase === 'playing') pauseCurrentRound();
          else if (state.phase === 'paused') resumeCurrentRound();
        } else if (e.code === 'Escape' && state.phase === 'playing') {
          pauseCurrentRound();
        } else if (state.phase === 'playing') {
          if (e.code === 'ControlLeft' && !wasAlreadyDown) {
            state.crouchToggleActive = !state.crouchToggleActive;
          } else if (e.code === 'ShiftLeft' && !wasAlreadyDown) {
            state.crouchToggleActive = false;
          } else if (e.code === 'KeyR' && !wasAlreadyDown) {
            beginReload();
          } else if (e.code === 'KeyE' && !wasAlreadyDown) {
            tryPickupHeal();
          } else if (e.code === 'Digit1') {
            selectWeapon('pistol');
          } else if (e.code === 'Digit2') {
            selectWeapon('ppsh');
          } else if (e.code === 'Digit3') {
            selectWeapon('dp27');
          } else if (e.code === 'KeyQ' && !wasAlreadyDown) {
            cycleWeapon(1);
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        keys.delete(e.code);
        if (e.code === 'KeyZ') state.isAiming = false;
      });

      document.addEventListener('pointerlockchange', () => {
        state.pointerLocked = (document.pointerLockElement === dom.canvas);
        if (dom.pointerTip) {
          dom.pointerTip.textContent = state.pointerLocked
            ? 'Myš zamčena • Levý klik: střelba • Pravý klik: zoom • Space: skok • E: lékárnička • Ctrl: přikrčení • R: přebít'
            : 'WASD/Šipky: pohyb • Space: skok • E: lékárnička • Levý Ctrl: přikrčení • Levý Shift: běh • R: přebít • 1/2/3 nebo kolečko: zbraň';
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (state.phase !== 'playing') return;
        const canLook = state.pointerLocked || state.isFiring || state.isAiming || state.dragLook;
        if (!canLook) return;

        const sens = GAME_CONFIG.mouseSensitivity * (state.isAiming ? GAME_CONFIG.adsSensitivityFactor : 1);
        state.yaw -= (e.movementX || 0) * sens;
        applyLookPitch(-(e.movementY || 0) * sens);
        const limit = Math.PI * 0.44;
        state.pitch = Math.max(-limit, Math.min(limit, state.pitch));
      });

      if (dom.canvas) {
        dom.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        dom.canvas.addEventListener('mousedown', (e) => {
          if (state.phase !== 'playing') return;
          soundFX.ensureContext();
          if (!state.pointerLocked) {
            requestPointerLockSafe();
          }
          if (e.button === 0) {
            state.isFiring = true;
            fireWeaponOnce();
          } else if (e.button === 2) {
            if (pointerLockFailed) state.dragLook = true;
            else state.isAiming = true;
          }
        });
      }

      window.addEventListener('mouseup', (e) => {
        if (e.button === 0) state.isFiring = false;
        if (e.button === 2) {
          state.isAiming = false;
          state.dragLook = false;
        }
      });

      window.addEventListener('wheel', (e) => {
        if (state.phase !== 'playing') return;
        if (e.ctrlKey) {
          e.preventDefault();
        }
        if (Math.abs(e.deltaY) > 3) {
          cycleWeapon(e.deltaY > 0 ? 1 : -1);
        }
      }, { passive: false });

      window.addEventListener('resize', () => {
        if (!renderer || !camera) return;
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
    }

    function updateHud() {
      if (dom.hudScore) dom.hudScore.textContent = String(state.score);
      if (dom.hudTime) dom.hudTime.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;
      if (dom.hudHits) dom.hudHits.textContent = String(state.hits);

      const hpPct = Math.max(0, Math.min(100, (state.playerHp / state.playerMaxHp) * 100));
      if (dom.hudHpText) dom.hudHpText.textContent = `${Math.ceil(state.playerHp)} / ${state.playerMaxHp}`;
      if (dom.hudHpBar) dom.hudHpBar.style.width = `${hpPct}%`;

      if (dom.comboBadge && dom.hudCombo) {
        if (state.combo >= 2) {
          dom.comboBadge.classList.remove('hidden');
          dom.hudCombo.textContent = `x${state.combo}`;
        } else {
          dom.comboBadge.classList.add('hidden');
        }
      }

      if (dom.badgeAmmoPistol) {
        dom.badgeAmmoPistol.textContent = `${state.ammo.pistol}/${WEAPONS.pistol.magSize}`;
      }
      if (dom.badgeAmmoPpsh) {
        dom.badgeAmmoPpsh.textContent = isWeaponUnlocked('ppsh')
          ? `${state.ammo.ppsh}/${WEAPONS.ppsh.magSize}`
          : '3 250b';
      }
      if (dom.badgeAmmoDp27) {
        dom.badgeAmmoDp27.textContent = isWeaponUnlocked('dp27')
          ? `${state.ammo.dp27}/${WEAPONS.dp27.magSize}`
          : '7 500b';
      }

      const activeSpec = WEAPONS[state.currentWeapon] || WEAPONS.pistol;
      if (dom.hudAmmo) {
        dom.hudAmmo.textContent = state.isReloading
          ? 'Přebíjení...'
          : `${state.ammo[state.currentWeapon]} / ${activeSpec.magSize}`;
      }

      const btnMap = {
        pistol: dom.btnWeapon1,
        ppsh: dom.btnWeapon2,
        dp27: dom.btnWeapon3
      };
      WEAPON_ORDER.forEach((k) => {
        const b = btnMap[k];
        if (!b) return;
        const unlocked = isWeaponUnlocked(k);
        if (k === state.currentWeapon) {
          b.className = 'weapon-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition bg-amber-400 text-slate-950 shadow cursor-pointer';
        } else if (unlocked) {
          b.className = 'weapon-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition text-slate-200 hover:bg-slate-800 cursor-pointer';
        } else {
          b.className = 'weapon-btn flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition text-slate-500 bg-slate-900/50 border border-slate-800 opacity-75 cursor-not-allowed';
        }
      });
    }

    function initApp() {
      bindAllEvents();
      applyMemeImageToScene(defaultMemeDataUrl);
      updateHud();

      const initW = Math.max(1, window.innerWidth);
      const initH = Math.max(1, window.innerHeight);
      if (dom.canvas) {
        dom.canvas.width = initW;
        dom.canvas.height = initH;
      }

      if (typeof THREE === 'undefined') {
        webglAvailable = false;
        if (dom.fallbackError) dom.fallbackError.classList.remove('hidden');
        state.lastFrameTime = performance.now();
        requestAnimationFrame(renderLoop);
        return;
      }

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x87ceeb);
      scene.fog = new THREE.FogExp2(0x87ceeb, 0.0085);

      camera = new THREE.PerspectiveCamera(
        GAME_CONFIG.defaultFov,
        initW / initH,
        0.05,
        130
      );
      camera.position.set(SPAWN_POS.x, GAME_CONFIG.playerEyeHeight, SPAWN_POS.z);
      camera.rotation.order = 'YXZ';
      scene.add(camera);

      try {
        renderer = new THREE.WebGLRenderer({
          canvas: dom.canvas,
          antialias: true,
          powerPreference: 'default',
          alpha: false
        });
        renderer.setSize(initW, initH, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        if (THREE.sRGBEncoding) {
          renderer.outputEncoding = THREE.sRGBEncoding;
        }
      } catch (_) {
        webglAvailable = false;
      }

      if (dom.canvas) {
        dom.canvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
          webglAvailable = false;
        }, false);
        dom.canvas.addEventListener('webglcontextrestored', () => {
          webglAvailable = true;
          if (renderer) {
            renderer.setSize(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), false);
          }
        }, false);
      }

      scene.add(new THREE.AmbientLight(0xe2e8f0, 0.95));
      scene.add(new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85));

      const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
      sunLight.position.set(22, 34, 18);
      scene.add(sunLight);

      scene.add(worldGroup);
      scene.add(targetsGroup);
      scene.add(effectsGroup);

      bindTouchControls();
      buildRoomsAndCorridors();
      setupWeapons();
      scene.traverse((o) => {
        if (o.isLight && o.parent !== weaponHolder) o.layers.enableAll();
      });
      populateTargets();
      populateHealPickups();
      createEnemyDroneEntity();
      drawMinimap();

      state.lastFrameTime = performance.now();
      requestAnimationFrame(renderLoop);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
