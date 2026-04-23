# webpack 中的 proxy 与跨域

在 webpack 里，`proxy` 通常指 `webpack-dev-server` 提供的反向代理能力。它主要用于开发阶段，帮助前端在本地联调时解决跨域问题。

## 1. 什么是跨域

浏览器有同源策略（Same-Origin Policy）：只有协议、域名、端口都相同，页面才能直接访问接口。

例如：

- 页面地址：`http://localhost:8080`
- 接口地址：`http://localhost:3000/api/user`

虽然都是 `localhost`，但端口不同（`8080` 和 `3000`），仍然属于跨域请求，浏览器会限制。

## 2. proxy 是怎么解决跨域的

核心思路：让浏览器发起“同源请求”，再由开发服务器做“服务端转发”。

流程如下：

1. 前端代码请求：`/api/user`（不写完整后端地址）
2. 浏览器实际请求：`http://localhost:8080/api/user`
3. `webpack-dev-server` 命中代理规则后，把请求转发到：`http://localhost:3000/api/user`
4. 后端返回数据，开发服务器再回传给浏览器

因为“浏览器 -> webpack-dev-server”是同源请求，所以不会触发浏览器跨域限制。

> 跨域限制只存在于浏览器环境，服务端之间通信不受同源策略限制。

## 3. 常见配置（webpack5）

```js
// webpack.config.js
module.exports = {
  devServer: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
        // pathRewrite: { "^/api": "" }, // 需要时重写路径
      },
    },
  },
};
```

## 4. 常用字段说明

- `"/api"`：匹配请求前缀，只有以 `/api` 开头的请求才会被代理
- `target`：真实后端服务地址
- `changeOrigin: true`：修改请求头中的 `Host`，避免某些后端因主机校验导致请求失败
- `pathRewrite`：重写路径，比如把 `/api/user` 转成 `/user`

## 5. 注意事项

- `proxy` 主要用于开发环境，不建议直接作为生产方案
- 生产环境一般由 `Nginx`、网关或后端服务做反向代理
- 当前端要携带 cookie（鉴权）时，还需要后端配合正确的 cookie 与 CORS 策略

## 6. 一句话总结

`webpack proxy` 不是“取消跨域”，而是通过开发服务器中转，让浏览器请求保持同源，从而绕过同源策略带来的跨域限制。
