// Recursos de acessibilidade compartilhados entre as páginas:
// tamanho da fonte, alto contraste, Libras e a chave do modo de comparação.
// As preferências ficam salvas no navegador para valer da intro até o banco.
(() => {
  const root = document.documentElement;
  const FONT_SIZES = [100, 112.5, 125, 150, 175, 200];
  const MODES = ['acessivel', 'nao-acessivel'];

  const store = {
    get(key) {
      try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch { /* armazenamento indisponível */ }
    },
  };

  // ?modo=nao-acessivel ou ?modo=acessivel prepara a sessão de gravação.
  const urlMode = new URLSearchParams(location.search).get('modo');
  if (MODES.includes(urlMode)) store.set('claro:modo', urlMode);

  const clampFont = index => Math.max(0, Math.min(FONT_SIZES.length - 1, Number.isInteger(index) ? index : 0));
  let mode = store.get('claro:modo') === 'nao-acessivel' ? 'nao-acessivel' : 'acessivel';
  let fontIndex = clampFont(Number(store.get('claro:fonte')));
  let contrast = store.get('claro:contraste') === '1';

  const byId = id => document.getElementById(id);
  const smaller = byId('font-smaller');
  const larger = byId('font-larger');
  const contrastButton = byId('contrast');
  const fontStatus = byId('font-status');
  const libras = byId('libras');
  const settingsToggle = byId('settings-toggle');
  const settingsPanel = byId('settings-panel');
  const modeSwitch = byId('mode-switch');
  const modeState = byId('mode-state');
  const reset = byId('reset-sim');
  const resetStatus = byId('reset-status');

  function apply() {
    const accessible = mode === 'acessivel';
    root.dataset.mode = mode;
    root.style.fontSize = accessible ? `${FONT_SIZES[fontIndex]}%` : '';
    root.classList.toggle('high-contrast', accessible && contrast);

    smaller?.setAttribute('aria-disabled', String(fontIndex === 0));
    larger?.setAttribute('aria-disabled', String(fontIndex === FONT_SIZES.length - 1));
    contrastButton?.setAttribute('aria-pressed', String(contrast));
    modeSwitch?.setAttribute('aria-checked', String(accessible));
    if (modeState) modeState.textContent = accessible ? 'Ligados' : 'Desligados';
  }

  function setFont(nextIndex) {
    fontIndex = clampFont(nextIndex);
    store.set('claro:fonte', String(fontIndex));
    apply();
    if (fontStatus) {
      const size = FONT_SIZES[fontIndex].toLocaleString('pt-BR');
      const edge = fontIndex === 0 ? ' (mínimo)' : fontIndex === FONT_SIZES.length - 1 ? ' (máximo)' : '';
      fontStatus.textContent = `Tamanho da fonte: ${size}%${edge}`;
    }
  }

  smaller?.addEventListener('click', () => setFont(fontIndex - 1));
  larger?.addEventListener('click', () => setFont(fontIndex + 1));

  contrastButton?.addEventListener('click', () => {
    contrast = !contrast;
    store.set('claro:contraste', contrast ? '1' : '0');
    apply();
  });

  // Abre o tradutor do VLibras. Sem conexão, leva ao site oficial.
  libras?.addEventListener('click', () => {
    const widgetButton = document.getElementById('vlibras-access-wrapper')?.shadowRoot?.getElementById('vlibras-button');
    if (widgetButton) widgetButton.click();
    else window.open('https://www.vlibras.gov.br/', '_blank', 'noopener');
  });

  function closeSettings() {
    settingsPanel.hidden = true;
    settingsToggle.setAttribute('aria-expanded', 'false');
  }

  settingsToggle?.addEventListener('click', () => {
    const open = settingsPanel.hidden;
    settingsPanel.hidden = !open;
    settingsToggle.setAttribute('aria-expanded', String(open));
    if (resetStatus) resetStatus.textContent = '';
  });

  settingsPanel?.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeSettings();
    settingsToggle.focus();
  });

  modeSwitch?.addEventListener('click', () => {
    mode = mode === 'acessivel' ? 'nao-acessivel' : 'acessivel';
    store.set('claro:modo', mode);
    apply();
    document.dispatchEvent(new CustomEvent('claro:modechange', { detail: { mode } }));
  });

  reset?.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('claro:reset'));
    if (resetStatus) resetStatus.textContent = 'Simulação reiniciada. A fatura voltou a ficar em aberto.';
  });

  apply();
  if (fontStatus) fontStatus.textContent = `Tamanho da fonte: ${FONT_SIZES[fontIndex].toLocaleString('pt-BR')}%`;

  window.ClaroA11y = {
    get mode() { return mode; },
    get accessible() { return mode === 'acessivel'; },
  };
})();
