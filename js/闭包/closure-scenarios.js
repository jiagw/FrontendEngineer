/**
 * 闭包（Closure）场景详解
 *
 * 运行方式：
 *   - Node：在该目录执行 `node closure-scenarios.js`
 *   - 浏览器：用 script 引入本文件，或把片段复制到控制台
 *
 * 每个场景用独立函数封装，便于单步调试；底部 runAll() 会依次演示。
 */

'use strict'

// ---------------------------------------------------------------------------
// 场景 1：最简闭包 —— 外层函数已 return，内层仍能读外层变量
// ---------------------------------------------------------------------------
/**
 * 词法环境：inner 在 outer 内部「定义」，因此 inner 的词法环境链上挂着 outer 的变量对象。
 * outer 执行完毕后，若返回的 inner 仍被全局变量持有，则 outer 的局部环境不会被回收。
 */
function scenario01_basicRead() {
  console.log('\n=== 场景1：基础读取 ===')
  function outer() {
    const secret = '来自 outer 的 secret'
    function inner() {
      console.log(secret)
    }
    return inner
  }
  const fn = outer()
  fn() // 此时 outer 栈帧已弹出，但 secret 仍随闭包存活
}

// ---------------------------------------------------------------------------
// 场景 2：闭包可「写」外层变量 —— 状态在多次调用间延续
// ---------------------------------------------------------------------------
/**
 * 同一闭包函数多次调用，读写的是同一份外层绑定（同一盒子的 n）。
 */
function scenario02_mutableState() {
  console.log('\n=== 场景2：可写状态 ===')
  function makeCounter() {
    let n = 0
    return function () {
      n += 1
      return n
    }
  }
  const next = makeCounter()
  console.log(next(), next(), next()) // 1 2 3
}

// ---------------------------------------------------------------------------
// 场景 3：两个内层函数共享同一份外层变量
// ---------------------------------------------------------------------------
/**
 * 返回对象里多个方法，都闭包到同一个 `balance`，形成「私有字段 + 多个接口」。
 */
function scenario03_sharedByTwoInners() {
  console.log('\n=== 场景3：多方法共享外层变量 ===')
  function createAccount(initial) {
    let balance = initial
    return {
      deposit(x) {
        balance += x
        return balance
      },
      withdraw(x) {
        balance -= x
        return balance
      },
      getBalance() {
        return balance
      }
    }
  }
  const acc = createAccount(100)
  console.log(acc.deposit(50), acc.withdraw(30), acc.getBalance()) // 150 120 120
}

// ---------------------------------------------------------------------------
// 场景 4：每次调用外层工厂，得到「互不干扰」的闭包
// ---------------------------------------------------------------------------
/**
 * 每调一次 makeCounter()，都会新建一层词法环境，因此 c1、c2 的 n 不是同一个。
 */
function scenario04_independentClosures() {
  console.log('\n=== 场景4：独立闭包实例 ===')
  function makeCounter() {
    let n = 0
    return () => ++n
  }
  const c1 = makeCounter()
  const c2 = makeCounter()
  console.log(c1(), c1(), c2(), c1()) // 1 2 1 3
}

// ---------------------------------------------------------------------------
// 场景 5：工厂 / 偏函数 —— 外层参数被「记住」
// ---------------------------------------------------------------------------
/**
 * 外层形参 k 被内层函数闭包，相当于生成了「乘以固定 k」的专用函数。
 */
function scenario05_factoryPartial() {
  console.log('\n=== 场景5：工厂 / 偏函数 ===')
  function makeMultiplier(k) {
    return function (x) {
      return x * k
    }
  }
  const triple = makeMultiplier(3)
  console.log(triple(4), triple(10)) // 12 30
}

// ---------------------------------------------------------------------------
// 场景 6：柯里化风格 —— 多层嵌套，逐层闭包
// ---------------------------------------------------------------------------
/**
 * 每返回一层函数，多闭包一层参数；常用于参数分步传入、复用配置。
 */
