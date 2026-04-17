// XMLHttpRequest 基础测试脚本
// 运行方式：在浏览器中通过 HTML 引入该文件，然后打开开发者工具查看输出。

function testGet() {
  const xhr = new XMLHttpRequest();
  xhr.open("GET", "https://jsonplaceholder.typicode.com/todos/1", true);

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      if (xhr.status >= 200 && xhr.status < 300) {
        console.log("[GET] 请求成功:", xhr.responseText);
      } else {
        console.error("[GET] 请求失败，状态码:", xhr.status);
      }
    }
  };

  xhr.onerror = function () {
    console.error("[GET] 网络错误");
  };

  xhr.send();
}

function testPost() {
  const xhr = new XMLHttpRequest();
  xhr.open("POST", "https://jsonplaceholder.typicode.com/posts", true);
  xhr.setRequestHeader("Content-Type", "application/json;charset=UTF-8");

  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status < 300) {
      console.log("[POST] 请求成功:", xhr.responseText);
    } else {
      console.error("[POST] 请求失败，状态码:", xhr.status);
    }
  };

  xhr.onerror = function () {
    console.error("[POST] 网络错误");
  };

  xhr.send(
    JSON.stringify({
      title: "xhr test",
      body: "post from xhr",
      userId: 1,
    })
  );
}

function testTimeout() {
  const xhr = new XMLHttpRequest();
  xhr.open("GET", "https://jsonplaceholder.typicode.com/todos/1", true);
  xhr.timeout = 1;

  xhr.ontimeout = function () {
    console.warn("[TIMEOUT] 请求超时测试触发");
  };

  xhr.onerror = function () {
    console.error("[TIMEOUT] 网络错误");
  };

  xhr.send();
}

// 按顺序执行三个测试
testGet();
testPost();
testTimeout();
