import { ICONS, CLOSE_ICON } from './constants.js';
import { log } from './utils.js';

export function createButton(instance) {
  const btn_ = instance._button_;
  const isLeft = btn_.position === 'bottom-left';

  // Inject keyframes animation once
  if (!document.getElementById('chatsy-keyframes')) {
    const style = document.createElement('style');
    style.id = 'chatsy-keyframes';
    style.textContent = `
      @keyframes chatsy-bounce-in {
        0% { opacity: 0; transform: translateY(40px); }
        1% { opacity: 0; }
        40% { transform: translateY(-10px); }
        60% { transform: translateY(10px); }
        80% { opacity: 1; transform: translateY(-5px); }
        100% { transform: translateY(0); }
      }
      @keyframes chatsy-badge-in {
        0% { transform: scale(0); }
        50% { transform: scale(1.3); }
        70% { transform: scale(0.9); }
        100% { transform: scale(1); }
      }
      @keyframes chatsy-badge-pop {
        0%, 100% { transform: scale(1); }
        40% { transform: scale(1.4); }
        60% { transform: scale(0.9); }
      }
      @keyframes chatsy-badge-out {
        0% { transform: scale(1); opacity: 1; }
        100% { transform: scale(0); opacity: 0; }
      }
      .chatsy-btn::before {
        content: '';
        position: absolute;
        top: -10px;
        left: -10px;
        right: -10px;
        bottom: -10px;
      }
    `;
    document.head.appendChild(style);
  }

  // Button
  const btn = document.createElement('div');
  btn.className = 'chatsy-btn';
  btn.setAttribute('data-chatsy-id', instance._instanceId);
  btn.setAttribute('role', 'button');
  btn.setAttribute('aria-label', 'Open chat');
  btn.setAttribute('tabindex', '0');

  Object.assign(btn.style, {
    position: 'fixed',
    overflow: 'visible',
    bottom: '20px',
    [isLeft ? 'left' : 'right']: '20px',
    width: '60px',
    height: '60px',
    borderRadius: btn_.type === 'round' ? '50%' : '12px',
    backgroundColor: btn_.backgroundColor,
    color: btn_.textColor,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.16)',
    zIndex: '2147483646',
    transition: 'transform 167ms cubic-bezier(0.33, 0, 0, 1)',
    transformOrigin: 'center center',
    animation: 'chatsy-bounce-in 1.5s cubic-bezier(0.4, 0.1, 0.2, 1)',
  });

  btn.innerHTML = chatIcon(btn_);

  // Hover: scale up
  btn.addEventListener('mouseenter', () => {
    btn.style.transition = 'transform 250ms cubic-bezier(0.33, 0, 0, 1)';
    btn.style.transform = 'scale(1.1)';
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transition = 'transform 167ms cubic-bezier(0.33, 0, 0, 1)';
    btn.style.transform = 'scale(1)';
  });

  // Click: scale down
  btn.addEventListener('mousedown', () => {
    btn.style.transition = 'transform 134ms cubic-bezier(0.45, 0, 0.2, 1)';
    btn.style.transform = 'scale(0.85)';
  });
  btn.addEventListener('mouseup', () => {
    btn.style.transition = 'transform 250ms cubic-bezier(0.33, 0, 0, 1)';
    btn.style.transform = 'scale(1.1)';
  });

  // Click
  btn.addEventListener('click', () => instance.toggle());

  // Keyboard support
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      instance.toggle();
    }
  });

  // Notification badge
  const badge = document.createElement('div');
  Object.assign(badge.style, {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    backgroundColor: '#EF4444',
    color: '#FFFFFF',
    fontSize: '12px',
    fontWeight: '700',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: '1',
    border: '2px solid #FFFFFF',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    transform: 'scale(0)',
    pointerEvents: 'none',
  });
  badge.textContent = '1';
  btn.appendChild(badge);
  instance._badge = badge;

  // Animate badge in after button entrance finishes
  setTimeout(() => {
    if (instance._badge && !instance._isOpen) {
      badge.style.animation = 'chatsy-badge-in 400ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards';

      // Periodic pop to draw attention
      instance._badgeInterval = setInterval(() => {
        if (!instance._badge) {
          clearInterval(instance._badgeInterval);
          return;
        }
        badge.style.animation = 'none';
        badge.offsetHeight; // force reflow
        badge.style.animation = 'chatsy-badge-pop 400ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards';
      }, 10000);
    }
  }, 2000);

  document.body.appendChild(btn);
  instance._button = btn;
  log('Button created', { position: btn_.position, type: btn_.type, icon: btn_.icon });
}

export function hideBadge(instance) {
  if (!instance._badge) {
    return;
  }
  clearInterval(instance._badgeInterval);
  instance._badge.style.animation = 'chatsy-badge-out 200ms ease-in forwards';
  const badge = instance._badge;
  instance._badge = null;
  setTimeout(() => badge.remove(), 200);
}

export function updateButtonIcon(instance, isClose) {
  if (!instance._button) {
    return;
  }
  const btn_ = instance._button_;
  instance._button.innerHTML = isClose ? closeIcon(btn_) : chatIcon(btn_);
  instance._button.setAttribute('aria-label', isClose ? 'Close chat' : 'Open chat');
}

export function chatIcon(btn_) {
  const iconFn = ICONS[btn_.icon] || ICONS.default;
  return iconFn(btn_.textColor);
}

export function closeIcon(btn_) {
  return CLOSE_ICON(btn_.textColor);
}
