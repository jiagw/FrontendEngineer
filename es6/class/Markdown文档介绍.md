# JavaScript 中的 class 介绍

`class` 是 ES6 提供的语法糖，用来更清晰地定义“类”和“对象”。
本质上，JS 仍然基于原型（prototype）实现继承。

## 1. 基础写法

```js
class Person {
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }

  introduce() {
    return `我是${this.name}，今年${this.age}岁。`;
  }
}

const p1 = new Person("小明", 18);
console.log(p1.introduce());
```

说明：

- `constructor` 是构造方法，创建实例时自动执行
- `this` 指向当前实例
- 类中的方法默认挂在 `Person.prototype` 上

## 2. 静态方法

静态方法属于类本身，不属于实例。

```js
class Person {
  constructor(name) {
    this.name = name;
  }

  static createAnonymous() {
    return new Person("匿名用户");
  }
}

const user = Person.createAnonymous(); // 正确
// const user2 = user.createAnonymous(); // 错误，实例不能直接调用静态方法
```

## 3. 类继承

使用 `extends` 实现继承，子类通过 `super()` 调用父类构造函数。

```js
class Person {
  constructor(name) {
    this.name = name;
  }

  sayHi() {
    return `你好，我是${this.name}`;
  }
}

class Student extends Person {
  constructor(name, grade) {
    super(name);
    this.grade = grade;
  }

  study() {
    return `${this.name} 正在学习`;
  }
}
```

## 4. class 和 ES5 的关系

虽然 `class` 写起来更像传统面向对象语言，但底层仍然是原型链机制。

ES5 写法通常是：

- 构造函数定义实例属性
- `prototype` 定义实例方法
- 构造函数本身定义静态方法

## 5. 使用建议

- 新项目优先使用 `class`，可读性更好
- 理解 `class` 的同时，也要掌握 `prototype` 原理
- 写继承时，子类构造函数中要先调用 `super()` 再使用 `this`

## 6. 小结

`class` 让 JS 面向对象代码更清晰，但并没有改变 JS 原型继承的本质。
学会 `class` + `prototype`，就能更完整地理解 JS 的对象模型。

## 7. class 常见面试题

### 7.1 `this` 指向谁？为什么方法解构后会丢失 `this`？

题目示例：

```js
class User {
  constructor(name) {
    this.name = name;
  }

  getName() {
    return this.name;
  }
}

const u = new User("Tom");
const fn = u.getName;
console.log(fn()); // ?
```

答案：

- 类方法默认是严格模式，`fn()` 中的 `this` 是 `undefined`
- `u.getName()` 才能保证 `this === u`
- 可用 `bind` 解决：`const fn = u.getName.bind(u)`

### 7.2 `class` 的原型链关系是什么？

高频结论：

- `实例.__proto__ === 类.prototype`
- `类.prototype.constructor === 类`
- 子类原型继承父类原型：`Student.prototype.__proto__ === Person.prototype`
- 子类构造器也继承父类构造器：`Student.__proto__ === Person`

这解释了为什么子类实例能访问父类实例方法，子类本身也可继承父类静态方法。

### 7.3 私有字段 `#x` 和普通属性有什么区别？

题目示例：

```js
class Counter {
  #count = 0;

  inc() {
    this.#count++;
    return this.#count;
  }
}
```

答案：

- `#count` 是语法级私有字段，只能在类内部访问
- 类外访问 `obj.#count` 会直接语法报错（不是 `undefined`）
- 不能通过 `delete`、枚举、反射直接拿到私有字段

补充：私有字段是 ES2022+ 常用特性，旧环境可能需要 Babel 转译。

### 7.4 继承中的常见陷阱有哪些？

1) 子类 `constructor` 中先用 `this` 再 `super()`：

```js
class A {}
class B extends A {
  constructor() {
    // this.x = 1; // 会报错
    super();
    this.x = 1;
  }
}
```

原因：在派生类里，必须先执行 `super()` 才能创建并使用 `this`。

2) 忘记重写后调用 `super.method()`：

- 如果子类重写了父类方法，但完全不调用 `super`，可能丢失父类已有逻辑。
- 尤其在框架组件中，常见于生命周期或初始化流程。

3) 把引用类型写在原型或静态共享位置：

- 例如把数组放在错误的共享位置，多个实例会互相影响。
- 实例独有数据应放在 `constructor` 中。

### 7.5 `class` 和函数构造器完全一样吗？

不完全一样。两者底层都基于原型，但有这些差异：

- `class` 不能直接调用，必须 `new`
- `class` 方法默认不可枚举
- `class` 内部默认严格模式
- `class` 有 `extends` / `super` / 私有字段等更清晰语法
