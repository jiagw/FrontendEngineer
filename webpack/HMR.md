# Webpack HMR（Hot Module Replacement）详解

Webpack HMR（模块热替换）是 Webpack 在开发环境中的核心能力之一。  
它可以在**不刷新整个页面**的情况下，替换运行中的 JavaScript、CSS 等模块，并尽量保留页面状态（如输入框内容、路由位置、组件局部状态）。

---

## 1. HMR 的核心价值

- **保留状态**：减少因整页刷新导致的状态丢失。
- **反馈更快**：改完代码几乎立即生效，提升开发体验。
- **增量更新**：只更新变化的模块，而不是重新加载整包。
- **调试更顺滑**：更容易定位问题，减少“刷新导致问题消失”的情况。

---

## 2. HMR 的工作原理（客户端 + 服务端协作）

HMR 本质上是基于 **WebSocket 通知 + 增量构建产物** 的机制。

### 2.1 关键角色

- `webpack-dev-server`（WDS）  
负责监听文件变化、触发编译，并通过 WebSocket 通知浏览器。
- `HotModuleReplacementPlugin`  
负责在打包结果中注入 HMR runtime（开发模式常自动启用）。
- HMR Runtime（浏览器端）  
与 WDS 通信，拉取更新并尝试应用模块替换。

### 2.2 更新流程

1. 启动 `webpack serve`，完成首次编译并注入 runtime。
2. 浏览器与 WDS 建立 WebSocket 长连接。
3. 文件变更后，Webpack 进行增量编译（输出保存在内存中）。
4. 生成热更新资源：
  - `xxx.hot-update.json`：本次哪些 chunk/module 变了。
  - `xxx.hot-update.js`：更新后的模块代码。
5. WDS 通过 WebSocket 推送新的编译 hash。
6. Runtime 根据 hash 拉取 Manifest 和 Update Chunk。
7. Runtime 沿依赖链寻找 `module.hot.accept()` 定义的“可接受边界”并替换模块。
8. 若没有可接受边界，则回退为整页刷新（full reload）。

---

## 3. Webpack 5 中如何启用 HMR

`webpack-dev-server` v4+ 默认启用 HMR。推荐显式写出配置，便于团队理解。

```js
// webpack.config.js
const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  mode: 'development',
  entry: { app: './src/index.js' },
  output: {
    filename: '[name].bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  devServer: {
    hot: true, // 显式开启 HMR
    open: true,
    // liveReload: false, // 需要时可关闭 LiveReload（自动刷新页面），避免与 HMR 混用干扰
  },
  plugins: [
    new HtmlWebpackPlugin({ template: './src/index.html' }),
    new webpack.HotModuleReplacementPlugin(),
  ],
};
```

---

## 4. 业务代码如何接受热更新

> 注意：HMR 不是“所有模块自动无感生效”。  
> 只有声明了接受更新的模块（或框架内部已帮你处理）才会被安全替换。

### 4.1 `module.hot.accept` 基本用法

```js
// src/index.js
import { render } from './render';

render();

if (module.hot) {
  // 当 render 模块更新后，重新执行渲染逻辑
  module.hot.accept('./render', () => {
    render();
  });
}
```

### 4.2 `module.hot.dispose` 状态迁移与清理

```js
// src/counter.js
let timer = null;
let count = 0;

export function start() {
  timer = setInterval(() => {
    count += 1;
    console.log('count:', count);
  }, 1000);
}

if (module.hot) {
  module.hot.dispose((data) => {
    data.count = count; // 保存状态
    clearInterval(timer); // 清理副作用
  });

  if (module.hot.data?.count != null) {
    count = module.hot.data.count; // 恢复状态
  }
}
```

---

## 5. CSS/SCSS 的热更新

样式热更新通常由 `style-loader` 自动处理，业务代码无需手写 `accept`。

```js
// webpack.config.js
module.exports = {
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
};
```

> 如果把 CSS 抽离为独立文件（例如使用 `MiniCssExtractPlugin`），开发环境热更新行为会与 `style-loader` 不同，需按插件文档配置。

---

## 6. HMR 与 LiveReload 的区别


| 对比项  | HMR      | LiveReload |
| ---- | -------- | ---------- |
| 更新粒度 | 模块级替换    | 整页刷新       |
| 状态保留 | 尽可能保留    | 通常丢失       |
| 速度体验 | 更快、更平滑   | 相对慢        |
| 适用场景 | 日常前端开发首选 | 兜底刷新机制     |


---

## 7. 常见问题与排查思路

### 7.1 修改代码后仍然整页刷新

- 检查是否存在 `module.hot.accept`（或框架是否已处理边界）。
- 检查控制台是否有 HMR apply 失败信息。
- 确认不是语法错误导致编译失败。

### 7.2 状态丢失或重复副作用

- 在 `dispose` 中清理定时器、事件监听、订阅连接。
- 用 `module.hot.data` 做必要状态迁移。

### 7.3 更新不生效

- 检查资源路径与 devServer 配置是否正确。
- 检查是否有缓存/代理干扰热更新资源请求。
- 确认开发环境没有误用生产构建配置。

---

## 8. 最佳实践

- 将“可热更新边界”放在页面入口或组件边界，避免层层冒泡。
- 副作用集中管理（事件、定时器、连接），统一在 `dispose` 清理。
- 开发环境优先保证可观察性：保留 HMR 日志，方便排查。
- 对不兼容 HMR 的第三方模块做隔离，必要时接受整页刷新兜底。

---

## 9. 总结

HMR 的本质是：**在运行时替换模块，而不是刷新页面**。  
它通过 WebSocket 获取变更通知，通过热更新清单和增量代码完成替换，再结合 `accept/dispose` 实现“快反馈 + 少丢状态”的开发体验。  
在现代工程化脚手架（如 Vue CLI、Create React App、Vite 的同类机制）中，这类能力通常已默认集成，但理解其原理有助于更高效地调试与优化开发流程。