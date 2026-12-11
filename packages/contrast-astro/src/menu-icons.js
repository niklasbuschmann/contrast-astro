import { fab } from "@fortawesome/free-brands-svg-icons";
import { fas } from "@fortawesome/free-solid-svg-icons";

export function menuSymbols({ navigation, external, footer }) {
  const selected = new Set(navigation.concat(external, footer).map(item => item.icon));
  const icons = Object.values(fab).concat(Object.values(fas)).filter(({ iconName }) => selected.has(iconName));
  return Object.fromEntries(icons.map(({ iconName, icon }) => {
    const [width, height, , , path] = icon;
    return [iconName, `<symbol id="${iconName}" viewBox="0 0 ${width} ${height}"><path fill="currentColor" d="${path}"/></symbol>`];
  }));
}
