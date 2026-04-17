// ES6 箭头函数示例

// 1) 基础写法
const add = (a, b) => a + b;
console.log("add(3, 5) =", add(3, 5));

const sayHi = () => "Hi, ES6!";
console.log("sayHi() =", sayHi());

// 2) 返回对象
const createUser = (name, age) => ({ name, age });
console.log("createUser('Alice', 20) =", createUser("Alice", 20));

// 3) 数组常见应用
const nums = [1, 2, 3, 4, 5];
const squares = nums.map(n => n * n);
const evenNums = nums.filter(n => n % 2 === 0);
const total = nums.reduce((sum, n) => sum + n, 0);

console.log("squares =", squares);
console.log("evenNums =", evenNums);
console.log("total =", total);

// 4) this 对比：普通函数 vs 箭头函数
const person = {
  name: "Tom",
  normalFn: function () {
    console.log("normalFn this.name =", this.name);
  },
  arrowFn: () => {
    console.log("arrowFn this.name =", this && this.name);
  }
};

person.normalFn();
person.arrowFn();

// 5) 在回调中保持外层 this
function TimerDemo() {
  this.count = 0;
  this.start = function () {
    const timer = setInterval(() => {
      this.count += 1;
      console.log("count =", this.count);
      if (this.count >= 3) {
        clearInterval(timer);
        console.log("timer stopped");
      }
    }, 300);
  };
}

const demo = new TimerDemo();
demo.start();
