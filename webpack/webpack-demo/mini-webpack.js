const fs = require('fs');
const path = require('path');

/**
 * mini webpack（教学版）
 * 你可以把整个流程分成两步：
 * 1) buildModules：把“文件依赖关系”整理成 modules 对象（模块图）
 * 2) bundle：把 modules + 运行时 require 打包成一个可执行的 bundle.js
 */

// 第 1 步：构建模块图（Module Graph）
function buildModules(entry) {
  // modules 结构示意：
  // {
  //   '绝对路径A': '转换后的源码A',
  //   '绝对路径B': '转换后的源码B'
  // }
  const modules = {};
  // 入口模块 id：后续运行时会从这里开始执行
  // 统一为 / 是为了避免 Windows 下 \ 带来的转义问题
  const entryId = path.resolve(entry).replace(/\\/g, '/');

  // DFS（深度优先）递归遍历依赖
  function traverse(file) {
    // 当前文件作为模块 id（统一路径格式）
    const fixedFile = file.replace(/\\/g, '/');
    // 去重：已经处理过就不再重复处理（防循环依赖导致死递归）
    if (modules[fixedFile]) return;

    // 读出当前模块源码
    const content = fs.readFileSync(file, 'utf8');

    // transformedCode 是“可直接进入 bundle”的代码版本
    let transformedCode = content;

    // 用正则找出所有 require('xxx') 或 require("xxx")
    const requires = content.match(/require\(['"](.+?)['"]\)/g) || [];
    requires.forEach((req) => {
      // 从 require 语句中提取相对路径，如 ./message.js
      const relPath = req.match(/require\(['"](.+?)['"]\)/)[1];
      // 转成绝对路径，作为真实模块 id
      const absPath = path.resolve(path.dirname(file), relPath);
      const fixedDep = absPath.replace(/\\/g, '/');

      // 核心转换：
      // require('./message.js') -> require('D:/.../message.js')
      // 这样运行时 require(id) 才能直接用 id 在 modules 中查到模块工厂函数
      transformedCode = transformedCode.replace(req, `require('${fixedDep}')`);

      // 继续递归收集这个依赖模块
      traverse(absPath);
    });

    // 保存当前模块（注意存的是转换后的代码）
    modules[fixedFile] = transformedCode;
  }

  // 从入口开始构图
  traverse(path.resolve(entry));
  return { modules, entryId };
}

// 第 2 步：生成 bundle 字符串（内含一个简化版 CommonJS 运行时）
function bundle(modules, entryId) {
  return `
(function(modules){
  // cache：模块缓存，保证“同一模块只执行一次”
  const cache = {};

  // 运行时 require 的职责：
  // 1) 检查模块是否存在
  // 2) 命中缓存则直接返回 exports
  // 3) 首次加载则创建 module 对象并执行模块工厂函数
  function require(id) {
    if (!modules[id]) {
      throw new Error('Cannot find module: ' + id);
    }

    // 已执行过：直接复用导出结果
    if (cache[id]) return cache[id].exports;

    // 每个模块都有独立的 module / exports 对象
    const module = { exports: {} };
    // 先放入缓存，再执行工厂函数，可一定程度处理循环引用
    cache[id] = module;

    // 执行模块工厂函数：
    // function(module, exports, require){ ...源码... }
    modules[id](module, module.exports, require);

    // 返回该模块对外暴露的值（CommonJS 规范）
    return module.exports;
  }

  // 程序启动点：执行入口模块
  require('${entryId}');
})({
${Object.entries(modules).map(([id, code]) => (
  // 每个模块被包装为工厂函数，延迟到 require 时执行
  `'${id}': function(module, exports, require){${code}}`
)).join(',\n')}
});
`;
}

// 打包入口：构图 -> 生成 bundle -> 写入 dist/bundle.js
const { modules, entryId } = buildModules('./src/index.js');
fs.mkdirSync('./dist', { recursive: true });
fs.writeFileSync('./dist/bundle.js', bundle(modules, entryId));