function scenario06_currying() {
  console.log('\n=== 场景6：柯里化 ===')
  function add(a) {
    return function (b) {
      return function (c) {
        return a + b + c
      }
    }
  }
  console.log(add(1)(2)(3)) // 6
}

// ---------------------------------------------------------------------------
// 场景 7：循环 + let —— 每次迭代新的块级绑定，回调各自闭包自己的 i
// ---------------------------------------------------------------------------
/**
 * let 在 for 循环体中每次迭代创建新的词法绑定，因此 3 个 setTimeout 各捕获自己的 i。
 * （与场景 8 的 var 形成对比。）
 */
function scenario07_forLetAndAsync() {
  console.log('\n=== 场景7：for + let + 异步（正确）===')
  for (let i = 0; i < 3; i++) {
    setTimeout(() => console.log('let i =', i), 0)
  }
  // 输出顺序可能为 0 1 2（微任务/宏任务调度下顺序仍各自为 0、1、2）
}

// ---------------------------------------------------------------------------
// 场景 8：经典坑 —— for + var + 异步，闭包共享同一个 i
// ---------------------------------------------------------------------------
/**
 * var 没有块作用域，整个循环只有一个 i；定时器触发时循环已结束，常见现象是打印多个 3。
 * 修复思路：改用 let；或 IIFE 立刻传参复制当前值；或 forEach 第二参数传入索引。
 */
function scenario08_forVarPitfall() {
  console.log('\n=== 场景8：for + var + 异步（易错）===')
  for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log('var i =', i), 0)
  }
  // 常见输出：var i = 3 出现三次

  console.log('--- IIFE 传参修复 ---')
  for (var j = 0; j < 3; j++) {
    ;(function (captured) {
      setTimeout(() => console.log('IIFE captured =', captured), 10)
    })(j)
  }
}

// ---------------------------------------------------------------------------
// 场景 9：数组里存一堆函数 —— 每个函数闭包自己的索引或数据
// ---------------------------------------------------------------------------
/**
 * 若在循环里创建函数并 push，需注意是用「传参」还是「let」让每个函数看到不同的值。
 */
function scenario09_functionArray() {
  console.log('\n=== 场景9：函数数组与闭包 ===')
  const fns = []
  for (let k = 0; k < 3; k++) {
    fns.push(function () {
      return k
    })
  }
  console.log(fns.map((f) => f())) // [0, 1, 2]
}

// ---------------------------------------------------------------------------
// 场景 10：IIFE（立即执行函数）+ 闭包 —— 老派「单文件模块」
// ---------------------------------------------------------------------------
/**
 * 外层 (function () { ... })() 创造私有作用域，内部 return 的对象是唯一出口，
 * 外部无法直接改闭包内的 privateVar。
 */
function scenario10_iifeModule() {
  console.log('\n=== 场景10：IIFE 模块模式 ===')
  const myModule = (function () {
    let privateVar = 0
    return {
      inc() {
        privateVar++
        return privateVar
      }
    }
  })()
  console.log(myModule.inc(), myModule.inc())
  // myModule.privateVar 不存在，无法从外访问
}

// ---------------------------------------------------------------------------
// 场景 11：高阶函数 —— map/filter 的回调天然形成闭包
// ---------------------------------------------------------------------------
/**
 * 回调函数定义在另一函数体内时，可以访问外层的 multiplier、arr 等。
 */
function scenario11_higherOrder() {
  console.log('\n=== 场景11：高阶函数中的闭包 ===')
  function scaleArray(arr, multiplier) {
    return arr.map(function (item) {
      return item * multiplier // 闭包捕获 multiplier
    })
  }
  console.log(scaleArray([1, 2, 3], 10)) // [10, 20, 30]
}

