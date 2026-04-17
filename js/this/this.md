# JavaScript 中的 `this` 全面笔记

`this` 是 JavaScript 最容易混淆、但又非常核心的机制之一。  
一句话先记住：**`this` 不是在定义函数时决定的，而是在调用函数时决定的**。

---

## 1. `this` 到底是什么

- `this` 是函数执行时的一个“隐式参数”。
- 它表示“当前这次调用”的上下文对象。
- 同一个函数，被不同方式调用，`this` 可以完全不同。

```js
function show() {
  console.log(this);
}

const obj1 = { show };
const obj2 = { show };

show();      // 默认绑定（看是否严格模式）
obj1.show(); // this === obj1
obj2.show(); // this === obj2
```

---

## 2. 先区分：`this` 与作用域无关

很多初学者会把 `this` 和词法作用域混在一起。

- 作用域由“代码写在哪里”决定（词法作用域）。
- `this` 由“函数怎么调用”决定（运行时绑定）。

```js
const name = "global";

function outer() {
  const name = "outer";
  inner(); // 直接调用
}

function inner() {
  console.log(name); // 走作用域链，输出 global
  console.log(this); // 看调用方式，不看写在哪里
}
```

---

## 3. `this` 的 4 条核心绑定规则（按常见学习顺序）

> 实际判断要看“优先级”，后面有专门章节。

### 3.1 默认绑定（独立函数调用）

函数直接调用：`fn()`

- 非严格模式：`this` 指向全局对象（浏览器里通常是 `window`）
- 严格模式：`this === undefined`

```js
function fn() {
  console.log(this);
}

fn();
```

---

### 3.2 隐式绑定（通过对象调用）

当函数作为对象方法调用：`obj.fn()`  
`this` 指向调用它的对象（点号左边那个对象）。

```js
const user = {
  name: "Tom",
  say() {
    console.log(this.name);
  }
};

user.say(); // Tom
```

注意：看“最后一层调用者”。

```js
const obj = {
  a: {
    x: 1,
    show() {
      console.log(this.x);
    }
  }
};

obj.a.show(); // this 指向 obj.a，输出 1
```

---

### 3.3 显式绑定（`call` / `apply` / `bind`）

你可以手动指定 `this`：

- `fn.call(thisArg, arg1, arg2, ...)`
- `fn.apply(thisArg, [args])`
- `fn.bind(thisArg)` 返回“绑定过 this 的新函数”

先记差异：

- `call`：**立即调用**，参数逐个传。
- `apply`：**立即调用**，参数用数组（或类数组）传。
- `bind`：**不立即调用**，返回一个“永久绑定 this 的新函数”。

```js
function greet(prefix) {
  console.log(prefix, this.name);
}

const p = { name: "Alice" };

greet.call(p, "Hi");      // Hi Alice
greet.apply(p, ["Hello"]); // Hello Alice

const newFn = greet.bind(p, "Hey");
newFn(); // Hey Alice
```

---

#### 3.3.1 参数与返回值

```js
function sum(a, b) {
  return this.base + a + b;
}

const ctx = { base: 10 };

console.log(sum.call(ctx, 1, 2));    // 13
console.log(sum.apply(ctx, [1, 2])); // 13

const boundSum = sum.bind(ctx, 1);   // 预置第一个参数 a=1
console.log(boundSum(2));            // 13
```

`bind` 常被叫做“硬绑定 + 柯里化（部分参数预置）”。

---

#### 3.3.2 `null / undefined` 作为 `thisArg`

当你写 `call(null)`、`apply(undefined)` 时：

- 非严格模式：会退回默认绑定（通常变成全局对象）
- 严格模式：`this` 就是 `null` 或 `undefined` 本身

```js
function show() {
  console.log(this);
}

show.call(null); // 非严格：全局对象；严格：null
```

---

#### 3.3.3 显式绑定的优先级

显式绑定优先级高于隐式绑定：

```js
function foo() {
  console.log(this.name);
}

const a = { name: "A", foo };
const b = { name: "B" };

a.foo();       // A（隐式绑定）
a.foo.call(b); // B（显式绑定覆盖隐式绑定）
```

---

#### 3.3.4 `bind` 的两个高频坑

1) **重复 `bind` 不会改掉第一次绑定的 this**

```js
function show() {
  console.log(this.name);
}

const f1 = show.bind({ name: "First" });
const f2 = f1.bind({ name: "Second" });

f2(); // First（不是 Second）
```

2) **`bind` 返回新函数，原函数不变**

```js
function fn() {
  console.log(this.x);
}

const obj = { x: 1 };
fn.bind(obj);
fn(); // 这里仍是默认绑定，因为你没有调用 bind 返回的新函数
```

---

#### 3.3.5 显式绑定和 `new` 一起出现时

`new` 的优先级高于 `bind` 的 this 绑定：

```js
function Person(name) {
  this.name = name;
}

const BoundPerson = Person.bind({ fake: true });
const p = new BoundPerson("Tom");

console.log(p.name); // Tom（this 是新实例，不是 { fake: true }）
```

