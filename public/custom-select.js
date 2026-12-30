(function () {
  function enhance(select) {
    if (select.dataset.customized === '1' || select.closest('.cselect')) return;
    select.dataset.customized = '1';
    const wrap = document.createElement('div');
    wrap.className = 'cselect';
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    select.classList.add('cselect__native');
    select.tabIndex = -1;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cselect__button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', select.getAttribute('aria-label') || '');
    if (select.id) btn.id = `${select.id}-button`;
    btn.innerHTML = '<span class="cselect__value"></span><span class="cselect__chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>';

    const menu = document.createElement('ul');
    menu.className = 'cselect__menu';
    menu.setAttribute('role', 'listbox');
    if (select.id) {
      menu.id = `${select.id}-menu`;
      btn.setAttribute('aria-controls', menu.id);
    }
    menu.hidden = true;
    wrap.append(btn, menu);

    function sync() {
      const opt = select.options[select.selectedIndex];
      btn.querySelector('.cselect__value').textContent = opt ? opt.textContent : '';
      Array.from(menu.children).forEach((li) => {
        const selected = Number(li.dataset.index) === select.selectedIndex;
        li.classList.toggle('is-selected', selected);
        li.setAttribute('aria-selected', String(selected));
      });
    }

    function build() {
      menu.replaceChildren();
      Array.from(select.options).forEach((opt, index) => {
        const li = document.createElement('li');
        li.className = 'cselect__option';
        li.setAttribute('role', 'option');
        li.tabIndex = -1;
        li.dataset.index = String(index);
        li.innerHTML = `<span>${opt.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span><svg class="cselect__check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
        li.addEventListener('click', (event) => {
          event.stopPropagation();
          choose(index);
        });
        menu.appendChild(li);
      });
      sync();
    }

    function choose(index) {
      select.selectedIndex = index;
      sync();
      close();
      btn.focus();
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function position() {
      if (menu.hidden) return;
      const rect = btn.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        close();
        return;
      }
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const openAbove = spaceBelow < 150 && rect.top > 170;
      menu.style.position = 'fixed';
      menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8))}px`;
      menu.style.width = `${Math.min(rect.width, window.innerWidth - 16)}px`;
      menu.style.right = 'auto';
      menu.style.zIndex = '200';
      if (openAbove) {
        menu.style.top = 'auto';
        menu.style.bottom = `${window.innerHeight - rect.top + 6}px`;
        menu.style.maxHeight = `${Math.min(260, Math.max(120, rect.top - 16))}px`;
      } else {
        menu.style.bottom = 'auto';
        menu.style.top = `${rect.bottom + 6}px`;
        menu.style.maxHeight = `${Math.min(260, Math.max(120, spaceBelow))}px`;
      }
    }

    function open() {
      if (!menu.hidden) return;
      build();
      menu.hidden = false;
      position();
      btn.setAttribute('aria-expanded', 'true');
      wrap.classList.add('is-open');
      const current = menu.querySelector('.is-selected') || menu.firstElementChild;
      if (current) current.focus({ preventScroll: true });
    }

    function close() {
      if (menu.hidden) return;
      menu.hidden = true;
      menu.style.position = '';
      menu.style.left = '';
      menu.style.top = '';
      menu.style.bottom = '';
      menu.style.width = '';
      menu.style.right = '';
      menu.style.maxHeight = '';
      menu.style.zIndex = '';
      btn.setAttribute('aria-expanded', 'false');
      wrap.classList.remove('is-open');
    }

    btn.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (menu.hidden) open();
      else close();
    });

    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        open();
      } else if (event.key === 'Escape') {
        close();
      }
    });

    menu.addEventListener('keydown', (event) => {
      const items = Array.from(menu.children);
      const index = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const next = items[(index + step + items.length) % items.length];
        if (next) next.focus();
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        const target = items[event.key === 'Home' ? 0 : items.length - 1];
        if (target) target.focus();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (index >= 0) choose(index);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close();
        btn.focus();
      } else if (event.key === 'Tab') {
        close();
      }
    });

    document.addEventListener('click', (event) => {
      if (!wrap.contains(event.target)) close();
    });
    window.addEventListener(
      'scroll',
      (event) => {
        if (!menu.hidden && event.target !== menu && !menu.contains(event.target)) position();
      },
      true,
    );
    window.addEventListener('resize', position);

    if (select.id) {
      document.querySelectorAll(`label[for="${CSS.escape(select.id)}"]`).forEach((label) => {
        label.addEventListener('click', (event) => {
          event.preventDefault();
          open();
        });
      });
    }

    const observer = new MutationObserver(() => {
      sync();
      if (!menu.hidden) build();
    });
    observer.observe(select, { childList: true, subtree: true, attributes: true, attributeFilter: ['selected', 'value'] });

    try {
      const proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      if (proto && proto.get && proto.set) {
        Object.defineProperty(select, 'value', {
          configurable: true,
          get() {
            return proto.get.call(this);
          },
          set(value) {
            proto.set.call(this, value);
            sync();
          },
        });
      }
    } catch {
      // ignore
    }

    sync();
  }

  function enhanceAll(root = document) {
    root.querySelectorAll('select.ck-select, select.gk-select, select[data-custom]').forEach(enhance);
  }

  window.enhanceCustomSelects = enhanceAll;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => enhanceAll());
  else enhanceAll();
})();
