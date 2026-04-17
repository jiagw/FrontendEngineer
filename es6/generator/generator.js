// ES6 Generator 示例

// 1) 基础用法：yield + next()
function* simpleGen() {
  yield 1;
  yield 2;
  return 3;
}

const it1 = simpleGen();
console.log("simpleGen next1 =", it1.next());
console.log("simpleGen next2 =", it1.next());
console.log("simpleGen next3 =", it1.next());
console.log("simpleGen next4 =", it1.next());

// 2) next(value) 向上一个 yield 传值
function* calcGen() {
  const a = yield 10;
  const b = yield a + 5;
  return b * 2;
}

const it2 = calcGen();
console.log("calcGen next1 =", it2.next());
console.log("calcGen next2 =", it2.next(20));
console.log("calcGen next3 =", it2.next(30));

// 3) for...of 遍历（不会遍历到 return）
function* colorGen() {
  yield "red";
  yield "green";
  return "blue";
}

for (const color of colorGen()) {
  console.log("color =", color);
}

// 4) 自定义可迭代对象
const range = {
  start: 1,
  end: 4,
  *[Symbol.iterator]() {
    for (let i = this.start; i <= this.end; i++) {
      yield i;
    }
  }
};

console.log("range spread =", [...range]);

// 5) 惰性序列：按需生成 ID
function* idMaker() {
  let id = 1;
  while (true) {
    yield id++;
  }
}

const idIt = idMaker();
console.log("id1 =", idIt.next().value);
console.log("id2 =", idIt.next().value);
console.log("id3 =", idIt.next().value);
