(() => {
'use strict';
const menu = document.querySelector('section[aria-label="Главное меню"]');
if (menu) {
  menu.classList.add('opening-menu');
  const box = menu.firstElementChild;
  const buttons = box.querySelectorAll('button');
  buttons[0].textContent = 'Продолжить';
  buttons[1].textContent = 'Новая игра';
  buttons[1].style.marginLeft = '';
  const ornament = document.createElement('div');
  ornament.className = 'opening-ornament';
  ornament.setAttribute('aria-hidden', 'true');
  ornament.textContent = '✦';
  box.prepend(ornament);
  const settings = document.createElement('details');
  settings.className = 'opening-settings';
  settings.innerHTML = '<summary>Настройки</summary><label><input type="checkbox" id="opening-instant"> Показывать текст сразу</label><label><input type="checkbox" id="opening-motion"> Уменьшить анимацию персонажа</label><p role="status"></p>';
  box.append(settings);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('animevaifu.settings.v1') || '{}') || {}; } catch (_) {}
  const instant = settings.querySelector('#opening-instant');
  const motion = settings.querySelector('#opening-motion');
  instant.checked = saved.instant === true;
  motion.checked = saved.reduceMotion === true;
  function apply() {
    window.AVWInstantText = instant.checked;
    document.documentElement.classList.toggle('opening-reduced-motion', motion.checked);
    try { localStorage.setItem('animevaifu.settings.v1', JSON.stringify({instant:instant.checked, reduceMotion:motion.checked})); settings.querySelector('[role="status"]').textContent = ''; }
    catch (_) { settings.querySelector('[role="status"]').textContent = 'Настройки действуют до закрытия страницы.'; }
  }
  instant.addEventListener('change', apply);
  motion.addEventListener('change', apply);
  apply();
}
const panel = document.getElementById('avw-prologue');
if (!panel) return;
const figure = document.createElement('div');
figure.className = 'vn-stranger';
figure.setAttribute('role', 'img');
figure.setAttribute('aria-label', 'Силуэт незнакомки в плаще');
figure.hidden = true;
panel.querySelector('.vn-title').after(figure);
const speaker = panel.querySelector('#vn-speaker');
const place = panel.querySelector('#vn-place');
const update = () => {
  const index = Number(panel.dataset.nodeIndex);
  figure.hidden = !(index >= 8 && index <= 45);
  figure.classList.toggle('speaking', speaker.textContent === 'Незнакомка');
};
new MutationObserver(update).observe(speaker, {childList:true,characterData:true,subtree:true});
new MutationObserver(update).observe(place, {childList:true,characterData:true,subtree:true});
update();
})();
