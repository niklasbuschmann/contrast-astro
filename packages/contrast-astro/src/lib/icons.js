import site from "../site.js";

export function GET() {
  const sprite = [
    '<svg xmlns="http://www.w3.org/2000/svg">',
    '<!-- Font Awesome Free 5.15.4 by @fontawesome, CC BY 4.0: https://fontawesome.com/license/free -->',
    ...Object.values(site.symbols),
    '</svg>',
  ].join("\n");
  return new Response(sprite, { headers: { "Content-Type": "image/svg+xml" } });
}
