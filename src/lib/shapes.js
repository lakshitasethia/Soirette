// Each part of the menu has a silhouette, drawn in a 24 x 24 box.
// The box bar in the masthead is a row of these; an added item flies up as its own.
export const SHAPES = {
  crescent: 'M19.5 15.6A9 9 0 1 1 9.4 3.1a7.2 7.2 0 0 0 10.1 12.5z',
  wedge: 'M3 19.5L20.5 19.5L20.5 6.5Z',
  tin: 'M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z',
  round: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z',
  dome: 'M3 19a9 9 0 0 1 18 0z',
  toast: 'M5 21V11.5a7 6.5 0 0 1 14 0V21z',
  cup: 'M4 6.5h14v6a6.5 6.5 0 0 1-6.5 6.5h-1A6.5 6.5 0 0 1 4 12.5z',
  glass: 'M6 3h12l-2.2 18H8.2z',
};

const BY_CATEGORY = {
  croissants: 'crescent', pastries: 'wedge', tins: 'tin', bomboloni: 'round',
  cakes: 'dome', savouries: 'toast', hot: 'cup', cold: 'glass',
};
const BY_ITEM = { 'lotus-biscoff-tiramisu': 'tin', 'sweet-koshari-one-bowl': 'cup', 'matilda-cake-in-a-tin': 'tin' };

export const shapeFor = (item) => BY_ITEM[item.id] || BY_CATEGORY[item.category] || 'round';

// the outlines an empty box shows, one per slot
export const PLACEHOLDERS = ['round', 'wedge', 'tin', 'crescent', 'dome', 'cup'];
export const SLOTS = PLACEHOLDERS.length;
