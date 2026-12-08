import { defineOnce } from "../shared/element.js";
import { PltMarketSelector } from "./plt-market-selector.js";
import { PltNavbar } from "./plt-navbar.js";

export function definePltNavbar(registry?: CustomElementRegistry): boolean {
  return defineOnce("plt-navbar", PltNavbar, registry ?? globalThis.customElements);
}

export function definePltMarketSelector(registry?: CustomElementRegistry): boolean {
  return defineOnce("plt-market-selector", PltMarketSelector, registry ?? globalThis.customElements);
}

definePltNavbar();
definePltMarketSelector();

export { PltMarketSelector, PltNavbar };
