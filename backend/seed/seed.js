/**
 * AgencyScout realistic India B2B demo seed.
 *
 * Run: node seed/seed_new.js
 * This resets only the application's demo collections (not MongoDB itself).
 * Login password for every seeded account: Demo@123
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Company = require('../models/Company');
const Product = require('../models/Product');
const Shopkeeper = require('../models/Shopkeeper');
const Order = require('../models/Order');
const RFQ = require('../models/RFQ');
const RFQReply = require('../models/RFQReply');
const Notification = require('../models/Notification');
const Wishlist = require('../models/Wishlist');
const Counter = require('../models/Counter');

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = values => values[rand(0, values.length - 1)];
const sample = (values, count) => [...values].sort(() => Math.random() - 0.5).slice(0, count);
const dateBefore = days => new Date(Date.now() - rand(1, days) * 86400000 - rand(0, 86399999));
const dateAfter = days => new Date(Date.now() + rand(2, days) * 86400000);
const money = value => Math.round(value * 100) / 100;
const initials = name => name.split(/\s+/).map(word => word[0]).join('').slice(0, 2).toUpperCase();

const CITIES = [
  ['Mumbai', 'Maharashtra', '400001', '27'], ['Pune', 'Maharashtra', '411001', '27'],
  ['Nashik', 'Maharashtra', '422001', '27'], ['Delhi', 'Delhi', '110001', '07'],
  ['Noida', 'Uttar Pradesh', '201301', '09'], ['Lucknow', 'Uttar Pradesh', '226001', '09'],
  ['Jaipur', 'Rajasthan', '302001', '08'], ['Ahmedabad', 'Gujarat', '380001', '24'],
  ['Surat', 'Gujarat', '395003', '24'], ['Indore', 'Madhya Pradesh', '452001', '23'],
  ['Bengaluru', 'Karnataka', '560001', '29'], ['Mysuru', 'Karnataka', '570001', '29'],
  ['Chennai', 'Tamil Nadu', '600001', '33'], ['Coimbatore', 'Tamil Nadu', '641001', '33'],
  ['Hyderabad', 'Telangana', '500001', '36'], ['Kochi', 'Kerala', '682001', '32'],
  ['Kolkata', 'West Bengal', '700001', '19'], ['Bhubaneswar', 'Odisha', '751001', '21'],
  ['Patna', 'Bihar', '800001', '10'], ['Chandigarh', 'Chandigarh', '160017', '04']
];

const COMPANY_NAMES = [
  'Aarohan Foods Private Limited', 'Apex Consumer Products', 'Aranya Naturals', 'Aster Homecare',
  'Bharat Harvest Foods', 'BlueRiver Beverages', 'BrightLeaf Stationers', 'Cedar Retail Essentials',
  'Crown Dairy & Foods', 'Deccan Spices Company', 'Eastern Harvest Traders', 'Evergood FMCG',
  'FreshKart Foods', 'Ganga Consumer Care', 'Greenfield Agro Foods', 'Heritage Health Products',
  'Indus Household Products', 'Jasmine Personal Care', 'Kaveri Foodworks', 'Kohinoor Distribution',
  'Lakshmi Daily Needs', 'Maple Consumer Brands', 'Narmada Naturals', 'Nova Packaging & Foods',
  'Omkar Wholesale Mart', 'Pragati Foods India', 'Rajasthan Snack Foods', 'Saffron Valley Foods',
  'Shakti Retail Supply', 'Sundar Home Products', 'Sunrise Consumer Goods', 'Tirupati Traders',
  'Triveni Food Products', 'Udaan Supply House', 'Unity Retail Products', 'Vaibhav Consumer Care',
  'Western Grocers India', 'Yuva Brands India', 'Zenith Home & Personal Care', 'Zest Foods India'
];
const FIRST_NAMES = ['Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Rohan', 'Karthik', 'Rahul', 'Sanjay', 'Vikram', 'Nikhil', 'Ananya', 'Priya', 'Kavya', 'Neha', 'Meera', 'Pooja', 'Divya', 'Aditi'];
const LAST_NAMES = ['Sharma', 'Patel', 'Gupta', 'Reddy', 'Iyer', 'Singh', 'Verma', 'Mehta', 'Nair', 'Das', 'Jain', 'Kulkarni', 'Yadav', 'Kapoor'];
const owner = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;

// 32 categories. Product names are generated from category-specific, retail-plausible SKUs.
const CATEGORIES = [
  ['Biscuits', ['Glucose Biscuits 800g', 'Butter Cookies 600g', 'Marie Gold 750g', 'Bourbon Cream 400g'], 5, 10, 48, 5],
  ['Namkeen & Snacks', ['Aloo Bhujia 400g', 'Moong Dal 350g', 'Khatta Meetha Mix 400g', 'Masala Peanuts 250g'], 10, 20, 24, 12],
  ['Chocolates', ['Milk Chocolate Bar 40g', 'Dark Chocolate 80g', 'Fruit & Nut Bar 45g', 'Chocolate Wafer 30g'], 10, 20, 48, 18],
  ['Candies & Confectionery', ['Mango Candy Jar', 'Mint Chew Pack', 'Coffee Toffee Jar', 'Fruit Lollipop Pack'], 1, 5, 200, 18],
  ['Beverages', ['Mango Drink 200ml', 'Lemon Soda 600ml', 'Mixed Fruit Juice 1L', 'Energy Drink 250ml'], 10, 35, 24, 12],
  ['Tea & Coffee', ['Premium Tea 250g', 'Strong Tea 500g', 'Instant Coffee 100g', 'Masala Chai 250g'], 35, 120, 24, 5],
  ['Dairy & Breakfast', ['UHT Milk 1L', 'Butter 100g', 'Cheese Slices 200g', 'Corn Flakes 475g'], 25, 110, 24, 5],
  ['Edible Oils & Ghee', ['Refined Sunflower Oil 1L', 'Mustard Oil 1L', 'Cow Ghee 500ml', 'Groundnut Oil 1L'], 80, 350, 12, 5],
  ['Spices & Masalas', ['Turmeric Powder 200g', 'Garam Masala 100g', 'Kashmiri Chilli 100g', 'Coriander Powder 200g'], 20, 90, 24, 5],
  ['Staples & Pulses', ['Basmati Rice 1kg', 'Toor Dal 1kg', 'Chana Dal 1kg', 'Whole Wheat Flour 5kg'], 45, 280, 10, 5],
  ['Ready to Cook', ['Instant Poha 180g', 'Upma Mix 200g', 'Masala Oats 400g', 'Noodles Family Pack'], 20, 80, 24, 12],
  ['Pickles & Sauces', ['Mango Pickle 400g', 'Tomato Ketchup 500g', 'Green Chilli Pickle 300g', 'Soya Sauce 200ml'], 25, 95, 24, 12],
  ['Frozen Foods', ['Frozen Peas 500g', 'Veg Cutlet 400g', 'Potato Nuggets 700g', 'Frozen Paratha 400g'], 60, 180, 12, 5],
  ['Personal Care', ['Bathing Soap 125g', 'Body Lotion 200ml', 'Face Wash 100ml', 'Talcum Powder 100g'], 20, 160, 48, 18],
  ['Hair Care', ['Coconut Hair Oil 200ml', 'Anti-Dandruff Shampoo 180ml', 'Hair Serum 100ml', 'Herbal Hair Oil 300ml'], 35, 190, 24, 18],
  ['Oral Care', ['Toothpaste 150g', 'Herbal Toothpaste 100g', 'Toothbrush Soft Pack', 'Mouthwash 250ml'], 20, 120, 36, 18],
  ['Baby Care', ['Baby Diapers Medium 24s', 'Baby Wipes 72s', 'Baby Lotion 200ml', 'Baby Soap 75g'], 30, 360, 24, 12],
  ['Feminine Hygiene', ['Sanitary Pads XL 20s', 'Panty Liners 40s', 'Intimate Wash 100ml', 'Maternity Pads 10s'], 40, 180, 24, 12],
  ['Health & Wellness', ['Vitamin C Tablets 30s', 'Herbal Chyawanprash 500g', 'Protein Drink 200g', 'Electrolyte Powder 200g'], 45, 220, 24, 12],
  ['Home Cleaning', ['Floor Cleaner 1L', 'Dishwash Liquid 500ml', 'Toilet Cleaner 500ml', 'Glass Cleaner 500ml'], 30, 130, 24, 18],
  ['Laundry Care', ['Detergent Powder 1kg', 'Detergent Bar 250g', 'Fabric Conditioner 860ml', 'Liquid Detergent 1L'], 20, 190, 24, 18],
  ['Paper & Tissue', ['Toilet Tissue 4 Rolls', 'Kitchen Towel 2 Rolls', 'Facial Tissue 200 Pulls', 'Paper Napkins 100s'], 20, 110, 24, 12],
  ['Stationery', ['Ball Pen Blue Pack', 'Notebook 200 Pages', 'HB Pencil Pack', 'A4 Copy Paper 500 Sheets'], 5, 180, 50, 12],
  ['Packaging Supplies', ['Carry Bag Medium 100s', 'Aluminium Foil 9m', 'Cling Film 30m', 'Paper Cup 100ml 50s'], 20, 140, 30, 18],
  ['Kitchenware', ['Steel Scrubber 6 Pack', 'Food Storage Container 1L', 'Kitchen Sponge 6 Pack', 'Plastic Mug 1L'], 20, 150, 24, 12],
  ['Electrical & Lighting', ['LED Bulb 9W', 'Extension Board 4 Socket', 'LED Tube Light 20W', 'AA Battery 10 Pack'], 25, 220, 24, 18],
  ['Pet Care', ['Dog Food 1kg', 'Cat Food 400g', 'Pet Shampoo 200ml', 'Dog Treats 300g'], 50, 280, 12, 18],
  ['Tobacco Alternatives', ['Mouth Freshener 100g', 'Saunf Mix Pouch', 'Cardamom Freshener 50g', 'Herbal Digestive 100g'], 10, 80, 48, 18],
  ['Bakery', ['Rusk Toast 300g', 'Fruit Cake 250g', 'Burger Buns 6s', 'Milk Bread 400g'], 20, 100, 24, 5],
  ['Dry Fruits & Nuts', ['Roasted Cashews 200g', 'Almonds 200g', 'Raisins 250g', 'Trail Mix 200g'], 80, 360, 12, 12],
  ['Seasonal & Festival', ['Gift Hamper Mini', 'Rangoli Colours Pack', 'Decorative Diyas 12s', 'Festival Sweets Box 500g'], 40, 350, 18, 12],
  ['Organic & Natural', ['Organic Jaggery 500g', 'Multigrain Flour 1kg', 'Raw Honey 250g', 'Natural Millet Mix 500g'], 45, 220, 18, 5]
];

const SHOP_TYPES = ['General Store', 'Kirana & Provision Store', 'Super Mart', 'Daily Needs Store', 'Wholesale Mart', 'Family Grocery'];
const SHOP_PREFIXES = ['Shree', 'Sai', 'New', 'Ganesh', 'Mahalaxmi', 'Fresh', 'City', 'Om', 'Lakshmi', 'Jai', 'Classic', 'Royal'];
const COLORS = ['#2563eb', '#059669', '#dc2626', '#7c3aed', '#ea580c', '#0891b2', '#be185d', '#4f46e5'];

function gstin(city, index) {
  const suffix = String(index + 1).padStart(4, '0');
  return `${city[3]}AABCA${suffix}F1Z${index % 9}`;
}

function buildProducts(companies) {
  const products = [];
  CATEGORIES.forEach(([category, names, low, high, maxPieces, gst], categoryIndex) => {
    // 44 products/category => 1,408 products; suppliers are rotated by suitable catalogue ownership.
    for (let sku = 0; sku < 44; sku += 1) {
      const company = companies[(categoryIndex * 7 + sku * 3) % companies.length];
      const baseName = names[sku % names.length];
      const variant = ['Classic', 'Value Pack', 'Premium', 'Family Pack', 'Fresh Batch', 'Retail Pack', 'Economy Pack', 'Select'][Math.floor(sku / names.length) % 8];
      const pieces = Math.max(4, Math.min(maxPieces, pick([6, 10, 12, 18, 20, 24, 30, 36, 48])));
      const mrpPerPiece = rand(low, high);
      const sellingPrice = mrpPerPiece * pieces;
      const baseDiscount = pick([0.10, 0.12, 0.15, 0.18, 0.20, 0.22]);
      const costPrice = Math.round(sellingPrice * (1 - baseDiscount));
      const moq = pick([1, 2, 3, 5, 6, 10, 12]);
      const tiers = [
        { minQty: moq, pricePerBox: costPrice },
        { minQty: moq * 3, pricePerBox: Math.max(1, Math.round(costPrice * 0.975)) },
        { minQty: moq * 8, pricePerBox: Math.max(1, Math.round(costPrice * 0.94)) }
      ];
      products.push({
        company: company._id, name: `${baseName} - ${variant}`, category,
        costPrice, sellingPrice, mrp: sellingPrice, piecesPerBox: pieces, unit: 'box',
        stock: rand(40, 1800), lowStockThreshold: rand(10, 40), priceTiers: tiers,
        rating: money(rand(38, 49) / 10), active: sku % 37 !== 0,
        description: `${company.companyName} ${baseName}. Wholesale box of ${pieces}; MOQ ${moq} box(es); GST ${gst}%; MRP Rs ${mrpPerPiece} per unit.`
      });
    }
  });
  return products;
}

function tierPrice(product, quantity) {
  return [...product.priceTiers].reverse().find(tier => quantity >= tier.minQty)?.pricePerBox || product.costPrice;
}

async function run() {
  await connectDB();
  console.log('Resetting AgencyScout demo data...');
  await Promise.all([Notification.deleteMany({}), Wishlist.deleteMany({}), RFQReply.deleteMany({}), RFQ.deleteMany({}), Order.deleteMany({}), Product.deleteMany({}), Shopkeeper.deleteMany({}), Company.deleteMany({}), Counter.deleteMany({})]);

  const password = await bcrypt.hash('Demo@123', 10);
  const companies = await Company.insertMany(COMPANY_NAMES.map((companyName, index) => {
    const city = CITIES[index % CITIES.length];
    return {
      companyName, ownerName: owner(), email: `supplier${String(index + 1).padStart(2, '0')}@agencyscout.demo`, password,
      mobile: `9${String(100000000 + index * 7391).slice(-9)}`,
      address: `${rand(12, 98)}, ${pick(['Industrial Estate', 'MIDC', 'Trade Centre', 'Wholesale Market'])}, ${city[0]}, ${city[1]} - ${city[2]}`,
      logo: initials(companyName), color: COLORS[index % COLORS.length], rating: money(rand(40, 49) / 10),
      tag: pick(['Verified wholesale supplier', 'Fast dispatch', 'Trusted B2B partner', 'Best value deals', 'GST compliant']),
      gstin: gstin(city, index), creditDays: pick([0, 7, 15, 30]), serviceablePincodes: CITIES.slice(index % 8, index % 8 + 6).map(item => item[2]),
      etaDaysByZone: { north: rand(2, 5), south: rand(2, 5), east: rand(3, 6), west: rand(2, 5) }, isVerified: index < 30
    };
  }), { validateBeforeSave: false });

  const shopkeepers = await Shopkeeper.insertMany(Array.from({ length: 75 }, (_, index) => {
    const city = CITIES[(index * 3 + 1) % CITIES.length];
    const shopName = `${pick(SHOP_PREFIXES)} ${city[0]} ${pick(SHOP_TYPES)}`;
    return {
      shopName, ownerName: owner(), email: `shopkeeper${String(index + 1).padStart(2, '0')}@agencyscout.demo`, password,
      mobile: `8${String(100000000 + index * 5827).slice(-9)}`, city: city[0], pincode: city[2],
      address: `${rand(1, 240)}, ${pick(['Main Bazaar', 'Market Road', 'Station Road', 'MG Road', 'Gandhi Chowk'])}, ${city[0]} - ${city[2]}`,
      gstin: index % 5 === 0 ? '' : gstin(city, 100 + index), isVerified: index % 9 !== 0
    };
  }), { validateBeforeSave: false });

  const products = await Product.insertMany(buildProducts(companies));
  const productsByCompany = new Map(companies.map(company => [String(company._id), []]));
  products.forEach(product => productsByCompany.get(String(product.company)).push(product));

  const orders = [];
  for (let index = 0; index < 480; index += 1) {
    const company = pick(companies);
    const inventory = productsByCompany.get(String(company._id)).filter(product => product.active);
    const items = sample(inventory, rand(1, 4)).map(product => {
      const quantity = rand(product.priceTiers[0].minQty, product.priceTiers[0].minQty * 7);
      const costPrice = tierPrice(product, quantity);
      const subtotalCost = money(costPrice * quantity);
      const subtotalSelling = money(product.sellingPrice * quantity);
      return { product: product._id, name: product.name, quantity, piecesPerBox: product.piecesPerBox, costPrice, sellingPrice: product.sellingPrice, subtotalCost, subtotalSelling, subtotalProfit: money(subtotalSelling - subtotalCost) };
    });
    const status = index < 300 ? 'delivered' : index < 380 ? 'accepted' : index < 440 ? 'pending' : 'declined';
    const createdAt = dateBefore(180);
    const totalCost = money(items.reduce((sum, item) => sum + item.subtotalCost, 0));
    const totalSelling = money(items.reduce((sum, item) => sum + item.subtotalSelling, 0));
    orders.push({
      orderId: `AS-${String(1001 + index).padStart(4, '0')}`, invoiceNumber: status === 'delivered' ? `INV-2026-${String(1001 + index).padStart(5, '0')}` : undefined,
      shopkeeper: pick(shopkeepers)._id, company: company._id, items, totalCost, totalSelling, totalProfit: money(totalSelling - totalCost),
      status, creditDays: company.creditDays, paymentDueDate: company.creditDays ? new Date(createdAt.getTime() + company.creditDays * 86400000) : undefined,
      stockDecremented: status === 'delivered', note: pick(['Please dispatch with tax invoice.', 'Deliver during shop hours.', 'Call before delivery.', 'Regular monthly replenishment.', '']), createdAt, updatedAt: status === 'delivered' ? new Date(createdAt.getTime() + rand(1, 6) * 86400000) : createdAt
    });
  }
  const orderDocs = await Order.insertMany(orders, { validateBeforeSave: false });
  await Counter.create({ _id: 'order', seq: 480 });

  const rfqs = await RFQ.insertMany(Array.from({ length: 70 }, (_, index) => {
    const product = pick(products.filter(item => item.active));
    const createdAt = dateBefore(60);
    const status = index < 25 ? 'open' : index < 55 ? 'awarded' : 'closed';
    return { shopkeeper: pick(shopkeepers)._id, company: product.company, product: product._id, productCategory: product.category, productName: product.name, quantity: rand(10, 100), message: pick(['Need a competitive rate for repeat monthly purchase.', 'Please share your best wholesale quote and delivery ETA.', 'Looking for bulk supply for the upcoming season.', 'Require GST invoice and reliable dispatch.']), deadline: status === 'open' ? dateAfter(14) : new Date(createdAt.getTime() + rand(3, 10) * 86400000), status, createdAt, updatedAt: createdAt };
  }), { validateBeforeSave: false });
  const replies = [];
  rfqs.forEach(rfq => {
    const product = products.find(item => String(item._id) === String(rfq.product));
    // An RFQ is addressed to one company in this schema, so it can have one quote from that company.
    const company = companies.find(item => String(item._id) === String(rfq.company));
    if (rfq.status !== 'open' || Math.random() > 0.45) replies.push({
      rfq: rfq._id, company: company._id, pricePerBox: Math.round(product.costPrice * (0.90 + Math.random() * 0.07)),
      etaDays: rand(2, 7), creditDays: company.creditDays,
      message: pick(['We can supply this quantity from ready stock.', 'Our best rate is quoted for the requested volume.', 'Dispatch available from our nearest warehouse.']),
      createdAt: rfq.createdAt, updatedAt: rfq.createdAt
    });
  });
  const replyDocs = await RFQReply.insertMany(replies, { validateBeforeSave: false });
  const replyByRfq = new Map(); replyDocs.forEach(reply => { if (!replyByRfq.has(String(reply.rfq))) replyByRfq.set(String(reply.rfq), reply); });
  await Promise.all(rfqs.filter(rfq => rfq.status === 'awarded').map(rfq => {
    const reply = replyByRfq.get(String(rfq._id));
    return reply ? RFQ.updateOne({ _id: rfq._id }, { $set: { awardedReply: reply._id } }) : null;
  }));

  const wishes = [];
  shopkeepers.forEach(shopkeeper => sample(products.filter(product => product.active), rand(3, 9)).forEach(product => wishes.push({ shopkeeper: shopkeeper._id, product: product._id, lastSeenPrice: product.costPrice, createdAt: dateBefore(90), updatedAt: new Date() })));
  await Wishlist.insertMany(wishes, { ordered: false });

  const notifications = [];
  orderDocs.forEach(order => {
    if (order.status === 'pending') notifications.push({ recipient: order.company, recipientType: 'company', type: 'new_order', title: 'New order received', message: `Order ${order.orderId} is awaiting your confirmation.`, relatedOrder: order._id, isRead: Math.random() > 0.35, createdAt: order.createdAt, updatedAt: order.createdAt });
    if (order.status === 'accepted' || order.status === 'delivered') notifications.push({ recipient: order.shopkeeper, recipientType: 'shopkeeper', type: order.status === 'delivered' ? 'order_delivered' : 'order_accepted', title: order.status === 'delivered' ? 'Order delivered' : 'Order accepted', message: `Your order ${order.orderId} has been ${order.status}.`, relatedOrder: order._id, isRead: Math.random() > 0.28, createdAt: order.updatedAt, updatedAt: order.updatedAt });
  });
  rfqs.forEach(rfq => notifications.push({ recipient: rfq.company, recipientType: 'company', type: 'new_rfq', title: 'New RFQ received', message: `${rfq.productName || rfq.productCategory}: request for ${rfq.quantity} boxes.`, isRead: Math.random() > 0.5, createdAt: rfq.createdAt, updatedAt: rfq.createdAt }));
  replyDocs.forEach(reply => { const rfq = rfqs.find(item => String(item._id) === String(reply.rfq)); notifications.push({ recipient: rfq.shopkeeper, recipientType: 'shopkeeper', type: 'rfq_reply', title: 'New RFQ quotation', message: `A supplier quoted Rs ${reply.pricePerBox} per box for your RFQ.`, isRead: Math.random() > 0.45, createdAt: reply.createdAt, updatedAt: reply.updatedAt }); });
  await Notification.insertMany(notifications, { validateBeforeSave: false });

  console.log('Seed complete:');
  console.log(`  ${companies.length} companies (${companies.filter(c => c.isVerified).length} verified supplier accounts)`);
  console.log(`  ${shopkeepers.length} shopkeepers, ${products.length} products across ${CATEGORIES.length} categories`);
  console.log(`  ${orderDocs.length} orders, ${rfqs.length} RFQs, ${replyDocs.length} RFQ replies`);
  console.log(`  ${wishes.length} wishlists, ${notifications.length} notifications`);
  console.log('All seeded accounts use password: Demo@123');
  await mongoose.disconnect();
}

run().catch(async error => { console.error('Seed failed:', error); await mongoose.disconnect(); process.exit(1); });
