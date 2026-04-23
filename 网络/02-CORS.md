# 02-CORS（跨域资源共享）

**同源策略**（Same-Origin Policy）限制：在**不同源**的页面里，用脚本去**读**另一个源的响应时，浏览器会默认拦截（「能发请求，但读不到 body」这类现象常与此有关）。**CORS**（Cross-Origin Resource Sharing）是一套 **HTTP 首部约定**，让服务器**声明**哪些源可以读响应，从而在安全前提下支持跨域 API。

## 一、什么是「同源」

两个 URL **协议、主机、端口**三者都相同才算同源。

| 与 `https://a.com/page` 比较 | 是否同源 |
|------------------------------|----------|
| `https://a.com/other` | 是 |
| `http://a.com/page` | 否（协议不同） |
| `https://b.com/page` | 否（主机不同） |
| `https://a.com:8443/page` | 否（端口不同） |

注意：`https://a.com` 与 `https://www.a.com` 通常**不同源**。

## 二、简单请求 vs 需预检的请求

**简单请求**（满足方法、首部、Content-Type 等较严条件，详见 MDN）：

- 浏览器直接发跨域请求；  
- 响应里带 `Access-Control-Allow-Origin` 等，浏览器校验通过才把结果交给 JS。

**非简单请求**（例如带自定义首部、`Content-Type: application/json` 的 POST 等）：

1. 浏览器先自动发 **`OPTIONS` 预检**（preflight）。  
2. 服务器对 `OPTIONS` 返回允许的方法、首部、源等。  
3. 预检通过后，再发**真正的请求**。

开发时可在 Network 里看到 **OPTIONS** 再跟 **POST/GET**，即预检流程。

## 三、服务端常用 CORS 响应首部

| 首部 | 作用 |
|------|------|
| `Access-Control-Allow-Origin` | 允许的源，如 `https://a.com` 或 `*`（带凭证时不能用 `*`） |
| `Access-Control-Allow-Methods` | 预检里允许的方法，如 `GET, POST, PUT` |
| `Access-Control-Allow-Headers` | 预检里允许的请求首部 |
| `Access-Control-Allow-Credentials` | 是否允许携带 Cookie 等凭证，值为 `true` |
| `Access-Control-Max-Age` | 预检结果缓存秒数，减少 OPTIONS 次数 |

前端**无法**通过改 JS「绕过」CORS；必须由**目标服务器**（或网关/反向代理）返回正确首部，或使用**同域代理**（前端只请求同源，由服务端转发）。

## 四、凭证（Cookie）跨域

默认 `fetch` 跨域**不带** Cookie。需要时：

```js
fetch('https://api.other.com/data', {
  credentials: 'include',
});
```

同时服务端需要：

- `Access-Control-Allow-Credentials: true`  
- `Access-Control-Allow-Origin` **不能**是 `*`，必须是**具体源**（与请求 `Origin` 一致）

且 Cookie 往往还需 **`SameSite`**、**域名**等配置配合，属全栈协作问题。

## 五、常见现象与排查

| 现象 | 可能原因 |
|------|----------|
| 控制台报 CORS error，Network 里状态 200 | 响应缺少 `Access-Control-Allow-Origin` 或源不匹配 |
| 只有 OPTIONS 成功，真正请求失败 | 预检未通过：方法/首部未在 Allow-* 中声明 |
| 带 Cookie 仍失败 | 未 `credentials: 'include'`，或 Allow-Origin 为 `*`，或 Cookie 属性不允许 |

## 六、与前端的关系小结

- **跨域读接口**：本质是 **CORS + 服务端配置**；本地开发可用**代理**把请求变成同源。  
- **安全**：不要随意把 `Access-Control-Allow-Origin` 设为任意反射源；生产环境应白名单。  

更多请求写法见 [03-fetch](./03-fetch.md)。