// ---------------------------------------------------------------------------
// 场景 12：Promise / then —— 微任务里的闭包同样捕获外层变量
// ---------------------------------------------------------------------------
function scenario12_promiseClosure() {
  console.log('\n=== 场景12：Promise 与闭包 ===')
  const label = '外层 label'
  Promise.resolve(1).then(function (v) {
    console.log(label, v) // 仍能读到 label
  })
}

// ---------------------------------------------------------------------------
// 场景 13：闭包与 this —— 二者无关（易混点）
// ---------------------------------------------------------------------------
/**
 * 闭包解决的是「访问哪些变量」；this 由「调用方式」决定。
 * 下面 obj.getName 赋给变量后作为普通函数调用，this 不是 obj。
 */
function scenario13_closureVsThis() {
  console.log('\n=== 场景13：闭包 ≠ this ===')
  const outerName = 'outer 词法变量'
  const obj = {
    name: 'obj',
    getName() {
      return function () {
        // 内层没有自己的 name，会沿词法链找到 outerName？不会，这里演示的是 this
        console.log('this === obj ?', this === obj)
        console.log('词法 outerName:', outerName)
      }
    }
  }
  const standalone = obj.getName()
  standalone() // 严格模式下 this 为 undefined；非严格可能为 window
}

// ---------------------------------------------------------------------------
// 场景 14：「只捕获需要的数据」—— 避免闭包无意拖住大对象
// ---------------------------------------------------------------------------
/**
 * 若内层函数被长期持有（如全局、定时器），引擎会让整个外层词法环境中
 * 仍被分析为「可能被内层引用」的绑定保持存活。习惯上只把必要字段解构或拷贝进内层使用的变量。
 */
function scenario14_minimizeCapture() {
  console.log('\n=== 场景14：缩小闭包捕获范围（示意）===')
  function badStyle(big) {
    const huge = big
    return function () {
      return 1 // 未用到 huge，但不同引擎优化程度不同，写法上仍应避免挂无用大对象
    }
  }
  function betterStyle(big) {
    const onlyNeed = big.id
    return function () {
      return onlyNeed
    }
  }
  const big = { id: 42, data: new Array(1e5).fill(0) }
  console.log('better:', betterStyle(big)())
  console.log('（说明）内层若完全不引用 huge，理想情况下可被优化；业务里显式只闭包小字段更清晰。')
}

// ---------------------------------------------------------------------------
// 场景 15：防抖 debounce —— 闭包保存 timer 与最后一次参数（实用模式）
// ---------------------------------------------------------------------------
/**
 * 返回的包装函数每次调用时都能读写同一份 timer，实现「多次触发只认最后一次」。
 */
function scenario15_debouncePattern() {
  console.log('\n=== 场景15：防抖（闭包保存 timer）===')
  function debounce(fn, wait) {
    let timer = null
    return function (...args) {
      clearTimeout(timer)
      timer = setTimeout(() => fn.apply(this, args), wait)
    }
  }
  const log = debounce((msg) => console.log('debounced:', msg), 50)
  log('a')
  log('b')
  log('c')
  // 约 50ms 后只打印 c（Node 下需进程存活，runAll 末尾有短暂延迟）
}

// ---------------------------------------------------------------------------
// 统一运行（含短延迟以便观察异步输出）
// ---------------------------------------------------------------------------
function runAll() {
  scenario01_basicRead()
  scenario02_mutableState()
  scenario03_sharedByTwoInners()
  scenario04_independentClosures()
  scenario05_factoryPartial()
  scenario06_currying()
  scenario07_forLetAndAsync()
  scenario08_forVarPitfall()
  scenario09_functionArray()
  scenario10_iifeModule()
  scenario11_higherOrder()
  scenario12_promiseClosure()
  scenario13_closureVsThis()
  scenario14_minimizeCapture()
  scenario15_debouncePattern()

  setTimeout(() => {
    console.log('\n=== 全部场景调度结束（异步部分可能仍在打印）===')
  }, 120)
}

runAll()
