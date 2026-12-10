const dialog = document.querySelector("dialog[data-search-url]");
const input = dialog.querySelector("input");
const results = dialog.querySelector("[aria-label='Search results']");
const body = document.body;
const rowTemplate = dialog.querySelector("template");
let index;

body.style.colorScheme = localStorage.getItem("theme") || "light dark";
for (const toggle of document.querySelectorAll('[data-action="toggle"]')) {
  toggle.addEventListener("click", event => {
    event.preventDefault();
    const scheme = body.style.colorScheme;
    const light = scheme === "light dark" ? matchMedia("(prefers-color-scheme: light)").matches : scheme === "light";
    body.style.colorScheme = light ? "dark" : "light";
    localStorage.setItem("theme", body.style.colorScheme);
  });
}

function highlight(text, pattern) {
  if (!pattern) return [text];
  return text.split(pattern).map((part, i) => {
    if (i % 2 === 0) return part;
    const mark = document.createElement("mark");
    mark.textContent = part;
    return mark;
  });
}

const dates = new Intl.DateTimeFormat(document.documentElement.lang, { month: "short", year: "numeric", timeZone: "UTC" });
async function search() {
  const term = input.value.toLowerCase().trim();
  try {
    index ??= fetch(dialog.dataset.searchUrl).then(async response => {
      if (!response.ok) throw new Error(response.statusText);
      const posts = await response.json();
      return posts.map(post => ({ ...post, text: [post.title, post.content, ...post.categories, ...post.tags].join(" ").toLowerCase() }));
    });
    const posts = await index;
    if (term !== input.value.toLowerCase().trim()) return;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = term && new RegExp(`(${escaped})`, "iu");
    const rows = posts.filter(post => post.text.includes(term)).map(post => {
      const row = rowTemplate.content.cloneNode(true);
      const link = row.querySelector("a");
      const time = row.querySelector("time");
      const start = Math.max(0, post.content.toLowerCase().indexOf(term) - 60);
      link.href = post.url;
      link.append(...highlight(post.title, pattern));
      time.dateTime = post.date;
      time.textContent = dates.format(new Date(post.date));
      row.querySelector("div").append(...highlight(post.content.slice(start, start + 340), pattern));
      return row;
    });
    results.replaceChildren(...rows);
  } catch {
    index = undefined;
    results.textContent = "Could not load the search index.";
  }
}

for (const opener of document.querySelectorAll('[data-action="search"]')) {
  opener.addEventListener("click", event => {
    event.preventDefault();
    dialog.showModal();
    input.focus();
    if (input.value) search();
  });
}
input.addEventListener("input", search);
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
