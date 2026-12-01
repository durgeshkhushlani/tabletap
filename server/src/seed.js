// Usage: npm run seed
const connectDB = require('./config/db');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');
const Table = require('./models/Table');
const MenuItem = require('./models/MenuItem');

const MENU = [
  // Starters
  ['Paneer Tikka',           'Starters',  220, true ],
  ['Veg Spring Rolls',       'Starters',  160, true ],
  ['Chicken Seekh Kebab',    'Starters',  280, false],
  ['Hara Bhara Kebab',       'Starters',  180, true ],
  ['Fish Amritsari',         'Starters',  320, false],
  ['Dahi Ke Sholay',         'Starters',  170, true ],

  // Soups
  ['Tomato Dhaniya Shorba',  'Soups',     120, true ],
  ['Sweet Corn Veg Soup',    'Soups',     130, true ],
  ['Chicken Shorba',         'Soups',     150, false],

  // Mains – Veg
  ['Dal Makhani',            'Mains',     240, true ],
  ['Paneer Butter Masala',   'Mains',     280, true ],
  ['Veg Biryani',            'Mains',     260, true ],
  ['Shahi Paneer',           'Mains',     300, true ],
  ['Palak Paneer',           'Mains',     260, true ],
  ['Aloo Gobi Masala',       'Mains',     200, true ],
  ['Chana Masala',           'Mains',     210, true ],

  // Mains – Non-Veg
  ['Butter Chicken',         'Mains',     340, false],
  ['Mutton Rogan Josh',      'Mains',     420, false],
  ['Chicken Biryani',        'Mains',     320, false],
  ['Egg Curry',              'Mains',     220, false],
  ['Prawn Masala',           'Mains',     380, false],

  // Breads
  ['Butter Naan',            'Breads',     60, true ],
  ['Garlic Naan',            'Breads',     70, true ],
  ['Lachha Paratha',         'Breads',     55, true ],
  ['Puri',                   'Breads',     40, true ],
  ['Missi Roti',             'Breads',     50, true ],

  // Rice & Biryani
  ['Steamed Basmati Rice',   'Rice',       80, true ],
  ['Jeera Rice',             'Rice',      100, true ],
  ['Veg Pulao',              'Rice',      150, true ],

  // Desserts
  ['Gulab Jamun',            'Desserts',   90, true ],
  ['Gajar Halwa',            'Desserts',  110, true ],
  ['Mango Kulfi',            'Desserts',  120, true ],
  ['Rasmalai',               'Desserts',  130, true ],
  ['Phirni',                 'Desserts',  100, true ],

  // Drinks
  ['Masala Chai',            'Drinks',     40, true ],
  ['Lassi (Sweet)',          'Drinks',     80, true ],
  ['Lassi (Salted)',         'Drinks',     80, true ],
  ['Fresh Lime Soda',        'Drinks',     70, true ],
  ['Mango Lassi',            'Drinks',    100, true ],
  ['Cold Coffee',            'Drinks',    120, true ],
  ['Jal Jeera',              'Drinks',     60, true ],
];

(async () => {
  await connectDB();
  await Promise.all([Restaurant, User, Table, MenuItem].map((m) => m.deleteMany({})));

  const restaurant = await Restaurant.create({
    name: 'Spice Garden',
    slug: 'spice-garden',
    taxPercent: 5,
  });

  await User.create({
    restaurant: restaurant._id,
    name: 'Rajesh Sharma',
    email: 'owner@spicegarden.com',
    password: 'demo1234',
    role: 'owner',
  });

  await User.create({
    restaurant: restaurant._id,
    name: 'Sunil Kumar',
    email: 'staff@spicegarden.com',
    password: 'demo1234',
    role: 'staff',
  });

  await Table.insertMany(
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => ({
      restaurant: restaurant._id,
      number,
    }))
  );

  await MenuItem.insertMany(
    MENU.map(([name, category, price, isVeg]) => ({
      restaurant: restaurant._id,
      name,
      category,
      price,
      isVeg,
    }))
  );

  console.log('');
  console.log('✅  Spice Garden seeded successfully!');
  console.log('');
  console.log('  Owner  : owner@spicegarden.com / demo1234');
  console.log('  Staff  : staff@spicegarden.com / demo1234');
  console.log('  Guest  : http://localhost:5173/r/spice-garden/t/1');
  console.log('');
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
