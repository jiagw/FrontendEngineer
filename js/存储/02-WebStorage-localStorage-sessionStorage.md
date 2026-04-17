# 02-Web Storage：localStorage / sessionStorage

## 共同点

- API 简单，键值对存储。
- 只支持字符串，复杂对象需 `JSON.stringify`。
- 同步 API（大量读写会阻塞主线程）。

## localStorage

- 同源下长期保存，浏览器关闭后仍在。
- 适合少量、低敏感、常用配置数据。

```js
// 存
localStorage.setItem("user", JSON.stringify({ id: 1, name: "Tom" }));

// 取
const user = JSON.parse(localStorage.getItem("user") || "null");

// 删
localStorage.removeItem("user");
localStorage.clear(); // 清空当前源全部 localStorage
```

## sessionStorage

- 只在当前标签页会话有效。
- 关闭标签页后清空。
- 适合一次流程的临时数据（例如多步骤表单缓存）。

```js
sessionStorage.setItem("step", "2");
const step = sessionStorage.getItem("step");
```

## storage 事件（跨标签页同步）

一个标签页修改 `localStorage` 后，其他同源标签页可收到通知：

```js
window.addEventListener("storage", (e) => {
  console.log("key:", e.key);
  console.log("old:", e.oldValue);
  console.log("new:", e.newValue);
});
```
