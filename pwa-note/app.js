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

// Задание 4. Загрузка двоичного модуля и вызов его экспорта
async function loadSquare() {
  const response = await fetch('./function.wasm');
  if (!response.ok) throw new Error('Модуль недоступен');
  const bytes = await response.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes);
  byId('square').disabled = false;
  byId('calc').addEventListener('submit', event => {
    event.preventDefault();
    const x = byId('number').valueAsNumber;
    byId('result').textContent = x + '² = ' + instance.exports.square(x);
  });
}

loadSquare().catch(() => {
  byId('result').textContent = 'Не удалось загрузить функцию';
});
