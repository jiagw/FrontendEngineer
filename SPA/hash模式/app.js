const app = document.getElementById("app");
const navLinks = document.querySelectorAll(".nav a");

const routes = {
  "/": () => `
    <section class="card">
      <h2>首页</h2>
      <p>这是一个使用 <code>location.hash</code> 实现的单页应用。</p>
      <p>点击上方导航，URL 中 <code>#</code> 后面的路径会改变，但页面不会整页刷新。</p>
    </section>
  `,
  "/about": () => `
    <section class="card">
      <h2>关于</h2>
      <p>Hash 模式适合纯静态部署，不依赖服务端路由回退。</p>
    </section>
  `,
  "/contact": () => `
    <section class="card">
      <h2>联系</h2>
      <p>你可以在此页放联系方式、表单或其他交互内容。</p>
    </section>
  `
};

function getCurrentPath() {
  const hash = location.hash || "#/";
  console.log(location);
  return hash.replace(/^#/, "");
}

function setActiveLink(path) {
  navLinks.forEach((link) => {
    console.log(link);
    const linkPath = link.getAttribute("href").replace(/^#/, "");
    link.classList.toggle("active", linkPath === path);
  });
}

function render() {
  const path = getCurrentPath();
  const page = routes[path];

  if (page) {
    app.innerHTML = page();
    setActiveLink(path);
    return;
  }

  app.innerHTML = `
    <section class="card">
      <h2>404</h2>
      <p>未找到路径：<code>${path}</code></p>
      <p><a href="#/">返回首页</a></p>
    </section>
  `;
  setActiveLink("");
}

window.addEventListener("hashchange", render);
window.addEventListener("load", render);
