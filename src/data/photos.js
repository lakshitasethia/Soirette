// Stand-in photographs from Wikimedia Commons, each credited in the footer.
// Swap any `src` for Soirette's own picture: the slot and its crop stay.
const commons = (path, file) => (w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${file}/${w}px-${file}`;

export const photos = {
  croissant: {
    at: commons('0/0f', 'Almond_croissant_-_Workshop_Coffee_Lab_2025-06-27.jpg'),
    w: 8160, h: 6144,
    alt: 'A croissant dusted with sugar on a plate on a wooden café table',
    credit: 'Andy Li', licence: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Almond_croissant_-_Workshop_Coffee_Lab_2025-06-27.jpg',
  },
  basque: {
    at: commons('6/68', 'Basque-style_cheesecake_in_Pepito%2C_Tokyo.jpg'),
    w: 4032, h: 3024, pos: '45% 40%',
    alt: 'A slice of Basque cheesecake with a dark burnt top on a white plate',
    credit: 'さえぼー', licence: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Basque-style_cheesecake_in_Pepito,_Tokyo.jpg',
  },
  bomboloni: {
    at: commons('e/e4', 'Bombolone_impiattato.jpg'),
    w: 3490, h: 3272,
    alt: 'A sugared bombolone on a red plate',
    credit: 'Brodolò1', licence: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Bombolone_impiattato.jpg',
  },
  tiramisu: {
    at: commons('6/60', 'Tiramisu_at_Italian_restaurant_in_Japan.jpg'),
    w: 4080, h: 3072,
    alt: 'Tiramisu under curls of dark chocolate on a grey plate',
    credit: 'Syced', licence: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Tiramisu_at_Italian_restaurant_in_Japan.jpg',
  },
  chocolate: {
    at: commons('8/85', 'Chocolate_Truffle_Cake_%285354498813%29.jpg'),
    w: 5616, h: 3744, pos: '35% 60%',
    alt: 'Squares of layered chocolate cake, each topped with half a strawberry',
    credit: 'Dennis Wong', licence: 'CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Chocolate_Truffle_Cake_(5354498813).jpg',
  },
  avocado: {
    at: commons('1/13', 'Avocado_on_Toast_-_Cadence_Clubhouse%2C_Newhaven_Fort_2025-05-06.jpg'),
    w: 8160, h: 6144,
    alt: 'Avocado on sourdough toast under pumpkin seeds, seen from above',
    credit: 'Andy Li', licence: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Avocado_on_Toast_-_Cadence_Clubhouse,_Newhaven_Fort_2025-05-06.jpg',
  },
  iced: {
    at: commons('f/f1', 'Iced_Coffee_20240730-135859.jpg'),
    w: 3024, h: 4032, pos: '50% 35%',
    alt: 'An iced coffee under whipped cream and cocoa in a tall cup',
    credit: 'RegionVisitor90', licence: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Iced_Coffee_20240730-135859.jpg',
  },
  espresso: {
    at: commons('5/52', 'Espresso_coffee_pouring_from_retro_espresso_machine.jpg'),
    w: 4016, h: 6016,
    alt: 'Espresso pouring from a chrome machine into two glass cups',
    credit: 'Shixart1985', licence: 'CC BY 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Espresso_coffee_pouring_from_retro_espresso_machine.jpg',
  },
};

export const srcset = (p) => [960, 1280, 1920].map((w) => `${p.at(w)} ${w}w`).join(', ');
