const connectDB = require('./config/db');
const Restaurant = require('./models/Restaurant');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');

(async () => {
  await connectDB();
  const restaurant = await Restaurant.findOne({ slug: 'spice-garden' });
  if (!restaurant) {
    console.error('Restaurant not found! Run seed.js first.');
    process.exit(1);
  }

  // Clear existing orders
  await Order.deleteMany({ restaurant: restaurant._id });

  const menu = await MenuItem.find({ restaurant: restaurant._id });
  const menuMap = {};
  menu.forEach((m) => {
    menuMap[m.name] = m;
  });

  const getPrice = (name) => menuMap[name]?.price || 200;
  const getItemId = (name) => menuMap[name]?._id;

  const makeItems = (specs) =>
    specs.map(([name, qty, note]) => ({
      menuItem: getItemId(name),
      name,
      price: getPrice(name),
      quantity: qty,
      note: note || '',
    }));

  const calcTotal = (items) => {
    const sub = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return Math.round(sub * (1 + (restaurant.taxPercent || 5) / 100));
  };

  // 1. Live orders for Kitchen Board
  // Placed (New)
  const items1 = makeItems([['Paneer Tikka', 2, 'crispy please'], ['Masala Chai', 2]]);
  await Order.create({
    restaurant: restaurant._id,
    guestName: 'Rohan Mehta',
    tableNumber: 3,
    items: items1,
    total: calcTotal(items1),
    status: 'placed',
    createdAt: new Date(Date.now() - 3 * 60 * 1000), // 3 mins ago
  });

  // Preparing
  const items2 = makeItems([['Butter Chicken', 1, 'medium spicy'], ['Garlic Naan', 3, 'extra butter'], ['Cold Coffee', 1]]);
  await Order.create({
    restaurant: restaurant._id,
    guestName: 'Aarav Sharma',
    tableNumber: 1,
    items: items2,
    total: calcTotal(items2),
    status: 'preparing',
    createdAt: new Date(Date.now() - 12 * 60 * 1000), // 12 mins ago
  });

  // Ready to serve
  const items3 = makeItems([['Veg Biryani', 2, 'with raita'], ['Fresh Lime Soda', 2]]);
  await Order.create({
    restaurant: restaurant._id,
    guestName: 'Priya Patel',
    tableNumber: 5,
    items: items3,
    total: calcTotal(items3),
    status: 'ready',
    createdAt: new Date(Date.now() - 22 * 60 * 1000), // 22 mins ago
  });

  // 2. Served orders across the past 4 days for Reports
  const pastGuests = [
    'Vikram Malhotra', 'Neha Gupta', 'Ananya Roy', 'Kabir Joshi',
    'Ishaan Verma', 'Simran Kaur', 'Aditya Rao', 'Tanvi Shah',
    'Rahul Deshmukh', 'Meera Iyer', 'Kunal Kapoor', 'Pooja Agarwal'
  ];

  const combos = [
    [['Dal Makhani', 1], ['Butter Naan', 2], ['Jeera Rice', 1]],
    [['Paneer Butter Masala', 1], ['Garlic Naan', 2], ['Gulab Jamun', 2]],
    [['Chicken Biryani', 2], ['Sweet Corn Veg Soup', 2]],
    [['Mutton Rogan Josh', 1], ['Missi Roti', 3], ['Lassi (Sweet)', 2]],
    [['Hara Bhara Kebab', 1], ['Veg Spring Rolls', 1], ['Masala Chai', 2]],
    [['Fish Amritsari', 1], ['Prawn Masala', 1], ['Steamed Basmati Rice', 2]],
    [['Shahi Paneer', 1], ['Lachha Paratha', 3], ['Rasmalai', 2]],
    [['Butter Chicken', 2], ['Garlic Naan', 4], ['Mango Lassi', 2]],
  ];

  for (let d = 0; d < 4; d++) {
    const dayDate = new Date(Date.now() - d * 24 * 60 * 60 * 1000);
    // 4 to 6 orders per day
    for (let o = 0; o < 5; o++) {
      const guest = pastGuests[(d * 3 + o) % pastGuests.length];
      const combo = combos[(d * 2 + o) % combos.length];
      const items = makeItems(combo);
      await Order.create({
        restaurant: restaurant._id,
        guestName: guest,
        tableNumber: ((o * 2) % 10) + 1,
        items,
        total: calcTotal(items),
        status: 'served',
        createdAt: new Date(dayDate.getTime() - o * 3600 * 1000),
      });
    }
  }

  console.log('✅ Seeded live orders and historical sales successfully!');
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

