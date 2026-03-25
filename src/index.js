/**
 * Chatsy - Embeddable AI Chat Widget
 * https://chatsy.ai
 *
 * @version {version}
 */

import { VERSION, IS_BROWSER, DEFAULTS } from './lib/constants.js';
import { deepMerge, log, logWarn } from './lib/utils.js';
import { createButton, updateButtonIcon, hideBadge } from './lib/button.js';
import { createIframe, syncMobileStyles, postToIframe } from './lib/iframe.js';
import { emit, onMessage } from './lib/events.js';

// Unique instance counter
let instanceCounter = 0;

class Chatsy {
  constructor(agentId, options = {}) {
    if (!agentId || typeof agentId !== 'string') {
      throw new Error('Chatsy: agentId is required as the first argument');
    }

    this._agentId = agentId;
    this._options = deepMerge(DEFAULTS, options);
    this._button_ = this._options.settings.button;
    this._instanceId = `chatsy-${++instanceCounter}`;

    // Auto-collect parent page context (NPM widget runs on customer's page)
    if (IS_BROWSER) {
      this._options.context = deepMerge({
        page: {
          url: window.location.href,
          referrer: document.referrer,
          title: document.title,
        },
      }, this._options.context);
    }
    this._isOpen = false;
    this._ready = false;
    this._messages = [];
    this._listeners = {};
    this._button = null;
    this._iframe = null;
    this._overlay = null;
    this._pendingSend = null;
    this._savedBodyStyles = null;
    this._savedHtmlStyles = null;
    this._savedScrollY = 0;

    log(`Initializing instance ${this._instanceId}`, { agentId, options: this._options });

    // Bind event helpers to this instance
    this._onMessage = onMessage.bind(null, this);
    this._emit = emit.bind(null, this);

    // Browser-only: listen for postMessages and create button
    if (IS_BROWSER) {
      window.addEventListener('message', this._onMessage);

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => createButton(this));
      } else {
        createButton(this);
      }
    } else {
      logWarn('Non-browser environment detected, skipping DOM setup');
    }
  }

  // Public API

  open() {
    if (this._isOpen) {
      return;
    }

    const isMobile = window.innerWidth <= 480;
    log('Opening chat', { isMobile, innerWidth: window.innerWidth, innerHeight: window.innerHeight });

    // Hide notification badge
    hideBadge(this);

    // Lazy-create iframe on first open
    if (!this._iframe) {
      createIframe(this);
    }

    // Re-sync mobile/desktop styles in case viewport changed since last open
    syncMobileStyles(this);

    this._isOpen = true;
    this._iframe.style.display = 'block';
    this._overlay.style.display = 'block';

    log('Iframe styles after display:block', {
      opacity: this._iframe.style.opacity,
      transform: this._iframe.style.transform,
      width: this._iframe.style.width,
      height: this._iframe.style.height,
      top: this._iframe.style.top,
      bottom: this._iframe.style.bottom,
    });

    // Lock body scroll on mobile (same approach as Intercom)
    if (isMobile) {
      this._savedScrollY = window.scrollY;
      const html = document.documentElement;
      this._savedBodyStyles = {
        overflow: document.body.style.overflow,
        height: document.body.style.height,
        overscrollBehavior: document.body.style.overscrollBehavior,
      };
      this._savedHtmlStyles = {
        overflow: html.style.overflow,
        height: html.style.height,
      };
      Object.assign(document.body.style, {
        overflow: 'hidden',
        height: '0',
        overscrollBehavior: 'none',
      });
      Object.assign(html.style, {
        overflow: 'hidden',
        height: '0',
      });
    }

    // Animate in
    requestAnimationFrame(() => {
      this._iframe.style.opacity = '1';
      if (!isMobile) {
        this._iframe.style.transform = 'scale(1)';
      }
      this._overlay.style.opacity = '1';
      log('Animation frame fired', { opacity: this._iframe.style.opacity, transform: this._iframe.style.transform });
    });

    // Update button icon to close
    updateButtonIcon(this, true);

    // Notify iframe so it can focus input and scroll to bottom
    // Delay to ensure iframe is visible and can receive focus
    setTimeout(() => {
      postToIframe(this, 'chatsy:open', {});
      if (this._iframe) {
        this._iframe.focus();
      }
    }, 300);

    emit(this, 'open');
  }

  close() {
    if (!this._isOpen) {
      return;
    }

    log('Closing chat');
    this._isOpen = false;

    // Restore body scroll on mobile
    if (this._savedBodyStyles) {
      Object.assign(document.body.style, this._savedBodyStyles);
      Object.assign(document.documentElement.style, this._savedHtmlStyles);
      window.scrollTo(0, this._savedScrollY);
      this._savedBodyStyles = null;
      this._savedHtmlStyles = null;
    }

    // Animate out
    this._iframe.style.opacity = '0';
    if (window.innerWidth > 480) {
      this._iframe.style.transform = 'scale(0)';
    }
    this._overlay.style.opacity = '0';

    setTimeout(() => {
      if (!this._isOpen && this._iframe) {
        this._iframe.style.display = 'none';
        this._overlay.style.display = 'none';
      }
    }, 250);

    // Update button icon to chat
    updateButtonIcon(this, false);

    // Notify iframe
    postToIframe(this, 'chatsy:close', {});

    emit(this, 'close');
  }

  toggle() {
    if (this._isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  setUser(user) {
    this._options.user = user || {};

    // If iframe is ready, push the update immediately
    if (this._ready) {
      postToIframe(this, 'chatsy:update', { user: this._options.user });
    }
  }

  send(message) {
    if (!message || typeof message !== 'string') {
      return;
    }

    // Open if not already
    if (!this._isOpen) {
      this.open();
    }

    // If iframe is ready, send now; otherwise queue
    if (this._ready) {
      log('Sending message to iframe:', message);
      postToIframe(this, 'chatsy:send', { message });
    } else {
      log('Iframe not ready, queuing message:', message);
      this._pendingSend = message;
    }
  }

  getMessages() {
    return [...this._messages];
  }

  on(event, callback) {
    if (!this._listeners[event]) {
      this._listeners[event] = [];
    }
    this._listeners[event].push(callback);
    return this;
  }

  destroy() {
    log(`Destroying instance ${this._instanceId}`);

    // Restore body scroll if open on mobile
    if (this._savedBodyStyles) {
      Object.assign(document.body.style, this._savedBodyStyles);
      Object.assign(document.documentElement.style, this._savedHtmlStyles);
      window.scrollTo(0, this._savedScrollY);
      this._savedBodyStyles = null;
      this._savedHtmlStyles = null;
    }

    if (IS_BROWSER) {
      window.removeEventListener('message', this._onMessage);
    }

    if (this._button) {
      this._button.remove();
    }
    if (this._iframe) {
      this._iframe.remove();
    }
    if (this._overlay) {
      this._overlay.remove();
    }

    this._button = null;
    this._iframe = null;
    this._overlay = null;
    this._listeners = {};
    this._messages = [];
  }
}

// Static version
Chatsy.version = VERSION;

// Track auto-initialized instances
Chatsy._instances = [];

// Auto-init from script tags (for CDN/UMD usage)
function autoInit() {
  const scripts = document.querySelectorAll('script[data-agent-id]');
  log(`Auto-init: found ${scripts.length} script tag(s) with data-agent-id`);

  scripts.forEach((script) => {
    const agentId = script.getAttribute('data-agent-id');
    if (!agentId) {
      return;
    }

    const instance = new Chatsy(agentId, {
      settings: {
        button: {
          backgroundColor: script.getAttribute('data-button-background-color') || undefined,
          textColor: script.getAttribute('data-button-text-color') || undefined,
          position: script.getAttribute('data-button-position') || undefined,
          type: script.getAttribute('data-button-type') || undefined,
          icon: script.getAttribute('data-button-icon') || undefined,
        },
      },
    });

    Chatsy._instances.push(instance);
  });
}

// Browser environment
if (typeof window !== 'undefined') {
  window.Chatsy = Chatsy;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
}

export default Chatsy;
export { Chatsy };
