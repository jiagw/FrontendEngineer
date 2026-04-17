// Vue3 响应式原理练习：Proxy + track / trigger（与 demo.html 右侧 v3-* 元素对应）
// 使用方式：把 demo.html 里的 <script src> 改成 ./exercise-vue3.js，或单独建一页只引入本文件

const bucket = new WeakMap();
let currentEffect = null;

function effect(fn) {
  currentEffect = fn;
  fn();
  currentEffect = null;
}

function track(target, key) {
  console.log(target, key);
  
  debugger
  if (!currentEffect) return;
  let depsMap = bucket.get(target);
  if (!depsMap) {
    depsMap = new Map();
    bucket.set(target, depsMap);
  }
  let dep = depsMap.get(key);
  if (!dep) {
    dep = new Set();
    depsMap.set(key, dep);
  }
  dep.add(currentEffect);
}

function trigger(target, key) {
  const depsMap = bucket.get(target);
  if (!depsMap) return;
  const dep = depsMap.get(key);
  if (!dep) return;
  dep.forEach((fn) => fn());
}

function reactiveV3(data) {
  return new Proxy(data, {
    get(target, key, receiver) {
      track(target, key);
      return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
      const oldValue = Reflect.get(target, key, receiver);
      const result = Reflect.set(target, key, value, receiver);
      if (oldValue !== value) trigger(target, key);
      return result;
    },
  });
}

function setupVue3Demo() {
  const state = reactiveV3({ message: "hello vue3" });
  const input = document.getElementById("v3-input");
  const output = document.getElementById("v3-output");
  const randomBtn = document.getElementById("v3-random");

  effect(() => {
    input.value = state.message;
    output.textContent = "Vue3 当前数据: " + state.message;
  });

  input.addEventListener("input", (e) => {
    state.message = e.target.value;
  });

  randomBtn.addEventListener("click", () => {
    state.message = "v3-" + Math.random().toString(36).slice(2, 8);
  });
}

setupVue3Demo();
