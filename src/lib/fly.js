// Where the next added item takes off from: the control that added it,
// or the item's photograph when one is on screen.
let origin = null;
export const setOrigin = (el) => { origin = el ? el.getBoundingClientRect() : null; };
export const takeOrigin = () => { const o = origin; origin = null; return o; };
