const app = document.getElementById("app");
const links = document.querySelectorAll("[data-link]");

const routes = {
  "/": () => `
    <section class="card">
      <h2>首页</h2>
      <p>这是一个基于 <code>History API</code> 的单页应用。</p>
      <p>点击导航后地址栏会变化，但页面不会整页刷新。</p>
    </section>
  `,
  "/about": () => `
    <section class="card">
      <h2>关于</h2>
      <p>History 模式 URL 更干净，不包含 <code>#</code>。</p>
    </section>
  `,
  "/contact": () => `
    <section class="card">
      <h2>联系</h2>
      <p>可以在这里放联系方式、留言表单等内容。</p>
    </section>
  `
};

function setActiveLink(pathname) {
  links.forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle("active", href === pathname);
  });
}

function render() {
  const pathname = location.pathname;
  const page = routes[pathname];

  if (page) {
    app.innerHTML = page();
    setActiveLink(pathname);
    return;
  }

  app.innerHTML = `
    <section class="card">
      <h2>404</h2>
      <p>未找到路径：<code>${pathname}</code></p>
      <p><a href="/" data-link>返回首页</a></p>
    </section>
  `;
  setActiveLink("");
}

function navigate(path) {
  if (path !== location.pathname) {
    history.pushState({}, "", path);
  }
  render();
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-link]");
  if (!target) return;

  event.preventDefault();
  navigate(target.getAttribute("href"));
});

window.addEventListener("popstate", render);
window.addEventListener("DOMContentLoaded", render);
