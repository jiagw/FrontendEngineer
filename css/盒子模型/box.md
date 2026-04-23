# CSS 盒模型（Box Model）介绍

在浏览器中，每个元素都会被看作一个“盒子”。  
CSS 盒模型就是描述这个盒子如何占据空间、如何计算大小的规则。

## 1. 盒模型的四个组成部分

从内到外依次是：

1. **content（内容区）**  
   放文字、图片等真实内容的区域。
2. **padding（内边距）**  
   内容和边框之间的空白区域，背景颜色会延伸到 padding。
3. **border（边框）**  
   盒子的边线。
4. **margin（外边距）**  
   盒子和其他盒子之间的外部间距，背景不会延伸到 margin。

## 2. 一个元素实际占据的空间

默认情况下（`box-sizing: content-box`）：

- 元素总宽度 = `width + padding-left + padding-right + border-left + border-right`
- 元素总高度 = `height + padding-top + padding-bottom + border-top + border-bottom`
- 与其他元素的间距还要再加上 `margin`

也就是说，`width` 和 `height` 只表示内容区大小，不包含 padding 和 border。

## 3. 两种 box-sizing

### (1) content-box（默认值/标准盒模型）

- `width/height` 只作用于 content。
- 设置 padding 和 border 后，元素最终占据空间会变大。

### (2) border-box（推荐/怪异盒模型）

- `width/height` 包含 content + padding + border。
- 设置 padding、border 时，元素外部尺寸更容易保持不变。
- 常用于页面布局，计算更直观。

常见写法：

```css
* {
  box-sizing: border-box;
}
```

## 4. 简单示例

```css
.box {
  width: 200px;
  height: 100px;
  padding: 20px;
  border: 5px solid #333;
  margin: 10px;
}
```

- 如果是 `content-box`：元素可见总宽度为 `200 + 20*2 + 5*2 = 250px`
- 如果是 `border-box`：元素可见总宽度为 `200px`（content 会自动缩小）

## 5. 补充：margin 塌陷（垂直方向）

在普通文档流中，相邻块级元素的上下 `margin` 可能不会叠加，而是取较大值，这叫 **margin 塌陷**。  
这属于盒模型相关的常见现象，实际开发中可通过 BFC、padding、border 等方式避免。
