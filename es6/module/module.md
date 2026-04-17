# ES6 Module（模块化）介绍

## 1. 为什么需要模块化

在早期 JavaScript 开发中，所有代码通常都放在全局作用域里，容易出现：

- 变量污染（命名冲突）
- 文件依赖关系混乱
- 代码难复用、难维护

ES6 引入 `module` 之后，可以把代码拆分成多个独立文件，每个文件就是一个模块，模块之间通过导入导出进行协作。

---

## 2. 核心语法

ES6 模块主要由两部分组成：

- `export`：对外暴露模块内容
- `import`：引入其他模块暴露的内容

### 2.1 命名导出（Named Export）

```js
// math.js
export const PI = 3.14159;

export function add(a, b) {
  return a + b;
}
```

```js
// app.js
import { PI, add } from "./math.js";

console.log(PI);
console.log(add(1, 2));
```

> 注意：命名导入时名称要一致（或使用 `as` 起别名）。

---

### 2.2 默认导出（Default Export）

```js
// user.js
export default function createUser(name) {
  return { name };
}
```

```js
// app.js
import createUser from "./user.js";

console.log(createUser("Tom"));
```

> 一个模块只能有一个 `default` 导出，但可以有多个命名导出。

---

### 2.3 同时使用默认导出和命名导出

```js
// tools.js
export const version = "1.0.0";

export default function log(msg) {
  console.log(msg);
}
```

```js
// app.js
import log, { version } from "./tools.js";

log(version);
```

---

## 3. 常见写法补充

### 3.1 导入时起别名

```js
import { add as sum } from "./math.js";
```

### 3.2 整体导入（命名空间）

```js
import * as math from "./math.js";

console.log(math.add(1, 2));
```

### 3.3 汇总导出（中转文件）

```js
// index.js
export { add } from "./math.js";
export { default as createUser } from "./user.js";
```

---

## 4. ES6 Module 的特点

1. **自动启用严格模式**（`strict mode`）。
2. **模块作用域独立**：模块内部变量默认不会挂到全局对象上。
3. **导出的是“实时绑定”**：导入的是引用关系，不是值拷贝。
4. **静态结构**：`import/export` 在编译阶段就能分析，有利于打包优化（Tree Shaking）。

---

## 5. 在浏览器中的使用

HTML 中通过 `type="module"` 加载模块：

```html
<script type="module" src="./app.js"></script>
```

注意点：

- 模块脚本默认延迟执行（类似 `defer`）。
- 导入路径通常需要写完整（如 `./math.js`）。
- 本地直接双击打开可能受跨域限制，建议用本地服务器运行。

---

## 6. 与 CommonJS 的简单对比

- ES6 Module：`import/export`，编译时确定依赖，适合前端现代构建。
- CommonJS：`require/module.exports`，运行时加载，Node.js 早期常用。

---

## 7. 小结

ES6 Module 让 JavaScript 具备了原生模块化能力，能清晰管理依赖、减少全局污染并提升可维护性。实际开发中建议：

- 工具函数使用命名导出
- 模块主要功能可使用默认导出
- 通过统一入口文件做导出汇总，提升项目结构可读性
