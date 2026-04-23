# 04-WebSocket 与 SSE

二者都用于**突破「一次请求一次响应」**的交互模式：  
- **SSE**（Server-Sent Events）：基于 **HTTP**，**服务端 → 客户端**单向推送。  
- **WebSocket**：独立协议，通常基于 **ws/wss**，**全双工**、低延迟双向通信。

## 一、SSE（Server-Sent Events）

### 是什么

浏览器通过 **`EventSource`** 连接到一个返回 **`text/event-stream`** 的 URL，服务器**持续**写入事件，客户端用事件监听接收。

### 特点

- 基于普通 HTTP，**穿透防火墙、代理**通常较友好。  
- **自动断线重连**（浏览器会按规范重试，具体行为可查当前文档）。  
- **单向**：客户端若需上行，仍用普通 `fetch`/表单等。  
- 文本为主；二进制需 Base64 等变通。

### 最小示例（客户端）

```js
const es = new EventSource('/api/stream');

es.onmessage = (e) => {
  console.log('默认 message 事件:', e.data);
};

es.addEventListener('notice', (e) => {
  console.log('自定义事件 notice:', e.data);
});

es.onerror = () => {
  // 连接异常；浏览器可能会自动重连
};

// 页面卸载时关闭
// es.close();
```

服务端需设置类似：`Content-Type: text/event-stream`，并按 SSE 格式写行（`data:`、`event:`、`id:` 等）。

### 典型场景

- 日志流、进度条、**大模型打字机输出**、股价/状态**单向**刷新。  
- 替代高频 **HTTP 轮询**（省请求数、更实时）。

---

## 二、WebSocket

### 是什么

客户端与服务端建立 **持久连接**，双方可随时发**帧**（文本或二进制），适合聊天、协同编辑、游戏、实时大屏等。

### 特点

- **全双工**，延迟通常低于轮询。  
- 需要服务端实现 **WebSocket** 协议（Node 可用 `ws` 等库）。  
- 连接 URL 形如 `wss://host/path`（生产应用 **wss**）。

### 最小示例（客户端）

```js
const ws = new WebSocket('wss://example.com/socket');

ws.onopen = () => {
  ws.send(JSON.stringify({ type: 'hello' }));
};

ws.onmessage = (ev) => {
  console.log('收到:', ev.data);
};

ws.onerror = () => {};
ws.onclose = () => {};

// ws.close();
```

### 典型场景

- 即时通讯、在线协作、实时对战、服务端主动下行且客户端频繁上行。  
- 需**自定义心跳**、重连策略、鉴权（首包 token 或连接前 HTTP 换票）时，要在业务层设计。

---

## 三、SSE 与 WebSocket 对比

| 对比项 | SSE | WebSocket |
|--------|-----|-----------|
| 方向 | 主要是服务端 → 客户端 | 双向 |
| 传输 | HTTP，文本事件流 | 独立协议，文本/二进制 |
| 实现复杂度 | 相对低（HTTP 基础设施） | 需专门 WS 服务与运维 |
| 自动重连 | 浏览器内置倾向 | 通常自实现 |
| 代理/兼容 | HTTP 友好 | 部分网络环境需排查 |

---

## 四、与 fetch、CORS 的关系

- **SSE**：仍走 HTTP，跨域与 **CORS** 规则类似（含 `EventSource` 的跨域与凭证行为，以规范为准）。  
- **WebSocket**：握手为 HTTP **Upgrade**，跨域策略与 **Origin** 校验由服务端在握手阶段处理，与 `fetch` 的 CORS 模型**不完全相同**，但同样需要服务端正确配置。  

日常 **REST 调用**仍用 [03-fetch](./03-fetch.md)；实时能力按上表在 **SSE / WebSocket** 间选型，见 [05-请求与实时方案选型](./05-请求与实时方案选型.md)。

---

## 五、WSS 详细应用案例（代码）

浏览器端 **`wss://`** 常见写法已整理为可复用片段，见：

- [wss应用案例.js](./wss应用案例.js)：JSON 协议、心跳、指数退避重连、发送队列、协作序号示意等  
- [wss-demo.html](./wss-demo.html)：连接公共回声服务的小演示（需联网）
