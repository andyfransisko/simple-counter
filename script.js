document.addEventListener('DOMContentLoaded', () => {
  // ── State ──────────────────────────────────────────────────────────────────
  let counters = load();
  let menuTargetId = null;

  // ── DOM refs ───────────────────────────────────────────────────────────────
  const listEl        = document.getElementById('counter-list');
  const emptyEl       = document.getElementById('empty-state');
  const totalEl       = document.getElementById('total-count');
  const fab           = document.getElementById('fab-add');
  const overlay       = document.getElementById('modal-overlay');
  const modalTitle    = document.getElementById('modal-title');
  const form          = document.getElementById('counter-form');
  const nameInput     = document.getElementById('counter-name');
  const initialInput  = document.getElementById('counter-initial');
  const initialGroup  = document.getElementById('initial-value-group');
  const btnCancel     = document.getElementById('btn-cancel');
  const btnSave       = document.getElementById('btn-save');
  const contextMenu   = document.getElementById('context-menu');
  const menuRename    = document.getElementById('menu-rename');
  const menuDelete    = document.getElementById('menu-delete');

  // ── Persistence ────────────────────────────────────────────────────────────
  function load() {
    try {
      return JSON.parse(localStorage.getItem('tally-counters')) || [];
    } catch (_) {
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem('tally-counters', JSON.stringify(counters));
    } catch (_) {}
  }

  // ── Utilities ──────────────────────────────────────────────────────────────
  function uid() {
    return '_' + Math.random().toString(36).slice(2, 11);
  }

  function esc(text) {
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  function render() {
    // Remove all counter cards (not the empty state node)
    [...listEl.querySelectorAll('.counter-card')].forEach(el => el.remove());

    const total = counters.reduce((s, c) => s + c.value, 0);
    totalEl.textContent = total;

    if (counters.length === 0) {
      emptyEl.style.display = '';
      return;
    }

    emptyEl.style.display = 'none';

    counters.forEach(counter => {
      const card = document.createElement('div');
      card.className = 'counter-card';
      card.dataset.id = counter.id;

      card.innerHTML = `
        <div class="card-header">
          <span class="counter-name" title="${esc(counter.name)}">${esc(counter.name)}</span>
          <button class="menu-btn" data-id="${counter.id}" aria-label="Options for ${esc(counter.name)}" aria-haspopup="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
            </svg>
          </button>
        </div>
        <div class="card-body">
          <button class="control-btn decrement" data-id="${counter.id}" aria-label="Decrement ${esc(counter.name)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
          <div class="count-display" aria-live="polite" aria-atomic="true">${counter.value}</div>
          <button class="control-btn increment" data-id="${counter.id}" aria-label="Increment ${esc(counter.name)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </div>
        <div class="card-footer">
          <button class="reset-btn" data-id="${counter.id}" aria-label="Reset ${esc(counter.name)}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.42"/>
            </svg>
            Reset
          </button>
        </div>
      `;

      listEl.appendChild(card);
    });
  }

  // ── Counter mutations ──────────────────────────────────────────────────────
  function increment(id) {
    const c = counters.find(x => x.id === id);
    if (!c) return;
    c.value++;
    persist();
    updateCard(c);
  }

  function decrement(id) {
    const c = counters.find(x => x.id === id);
    if (!c) return;
    c.value--;
    persist();
    updateCard(c);
  }

  function resetCounter(id) {
    const c = counters.find(x => x.id === id);
    if (!c) return;
    c.value = c.initialValue;
    persist();
    updateCard(c);
  }

  // Fast partial update: only touch the value and total, skip full re-render
  function updateCard(counter) {
    const card = listEl.querySelector(`.counter-card[data-id="${counter.id}"]`);
    if (card) {
      card.querySelector('.count-display').textContent = counter.value;
    }
    const total = counters.reduce((s, c) => s + c.value, 0);
    totalEl.textContent = total;
  }

  // ── Event delegation on list ───────────────────────────────────────────────
  listEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-id]');
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.classList.contains('increment')) {
      increment(id);
    } else if (btn.classList.contains('decrement')) {
      decrement(id);
    } else if (btn.classList.contains('reset-btn')) {
      resetCounter(id);
    } else if (btn.classList.contains('menu-btn')) {
      e.stopPropagation();
      openContextMenu(e, id);
    }
  });

  // ── FAB / Modal ────────────────────────────────────────────────────────────
  fab.addEventListener('click', () => openModal('create'));

  btnCancel.addEventListener('click', closeModal);

  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!overlay.classList.contains('active')) return;
      closeModal();
    }
  });

  function openModal(mode, counterId) {
    form.dataset.mode = mode;
    form.dataset.id = counterId || '';
    initialGroup.style.display = mode === 'create' ? '' : 'none';

    if (mode === 'create') {
      modalTitle.textContent = 'New Counter';
      btnSave.textContent = 'Create';
      nameInput.value = '';
      initialInput.value = '0';
    } else {
      const c = counters.find(x => x.id === counterId);
      modalTitle.textContent = 'Rename Counter';
      btnSave.textContent = 'Save';
      nameInput.value = c ? c.name : '';
    }

    overlay.classList.add('active');
    setTimeout(() => nameInput.focus(), 80);
  }

  function closeModal() {
    overlay.classList.remove('active');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      return;
    }

    if (form.dataset.mode === 'create') {
      const initialValue = parseInt(initialInput.value, 10);
      const safeInitial = Number.isFinite(initialValue) ? initialValue : 0;
      counters.push({ id: uid(), name, value: safeInitial, initialValue: safeInitial });
      persist();
      render();
    } else {
      const c = counters.find(x => x.id === form.dataset.id);
      if (c) {
        c.name = name;
        persist();
        render();
      }
    }

    closeModal();
  });

  // ── Context menu ───────────────────────────────────────────────────────────
  function openContextMenu(e, id) {
    menuTargetId = id;

    const btn = e.target.closest('button');
    const rect = btn.getBoundingClientRect();
    const menuW = 160;
    const menuH = 90;

    let left = rect.right - menuW;
    let top  = rect.bottom + 6;

    if (left < 8) left = 8;
    if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8;
    if (top + menuH > window.innerHeight - 8) top = rect.top - menuH - 6;

    contextMenu.style.left = `${left}px`;
    contextMenu.style.top  = `${top}px`;
    contextMenu.hidden = false;
    menuRename.focus();
  }

  function closeContextMenu() {
    contextMenu.hidden = true;
    menuTargetId = null;
  }

  document.addEventListener('click', e => {
    if (!contextMenu.hidden && !contextMenu.contains(e.target)) {
      closeContextMenu();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !contextMenu.hidden) closeContextMenu();
  });

  menuRename.addEventListener('click', () => {
    const id = menuTargetId;
    closeContextMenu();
    openModal('edit', id);
  });

  menuDelete.addEventListener('click', () => {
    const c = counters.find(x => x.id === menuTargetId);
    if (!c) { closeContextMenu(); return; }
    if (confirm(`Delete "${c.name}"?`)) {
      counters = counters.filter(x => x.id !== menuTargetId);
      persist();
      render();
    }
    closeContextMenu();
  });

  // ── Boot ───────────────────────────────────────────────────────────────────
  render();
});
