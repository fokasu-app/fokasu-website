(() => {
  const list = document.querySelector('.home-articles-grid');
  if (!list) return;

  // The blog index is the source of truth; retain the static row if it cannot load.
  async function loadBlogs() {
    try {
      const response = await fetch('/blogs/');
      if (!response.ok) return;
      const index = new DOMParser().parseFromString(await response.text(), 'text/html');
      const blogs = [...index.querySelectorAll('.blog-card')]
        .filter(blog => blog.querySelector('h3 a[href]'))
        .sort((a, b) => {
          const date = blog => blog.querySelector('time')?.getAttribute('datetime') || '';
          return date(b).localeCompare(date(a));
        })
        .slice(0, 3);
      if (!blogs.length) return;
      const rows = blogs.map(blog => {
        const row = document.createElement('article');
        row.className = 'blog-card';
        const copy = document.createElement('div');
        copy.className = 'blog-card-copy';
        for (const selector of ['h3', '.blog-card-copy > p:not(.blog-eyebrow)', '.blog-meta']) {
          const content = blog.querySelector(selector);
          if (content) copy.append(content.cloneNode(true));
        }
        row.append(copy);
        return row;
      });
      list.replaceChildren(...rows);
    } catch {
      // The existing blog remains readable and linked, including when offline.
    }
  }

  loadBlogs();
})();
