# 03-IndexedDB

## 为什么用它

- 能存大量结构化数据。
- 支持索引、范围查询、事务。
- 异步，不像 localStorage 那样阻塞主线程。

## 基本概念

- **数据库（DB）**：一个源下可有多个 DB。
- **对象仓库（Object Store）**：类似表。
- **索引（Index）**：提升查询。
- **事务（Transaction）**：保证一组操作的一致性。

## 最小示例

```js
const request = indexedDB.open("app-db", 1);

request.onupgradeneeded = (event) => {
  const db = event.target.result;
  if (!db.objectStoreNames.contains("users")) {
    const store = db.createObjectStore("users", { keyPath: "id" });
    store.createIndex("name", "name", { unique: false });
  }
};

request.onsuccess = (event) => {
  const db = event.target.result;
  const tx = db.transaction("users", "readwrite");
  const store = tx.objectStore("users");
  store.put({ id: 1, name: "Alice" });

  const getReq = store.get(1);
  getReq.onsuccess = () => console.log(getReq.result);
};
```

## HTML 可运行示例（idb）

- 示例文件：`js/存储/indexeddb-demo.html`
- 通过 CDN 引入 [idb](https://github.com/jakearchibald/idb)，用 `openDB` + `db.put` / `db.get` 代替手写 `request` / 事务回调。
- 打开页面后：
  - 点击“写入 Alice”会执行 `db.put("users", { id: 1, name: "Alice" })`
  - 点击“读取 id=1”会执行 `db.get("users", 1)` 并展示结果
- **需联网**：首次加载要从 CDN 拉取 `idb`；离线可改为下载 `idb` 到本地再 `import`。

## 如何查看已存储数据

以 Chrome / Edge 为例：

1. 打开示例页面后，先点击一次“写入 Alice”。
2. 按 `F12` 打开开发者工具（DevTools）。
3. 切换到 `Application`（应用）面板。
4. 左侧找到 `Storage -> IndexedDB -> app-db -> users`。
5. 点击 `users` 后可在右侧看到已存的数据记录（如 `id: 1, name: "Alice"`）。

补充：

- 如果看不到数据，先确认页面和 DevTools 是同一个站点来源（同源）。
- 本地直接双击 `file://` 打开时，某些浏览器策略可能不同；更稳定的方式是用本地静态服务打开。

## 实战建议

- 优先用封装库（如 `idb`、`Dexie`）降低回调复杂度。
- 设计好版本升级策略（`onupgradeneeded`）。
- 大数据、离线业务、复杂查询优先考虑 IndexedDB。
