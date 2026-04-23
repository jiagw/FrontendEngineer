
(function(modules){
  const cache = {};
  function require(id) {
    if (!modules[id]) {
      throw new Error('Cannot find module: ' + id);
    }
    if (cache[id]) return cache[id].exports;
    const module = { exports: {} };
    cache[id] = module;
    modules[id](module, module.exports, require);
    return module.exports;
  }
  require('D:/stu/前端学习/webpack/webpack-demo/src/index.js');
})({
'D:/stu/前端学习/webpack/webpack-demo/src/message.js': function(module, exports, require){module.exports = "Hello mini webpack";},
'D:/stu/前端学习/webpack/webpack-demo/src/index.js': function(module, exports, require){const message = require('D:/stu/前端学习/webpack/webpack-demo/src/message.js');

console.log(message);}
});
