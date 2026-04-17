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

## 实战建议

- 优先用封装库（如 `idb`、`Dexie`）降低回调复杂度。
- 设计好版本升级策略（`onupgradeneeded`）。
- 大数据、离线业务、复杂查询优先考虑 IndexedDB。
