# 05-Service Worker 与离线能力

Service Worker 是浏览器与网络之间的“可编程代理”，能拦截请求并决定：

- 走网络。
- 走缓存。
- 自定义回包（离线页、兜底资源）。

## 常见搭配

- `Service Worker + Cache API`：离线资源缓存、静态资源加速。
- `Service Worker + IndexedDB`：离线业务数据持久化。
- `Service Worker + Cache API + IndexedDB`：PWA 常见完整方案。

## 适用场景

- 离线首页。
- 弱网环境下的回退体验。
- 接口响应缓存与加速。
