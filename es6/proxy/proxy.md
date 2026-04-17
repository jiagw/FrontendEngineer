# ES6 Proxy（代理）详细介绍

`Proxy` 是 ES6 引入的**元编程**能力：可以创建一个对象的**代理**，在访问、修改该对象时，先经过你在 `handler` 里定义的 **trap（拦截方法）**，从而实现对默认行为的定制或观测。

> 常与 `Reflect` 配合使用：`Reflect` 提供与各 trap **同名、参数对应**的默认操作，便于在代理里“先做点事，再交给默认行为”。  
> 说明：规范术语是英文 **trap**，表示“截获某类操作”；译成「陷阱」容易让人误解成负面含义，下文统一称 **拦截方法**（必要时括注 trap）。

---

## 1. 为什么需要 Proxy

在不改原对象实现的前提下，你可以：

- 记录属性读写（日志、调试）
- 校验赋值、做默认值、隐藏私有字段
- 实现简单的响应式（依赖收集与触发更新，Vue 3 的 `reactive` 即基于此思路）
- 实现函数调用的参数校验、返回值包装等

---

## 2. 基本语法

```js
const proxy = new Proxy(target, handler);
```

| 参数 | 含义 |
|------|------|
| `target` | 被代理的**原始对象**（任意对象、数组、函数、甚至另一个 Proxy） |
| `handler` | **处理程序对象**：键为各 **trap** 的名称（如 `get`、`set`），值为对应的拦截函数 |

对 `proxy` 的大部分操作会转发到 `target`，但若 `handler` 里定义了对应 **trap**，则先执行拦截逻辑。

### 2.1 最小示例：`get` / `set`

```js
const user = { name: "Tom" };

const p = new Proxy(user, {
  get(target, prop, receiver) {
    console.log(`读取: ${String(prop)}`);
    return Reflect.get(target, prop, receiver);
  },
  set(target, prop, value, receiver) {
    console.log(`写入: ${String(prop)} =`, value);
    return Reflect.set(target, prop, value, receiver);
  },
});

p.name;       // 日志: 读取: name → "Tom"
p.age = 18;   // 日志: 写入: age = 18
```

---

## 3. 常用拦截方法（trap）一览

下面列出日常开发中最常接触的 trap（拦截方法）；完整列表以 [MDN：Proxy](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Proxy) 为准。

### 3.1 属性相关

| 拦截方法（trap） | 触发时机 |
|------|----------|
| `get(target, prop, receiver)` | 读取属性：`obj.prop`、`obj[prop]` 等 |
| `set(target, prop, value, receiver)` | 赋值 |
| `has(target, prop)` | `prop in obj`、`Reflect.has` |
| `deleteProperty(target, prop)` | `delete obj[prop]` |
| `getOwnPropertyDescriptor(target, prop)` | `Object.getOwnPropertyDescriptor` 等 |
| `defineProperty(target, prop, desc)` | `Object.defineProperty` 等 |
| `ownKeys(target)` | `Object.keys`、`Reflect.ownKeys`、`for...in` 等会间接涉及 |

**`receiver` 说明**：当通过继承或 `Object.create(proxy)` 等方式访问时，`receiver` 可能是子对象；用 `Reflect.get/set(..., receiver)` 可保证 getter/setter 的 `this` 正确。

### 3.2 函数与构造

若 `target` 是函数：

| 拦截方法（trap） | 触发时机 |
|------|----------|
| `apply(target, thisArg, args)` | 普通调用 `fn()` |
| `construct(target, args, newTarget)` | `new fn()`（仅构造函数语义） |

```js
function sum(a, b) {
  return a + b;
}

const p = new Proxy(sum, {
  apply(target, thisArg, args) {
    console.log("调用参数:", args);
    return Reflect.apply(target, thisArg, args);
  },
});

p(1, 2); // 日志: 调用参数: [1, 2] → 3
```

### 3.3 其他

| 拦截方法（trap） | 说明 |
|------|------|
| `getPrototypeOf` / `setPrototypeOf` | 原型链读写 |
| `isExtensible` / `preventExtensions` | 是否可扩展、冻结扩展 |
| `getPrototypeOf` 等 | 与 `Object.*` 反射行为对应 |

---

## 4. 与 `Reflect` 的配合

`Reflect` 上的方法与 Proxy 各 trap（拦截方法）**同名、参数对应**，用来执行“原始默认行为”，避免手写易错的内部逻辑。

```js
const obj = { x: 1 };

const p = new Proxy(obj, {
  set(target, prop, value, receiver) {
    if (prop === "x" && typeof value !== "number") {
      throw new TypeError("x 必须是数字");
    }
    return Reflect.set(target, prop, value, receiver);
  },
});

p.x = 2;   // OK
// p.x = "a"; // TypeError
```

---

## 5. 典型应用场景

### 5.1 只读视图（禁止写入）

```js
function readonly(target) {
  return new Proxy(target, {
    set() {
      return false; // 严格模式下赋值会抛错
    },
    deleteProperty() {
      return false;
    },
  });
}
```

### 5.2 默认值 / 缺失属性时返回占位

```js
const data = { name: "Tom" };

const p = new Proxy(data, {
  get(target, prop, receiver) {
    if (Reflect.has(target, prop, receiver)) {
      return Reflect.get(target, prop, receiver);
    }
    return `(无 ${String(prop)})`;
  },
});

console.log(p.name, p.age); // Tom (无 age)
```

### 5.3 私有属性约定（通过命名或 `WeakMap` 存真正数据）

常见做法是：对外代理暴露“安全接口”，内部用 `Symbol` 或 `WeakMap` 存私有状态，在 `get`/`set` 里拦截非法键。

### 5.4 与响应式（概念）

框架里会在 `get` 里**依赖收集**，在 `set` 里**触发更新**；你手写迷你响应式时，Proxy + `Reflect` 是自然选择。

---

## 6. 注意事项与限制

1. **无法代理的“透明”**：若属性在 `target` 上是**不可配置且不可写**，`set` 拦截方法仍可能被调用，但**无法真正改值**（与 `Reflect.set` 在目标上的结果一致）。
2. **性能**：高频路径上层层代理会有开销；生产环境框架会做批量与优化。
3. **数组**：数组索引、`length` 等同样走 `get`/`set`，但 `length` 有特殊语义，修改时需符合数组规范。
4. **`this` 绑定**：方法从代理对象上取下再调用时，`this` 往往指向 `proxy`，若方法依赖内部私有状态，需注意与原始对象的差异。

---

## 7. 小结

| 要点 | 内容 |
|------|------|
| 构造 | `new Proxy(target, handler)` |
| 作用 | 拦截对 `target` 的多种操作，实现校验、观测、默认值等 |
| 实践 | 在各 trap（拦截方法）里优先用 `Reflect.xxx` 完成默认行为并返回值 |
| 搭配 | `Reflect` 与 Proxy 各 trap 一一对应，代码更清晰、行为更标准 |

建议结合本目录下的练习代码（若有）动手改 `handler` 中的不同 trap，观察 `console` 与异常行为，会理解得更快。
