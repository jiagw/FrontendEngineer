# 01-Cookie

## 特点

- 每条约 4KB，数量和总大小受浏览器限制。
- 同域请求时会自动带上（可能增加请求体积）。
- 可设置 `Expires/Max-Age` 控制过期。
- 可设置安全属性：`HttpOnly`、`Secure`、`SameSite`。

## 常用属性

- `HttpOnly`：JS 无法读取，防 XSS 窃取（推荐给会话 Cookie）。
- `Secure`：仅 HTTPS 传输。
- `SameSite`：
  - `Strict`：最严格，几乎不允许跨站携带。
  - `Lax`：相对平衡，现代浏览器常默认此值。
  - `None`：允许跨站，但必须同时 `Secure`。

## 前端操作（注意：不能读 HttpOnly）

```js
// 写 Cookie
document.cookie = "theme=dark; Max-Age=3600; Path=/; SameSite=Lax";

// 读 Cookie（仅能读非 HttpOnly）
const cookies = document.cookie; // "a=1; b=2"

// 删 Cookie（设置过去时间）
document.cookie = "theme=; Max-Age=0; Path=/";
```

## 核心认知

- 鉴权令牌更建议放 `HttpOnly Cookie`（防止被 JS 直接窃取）。
- 如果把敏感 token 放 `localStorage`，一旦 XSS，风险更高。
