# 03-fetch

**`fetch`** 是现代浏览器提供的、基于 **Promise** 的网络请求 API，用于发起 HTTP/HTTPS 请求，常作为 **XMLHttpRequest** 的替代方案。

## 一、基本用法

```js
fetch('https://api.example.com/user/1')
  .then((res) => {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  })
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
```

`fetch(url)` 返回 **Promise\<Response\>**；**只有网络级失败**（如断网）才会 reject；**HTTP 4xx/5xx 仍会 resolve**，需用 `res.ok` 或 `res.status` 判断。

## 二、第二个参数：Request 配置

```js
fetch('https://api.example.com/posts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ title: 'hello' }),
});
```

常用字段：

| 字段 | 说明 |
|------|------|
| `method` | `GET`、`POST`、`PUT`、`DELETE` 等 |
| `headers` | 请求头；部分首部受浏览器限制 |
| `body` | `GET/HEAD` 不应带 body；可为 `JSON.stringify`、FormData、Blob 等 |
| `credentials` | `omit`（默认，不带 Cookie）、`same-origin`、`include`（跨域带 Cookie） |
| `mode` | 如 `cors`、`no-cors`、`same-origin` |
| `signal` | `AbortController` 的 signal，用于**取消**请求 |

## 三、Response 常用 API

| 方法/属性 | 说明 |
|-----------|------|
| `res.ok` | `status` 在 200–299 为 `true` |
| `res.status` | HTTP 状态码 |
| `res.headers` | `Headers` 对象 |
| `res.json()` | 按 JSON 解析 body，返回 Promise |
| `res.text()` | 文本 |
| `res.blob()` / `res.arrayBuffer()` | 二进制场景 |

**注意**：`body` 只能读一次；多次调用 `json()` 会报错。

## 四、async/await 写法

```js
async function loadUser(id) {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
```

## 五、取消请求

```js
const ctrl = new AbortController();
fetch('/api/slow', { signal: ctrl.signal })
  .then((r) => r.json())
  .catch((e) => {
    if (e.name === 'AbortError') console.log('已取消');
  });

// 需要时：
ctrl.abort();
```

## 六、与 XMLHttpRequest 的对比（简要）

| 对比项 | fetch | XHR |
|--------|-------|-----|
| API 风格 | Promise，更现代 | 事件回调为主 |
| 进度 | 需 `ReadableStream` 等，略繁琐 | `onprogress` 直观 |
| 进度上传 | 支持度因环境而异 | 较成熟 |
| 同步请求 | 不支持（设计上避免阻塞） | 老 API 有（已不推荐） |
| IE | 需 polyfill 或不适用 | 老版本兼容更好 |

新项目优先 **fetch**；极老浏览器或特殊进度需求可保留 **XHR**（见 `../XMLHttpRequest/XMLHttpRequest.md`）。

## 七、常见注意点

1. **务必检查 `res.ok`**，不要假设非网络错误就是业务成功。  
2. **CORS** 仍由服务端首部决定；见 [02-CORS](./02-CORS.md)。  
3. **URL 相对路径**：相对当前页面 origin，部署时注意 base path。  

跨域、实时能力选型见 [05-请求与实时方案选型](./05-请求与实时方案选型.md)。
