## 什么是 Loader

`Loader` 是 Webpack 用来处理**非 JavaScript 资源**的转换器。因为 Webpack 默认只能理解 JavaScript 和 JSON，所以像 `.css`、`.less`、图片、字体、`.vue`、`.ts` 等文件都需要通过对应的 Loader 先转换成 Webpack 能继续打包的模块。

## Loader 解决了什么问题

在前端工程化中，项目里不仅有 JS，还会有样式、图片和各种新语法文件；如果没有 Loader，Webpack 无法直接识别和处理这些资源。Loader 的作用就是把这些资源按规则转换、编译和预处理（例如把 ES6 转成 ES5、把 Less 转成 CSS），从而让它们可以被统一打包进最终产物。

一句话总结：**Loader 让 Webpack 从“只能打包 JS”变成“能打包整个前端项目”。**
## 最常见 Loader 配置示例（处理 CSS）
```js
// webpack.config.js
module.exports = {
module: {
rules: [
  {
    test: /\.css$/,
    use: ['style-loader', 'css-loader'],
  },
],
},
};
```
说明：`css-loader` 负责解析 CSS（支持 `@import` 和 `url()`），`style-loader` 负责把 CSS 通过 `<style>` 标签注入到页面中。
## less-loader 进阶示例（配合 PostCSS 自动加前缀）

先安装依赖：

```bash
npm i -D style-loader css-loader less less-loader postcss-loader autoprefixer
```

`webpack.config.js` 配置：

```js
module.exports = {
  module: {
    rules: [
      {
        test: /\.less$/,
        use: [
          'style-loader',
          'css-loader',
          'postcss-loader',
          {
            loader: 'less-loader',
            options: {
              lessOptions: {
                javascriptEnabled: true,
              },
            },
          },
        ],
      },
    ],
  },
};
```

`postcss.config.js` 配置：

```js
module.exports = {
  plugins: [require('autoprefixer')],
};
```

说明：Loader 执行顺序是从右到左，先由 `less-loader` 把 Less 编译成 CSS，再经过 `postcss-loader` 做兼容性处理，最后通过 `css-loader` 与 `style-loader` 生效到页面。
