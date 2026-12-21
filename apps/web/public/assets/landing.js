import {mountAll,unmountAll} from "./moments/moments.js";
import {refresh} from "./motion/motion.js";
export function start(el) {
  if(!el.isConnected) return;
  mountAll(el);
  refresh();
  return () => unmountAll(el);
}
