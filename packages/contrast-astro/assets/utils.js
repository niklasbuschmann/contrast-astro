const dialog = document.querySelector('#search');
const input = dialog.querySelector('input');
const results = dialog.querySelector('div');
const style = document.body.style;
style.colorScheme = localStorage.theme || 'light dark';

let index;
document.addEventListener('click', event => {
  const action = event.target.closest('nav button')?.dataset.action;
  if (action === 'toggle') {
    const dark = localStorage.theme ? localStorage.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    style.colorScheme = localStorage.theme = dark ? 'light' : 'dark';
  }
  if (action === 'search') {
    dialog.showModal();
    index ??= fetch(dialog.dataset.searchUrl).then(response => response.json());
  }
  if (event.target === dialog) dialog.close();
});

input.oninput = async () => {
  const posts = await index;
  const term = input.value.trim().toLowerCase();
  const match = text => text.toLowerCase().indexOf(term);
  const mark = text => {
    const i = match(text);
    return !term || i < 0 ? text : text.replace(text.slice(i, i + term.length), '<mark>$&</mark>');
  };
  results.innerHTML = posts.map(({title, content, url, date, categories, tags}) => {
    if (match([title, content].concat(categories, tags).join(' ')) < 0) return '';
    const start = Math.max(match(content) - 60, 0);
    const month = new Date(date).toLocaleDateString('en-US', {month: 'short', year: 'numeric'});
    return `<article><header><a href="${url}">${mark(title)}</a><time datetime="${date}">${month}</time></header><div>${mark(content.slice(start, start + 180))}</div></article>`;
  }).join('');
};
