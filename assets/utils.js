const dialog = document.querySelector('#search');
const input = dialog.querySelector('input');
const results = dialog.querySelector('main');
let index;

document.body.style.colorScheme = localStorage.getItem('theme') || 'light dark';

window.toggle = () => {
  const light = localStorage.theme ? localStorage.theme == 'light' : matchMedia('(prefers-color-scheme: light)').matches;
  localStorage.theme = document.body.style.colorScheme = light ? 'dark' : 'light';
};

async function loadPosts() {
  const response = await fetch(dialog.dataset.searchUrl);
  if (!response.ok) throw new Error(response.statusText);
  const posts = await response.json();
  return posts.map(post => ({
    ...post,
    text: [post.title, post.content, ...(post.categories ?? []), ...(post.tags ?? [])].join(' '),
  }));
}

window.search = async () => {
  dialog.showModal();
  if (!index) results.innerHTML = '<article role="status">Loading ...</article>';
  let posts;
  try {
    posts = await (index ??= loadPosts());
  } catch {
    index = undefined;
    results.innerHTML = '<article role="status">Could not load posts. Reopen search to retry.</article>';
    return;
  }
  input.oninput = () => render(posts);
  render(posts);
};

dialog.onclick = ({ target }) => {
  if (target === dialog) dialog.close();
};

function render(posts) {
  const query = input.value.trim();
  if (!query) {
    results.replaceChildren();
    return;
  }
  const regex = new RegExp(RegExp.escape(query), 'i');
  const mark = str => str.replace(regex, text => `<mark>${text}</mark>`);
  results.innerHTML = posts.filter(({text}) => regex.test(text)).map(({title, content, url, date}) => `<article>
    <header><a href="${url}">${mark(title)}</a><time datetime="${date}">${new Date(date).toDateString().slice(4, 15)}</time></header>
    <div>${mark(content.slice(Math.max(0, content.search(regex) - 60)).slice(0, 180))}</div>
  </article>`).join('');
}
