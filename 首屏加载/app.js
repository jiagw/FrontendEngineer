// 方案一：DOM 解析完成时刻（相对导航开始，单位 ms，与 Performance 条目同一套时间轴）
document.addEventListener("DOMContentLoaded", (event) => {
  const ms = performance.now();
  const el = document.getElementById("dcl-ms");
  if (el) el.textContent = ms.toFixed(2);
  console.log("first contentful painting | DOMContentLoaded @", ms.toFixed(2), "ms");
});

// 方案二：FCP 一般在首次绘制之后才写入，放在 load 后读取更可靠
window.addEventListener("load", () => {
  const entry = performance.getEntriesByName("first-contentful-paint")[0];
  if (entry) {
    console.log(entry.startTime);
    // 等价于直接写：
    // performance.getEntriesByName("first-contentful-paint")[0].startTime
  }
});

// performance.getEntriesByName("first-contentful-paint")[0]
// 会返回一个 PerformancePaintTiming 的实例，结构如下：
// {
//   name: "first-contentful-paint",
//   entryType: "paint",
//   startTime: 507.80000002123415,
//   duration: 0,
// };