这也是为什么 `bind` 常用于“预置参数”，但遇到 `new` 时，`this` 仍由构造调用决定。

---

### 3.4 `new` 绑定（构造调用）

使用 `new Fn()` 时，`this` 会绑定到新创建的实例对象上。

```js
function Person(name) {
  this.name = name;
}

const p1 = new Person("Bob");
console.log(p1.name); // Bob
```

`new` 做了什么（简化理解）：

1. 创建新对象
2. 新对象原型指向 `Fn.prototype`
3. 用新对象作为 `this` 调用函数体
4. 返回这个新对象（除非函数显式返回对象）

---

## 4. `this` 绑定优先级（非常重要）

当规则看起来冲突时，按优先级判断：

1. `new` 绑定
2. 显式绑定（`call/apply/bind`）
3. 隐式绑定（对象调用）
4. 默认绑定

示例：

```js
function foo() {
  console.log(this.name);
}

const a = { name: "A", foo };
const b = { name: "B" };

a.foo();           // A（隐式绑定）
a.foo.call(b);     // B（显式绑定 > 隐式绑定）
```

---

## 5. 箭头函数的 `this`（和普通函数完全不同）

箭头函数 **没有自己的 `this`**，它会捕获外层最近一层非箭头函数的 `this`（词法绑定）。

特点：

- 不能用 `call/apply/bind` 改变箭头函数的 `this`
- 不能作为构造函数（不能 `new`）

```js
const obj = {
  name: "Obj",
  normal() {
    console.log("normal:", this.name);
  },
  arrow: () => {
    console.log("arrow:", this.name);
  }
};

obj.normal(); // normal: Obj
obj.arrow();  // arrow: 通常不是 Obj（取决于定义处外层 this）
```

常见正确用法：在回调里保留外层 `this`。

```js
const counter = {
  count: 0,
  start() {
    setInterval(() => {
      this.count++;
      console.log(this.count);
    }, 1000);
  }
};
```

---

## 6. 常见陷阱与面试高频点

### 6.1 方法“提取后再调用”导致隐式绑定丢失

```js
const obj = {
  x: 10,
  getX() {
    console.log(this.x);
  }
};

const f = obj.getX;
f(); // 默认绑定，不再是 obj
```

解决：

- `const f = obj.getX.bind(obj);`
- 或保持 `obj.getX()` 形式调用。

---

### 6.2 回调函数中的 `this` 丢失

```js
const obj = {
  x: 1,
  run() {
    setTimeout(function () {
      console.log(this.x);
    }, 0);
  }
};
```

`setTimeout` 里的普通函数是独立调用，不是 `obj` 调用。  
可用箭头函数或 `bind(this)` 解决：

```js
setTimeout(() => {
  console.log(this.x);
}, 0);
```

---

### 6.3 DOM 事件里的 `this`

普通函数监听器中，`this` 常指向触发事件的元素：

```js
button.addEventListener("click", function () {
  console.log(this); // button
});
```

箭头函数监听器没有自己的 `this`，不指向元素本身。

---

### 6.4 类中的 `this`

类方法本质也是函数，`this` 取决于调用方式。

```js
class Counter {
  count = 0;
  inc() {
    this.count++;
  }
}

const c = new Counter();
const fn = c.inc;
// fn(); // 可能报错或丢失 this（严格模式下 this 为 undefined）
```

常见做法：

- 构造器里 `this.inc = this.inc.bind(this)`
- 或把方法写成类字段箭头函数（根据项目规范决定）

---

## 7. 一套实用判断流程

看到一个函数调用，按下面顺序判断：

1. 是不是 `new` 调用？是的话 `this` 就是新实例。
2. 是不是 `call/apply/bind` 显式指定了？有就用指定对象。
3. 是不是通过对象调用（`obj.fn()`）？是就指向该对象。
4. 否则是默认绑定（严格模式 `undefined`，非严格模式全局对象）。
5. 如果是箭头函数：跳过上面规则，直接看它定义位置的外层 `this`。

---

## 8. 结合你当前代码的理解

你的 `baz -> bar -> foo` 都是“独立函数调用”，所以都走默认绑定。  
这说明：

- 不是“哪个函数里调用就指向哪个函数”
- 也不是“每个函数固定一个 this”
- 而是“每次调用现场决定 this”

---

## 9. 练习题（建议自己先判断再运行）

```js
function show() {
  console.log(this.tag);
}

const a = { tag: "A", show };
const b = { tag: "B" };

a.show();            // ?
show();              // ?
show.call(b);        // ?
const f = a.show;
f();                 // ?
const g = a.show.bind(b);
g();                 // ?
new (function () {
  this.tag = "N";
  this.show = show;
  this.show();       // ?
})();
```

---

## 10. 一句话收尾

**`this` 看“怎么调用”，不看“在哪定义”；箭头函数例外，它看外层。**

