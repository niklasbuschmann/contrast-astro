import symbols from "../../../data/icon-symbols.json";
import site from "../../../site.js";

export function GET() {
  const menu = [...site.navigation, ...site.external, ...site.footer];
  const icons = new Set(menu.map(item => item.icon).filter(icon => Object.hasOwn(symbols, icon)));
  const sprite = [
    '<svg xmlns="http://www.w3.org/2000/svg">',
    '<!-- Font Awesome Free 5.15.4 by @fontawesome, CC BY 4.0: https://fontawesome.com/license/free -->',
    ...Array.from(icons, icon => symbols[icon]),
    '</svg>',
  ].join("\n");
  return new Response(sprite, { headers: { "Content-Type": "image/svg+xml" } });
}
