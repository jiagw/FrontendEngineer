// 下面开始：Vue2 风格（Object.defineProperty）响应式实现。
class Dep {
  // 定义依赖管理类 Dep。
  constructor() {
    // 构造函数：初始化依赖集合。
    this.subscribers = new Set(); // 用 Set 存储订阅函数，自动去重。
  } // 构造函数结束。
  depend() {
    // depend: 在读取数据时收集依赖。
    if (activeEffect) this.subscribers.add(activeEffect); // 当前有激活副作用时才收集。
  } // depend 方法结束。
  notify() {
    // notify: 在数据更新时通知所有依赖。
    this.subscribers.forEach((fn) => fn()); // 遍历执行所有订阅函数。
  } // notify 方法结束。
} // Dep 类结束。

let activeEffect = null; // Vue2 部分的“当前正在收集的副作用函数”。
function watchEffect(effect) {
  // watchEffect: 注册一个会自动追踪依赖的函数。
  activeEffect = effect; // 将当前副作用函数设置为 effect。
  effect(); // 立即执行一次，触发 get，完成依赖收集。
  activeEffect = null; // 收集完毕后清空，避免误收集。
} // watchEffect 函数结束。

function defineReactive(obj, key, value) {
  // defineReactive: 将对象某个 key 转成响应式。
  const dep = new Dep(); // 每个 key 持有自己的依赖容器。
  Object.defineProperty(obj, key, {
    // 劫持该 key 的读取和写入。
    get() {
      // get 拦截：读取时触发。
      dep.depend(); // 读取当前值前先收集依赖。
      return value; // 返回闭包中的真实值。
    }, // get 结束。
    set(newValue) {
      // set 拦截：写入时触发。
      if (newValue === value) return; // 新旧值相同就不触发更新。
      value = newValue; // 更新闭包里的真实值。
      dep.notify(); // 通知所有依赖重新执行。
    }, // set 结束。
  }); // defineProperty 配置结束。
} // defineReactive 函数结束。

function reactiveV2(data) {
  // reactiveV2: 将普通对象整体转为 Vue2 风格响应式对象。
  Object.keys(data).forEach((key) => defineReactive(data, key, data[key])); // 遍历每个 key 做劫持。
  return data; // 返回原对象（已被改造成响应式）。
} // reactiveV2 函数结束。

// 下面开始：Vue3 风格（Proxy）响应式实现。
const bucket = new WeakMap(); // 依赖桶：target -> (key -> effects)。
let currentEffect = null; // Vue3 部分“当前激活的副作用函数”。

function effect(fn) {
  // effect: 注册并执行副作用函数。
  currentEffect = fn; // 执行前把当前函数设置为激活状态。
  fn(); // 执行函数，内部读取属性会触发 track。
  currentEffect = null; // 执行后清空激活函数。
} // effect 函数结束。

function track(target, key) {
  // track: 在 get 时记录“谁依赖了哪个属性”。
  if (!currentEffect) return; // 如果没有激活函数，不做收集。
  let depsMap = bucket.get(target); // 取出当前对象对应的 key-map。
  if (!depsMap) {
    // 如果该对象还没有 key-map，就新建。
    depsMap = new Map(); // 创建 key -> effects 的 Map。
    bucket.set(target, depsMap); // 存回桶中。
  } // key-map 初始化结束。
  let dep = depsMap.get(key); // 获取某个 key 的依赖集合。
  if (!dep) {
    // 如果这个 key 还没有依赖集合，就新建。
    dep = new Set(); // 创建 effects 集合。
    depsMap.set(key, dep); // 放入 key-map。
  } // 依赖集合初始化结束。
  dep.add(currentEffect); // 记录当前 effect 依赖了该 key。
} // track 函数结束。

