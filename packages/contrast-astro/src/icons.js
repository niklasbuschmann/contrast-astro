import { fab } from "@fortawesome/free-brands-svg-icons";
import { fas } from "@fortawesome/free-solid-svg-icons";
import controls from "../assets/controls.svg?raw";
import site, { route } from "./site.js";

export const sprite = route("/assets/fontawesome/icons.svg#");
export const symbols = new Map();
const icons = new Set(site.navigation.concat(site.external, site.footer).map(item => item.icon));
for (const { iconName, icon: [w, h, aliases, , path] } of [...Object.values(fab), ...Object.values(fas)]) {
  for (const id of [iconName, ...aliases]) {
    if (icons.has(id)) symbols.set(id, `<symbol id="${id}" viewBox="0 0 ${w} ${h}"><path fill="currentColor" d="${path}"/></symbol>`);
  }
}

export function GET() {
  const svg = controls.replace("</svg>", [...symbols.values()].join("\n") + "\n</svg>");
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
