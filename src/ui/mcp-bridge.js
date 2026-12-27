/* Zero-dependency SEP-1865 MCP Apps JSON-RPC postMessage client bridge */
(function (global) {
  'use strict';

  const PROTOCOL_VERSION = '2026-01-26';

  function applyDocumentTheme(theme) {
    if (theme !== 'dark' && theme !== 'light') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
  }

  function applyHostStyleVariables(variables) {
    if (!variables || typeof variables !== 'object') return;
    const root = document.documentElement;
    for (const [key, value] of Object.entries(variables)) {
      if (!key) continue;
      const cssName = key.startsWith('--') ? key : '--' + key;
      if (value != null && value !== '') {
        root.style.setProperty(cssName, String(value));
      } else {
        root.style.removeProperty(cssName);
      }
    }
  }

  class McpAppClient {
    constructor(appInfo, capabilities = {}) {
      this._appInfo = appInfo || { name: 'mcp-app', version: '1.0.0' };
      this._capabilities = capabilities || {};
      this._hostCapabilities = {};
      this._hostContext = {};
      this._nextId = 1;
      this._pending = new Map();
      this._connected = false;
      this._boundOnMessage = this._onMessage.bind(this);

      // Handlers (register before calling connect())
      this.ontoolinput = null;
      this.ontoolresult = null;
      this.ontoolcancelled = null;
      this.onhostcontextchanged = null;
    }

    getHostCapabilities() {
      return this._hostCapabilities;
    }

    getHostContext() {
      return this._hostContext;
    }

    _post(payload) {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*');
      }
    }

    _onMessage(event) {
      // Only accept messages from the host parent frame
      if (window.parent && window.parent !== window && event.source !== window.parent) {
        return;
      }
      const msg = event.data;
      if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0') {
        return;
      }

      // Response to our outbound request
      if (!msg.method && msg.id !== undefined && this._pending.has(msg.id)) {
        const entry = this._pending.get(msg.id);
        this._pending.delete(msg.id);
        clearTimeout(entry.timer);
        if (msg.error) {
          const err = new Error(msg.error.message || 'MCP host RPC error');
          err.code = msg.error.code;
          err.data = msg.error.data;
          entry.reject(err);
        } else {
          entry.resolve(msg.result);
        }
        return;
      }

      // Incoming request from host (e.g., ping)
      if (msg.method && msg.id !== undefined && msg.id !== null) {
        if (msg.method === 'ping') {
          this._post({ jsonrpc: '2.0', id: msg.id, result: {} });
        } else if (msg.method === 'ui/resource-teardown') {
          this._post({ jsonrpc: '2.0', id: msg.id, result: {} });
        } else {
          this._post({
            jsonrpc: '2.0',
            id: msg.id,
            error: { code: -32601, message: 'Method not found: ' + msg.method },
          });
        }
        return;
      }

      // Incoming notification from host
      if (msg.method) {
        const params = msg.params && typeof msg.params === 'object' ? msg.params : {};
        if (msg.method === 'ui/notifications/tool-input') {
          if (typeof this.ontoolinput === 'function') this.ontoolinput(params);
        } else if (msg.method === 'ui/notifications/tool-result') {
          if (typeof this.ontoolresult === 'function') this.ontoolresult(params);
        } else if (msg.method === 'ui/notifications/tool-cancelled') {
          if (typeof this.ontoolcancelled === 'function') this.ontoolcancelled(params);
        } else if (msg.method === 'ui/notifications/host-context-changed') {
          this._mergeHostContext(params);
          if (typeof this.onhostcontextchanged === 'function') {
            this.onhostcontextchanged(this._hostContext);
          }
        }
      }
    }

    _mergeHostContext(patch) {
      if (!patch || typeof patch !== 'object') return;
      const prevStyles = this._hostContext.styles || {};
      const nextStyles = patch.styles || {};
      this._hostContext = {
        ...this._hostContext,
        ...patch,
        styles: {
          ...prevStyles,
          ...nextStyles,
          variables: {
            ...(prevStyles.variables || {}),
            ...(nextStyles.variables || {}),
          },
        },
      };
    }

    request(method, params = {}, timeoutMs = 30000) {
      const id = this._nextId++;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          this._pending.delete(id);
          const err = new Error('Request timed out: ' + method);
          err.code = -32001;
          reject(err);
        }, timeoutMs);
        this._pending.set(id, { resolve, reject, timer });
        this._post({ jsonrpc: '2.0', id, method, params });
      });
    }

    notify(method, params = {}) {
      this._post({ jsonrpc: '2.0', method, params });
    }

    async connect() {
      if (this._connected) return;
      window.addEventListener('message', this._boundOnMessage);
      const initResult = await this.request('ui/initialize', {
        protocolVersion: PROTOCOL_VERSION,
        appInfo: this._appInfo,
        appCapabilities: this._capabilities,
      }, 15000);
      this._hostCapabilities =
        initResult && typeof initResult.hostCapabilities === 'object' && initResult.hostCapabilities
          ? initResult.hostCapabilities
          : {};
      if (initResult && typeof initResult.hostContext === 'object' && initResult.hostContext) {
        this._mergeHostContext(initResult.hostContext);
      }
      this._connected = true;
      this.notify('ui/notifications/initialized', {});
      return initResult;
    }

    callServerTool(params, timeoutMs = 30000) {
      return this.request('tools/call', params, timeoutMs);
    }

    updateModelContext(params, timeoutMs = 15000) {
      return this.request('ui/update-model-context', params, timeoutMs);
    }

    sendMessage(params, timeoutMs = 15000) {
      return this.request('ui/message', params, timeoutMs);
    }

    openLink(params, timeoutMs = 10000) {
      return this.request('ui/open-link', params, timeoutMs);
    }

    disconnect() {
      window.removeEventListener('message', this._boundOnMessage);
      for (const [, entry] of this._pending) {
        clearTimeout(entry.timer);
        entry.reject(new Error('Disconnected'));
      }
      this._pending.clear();
      this._connected = false;
    }
  }

  global.QfMcp = {
    McpAppClient,
    applyDocumentTheme,
    applyHostStyleVariables,
  };
})(window);