function trigger(target, key) {
  // trigger: 在 set 时触发依赖更新。
  const depsMap = bucket.get(target); // 找到目标对象对应的 key-map。
  if (!depsMap) return; // 没有 key-map 说明没有依赖，直接返回。
  const dep = depsMap.get(key); // 找到该 key 对应的 effects 集合。
  if (!dep) return; // 没有依赖集合就不需要触发。
  dep.forEach((fn) => fn()); // 逐个执行 effect，完成更新。
} // trigger 函数结束。

function reactiveV3(data) {
  // reactiveV3: 将普通对象转成 Proxy 响应式对象。
  return new Proxy(data, {
    // 返回 Proxy 实例。
    get(target, key, receiver) {
      // get 拦截：读取属性时触发。
      track(target, key); // 读取时进行依赖收集。
      return Reflect.get(target, key, receiver); // 返回真实属性值。
    }, // get 结束。
    set(target, key, value, receiver) {
      // set 拦截：写入属性时触发。
      const oldValue = Reflect.get(target, key, receiver); // 先拿到旧值用于对比。
      const result = Reflect.set(target, key, value, receiver); // 完成真实写入并保存结果。
      if (oldValue !== value) trigger(target, key); // 值变化才触发更新。
      return result; // 返回写入结果，符合 Proxy 规范。
    }, // set 结束。
  }); // Proxy 配置结束。
} // reactiveV3 函数结束。

// 下面开始：将响应式系统与页面元素绑定，模拟 v-model。
function setupVue2Demo() {
  // setupVue2Demo: 初始化 Vue2 风格示例。
  const state = reactiveV2({ message: "hello vue2" }); // 创建响应式状态。
  const input = document.getElementById("v2-input"); // 获取 Vue2 输入框元素。
  const output = document.getElementById("v2-output"); // 获取 Vue2 文本显示元素。
  const randomBtn = document.getElementById("v2-random"); // 获取 Vue2 随机按钮元素。

  watchEffect(() => {
    // 注册自动更新函数（数据 -> 视图）。
    input.value = state.message; // 把数据同步到输入框 value。
    output.textContent = "Vue2 当前数据: " + state.message; // 把数据同步到文本区域。
  }); // watchEffect 注册结束。

  input.addEventListener("input", (e) => {
    // 监听输入事件（视图 -> 数据）。
    state.message = e.target.value; // 把输入框值回写到响应式数据。
  }); // input 事件绑定结束。

  randomBtn.addEventListener("click", () => {
    // 监听按钮点击事件，模拟“代码里改数据”。
    state.message = "v2-" + Math.random().toString(36).slice(2, 8); // 生成随机字符串并写回数据。
  }); // click 事件绑定结束。
} // setupVue2Demo 函数结束。

function setupVue3Demo() {
  // setupVue3Demo: 初始化 Vue3 风格示例。
  const state = reactiveV3({ message: "hello vue3" }); // 创建 Proxy 响应式状态。
  const input = document.getElementById("v3-input"); // 获取 Vue3 输入框元素。
  const output = document.getElementById("v3-output"); // 获取 Vue3 文本显示元素。
  const randomBtn = document.getElementById("v3-random"); // 获取 Vue3 随机按钮元素。

  effect(() => {
    // 注册 effect（数据 -> 视图）。
    input.value = state.message; // 同步数据到输入框。
    output.textContent = "Vue3 当前数据: " + state.message; // 同步数据到文本显示。
  }); // effect 注册结束。

  input.addEventListener("input", (e) => {
    // 监听输入事件（视图 -> 数据）。
    state.message = e.target.value; // 回写输入值到响应式数据。
  }); // input 事件绑定结束。

  randomBtn.addEventListener("click", () => {
    // 监听按钮点击事件，模拟数据主动变化。
    state.message = "v3-" + Math.random().toString(36).slice(2, 8); // 生成随机值并写回。
  }); // click 事件绑定结束。
} // setupVue3Demo 函数结束。

setupVue2Demo(); // 启动 Vue2 风格演示。
setupVue3Demo(); // 启动 Vue3 风格演示。
