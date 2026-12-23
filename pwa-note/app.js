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

// Вариант 6. Одна отдельная копия заметки в IndexedDB
const save = byId('save');
const copy = byId('copy');
const dbStatus = byId('dbStatus');
const request = indexedDB.open('notes-db', 1);

request.onupgradeneeded = () => {
  request.result.createObjectStore('notes');
};
request.onerror = () => { dbStatus.textContent = 'База недоступна'; };

request.onsuccess = () => {
  const db = request.result;
  function readCopy() {
    const tx = db.transaction('notes', 'readonly');
    const read = tx.objectStore('notes').get(1);
    read.onsuccess = () => {
      copy.textContent = read.result || '';
      copy.hidden = !read.result;
      dbStatus.textContent = read.result
        ? 'Копия из IndexedDB' : 'Копии пока нет';
      save.disabled = false;
    };
    read.onerror = () => { dbStatus.textContent = 'Ошибка чтения'; };
  }
  readCopy();

  save.addEventListener('click', () => {
    if (!note.value.trim()) {
      dbStatus.textContent = 'Сначала введите текст';
      note.focus();
      return;
    }
    save.disabled = true;
    const tx = db.transaction('notes', 'readwrite');
    tx.objectStore('notes').put(note.value, 1);
    tx.oncomplete = readCopy;
    tx.onabort = () => {
      save.disabled = false;
      dbStatus.textContent = 'Ошибка записи';
    };
  });
};
