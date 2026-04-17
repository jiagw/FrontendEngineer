/**
 * 装饰器测试文件（纯 JavaScript 版本）
 * 运行方式：在当前目录执行 `node 装饰器-test.js`
 *
 * 说明：
 * 1) JS 原生环境不一定支持 @decorator 语法
 * 2) 这里用高阶函数模拟“装饰器增强”
 */

// -----------------------------
// 通用装饰器工具（函数增强）
// -----------------------------
function decorateMethod(obj, methodName, decorator) {
  const original = obj[methodName];
  obj[methodName] = decorator(original, methodName);
}

// 1. 日志装饰器
function withLog(fn, methodName) {
  return function (...args) {
    const start = Date.now();
    console.log(`[LOG] ${methodName} 入参:`, args);
    const result = fn.apply(this, args);
    const end = Date.now();
    console.log(`[LOG] ${methodName} 返回:`, result);
    console.log(`[LOG] ${methodName} 耗时: ${end - start}ms`);
    return result;
  };
}

// 2. 权限装饰器工厂
function withAuth(requiredRole, getCurrentUser) {
  return function (fn, methodName) {
    return function (...args) {
      const user = getCurrentUser();
      if (!user || user.role !== requiredRole) {
        throw new Error(`[AUTH] ${methodName} 需要角色: ${requiredRole}`);
      }
      return fn.apply(this, args);
    };
  };
}

// 3. 防抖装饰器工厂
function withDebounce(wait) {
  return function (fn) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  };
}

// 4. 缓存装饰器
function withMemoize(fn, methodName) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log(`[MEMO] ${methodName} 命中缓存: ${key}`);
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    console.log(`[MEMO] ${methodName} 写入缓存: ${key}`);
    return result;
  };
}

// 5. 异常处理装饰器工厂（支持同步/异步）
function withCatchError(message) {
  return function (fn, methodName) {
    return async function (...args) {
      try {
        return await fn.apply(this, args);
      } catch (error) {
        console.error(`[ERROR] ${methodName}: ${message}`);
        console.error("        原始错误:", error.message);
        return null;
      }
    };
  };
}

// -----------------------------
// 示例 1：日志 + 缓存
// -----------------------------
class MathService {
  fib(n) {
    if (n <= 1) return n;
    return this.fib(n - 1) + this.fib(n - 2);
  }
}

const math = new MathService();
decorateMethod(math, "fib", withMemoize);
decorateMethod(math, "fib", withLog);

console.log("\n===== 示例1：日志 + 缓存 =====");
console.log("fib(10) =", math.fib(10));
console.log("fib(10) =", math.fib(10)); // 第二次应有缓存提示

// -----------------------------
// 示例 2：权限校验
// -----------------------------
class AdminService {
  deleteUser(userId) {
    return `用户 ${userId} 已删除`;
  }
}

let currentRole = "editor";
const adminService = new AdminService();
decorateMethod(
  adminService,
  "deleteUser",
  withAuth("admin", () => ({ name: "Tom", role: currentRole }))
);

console.log("\n===== 示例2：权限校验 =====");
try {
  console.log(adminService.deleteUser(1001));
} catch (e) {
  console.error(e.message);
}
currentRole = "admin";
console.log(adminService.deleteUser(1001));

// -----------------------------
// 示例 3：防抖
// -----------------------------
class SearchBox {
  onInput(keyword) {
    console.log(`[SEARCH] 发起请求: ${keyword}`);
  }
}

const searchBox = new SearchBox();
decorateMethod(searchBox, "onInput", withDebounce(400));

console.log("\n===== 示例3：防抖 =====");
searchBox.onInput("v");
searchBox.onInput("vu");
searchBox.onInput("vue");
searchBox.onInput("vue3");
// 只有最后一次会在 400ms 后触发

// -----------------------------
// 示例 4：异常处理（异步）
// -----------------------------
class ApiService {
  async getUserInfo(id) {
    if (id === 1) return { id: 1, name: "Alice" };
    throw new Error("network error");
  }
}

const apiService = new ApiService();
decorateMethod(apiService, "getUserInfo", withCatchError("获取用户信息失败"));

console.log("\n===== 示例4：异常处理（异步） =====");

async function runAsyncTests() {
  const ok = await apiService.getUserInfo(1);
  console.log("getUserInfo(1) =>", ok);

  const fail = await apiService.getUserInfo(2);
  console.log("getUserInfo(2) =>", fail); // null
}

runAsyncTests();
