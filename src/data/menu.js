// Soirette's menu, read from the café's Zomato listing on 17 Dec 2026.
// Prices are that listing's with 5% GST added, rounded to the rupee the till shows.
// Descriptions are the café's own where it wrote one; otherwise the name says it.

export const categories = [
  {
    id: 'croissants', name: 'Croissants', photo: 'croissant',
    items: [
      { name: 'Butter croissant', price: 140, desc: 'Classic flaky croissant with rich buttery layers' },
      { name: 'Chocolate croissant', price: 280 },
      { name: 'Biscoff croissant', price: 270 },
      { name: 'Mushroom and cheese croissant', price: 320 },
    ],
  },
  {
    id: 'pastries', name: 'Pastries and cheesecakes', photo: 'basque',
    items: [
      { name: 'Basque cheesecake', price: 290 },
      { name: 'Basque cheesecake with berries', price: 340 },
      { name: 'Basque Biscoff cheesecake', price: 340 },
      { name: 'Basque cheesecake with Nutella', price: 340 },
      { name: 'New York cheesecake', price: 250 },
      { name: 'Red velvet cheesecake', price: 260, desc: 'Cheesecake ice cream topped with red velvet brownie and white chocolate sauce' },
      { name: 'Lotus Biscoff tiramisu', price: 420, photo: 'tiramisu' },
      { name: 'Belgian chocolate pastry', price: 280, photo: 'chocolate' },
      { name: 'Chocolate truffle pastry', price: 180, photo: 'chocolate' },
      { name: 'Rasmalai gateau', price: 190, photo: null },
    ],
  },
  {
    id: 'tins', name: 'Tins and viral desserts', photo: 'chocolate',
    items: [
      { name: 'Basque cheesecake in a tin, 200 g', price: 460, photo: 'basque' },
      { name: 'Matilda cake in a tin', price: 390, desc: '57% Ghana chocolate, chocolate sponge, ganache and fudge layers' },
      { name: 'Whipped caramel chocolate slice', price: 380, desc: 'Chocolate sponge, 57% Ghana dark chocolate mousse, ganache and whipped caramel' },
      { name: 'Scoopable dark chocolate tin', price: 650 },
      { name: 'Scoopable hazelnut chocolate cookie tin', price: 750 },
      { name: 'Scoopable triple chocolate cookie tin', price: 750 },
    ],
  },
  {
    id: 'bomboloni', name: 'Bomboloni and laban', photo: 'bomboloni',
    items: [
      { name: 'Blueberry bomboloni', price: 160 },
      { name: 'Dark chocolate bomboloni', price: 160 },
      { name: 'Sweet koshari, one bowl', price: 480, photo: null, desc: 'Egyptian laban: rice pudding, roasted kunafa and cream, topped with a flavour of your choice' },
    ],
  },
  {
    id: 'cakes', name: 'Whole cakes, medium', photo: null,
    items: [
      { name: 'Chocolate truffle cake', price: 700, photo: 'chocolate' },
      { name: 'Velvet rogue', price: 700 },
      { name: 'Rasmalai dream gateau', price: 650 },
      { name: 'Fresh pineapple crème', price: 600 },
    ],
  },
  {
    id: 'savouries', name: 'Savouries', photo: 'avocado',
    items: [
      { name: 'Avocado and feta on sourdough toast', price: 340 },
      { name: 'Masala avocado with jalapeños on sourdough toast', price: 340 },
      { name: 'Cheese melt mushroom in focaccia', price: 240, photo: null },
      { name: 'Cheesy nachos with guacamole and salsa', price: 240, photo: null },
    ],
  },
  {
    id: 'hot', name: 'Coffee and tea', photo: 'espresso',
    items: [
      { name: 'Single shot', price: 150 },
      { name: 'Double shot', price: 200 },
      { name: 'Americano', price: 200 },
      { name: 'Cappuccino', price: 220 },
      { name: 'Café latte', price: 220 },
      { name: 'Café mocha', price: 260 },
      { name: 'Hazelnut latte', price: 260 },
      { name: 'Affogato', price: 250 },
      { name: 'Green tea', price: 100, photo: null },
      { name: 'Hibiscus tea', price: 120, photo: null },
    ],
  },
  {
    id: 'cold', name: 'Cold', photo: 'iced',
    items: [
      { name: 'The OG cold coffee', price: 220 },
      { name: 'Irish cold coffee', price: 250 },
      { name: 'Vietnamese cold coffee', price: 240 },
      { name: 'Spanish iced latte', price: 240 },
      { name: 'Icy caramello', price: 240 },
      { name: 'Hazelnut frappe', price: 240 },
      { name: 'Biscoff latte', price: 260 },
      { name: 'Lotus Biscoff shake', price: 240 },
      { name: 'Berry matcha latte', price: 280, photo: null },
      { name: 'Iced coconutty matcha', price: 220, photo: null },
      { name: 'Blueberry almond smoothie', price: 300, photo: null },
    ],
  },
];

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// every item gets an id, its category and the photo it shows on hover (its own, the category's, or none)
export const items = categories.flatMap((c) => c.items.map((it) => Object.assign(it, {
  id: slug(it.name),
  category: c.id,
  photo: it.photo === undefined ? c.photo : it.photo,
})));
export const byId = Object.fromEntries(items.map((it) => [it.id, it]));

// the counter: six bakes worth opening, each with a photograph
export const counter = [
  { id: 'basque-cheesecake-in-a-tin-200-g', title: 'Basque cheesecake in a tin', line: 'Burnt on top, soft in the middle, 200 g baked in its own tin', photo: 'basque' },
  { id: 'matilda-cake-in-a-tin', title: 'Matilda cake in a tin', line: '57% Ghana chocolate, sponge, ganache and fudge layers', photo: 'chocolate' },
  { id: 'lotus-biscoff-tiramisu', title: 'Lotus Biscoff tiramisu', line: 'Tiramisu layered with Lotus Biscoff', photo: 'tiramisu' },
  { id: 'blueberry-bomboloni', title: 'Blueberry bomboloni', line: 'An Italian doughnut with a blueberry filling', photo: 'bomboloni' },
  { id: 'butter-croissant', title: 'Butter croissant', line: 'Classic flaky croissant with rich buttery layers', photo: 'croissant' },
  { id: 'avocado-and-feta-on-sourdough-toast', title: 'Avocado and feta on sourdough', line: 'Avocado and crumbled feta on toasted sourdough', photo: 'avocado' },
].map((c) => ({ ...c, ...byId[c.id], title: c.title, photo: c.photo }));

export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
