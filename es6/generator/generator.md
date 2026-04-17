# ES6 Generator

Generator 是 ES6 提供的一种**可暂停、可恢复执行**的函数机制，适合处理迭代流程、惰性计算和异步流程控制。

普通函数会一次性执行完，而 Generator 函数可以在每个 `yield` 处暂停，并在下一次调用时继续执行。

## 1. 基本语法

### 1.1 定义 Generator

使用 `function*` 定义，函数内部可用 `yield` 产出值。

```js
function* gen() {
  yield 1;
  yield 2;
  return 3;
}
```

### 1.2 调用与执行

调用 Generator 函数不会立即执行函数体，而是返回一个迭代器对象。

```js
const it = gen();

console.log(it.next()); // { value: 1, done: false }
console.log(it.next()); // { value: 2, done: false }
console.log(it.next()); // { value: 3, done: true }
console.log(it.next()); // { value: undefined, done: true }
```

## 2. 核心概念

## 2.1 `yield`：暂停并产出

`yield` 可以把一个值“交出去”，并暂停函数执行，等待下一次 `next()` 恢复。

## 2.2 `next(value)`：向 Generator 内部传值

从第二次 `next()` 开始，传入的参数会作为上一个 `yield` 表达式的返回值。

```js
function* calc() {
  const a = yield 10;
  const b = yield a + 5;
  return b * 2;
}

const it = calc();
console.log(it.next());      // { value: 10, done: false }
console.log(it.next(20));    // { value: 25, done: false }  a = 20
console.log(it.next(30));    // { value: 60, done: true }   b = 30
```

## 2.3 `for...of` 遍历

`for...of` 可以遍历 Generator 产出的值，但不会拿到 `return` 返回值。

```js
function* colors() {
  yield "red";
  yield "green";
  return "blue";
}

for (const c of colors()) {
  console.log(c); // red, green
}
```

## 3. 常见应用场景

## 3.1 自定义可迭代数据结构

```js
const range = {
  start: 1,
  end: 4,
  *[Symbol.iterator]() {
    for (let i = this.start; i <= this.end; i++) {
      yield i;
    }
  }
};

console.log([...range]); // [1, 2, 3, 4]
```

## 3.2 惰性生成数据

按需生成值，不需要一次性创建全部数据。

```js
function* idMaker() {
  let id = 1;
  while (true) {
    yield id++;
  }
}
```

## 3.3 异步流程控制（理解思路）

Generator 可把异步步骤写成“同步流程”的形式，早期常配合 `co` 使用。现在更多场景用 `async/await`，但理解 Generator 对理解异步本质非常有帮助。

## 4. 与普通函数的区别

- 普通函数：调用后直接执行到结束，返回最终结果。
- Generator 函数：调用后返回迭代器，通过 `next()` 分步执行。
- 普通函数不可暂停，Generator 可在 `yield` 处暂停和恢复。

## 5. 小结

Generator 是 JavaScript 中“可控制执行过程”的函数机制。它通过 `yield` + 迭代器把函数执行拆成多个阶段，特别适合实现自定义迭代器和惰性数据流。在现代开发中即使更多使用 `async/await`，掌握 Generator 仍然能显著提升对迭代和异步机制的理解深度。
