# 04-Cache API

## 它存的是什么

- 存 `Request -> Response` 映射，不是普通键值对。
- 非常适合缓存静态资源和接口响应。

## 基础用法

```js
async function demoCache() {
  const cache = await caches.open("v1");
  await cache.add("/index.html");

  const res = await cache.match("/index.html");
  if (res) {
    const text = await res.text();
    console.log(text);
  }
}
```

## 常见缓存策略（Service Worker 中）

- `Cache First`：优先缓存，快；适合静态资源。
- `Network First`：优先网络，失败回退缓存；适合列表数据。
- `Stale While Revalidate`：先给旧缓存，再后台更新；体验好。
