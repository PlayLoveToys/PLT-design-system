import { defineOnce } from "../shared/element.js";
import { PltMarketSelector } from "./plt-market-selector.js";
import { PltNavbar } from "./plt-navbar.js";
function definePltNavbar(registry) {
  return defineOnce("plt-navbar", PltNavbar, registry ?? globalThis.customElements);
}
function definePltMarketSelector(registry) {
  return defineOnce("plt-market-selector", PltMarketSelector, registry ?? globalThis.customElements);
}
definePltNavbar();
definePltMarketSelector();
export {
  PltMarketSelector,
  PltNavbar,
  definePltMarketSelector,
  definePltNavbar
};
