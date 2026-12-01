export function initEndScreens(state) {
  document.getElementById('start-button')?.addEventListener('click', () => {
    state.mode = 'play';
    state.uiDirty = true;
    state.journalDirty = true;
  });
  document.getElementById('restart-button')?.addEventListener('click', () => {
    window.location.href = window.location.pathname;
  });
}
