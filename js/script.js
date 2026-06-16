
const body = document.body;
const themeBtn = document.getElementById('themeBtn');
const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'light') body.classList.add('light');
if (themeBtn) {
  themeBtn.textContent = body.classList.contains('light') ? '☀️' : '🌙';
  themeBtn.addEventListener('click', () => {
    body.classList.toggle('light');
    localStorage.setItem('theme', body.classList.contains('light') ? 'light' : 'dark');
    themeBtn.textContent = body.classList.contains('light') ? '☀️' : '🌙';
  });
}

document.querySelectorAll('[data-modal="open"]').forEach(card => {
  card.addEventListener('click', () => {
    const modal = document.getElementById('modal');
    const modalImg = document.getElementById('modalImg');
    if (!modal || !modalImg) return;
    modalImg.src = card.dataset.src || '';
    modal.style.display = 'grid';
  });
});

const modal = document.getElementById('modal');
if (modal) {
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.id === 'modalImg') {
      modal.style.display = 'none';
    }
  });
}

const tabs = document.querySelectorAll('[data-tab]');
const panels = document.querySelectorAll('[data-panel]');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    tabs.forEach(t => t.classList.toggle('active', t === tab));
    panels.forEach(panel => panel.classList.toggle('active', panel.dataset.panel === target));
  });
});

const obsForm = document.getElementById('obsForm');
const savedList = document.getElementById('savedList');
const countEl = document.getElementById('obsCount');

function getObservations() {
  try {
    return JSON.parse(localStorage.getItem('observations') || '[]');
  } catch {
    return [];
  }
}

function saveObservations(list) {
  localStorage.setItem('observations', JSON.stringify(list));
}

function renderObservations() {
  if (!savedList || !countEl) return;
  const list = getObservations();
  countEl.textContent = list.length;
  savedList.innerHTML = list.length ? '' : '<div class="saved-item">Brak zapisanych obserwacji. Dodaj pierwszą notatkę.</div>';
  list.slice().reverse().forEach((item, reverseIndex) => {
    const index = list.length - 1 - reverseIndex;
    const div = document.createElement('div');
    div.className = 'saved-item';
    div.innerHTML = `
      <div class="top">
        <strong>${item.name}</strong>
        <small>${item.date}</small>
      </div>
      <div><strong>${item.object}</strong> · ${item.category}</div>
      <p>${item.note}</p>
      <div class="saved-actions">
        <button class="mini-btn" data-remove="${index}">Usuń</button>
      </div>
    `;
    savedList.appendChild(div);
  });

  savedList.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', () => {
      const list = getObservations();
      list.splice(Number(btn.dataset.remove), 1);
      saveObservations(list);
      renderObservations();
    });
  });
}

if (obsForm) {
  renderObservations();
  obsForm.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(obsForm);
    const item = {
      name: (fd.get('name') || '').toString().trim(),
      object: (fd.get('object') || '').toString().trim(),
      category: (fd.get('category') || '').toString().trim(),
      note: (fd.get('note') || '').toString().trim(),
      date: new Date().toLocaleDateString('pl-PL')
    };
    if (!item.name || !item.object || !item.note) return;
    const list = getObservations();
    list.push(item);
    saveObservations(list);
    obsForm.reset();
    renderObservations();
  });
}
