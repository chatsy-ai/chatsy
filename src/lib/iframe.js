import { API_URL, VERSION } from './constants.js';
import { log } from './utils.js';

export function createIframe(instance) {
  // Overlay
  const overlay = document.createElement('div');
  overlay.id = instance._instanceId + '-overlay';
  Object.assign(overlay.style, {
    position: 'fixed',
    zIndex: '2147483646',
    display: 'none',
    opacity: '0',
    transition: 'opacity 0.25s ease',
    touchAction: 'none',
  });
  overlay.addEventListener('click', () => instance.close());
  document.body.appendChild(overlay);
  instance._overlay = overlay;

  // Iframe
  const baseUrl = instance._options._embedUrl || API_URL;
  const url = new URL('/chat/embed', baseUrl);
  url.searchParams.set('agentId', instance._agentId);
  url.searchParams.set('version', VERSION);
  url.searchParams.set('settings', JSON.stringify(instance._options.settings));
  url.searchParams.set('user', JSON.stringify(instance._options.user));
  url.searchParams.set('context', JSON.stringify(instance._options.context));

  const iframe = document.createElement('iframe');
  iframe.id = instance._instanceId + '-iframe';
  iframe.src = url.toString();
  iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
  iframe.setAttribute('allow', 'clipboard-write');

  Object.assign(iframe.style, {
    position: 'fixed',
    border: 'none',
    zIndex: '2147483647',
    display: 'none',
    opacity: '0',
    overflow: 'hidden',
  });

  document.body.appendChild(iframe);
  instance._iframe = iframe;

  // Apply initial styles based on current viewport
  syncMobileStyles(instance);

  log('Iframe created', { src: iframe.src });
}

// Re-apply mobile/desktop styles based on current viewport width.
// Called on every open() so resizing between opens works correctly.
export function syncMobileStyles(instance) {
  const isMobile = window.innerWidth <= 480;
  const isLeft = instance._button_.position === 'bottom-left';
  const iframe = instance._iframe;
  const overlay = instance._overlay;

  if (!iframe || !overlay) {
    return;
  }

  log('Syncing styles', { isMobile, innerWidth: window.innerWidth });

  // Overlay styles
  Object.assign(overlay.style, {
    top: isMobile ? '-200%' : '0',
    left: isMobile ? '-200%' : '0',
    width: isMobile ? '500%' : '100%',
    height: isMobile ? '500%' : '100%',
    backgroundColor: isMobile ? '#0b0b1a' : 'rgba(0, 0, 0, 0.3)',
  });

  // Reset positional props that may be stale from the other mode
  iframe.style.top = '';
  iframe.style.bottom = '';
  iframe.style.left = '';
  iframe.style.right = '';
  iframe.style.width = '';
  iframe.style.height = '';

  if (isMobile) {
    Object.assign(iframe.style, {
      top: '0',
      bottom: '0',
      left: '0',
      right: '0',
      width: '100%',
      height: '100%',
      maxHeight: 'none',
      borderRadius: '0',
      boxShadow: 'none',
      transform: 'none',
      transition: 'opacity 200ms ease-out',
    });
  } else {
    Object.assign(iframe.style, {
      bottom: '84px',
      [isLeft ? 'left' : 'right']: '20px',
      width: '400px',
      height: `min(704px, calc(100% - 104px))`,
      maxHeight: '704px',
      borderRadius: '16px',
      boxShadow: '0 5px 40px rgba(0, 0, 0, 0.16)',
      transform: 'scale(0)',
      transformOrigin: `${isLeft ? 'left' : 'right'} bottom`,
      transition: 'transform 300ms cubic-bezier(0, 1.2, 1, 1), opacity 83ms ease-out',
    });
  }
}

export function postToIframe(instance, type, payload) {
  if (!instance._iframe || !instance._iframe.contentWindow) {
    return;
  }

  const targetOrigin = instance._options._embedUrl || API_URL;
  instance._iframe.contentWindow.postMessage(
    { type, instanceId: instance._instanceId, payload },
    targetOrigin,
  );
}
