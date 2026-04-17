# `typeof` 和 `instanceof` 总结

## 1. `typeof` 是什么

- `typeof` 用来判断**值的基本类型**，返回一个字符串。
- 常见返回值：`"undefined"`、`"boolean"`、`"number"`、`"string"`、`"bigint"`、`"symbol"`、`"function"`、`"object"`。

示例：

```js
typeof 123            // "number"
typeof "abc"          // "string"
typeof true           // "boolean"
typeof undefined      // "undefined"
typeof Symbol("id")   // "symbol"
typeof 10n            // "bigint"
typeof function(){}   // "function"
typeof {}             // "object"
typeof []             // "object"
typeof null           // "object"  // 历史遗留问题
```

## 2. `instanceof` 是什么

- `instanceof` 用来判断对象是否出现在某个构造函数的**原型链**上。
- 本质：检查左侧对象的原型链中，是否能找到右侧构造函数的 `prototype`。

示例：

```js
[] instanceof Array      // true
[] instanceof Object     // true
new Date() instanceof Date // true
new Date() instanceof Object // true
```

## 3. 二者核心区别

- `typeof`：更适合判断**原始类型**（如字符串、数字、布尔、undefined、symbol、bigint）。
- `instanceof`：更适合判断**引用类型/实例关系**（如 Array、Date、自定义类实例）。
- `typeof` 返回字符串；`instanceof` 返回布尔值。

## 4. 常见坑

- `typeof null === "object"`（历史原因，不要据此认为 null 是对象实例）。
- `typeof [] === "object"`，数组不能靠 `typeof` 精确识别，建议用 `Array.isArray([])`。
- `instanceof` 不能正确判断原始值：
  - `"abc" instanceof String // false`
  - `123 instanceof Number // false`
- 跨 iframe / 不同全局环境时，`instanceof` 可能失效（构造函数不是同一个引用）。

## 5. 实战建议

- 判断是否为数组：优先 `Array.isArray(value)`。
- 判断是否为 null：直接 `value === null`。
- 判断原始类型：优先 `typeof`。
- 判断实例关系：使用 `instanceof`。

## 6. 手写 `instanceof` 思路

1. 取对象原型：`Object.getPrototypeOf(obj)`（或 `__proto__`）。
2. 循环向上查找原型链。
3. 若某一层原型严格等于 `Constructor.prototype`，返回 `true`。
4. 走到 `null` 还没找到，返回 `false`。
