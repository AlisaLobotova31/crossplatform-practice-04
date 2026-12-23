const byId = id => document.getElementById(id);
const note = byId('note');
const draft = byId('draft');

try {
  note.value = localStorage.getItem('note') || '';
  if (note.value) draft.textContent = 'Черновик восстановлен';
} catch {
  draft.textContent = 'Хранилище недоступно';
}

note.addEventListener('input', () => {
  try {
    localStorage.setItem('note', note.value);
    draft.textContent = 'Черновик сохранен';
  } catch {
    draft.textContent = 'Не удалось сохранить черновик';
  }
});

function showNetwork() {
  byId('network').textContent = navigator.onLine ? 'В сети' : 'Без сети';
  byId('network').classList.toggle('offline', !navigator.onLine);
}
window.addEventListener('online', showNetwork);
window.addEventListener('offline', showNetwork);
showNetwork();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js')
    .catch(() => { byId('network').textContent = 'Офлайн-режим недоступен'; });
}
