(() => {
  'use strict';

  const PROXY_URL = 'https://autumn-bird-37fc.panarodrigo2000.workers.dev/?target=';

  const EYE_IMG_URL =
    'https://png.pngtree.com/png-vector/20190215/ourmid/pngtree-vector-eye-icon-png-image_515473.jpg';

  const POLL_MS = 3000;
  const OVERLAY_ID = 'imt-user-prompt-overlay';
  const EYE_ID = 'imt-being-viewed-eye';
  const STORAGE_KEY = 'imt_monitor_user';

  let timerId = null;

  function buildTargetUrl(email) {
    const clean = email.trim();
    const atIndex = clean.indexOf('@');

    if (atIndex < 1) return null;

    const domain = clean.slice(atIndex + 1).trim();
    const sub = domain.split('.')[0]?.replace(/[^a-zA-Z0-9-]/g, '');

    if (!sub) return null;

    return `https://${sub}.imtlazarus.com/lazarus/api/chrome-control/index.php?user=${encodeURIComponent(clean)}`;
  }

  function setEyeVisible(visible) {
    let badge = document.getElementById(EYE_ID);

    if (!visible) {
      if (badge) badge.remove();
      return;
    }

    if (badge) return;

    badge = document.createElement('div');
    badge.id = EYE_ID;

    Object.assign(badge.style, {
      position: 'fixed',
      bottom: '16px',
      right: '16px',
      zIndex: '2147483647',
      width: '44px',
      height: '44px',
      padding: '6px',
      borderRadius: '14px',
      background: 'rgba(255,255,255,0.82)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.9)',
      boxShadow: '0 8px 24px rgba(15,23,42,0.14)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    });

    const img = document.createElement('img');
    img.src = EYE_IMG_URL;
    img.alt = 'Siendo visto';

    Object.assign(img.style, {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      mixBlendMode: 'multiply',
      display: 'block',
    });

    badge.appendChild(img);
    document.body.appendChild(badge);
  }

  async function requestControlStatus(targetUrl, user) {
    const formData = new FormData();

    formData.append('userAgent', navigator.userAgent);
    formData.append('navegador', 'chrome');

    const res = await fetch(PROXY_URL + encodeURIComponent(targetUrl), {
      method: 'POST',
      headers: {
        user,
        code: '----',
      },
      body: formData,
    });

    if (!res.ok) return null;

    const text = await res.text();

    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  }

  function startMonitor(user, targetUrl) {
    if (timerId) clearInterval(timerId);

    const check = async () => {
      try {
        const data = await requestControlStatus(targetUrl, user);

        const viewed =
          data &&
          (data.being_viewed === true ||
            String(data.being_viewed).toLowerCase() === 'true');

        setEyeVisible(Boolean(viewed));
      } catch {
        // Ignorar errores temporales de conexión.
      }
    };

    void check();
    timerId = setInterval(check, POLL_MS);
  }

  function openUserPopup() {
    const existing = document.getElementById(OVERLAY_ID);
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;

    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483647',
      background: 'rgba(15,23,42,0.45)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '16px',
    });

    const card = document.createElement('form');

    Object.assign(card.style, {
      width: '100%',
      maxWidth: '360px',
      background: '#ffffff',
      borderRadius: '14px',
      padding: '20px',
      boxShadow: '0 20px 45px rgba(15,23,42,0.22)',
      border: '1px solid #e2e8f0',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    });

    const title = document.createElement('div');
    title.textContent = 'Usuario';

    Object.assign(title.style, {
      fontSize: '15px',
      fontWeight: '700',
      color: '#0f172a',
    });

    const input = document.createElement('input');
    input.type = 'email';
    input.placeholder = 'usuario@colegio.com';
    input.value = '';
    input.required = true;

    Object.assign(input.style, {
      width: '100%',
      boxSizing: 'border-box',
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid #cbd5e1',
      fontSize: '13px',
      color: '#0f172a',
      outline: 'none',
    });

    const preview = document.createElement('div');

    Object.assign(preview.style, {
      fontSize: '11px',
      color: '#64748b',
      fontFamily: 'monospace',
      wordBreak: 'break-all',
    });

    const updatePreview = () => {
      const target = buildTargetUrl(input.value);

      preview.textContent = target
        ? `Destino: ${target}`
        : 'Ejemplo: usuario@colegio.com';
    };

    input.addEventListener('input', updatePreview);
    updatePreview();

    const actions = document.createElement('div');

    Object.assign(actions.style, {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '8px',
      marginTop: '4px',
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Cerrar';

    Object.assign(cancelBtn.style, {
      padding: '8px 14px',
      borderRadius: '8px',
      border: '1px solid #e2e8f0',
      background: '#ffffff',
      color: '#475569',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
    });

    cancelBtn.addEventListener('click', () => overlay.remove());

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.textContent = 'Iniciar';

    Object.assign(submitBtn.style, {
      padding: '8px 16px',
      borderRadius: '8px',
      border: 'none',
      background: '#0f172a',
      color: '#ffffff',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
    });

    card.addEventListener('submit', (e) => {
      e.preventDefault();

      const user = input.value.trim();
      const target = buildTargetUrl(user);

      if (!target) {
        preview.style.color = '#dc2626';
        preview.textContent = 'Introduce un correo válido.';
        return;
      }

      localStorage.setItem(STORAGE_KEY, user);

      overlay.remove();
      startMonitor(user, target);
    });

    actions.append(cancelBtn, submitBtn);
    card.append(title, input, preview, actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    input.focus();
  }

  function initialize() {
    const savedUser = localStorage.getItem(STORAGE_KEY);

    if (savedUser) {
      const target = buildTargetUrl(savedUser);

      if (target) {
        startMonitor(savedUser, target);
        return;
      }

      localStorage.removeItem(STORAGE_KEY);
    }

    openUserPopup();
  }

  if (document.body) {
    initialize();
  } else {
    window.addEventListener('DOMContentLoaded', initialize, {
      once: true,
    });
  }

})();
