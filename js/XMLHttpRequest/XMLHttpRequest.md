# XMLHttpRequest 基本介绍

`XMLHttpRequest`（简称 XHR）是浏览器提供的网络请求对象，用于在不刷新页面的情况下向服务器发送 HTTP 请求并接收响应。

它常用于：
- 获取后端数据（如 JSON）
- 提交表单数据
- 处理文件上传进度
- 在老项目中实现 Ajax 交互

## 一、基本使用流程

1. 创建实例：`const xhr = new XMLHttpRequest()`
2. 初始化请求：`xhr.open(method, url, async)`
3. 配置请求头（可选）：`xhr.setRequestHeader(...)`
4. 监听状态变化：`xhr.onreadystatechange = function () { ... }`
5. 发送请求：`xhr.send(body)`

## 二、常见属性

- `readyState`：请求状态
  - `0`：未初始化
  - `1`：已调用 `open`
  - `2`：已收到响应头
  - `3`：响应体接收中
  - `4`：请求完成
- `status`：HTTP 状态码（如 `200`、`404`）
- `responseText`：字符串响应内容
- `response`：根据 `responseType` 解析后的响应

## 三、常见事件

- `readystatechange`：状态变化时触发
- `load`：请求成功完成时触发
- `error`：请求失败（网络错误）时触发
- `timeout`：超时时触发
- `abort`：请求被手动取消时触发

## 四、GET 示例

```js
const xhr = new XMLHttpRequest();
xhr.open("GET", "https://jsonplaceholder.typicode.com/todos/1", true);
xhr.onreadystatechange = function () {
  if (xhr.readyState === 4) {
    if (xhr.status >= 200 && xhr.status < 300) {
      console.log("成功：", xhr.responseText);
    } else {
      console.log("失败，状态码：", xhr.status);
    }
  }
};
xhr.send();
```

## 五、POST 示例

```js
const xhr = new XMLHttpRequest();
xhr.open("POST", "https://jsonplaceholder.typicode.com/posts", true);
xhr.setRequestHeader("Content-Type", "application/json");
xhr.onload = function () {
  console.log("返回结果：", xhr.responseText);
};
xhr.send(
  JSON.stringify({
    title: "foo",
    body: "bar",
    userId: 1,
  })
);
```

## 六、注意事项

- XHR 受同源策略限制，跨域需要服务端配置 CORS
- 建议使用异步请求（`open` 第三个参数传 `true`）
- 新项目通常更推荐使用 `fetch`，但理解 XHR 有助于学习 Ajax 原理与兼容旧代码

## 七、扩展阅读

- HTTP、CORS、`fetch`、WebSocket/SSE 等已整理在：`../网络/00-网络总览.md`
