export const PHONE = '919920456669';
export const PHONE_SHOWN = '099204 56669';
export const WA = `https://wa.me/${PHONE}`;
export const HELLO = "Hello Soirette, I'd like to place an order.";
export const wa = (text) => `${WA}?text=${encodeURIComponent(text)}`;
export const MAPS = 'https://www.google.com/maps/search/?api=1&query=Soirette%20Patisserie%20Boulangerie%20Cafe%20Tilak%20Road%20Ghatkopar%20East';
export const REVIEWS = 'https://www.google.com/maps/search/?api=1&query=Soirette%20Patisserie%20Boulangerie%20Cafe%20Ghatkopar%20East';

// two outlets, the same hours and the same WhatsApp
export const OUTLETS = [
  { id: 'ghatkopar', name: 'Ghatkopar East', street: 'Tilak Road, near Khau Galli', address: 'Shop 1, New Happy Homes CHS, Tilak Rd, near Khau Galli, Ghatkopar East, Mumbai', maps: 'https://www.google.com/maps/search/?api=1&query=Soirette%20Patisserie%20Tilak%20Road%20Ghatkopar%20East' },
  { id: 'goregaon', name: 'Goregaon East', street: 'Filmcity Road', address: 'Shop 12, DGS Sheetal Infinity, Filmcity Road (Gen. A. K. Vaidya Marg), Goregaon East, Mumbai', maps: 'https://www.google.com/maps/search/?api=1&query=Soirette%20Patisserie%20Filmcity%20Road%20Goregaon%20East' },
];
