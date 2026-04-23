# Babel 和 SWC 介绍（以及 Vue 老项目迁移方案）

## 1. Babel 是什么

Babel 是 JavaScript 编译器，核心作用是把“新语法”转换成“旧环境可运行的语法”。

典型能力：

- 语法降级：如把 ES202x 转为 ES5
- Polyfill 注入：配合 `core-js` 按需补齐新 API
- 插件生态丰富：React、TypeScript、装饰器、按需引入等
- 与 Webpack 深度配合：常见是 `babel-loader`

一句话理解：**Babel 更像“功能齐全、生态成熟的万能编译器”。**

---

## 2. SWC 是什么

SWC（Speedy Web Compiler）是 Rust 编写的编译器，定位与 Babel 类似，但更强调性能。

典型特点：

- 编译速度很快（通常明显快于 Babel）
- 支持 JS/TS 转译、压缩、常见语法转换
- 配置风格更轻量（`.swcrc`）
- 生态在持续完善，但某些 Babel 特定插件能力可能无 1:1 对应

一句话理解：**SWC 更像“高性能的现代编译器”。**

---

## 3. Babel vs SWC（怎么选）

### Babel 更适合

- 项目依赖很多 Babel 插件（尤其是冷门/自定义插件）
- 需要非常细粒度的转换控制
- 老项目历史包袱重，稳定性优先于速度

### SWC 更适合

- 构建性能已经成为瓶颈（本地 dev、CI 构建慢）
- 语法转换需求相对标准（无需大量特殊 Babel 插件）
- 愿意做一轮可控迁移并验证兼容性

### 实战建议

- **先评估再替换**：不要“一步到位”全量切
- **优先替换 JS/TS 编译链路**，保持其他配置不动
- **先在分支灰度验证**，通过再合并

---

## 4. Vue 老项目从 Babel 升级到 SWC（Webpack / Vue CLI 思路）

> 目标：在尽量不影响业务代码的前提下，把 `babel-loader` 替换成 `swc-loader`，提升构建速度。

## 4.1 迁移前检查清单

先确认这几件事：

1. 当前项目是 Vue 2 还是 Vue 3（都可迁，但链路不同）
2. 是否大量使用 Babel 插件（特别是装饰器、class properties、自定义插件）
3. 是否依赖 `@babel/preset-env + core-js` 自动注入 polyfill
4. 浏览器兼容目标（`browserslist`）是否明确

如果你有很多强依赖 Babel 的插件，建议分阶段迁移：

- 第 1 阶段：仅把 JS/TS 主链路改为 SWC
- 第 2 阶段：再逐个替换/移除 Babel 特定插件

---

## 4.2 安装依赖

先安装 SWC 相关包：

```bash
npm i -D swc-loader @swc/core
```

如果你之前使用了 Babel 的 polyfill 方案，通常还需要保留：

```bash
npm i core-js regenerator-runtime
```

---

## 4.3 新增 `.swcrc`

在项目根目录创建 `.swcrc`（示例）：

```json
{
  "jsc": {
    "target": "es2017",
    "parser": {
      "syntax": "ecmascript",
      "jsx": false,
      "dynamicImport": true
    },
    "transform": {}
  },
  "module": {
    "type": "es6"
  },
  "sourceMaps": true
}
```

如果你有 TypeScript：

```json
{
  "jsc": {
    "target": "es2017",
    "parser": {
      "syntax": "typescript",
      "tsx": false,
      "decorators": true
    }
  }
}
```

---

## 4.4 修改 Webpack：`babel-loader` -> `swc-loader`

原来（示例）：

```js
{
  test: /\.m?js$/,
  exclude: /node_modules/,
  use: {
    loader: "babel-loader",
    options: {
      presets: ["@babel/preset-env"]
    }
  }
}
```

替换为：

```js
{
  test: /\.m?js$/,
  exclude: /node_modules/,
  use: {
    loader: "swc-loader"
  }
}
```

如果是 `vue-cli`，可以在 `vue.config.js` 里通过 `chainWebpack` 找到对应 rule 并替换 loader。

---

## 4.5 Vue 单文件组件（`.vue`）注意点

Vue 项目里，`.vue` 文件中的 `<script>` 会经过 `vue-loader` 再进入 JS/TS 编译链路。

你要确认：

- `vue-loader` 仍正常保留
- 对 `.js/.ts` 的 rule 已切换为 `swc-loader`
- 若有 JSX/TSX（少见于传统 Vue2 项目），需在 `.swcrc` 里开启对应 parser 选项

---

## 4.6 Polyfill 策略（最容易踩坑）

Babel 常用：

- `@babel/preset-env` + `useBuiltIns: "usage"` 自动按需注入

迁移到 SWC 后，通常建议改为“显式引入”：

在入口文件（如 `main.js`）里：

```js
import "core-js/stable";
import "regenerator-runtime/runtime";
```

然后结合 `browserslist` 控制目标环境。

---

## 4.7 常见问题与解决

### 1) 某些 Babel 插件失效

原因：SWC 不一定有同名插件或完全一致行为。  
处理：优先找 SWC 对应配置；找不到时，保留局部 Babel（混合链路过渡）。

### 2) 装饰器/类属性行为不一致

原因：Babel 与 SWC 在细节上可能不同。  
处理：明确装饰器语义版本，统一配置并加回归测试。

### 3) 打包后旧浏览器报错

原因：polyfill 注入策略变化。  
处理：检查 `core-js` 引入、`browserslist`、以及是否漏了 async/runtime 相关补丁。

---

## 4.8 推荐迁移流程（稳妥版）

1. 新建迁移分支
2. 记录当前基线（构建耗时、包体积、关键页面功能）
3. 安装 SWC 并替换 loader
4. 保留 Babel 配置文件但先不删除（便于回滚）
5. 补齐 polyfill 显式引入
6. 全量回归测试（登录、路由、异步请求、权限、表单、图表）
7. CI 通过后再清理无用 Babel 依赖

---

## 5. 一个务实结论

对“Vue 老项目”来说，迁移 SWC 的核心不是语法本身，而是：

- 插件兼容
- polyfill 策略
- 回归验证成本

只要你按“**小步迁移 + 可回滚**”推进，通常都能在风险可控的前提下拿到明显的构建提速收益。

---

如果你愿意，我可以下一步直接基于你当前项目目录，给你出一份“可直接粘贴”的 `.swcrc` 和 `webpack/vue.config.js` 改造草案（按你实际 Vue 版本来配）。
