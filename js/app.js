/* =====================================================================
   HJApp — Main Coordinator for The Hales–Jewett Explorer v2.0
   Handles 6-studio routing, Dual Audience Mode (Initiation / Research),
   Dark/Light Theme Toggle, URL hash deep linking, & keyboard shortcuts.
   ===================================================================== */
'use strict';

window.HJApp = (() => {
  const TABS = ['learn', 'cube', 'simplex', 'proofs', 'graphs', 'records'];
  const mounted = new Set();
  let activeTab = 'learn';
  let audienceMode = 'beginner'; // beginner | research
  let theme = 'dark';            // dark | light

  function init() {
    // Detect URL query (?tab=cube&mode=research&theme=light) and hash (#proofs:b2 or #simplex:T85_35)
    const params = new URLSearchParams(window.location.search || '');
    const rawHash = (window.location.hash || '').replace('#', '');
    const [hTab, hSub] = rawHash.split(':');
    const qTab = (params.get('tab') || hTab || '').toLowerCase();
    const qSub = params.get('sub') || hSub || '';
    if (TABS.includes(qTab)) {
      activeTab = qTab;
      if (['simplex', 'proofs', 'graphs', 'records'].includes(qTab)) audienceMode = 'research';
    }
    const qMode = (params.get('mode') || '').toLowerCase();
    if (qMode === 'beginner' || qMode === 'research') {
      audienceMode = qMode;
    }
    const qTheme = (params.get('theme') || '').toLowerCase();
    if (qTheme === 'dark' || qTheme === 'light') {
      theme = qTheme;
    }

    // Bind navigation tabs
    document.querySelectorAll('.nav-tab[data-tab]').forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });

    // Brand click returns to active mode's home studio
    const brand = document.getElementById('brand-home');
    if (brand) brand.onclick = () => switchTab(audienceMode === 'beginner' ? 'learn' : 'proofs');

    // Dual audience mode switcher
    document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => {
      btn.onclick = () => setMode(btn.dataset.mode, true);
    });

    // Theme switcher
    const applyTheme = nextTheme => {
      theme = nextTheme;
      document.documentElement.setAttribute('data-theme', theme);
      const tb = document.getElementById('btn-theme');
      if (tb) {
        tb.textContent = theme === 'dark' ? '☀' : '☾';
        tb.title = theme === 'dark' ? 'Switch to Monograph Light theme' : 'Switch to Observatory Dark theme';
      }
    };
    applyTheme(theme);
    const themeBtn = document.getElementById('btn-theme');
    if (themeBtn) {
      themeBtn.onclick = () => applyTheme(theme === 'dark' ? 'light' : 'dark');
    }

    // Hero ticker quick-jump pills
    document.querySelectorAll('[data-jump-tab]').forEach(pill => {
      pill.onclick = () => {
        const tab = pill.dataset.jumpTab;
        const sub = pill.dataset.jumpSub;
        switchTab(tab);
        if (tab === 'proofs' && sub && window.StudioProofs) StudioProofs.selectMod(sub);
        if (tab === 'simplex' && sub && window.StudioSimplex) StudioSimplex.loadCert(sub);
      };
    });

    // Keyboard shortcuts 1..6 (when not typing in inputs)
    window.addEventListener('keydown', e => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < TABS.length) switchTab(TABS[idx]);
    });

    // Always mount Cube Lab early so HJX state is ready for Studio 5 (Forcing Graphs)
    mountStudio('cube');
    setMode(audienceMode, false);
    switchTab(activeTab);
    if (qSub) {
      if (activeTab === 'proofs' && window.StudioProofs) StudioProofs.selectMod(qSub);
      if (activeTab === 'simplex' && window.StudioSimplex) StudioSimplex.loadCert(qSub);
    }
  }

  function setMode(mode, navigate) {
    audienceMode = mode;
    document.documentElement.setAttribute('data-mode', mode);
    document.querySelectorAll('.mode-btn[data-mode]').forEach(b =>
      b.classList.toggle('on', b.dataset.mode === mode));
    const banner = document.getElementById('audience-banner-txt');
    if (banner) {
      banner.innerHTML = mode === 'beginner'
        ? '<b>Initiation Mode:</b> Guided intuition, puzzles &amp; progressive animations enabled.'
        : '<b>Research Mode:</b> Direct access to Nov 2026 certificates, Lean 4 audits &amp; animated proofs.';
    }
    if (navigate) {
      if (mode === 'beginner' && !['learn', 'cube'].includes(activeTab)) switchTab('learn');
      if (mode === 'research' && activeTab === 'learn') switchTab('proofs');
    }
  }

  function mountStudio(tab) {
    if (mounted.has(tab)) return;
    const sec = document.getElementById('studio-' + tab);
    if (!sec) return;
    mounted.add(tab);
    if (tab === 'learn' && window.StudioLearn) StudioLearn.render(sec);
    else if (tab === 'cube' && window.StudioCube) StudioCube.render(sec);
    else if (tab === 'simplex' && window.StudioSimplex) StudioSimplex.render(sec);
    else if (tab === 'proofs' && window.StudioProofs) StudioProofs.render(sec);
    else if (tab === 'graphs' && window.StudioGraphs) StudioGraphs.render(sec);
    else if (tab === 'records' && window.StudioRecords) StudioRecords.render(sec);
  }

  function switchTab(tab) {
    if (!TABS.includes(tab)) return;
    activeTab = tab;
    mountStudio(tab);
    document.querySelectorAll('.studio-view').forEach(s =>
      s.classList.toggle('active', s.id === 'studio-' + tab));
    document.querySelectorAll('.nav-tab[data-tab]').forEach(b =>
      b.classList.toggle('active', b.dataset.tab === tab));
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#' + tab);
      }
    } catch (_) {}
    // Trigger resize so canvases fit freshly revealed containers
    window.dispatchEvent(new Event('resize'));
  }

  document.addEventListener('DOMContentLoaded', init);
  return { switchTab, setMode };
})();
