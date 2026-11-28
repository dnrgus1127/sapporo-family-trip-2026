document.addEventListener('DOMContentLoaded', () => {
  const toolbar = document.querySelector('.toolbar');
  if (!toolbar) return;
  const buttons = [...toolbar.querySelectorAll('button')];
  if (!buttons.length) return;

  const actions = document.createElement('details');
  actions.className = 'mobile-actions';
  actions.innerHTML = '<summary>편집·저장·인쇄 도구</summary><div class="mobile-actions-inner"></div>';
  toolbar.after(actions);
  const inner = actions.querySelector('.mobile-actions-inner');
  const media = window.matchMedia('(max-width: 780px)');

  function placeButtons() {
    if (media.matches) {
      buttons.forEach(button => inner.append(button));
    } else {
      buttons.forEach(button => toolbar.append(button));
      actions.open = false;
    }
  }
  placeButtons();
  media.addEventListener('change', placeButtons);
});
