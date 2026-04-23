/**
 * WSS（wss://）浏览器端应用案例 — 可直接复制片段到业务中按需裁剪
 *
 * 说明：
 * - 生产环境务必使用 wss，避免明文 ws 被窃听或篡改
 * - 鉴权常见做法：① URL 查询参数短期 token ② 连接成功后第一条消息带 JWT ③ 先用 HTTPS 换临时票据再连 wss
 * - 浏览器 WebSocket API 不暴露原生 Ping 帧，心跳一般在应用层发 JSON/Text
 */

// =============================================================================
// 案例一：最小可用 — 连接公共回声服务（仅本地学习/联调）
// =============================================================================

function demoEcho(url = "wss://echo.websocket.org") {
  const ws = new WebSocket(url);

  ws.onopen = () => {
    ws.send("hello wss");
  };

  ws.onmessage = (ev) => {
    console.log("[echo]", ev.data);
  };

  ws.onerror = () => {
    console.warn("连接或传输出错（具体原因看 onclose 的 code）");
  };

  ws.onclose = (ev) => {
    console.log("已关闭", ev.code, ev.reason);
  };

  return ws;
}

// =============================================================================
// 案例二：JSON 业务协议 — type + payload，便于前后端约定
// =============================================================================

function createJsonProtocolSender(ws) {
  return function send(type, payload) {
    if (ws.readyState !== WebSocket.OPEN) {
      console.warn("未连接，丢弃消息:", type);
      return false;
    }
    ws.send(JSON.stringify({ type, payload, t: Date.now() }));
    return true;
  };
}

function attachJsonMessageHandler(ws, onPacket) {
  ws.onmessage = (ev) => {
    let data = ev.data;
    if (typeof data !== "string") return;
    try {
      const packet = JSON.parse(data);
      onPacket(packet);
    } catch {
      onPacket({ type: "raw", payload: data });
    }
  };
}

// 使用示例（伪代码）：
// const ws = new WebSocket('wss://api.example.com/ws');
// ws.onopen = () => {
//   const send = createJsonProtocolSender(ws);
//   send('auth', { token: '...' });
//   send('joinRoom', { roomId: 'r1' });
// };
// attachJsonMessageHandler(ws, (p) => { if (p.type === 'chat') show(p.payload); });

// =============================================================================
// 案例三：应用层心跳 — 防止反向代理/Nginx 因空闲断开；服务端应回 pong 或同类包
// =============================================================================

function createHeartbeat(ws, options = {}) {
  const intervalMs = options.intervalMs ?? 25000;
  const sendPing = options.sendPing ?? (() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "ping", t: Date.now() }));
    }
  });

  let timer = null;

  function start() {
    stop();
    timer = setInterval(sendPing, intervalMs);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  return { start, stop };
}

// =============================================================================
// 案例四：断线重连（指数退避）+ 页面隐藏时暂停 aggressive 重连
// =============================================================================

class WssReconnectClient {
  /**
   * @param {object} opts
   * @param {() => string} opts.urlFactory 每次重连重新取 URL（便于刷新 token）
   * @param {(ws: WebSocket) => void} [opts.onConnected]
   * @param {(ev: MessageEvent) => void} [opts.onMessage]
   * @param {(ev: CloseEvent) => void} [opts.onClosed]
   */
  constructor(opts) {
    this.urlFactory = opts.urlFactory;
    this.onConnected = opts.onConnected;
    this.onMessage = opts.onMessage;
    this.onClosed = opts.onClosed;

    this._ws = null;
    this._manualClose = false;
    this._retry = 0;
    this._retryTimer = null;

    this.maxRetries = opts.maxRetries ?? Infinity;
    this.baseDelayMs = opts.baseDelayMs ?? 1000;
    this.maxDelayMs = opts.maxDelayMs ?? 30000;

    this._onVisibility = () => {
      if (document.visibilityState === "visible" && !this._manualClose && (!this._ws || this._ws.readyState === WebSocket.CLOSED)) {
        this.connect();
      }
    };
    document.addEventListener("visibilitychange", this._onVisibility);
  }

  connect() {
    this._manualClose = false;
    this._clearRetryTimer();

    const url = this.urlFactory();
    const ws = new WebSocket(url);
    this._ws = ws;

    ws.onopen = () => {
      this._retry = 0;
      if (this.onConnected) this.onConnected(ws);
    };

    ws.onmessage = (ev) => {
      if (this.onMessage) this.onMessage(ev);
    };

    ws.onerror = () => {
      /* 具体信息有限，以 onclose 为准 */
    };

    ws.onclose = (ev) => {
      if (this.onClosed) this.onClosed(ev);
      if (this._manualClose) return;

      if (this._retry >= this.maxRetries) {
        console.warn("[WssReconnectClient] 已达最大重试次数");
        return;
      }

      const exp = Math.min(this.maxDelayMs, this.baseDelayMs * Math.pow(2, this._retry));
      const jitter = exp * (0.85 + Math.random() * 0.3);
      this._retry += 1;

      if (document.visibilityState === "hidden") {
        return;
      }

      this._retryTimer = setTimeout(() => this.connect(), jitter);
    };
  }

  send(data) {
    if (this._ws && this._ws.readyState === WebSocket.OPEN) {
      this._ws.send(data);
      return true;
    }
    return false;
  }

  disconnect(code, reason) {
    this._manualClose = true;
    this._clearRetryTimer();
    if (this._ws) {
      this._ws.close(code, reason);
      this._ws = null;
    }
  }

  destroy() {
    this.disconnect();
    document.removeEventListener("visibilitychange", this._onVisibility);
  }

  _clearRetryTimer() {
    if (this._retryTimer) {
      clearTimeout(this._retryTimer);
      this._retryTimer = null;
    }
  }
}

// =============================================================================
// 案例五：未连接时的发送队列 — 适合「发消息按钮」先于连接就绪
// =============================================================================

class WssWithQueue {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.queue = [];
  }

  connect() {
    this.ws = new WebSocket(this.url);
    this.ws.onopen = () => {
      while (this.queue.length && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(this.queue.shift());
      }
    };
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data);
    } else {
      this.queue.push(data);
    }
  }
}

// =============================================================================
// 案例六：协作编辑 / 聊天 — 序号与去重（示意）
// =============================================================================

function createOrderedHandler() {
  let lastSeq = -1;
  return function onServerMessage(packet) {
    if (packet.seq == null) return packet;
    if (packet.seq <= lastSeq) return null;
    lastSeq = packet.seq;
    return packet;
  };
}

// =============================================================================
// 导出（浏览器全局脚本可直接用；ES module 可自行改成 export）
// =============================================================================

if (typeof window !== "undefined") {
  window.WssCases = {
    demoEcho,
    createJsonProtocolSender,
    attachJsonMessageHandler,
    createHeartbeat,
    WssReconnectClient,
    WssWithQueue,
    createOrderedHandler,
  };
}
