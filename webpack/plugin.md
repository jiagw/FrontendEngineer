# Webpack Plugin 详解

`Plugin` 是 Webpack 生态中最核心的扩展机制之一。  
如果把 `loader` 理解为“处理某一类模块内容的转换器”，那么 `plugin` 更像“参与整个构建流程的增强器”，可以在打包前、打包中、打包后做各种事情。

---

## 1. Plugin 是什么？

`plugin` 本质上是一个包含 `apply(compiler)` 方法的类（或对象），通过监听 Webpack 生命周期钩子（hooks）来扩展功能。

它可以做的事非常多，例如：

- 打包前清理目录
- 生成 HTML 文件并自动注入资源
- 抽离 CSS
- 压缩 JS/CSS
- 定义环境变量
- 拷贝静态资源
- 产物分析

一句话：`loader` 解决“模块如何被转换”，`plugin` 解决“构建流程如何被增强”。

---

## 2. Plugin 与 Loader 的区别

- `loader`：
  - 主要处理模块内容（如 `.js`、`.css`、`.png`）
  - 执行链条通常在 `module.rules` 中配置
  - 更偏“文件级转换”

- `plugin`：
  - 作用于整个构建生命周期
  - 在 `plugins` 数组中配置
  - 更偏“流程级能力扩展”

---

## 3. 基础使用方式

在 `webpack.config.js` 中通过 `plugins` 配置：

```js
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = {
  mode: "development",
  entry: "./src/index.js",
  output: {
    filename: "bundle.js",
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),
  ],
};
```

关键点：

- `plugins` 是一个数组
- 多数插件需要 `new` 实例化
- 插件通常通过构造参数接收配置

---

## 4. Plugin 工作原理（简化理解）

Webpack 内部基于 `Tapable` 实现了大量钩子。  
插件通过 `apply(compiler)` 拿到 `compiler`（编译器）对象，在对应时机注册回调。

流程理解：

1. Webpack 启动构建
2. 触发某个生命周期钩子（如 `emit`、`done`）
3. 插件在该钩子中执行逻辑
4. 影响输出结果或构建行为

---

## 5. 自定义一个简单 Plugin

```js
class MyPlugin {
  apply(compiler) {
    compiler.hooks.done.tap("MyPlugin", (stats) => {
      console.log("构建完成");
    });
  }
}

module.exports = MyPlugin;
```

在配置中使用：

```js
const MyPlugin = require("./plugins/MyPlugin");

module.exports = {
  // ...
  plugins: [new MyPlugin()],
};
```

---

## 6. 常用 Plugin（重点）

下面按使用场景整理常见插件。

### 6.1 `html-webpack-plugin`（几乎必用）

作用：

- 自动生成 HTML 文件
- 自动把打包产物（JS/CSS）注入 HTML
- 支持模板文件

安装：

```bash
npm i -D html-webpack-plugin
```

使用：

```js
const HtmlWebpackPlugin = require("html-webpack-plugin");

plugins: [
  new HtmlWebpackPlugin({
    template: "./public/index.html",
    filename: "index.html",
    minify: true, // 生产环境可压缩 HTML
  }),
];
```

---

### 6.2 `clean-webpack-plugin`

作用：

- 每次构建前清理输出目录（如 `dist`）
- 避免旧文件残留导致混乱

安装：

```bash
npm i -D clean-webpack-plugin
```

使用：

```js
const { CleanWebpackPlugin } = require("clean-webpack-plugin");

plugins: [new CleanWebpackPlugin()];
```

---

### 6.3 `mini-css-extract-plugin`

作用：

- 把 CSS 从 JS 中抽离成独立文件
- 便于缓存与并行加载（生产环境常用）

安装：

```bash
npm i -D mini-css-extract-plugin
```

使用（配合 loader）：

```js
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = {
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader"],
      },
    ],
  },
  plugins: [new MiniCssExtractPlugin({ filename: "css/[name].[contenthash:8].css" })],
};
```

---

### 6.4 `css-minimizer-webpack-plugin`

作用：

- 压缩 CSS 代码
- 通常与生产模式搭配

安装：

```bash
npm i -D css-minimizer-webpack-plugin
```

使用：

```js
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");

module.exports = {
  optimization: {
    minimizer: [
      "...", // 保留默认 JS 压缩器
      new CssMinimizerPlugin(),
    ],
  },
};
```

---

### 6.5 `copy-webpack-plugin`

作用：

- 把静态资源直接复制到输出目录（不经模块打包）
- 适合 favicon、robots.txt、静态配置文件等

安装：

```bash
npm i -D copy-webpack-plugin
```

使用：

```js
const CopyWebpackPlugin = require("copy-webpack-plugin");

plugins: [
  new CopyWebpackPlugin({
    patterns: [{ from: "public", to: "." }],
  }),
];
```

---

### 6.6 `webpack-bundle-analyzer`

作用：

- 可视化分析打包体积
- 排查“哪个包太大”

安装：

```bash
npm i -D webpack-bundle-analyzer
```

使用：

```js
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

plugins: [new BundleAnalyzerPlugin()];
```

---

### 6.7 `DefinePlugin`（Webpack 内置）

作用：

- 在编译时注入全局常量
- 常用于区分开发/生产环境

使用（无需安装）：

```js
const webpack = require("webpack");

plugins: [
  new webpack.DefinePlugin({
    __DEV__: JSON.stringify(true),
    "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV),
  }),
];
```

---

## 7. 开发与生产推荐组合

开发环境（dev）常见：

- `html-webpack-plugin`
- `DefinePlugin`

生产环境（prod）常见：

- `html-webpack-plugin`
- `clean-webpack-plugin`
- `mini-css-extract-plugin`
- `css-minimizer-webpack-plugin`
- `copy-webpack-plugin`
- `webpack-bundle-analyzer`（按需开启）

---

## 8. 学习建议

1. 先掌握 2~3 个高频插件：`html-webpack-plugin`、`clean-webpack-plugin`、`mini-css-extract-plugin`
2. 再理解生命周期与自定义插件写法
3. 最后结合项目性能优化（压缩、分包、分析体积）

这样学习路径最清晰，也最贴近真实项目。

---

## 9. 一句话面试总结

Webpack 的 `plugin` 本质是通过 `apply` 挂载到编译生命周期钩子上、用于扩展整个构建流程能力的机制，而 `loader` 只负责单个模块内容转换。

