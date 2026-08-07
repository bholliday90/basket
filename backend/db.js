/** @type {typeof import('child_process').execSync} */
let execSync;
try {
  execSync = require('child_process').execSync;
} catch (e) {
  // child_process not available (e.g. Vercel serverless), will use in-memory fallback
  execSync = null;
}

/**
 * In-memory fallback data for when team-db is not available (e.g. Vercel).
 */
const FALLBACK_STORES = [
  { id: 'target-id', name: 'Target', slug: 'target', url: 'https://www.target.com', active: 1 },
  { id: 'walmart-id', name: 'Walmart', slug: 'walmart', url: 'https://www.walmart.com', active: 1 },
  { id: 'kroger-id', name: 'Kroger', slug: 'kroger', url: 'https://www.kroger.com', active: 1 },
  { id: 'aldi-id', name: 'Aldi', slug: 'aldi', url: 'https://www.aldi.us', active: 1 },
  { id: 'costco-id', name: 'Costco', slug: 'costco', url: 'https://www.costco.com', active: 1 },
  { id: 'sams-club-id', name: "Sam's Club", slug: 'sams-club', url: 'https://www.samsclub.com', active: 1 },
  { id: 'publix-id', name: 'Publix', slug: 'publix', url: 'https://www.publix.com', active: 1 },
  { id: 'heb-id', name: 'H-E-B', slug: 'heb', url: 'https://www.heb.com', active: 1 },
  { id: 'safeway-id', name: 'Safeway', slug: 'safeway', url: 'https://www.safeway.com', active: 1 },
  { id: 'trader-joes-id', name: "Trader Joe's", slug: 'trader-joes', url: 'https://www.traderjoes.com', active: 1 },
  { id: 'edwards-id', name: 'Edwards Cash Saver', slug: 'edwards', url: 'https://www.edwardsfoods.com', active: 1 }
];

const FALLBACK_CATEGORIES = [
  'Dairy & Eggs',
  'Meat & Seafood',
  'Produce',
  'Bakery & Bread',
  'Pantry',
  'Frozen Foods',
  'Beverages',
  'Snacks & Candy',
  'Household'
];

const FALLBACK_PRODUCTS = [
  // Dairy & Eggs
  { id: 'p1', name: 'Whole Milk, 1 Gal', category: 'Dairy & Eggs', unit: '1 Gal', image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=200' },
  { id: 'p2', name: 'Large Eggs, 12ct', category: 'Dairy & Eggs', unit: '12 ct', image_url: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&q=80&w=200' },
  { id: 'p6', name: 'Greek Yogurt Plain, 32 oz', category: 'Dairy & Eggs', unit: '32 oz', image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=200' },
  { id: 'p7', name: 'Unsalted Butter, 16 oz', category: 'Dairy & Eggs', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&q=80&w=200' },
  { id: 'p8', name: 'Almond Milk Vanilla, 64 oz', category: 'Dairy & Eggs', unit: '64 oz', image_url: 'https://images.unsplash.com/photo-1553456558-aff63285bdd1?auto=format&fit=crop&q=80&w=200' },
  { id: 'p9', name: 'Oat Milk Original, 64 oz', category: 'Dairy & Eggs', unit: '64 oz', image_url: 'https://images.unsplash.com/photo-1596549929822-0a1491d09e53?auto=format&fit=crop&q=80&w=200' },
  { id: 'p10', name: 'Cheddar Cheese Block, 8 oz', category: 'Dairy & Eggs', unit: '8 oz', image_url: 'https://images.unsplash.com/photo-1618067424406-3b6bc61d115e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p11', name: 'Shredded Mozzarella, 16 oz', category: 'Dairy & Eggs', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1552763443-1589d411b3b5?auto=format&fit=crop&q=80&w=200' },
  { id: 'p12', name: 'Cream Cheese Plain, 8 oz', category: 'Dairy & Eggs', unit: '8 oz', image_url: 'https://images.unsplash.com/photo-1620050851886-f140669b3df3?auto=format&fit=crop&q=80&w=200' },
  { id: 'p13', name: 'Sour Cream, 16 oz', category: 'Dairy & Eggs', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1571244856002-3c2be247b9f8?auto=format&fit=crop&q=80&w=200' },
  { id: 'p14', name: 'Cottage Cheese, 16 oz', category: 'Dairy & Eggs', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1610431562305-a1cdc1be7690?auto=format&fit=crop&q=80&w=200' },
  { id: 'p14b', name: 'Heavy Whipping Cream, 16 oz', category: 'Dairy & Eggs', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=200' },

  // Meat & Seafood
  { id: 'p5', name: 'Chicken Breast, 1 lb', category: 'Meat & Seafood', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=200' },
  { id: 'p15', name: 'Ground Beef 80/20, 1 lb', category: 'Meat & Seafood', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1588168333986-5078647aa9b6?auto=format&fit=crop&q=80&w=200' },
  { id: 'p17', name: 'Fresh Atlantic Salmon, 1 lb', category: 'Meat & Seafood', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&q=80&w=200' },
  { id: 'p18', name: 'Hickory Smoked Bacon, 16 oz', category: 'Meat & Seafood', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&q=80&w=200' },
  { id: 'p19', name: 'Sliced Deli Turkey, 8 oz', category: 'Meat & Seafood', unit: '8 oz', image_url: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&q=80&w=200' },
  { id: 'p20', name: 'Pork Breakfast Sausage, 16 oz', category: 'Meat & Seafood', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=200' },
  { id: 'p21', name: 'Ribeye Steak Boneless, 1 lb', category: 'Meat & Seafood', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=200' },
  { id: 'p22', name: 'Lean Ground Turkey, 1 lb', category: 'Meat & Seafood', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1588168333986-5078647aa9b6?auto=format&fit=crop&q=80&w=200' },
  { id: 'p23', name: 'Raw Shrimp Peeled, 16 oz', category: 'Meat & Seafood', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1559742811-8241323f45a0?auto=format&fit=crop&q=80&w=200' },
  { id: 'p24', name: 'Pork Chops Boneless, 1 lb', category: 'Meat & Seafood', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&q=80&w=200' },
  { id: 'p25', name: 'Beef Franks, 12 oz', category: 'Meat & Seafood', unit: '12 oz', image_url: 'https://images.unsplash.com/photo-1541093511110-aa541624c44a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p26', name: 'Deli Honey Ham Sliced, 8 oz', category: 'Meat & Seafood', unit: '8 oz', image_url: 'https://images.unsplash.com/photo-1524438418049-ab2acb7aa48f?auto=format&fit=crop&q=80&w=200' },

  // Produce
  { id: 'p4', name: 'Bananas', category: 'Produce', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p27', name: 'Gala Apples, 3 lb Bag', category: 'Produce', unit: '3 lb Bag', image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=200' },
  { id: 'p28', name: 'Romaine Lettuce Hearts, 3 ct', category: 'Produce', unit: '3 ct', image_url: 'https://images.unsplash.com/photo-1556814235-9550e9d6d393?auto=format&fit=crop&q=80&w=200' },
  { id: 'p29', name: 'Roma Tomatoes, 1 lb', category: 'Produce', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p30', name: 'Yellow Onions, 3 lb Bag', category: 'Produce', unit: '3 lb Bag', image_url: 'https://images.unsplash.com/photo-1580143679779-a28b217412c6?auto=format&fit=crop&q=80&w=200' },
  { id: 'p31', name: 'Russet Potatoes, 5 lb Bag', category: 'Produce', unit: '5 lb Bag', image_url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=200' },
  { id: 'p32', name: 'Hass Avocados, 4 ct', category: 'Produce', unit: '4 ct', image_url: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=200' },
  { id: 'p33', name: 'Fresh Strawberries, 16 oz', category: 'Produce', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=200' },
  { id: 'p34', name: 'Fresh Blueberries, 11 oz', category: 'Produce', unit: '11 oz', image_url: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p35', name: 'Seedless Red Grapes, 1 lb', category: 'Produce', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&q=80&w=200' },
  { id: 'p36', name: 'Whole Carrots, 2 lb Bag', category: 'Produce', unit: '2 lb Bag', image_url: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&q=80&w=200' },
  { id: 'p37', name: 'Fresh Broccoli Crowns, 1 lb', category: 'Produce', unit: '1 lb', image_url: 'https://images.unsplash.com/photo-1453227588063-bb302b62f50b?auto=format&fit=crop&q=80&w=200' },

  // Bakery & Bread
  { id: 'p3', name: 'White Bread', category: 'Bakery & Bread', unit: '20 oz', image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=200' },
  { id: 'p38', name: 'Whole Wheat Bread, 20 oz', category: 'Bakery & Bread', unit: '20 oz', image_url: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&q=80&w=200' },
  { id: 'p39', name: 'Plain Bagels, 6 ct', category: 'Bakery & Bread', unit: '6 ct', image_url: 'https://images.unsplash.com/photo-1541276810-830a944079ab?auto=format&fit=crop&q=80&w=200' },
  { id: 'p40', name: 'Flour Tortillas, 10 ct', category: 'Bakery & Bread', unit: '10 ct', image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=200' },
  { id: 'p41', name: 'English Muffins Original, 6 ct', category: 'Bakery & Bread', unit: '6 ct', image_url: 'https://images.unsplash.com/photo-1568254183919-78a4f43a2877?auto=format&fit=crop&q=80&w=200' },
  { id: 'p42', name: 'Hamburger Buns, 8 ct', category: 'Bakery & Bread', unit: '8 ct', image_url: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&q=80&w=200' },
  { id: 'p43', name: 'Hot Dog Buns, 8 ct', category: 'Bakery & Bread', unit: '8 ct', image_url: 'https://images.unsplash.com/photo-1541093511110-aa541624c44a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p44', name: 'Sourdough Bread Round, 24 oz', category: 'Bakery & Bread', unit: '24 oz', image_url: 'https://images.unsplash.com/photo-1585478259715-876acc5be8eb?auto=format&fit=crop&q=80&w=200' },
  { id: 'p45', name: 'Croissants Butter, 4 ct', category: 'Bakery & Bread', unit: '4 ct', image_url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p46', name: 'Corn Tortillas, 24 ct', category: 'Bakery & Bread', unit: '24 ct', image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=200' },
  { id: 'p47', name: 'French Baguette, 1 ct', category: 'Bakery & Bread', unit: '1 ct', image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=200' },

  // Pantry
  { id: 'p48', name: 'Long Grain White Rice, 5 lb', category: 'Pantry', unit: '5 lb', image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p49', name: 'Spaghetti Pasta, 16 oz', category: 'Pantry', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&q=80&w=200' },
  { id: 'p50', name: 'Canned Black Beans, 15 oz', category: 'Pantry', unit: '15 oz', image_url: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?auto=format&fit=crop&q=80&w=200' },
  { id: 'p51', name: 'Extra Virgin Olive Oil, 16.9 oz', category: 'Pantry', unit: '16.9 oz', image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=200' },
  { id: 'p52', name: 'Creamy Peanut Butter, 16 oz', category: 'Pantry', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p53', name: 'Strawberry Jelly, 18 oz', category: 'Pantry', unit: '18 oz', image_url: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&q=80&w=200' },
  { id: 'p54', name: 'Honey Nut Cheerios Cereal, 10.8 oz', category: 'Pantry', unit: '10.8 oz', image_url: 'https://images.unsplash.com/photo-1521483451569-e33803c0330c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p55', name: 'Rolled Oats, 18 oz', category: 'Pantry', unit: '18 oz', image_url: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&q=80&w=200' },
  { id: 'p56', name: 'Granulated White Sugar, 4 lb', category: 'Pantry', unit: '4 lb', image_url: 'https://images.unsplash.com/photo-1581447100595-377315e24d1a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p57', name: 'All-Purpose Flour, 5 lb', category: 'Pantry', unit: '5 lb', image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=200' },
  { id: 'p58', name: 'Marinara Pasta Sauce, 24 oz', category: 'Pantry', unit: '24 oz', image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p59', name: 'Kosher Salt, 16 oz', category: 'Pantry', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=200' },
  { id: 'p60', name: 'Ground Black Pepper, 4 oz', category: 'Pantry', unit: '4 oz', image_url: 'https://images.unsplash.com/photo-1508737858941-8af5645ae69c?auto=format&fit=crop&q=80&w=200' },

  // Frozen
  { id: 'p61', name: 'Pepperoni Pizza Frozen, 27.5 oz', category: 'Frozen Foods', unit: '27.5 oz', image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=200' },
  { id: 'p62', name: 'Frozen Broccoli Florets, 12 oz', category: 'Frozen Foods', unit: '12 oz', image_url: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&q=80&w=200' },
  { id: 'p63', name: 'Vanilla Bean Ice Cream, 48 oz', category: 'Frozen Foods', unit: '48 oz', image_url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?auto=format&fit=crop&q=80&w=200' },
  { id: 'p64', name: 'Frozen Waffles Original, 10 ct', category: 'Frozen Foods', unit: '10 ct', image_url: 'https://images.unsplash.com/photo-1562447457-579cd38b68aa?auto=format&fit=crop&q=80&w=200' },
  { id: 'p65', name: 'Frozen Sweet Corn, 12 oz', category: 'Frozen Foods', unit: '12 oz', image_url: 'https://images.unsplash.com/photo-1551754655-cd27e38d20f6?auto=format&fit=crop&q=80&w=200' },
  { id: 'p66', name: 'Frozen Crinkle Cut Fries, 32 oz', category: 'Frozen Foods', unit: '32 oz', image_url: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&q=80&w=200' },
  { id: 'p67', name: 'Frozen Chicken Nuggets, 32 oz', category: 'Frozen Foods', unit: '32 oz', image_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&q=80&w=200' },
  { id: 'p68', name: 'Frozen Lasagna Family Size, 38 oz', category: 'Frozen Foods', unit: '38 oz', image_url: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&q=80&w=200' },
  { id: 'p69', name: 'Frozen Blueberries Organic, 12 oz', category: 'Frozen Foods', unit: '12 oz', image_url: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p70', name: 'Frozen Garlic Bread, 8 ct', category: 'Frozen Foods', unit: '8 ct', image_url: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&q=80&w=200' },
  { id: 'p71', name: 'Frozen Peas & Carrots Mix, 12 oz', category: 'Frozen Foods', unit: '12 oz', image_url: 'https://images.unsplash.com/photo-1551754655-cd27e38d20f6?auto=format&fit=crop&q=80&w=200' },

  // Beverages
  { id: 'p72', name: 'Orange Juice No Pulp, 52 oz', category: 'Beverages', unit: '52 oz', image_url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=200' },
  { id: 'p73', name: 'Ground Coffee Medium Roast, 25.9 oz', category: 'Beverages', unit: '25.9 oz', image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=200' },
  { id: 'p74', name: 'Coca-Cola Soda, 12 pack', category: 'Beverages', unit: '12 pack', image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=200' },
  { id: 'p75', name: 'Purified Drinking Water, 24 pack', category: 'Beverages', unit: '24 pack', image_url: 'https://images.unsplash.com/photo-1548839140-29a889455d9d?auto=format&fit=crop&q=80&w=200' },
  { id: 'p76', name: 'Club Soda Sparkling, 12 pack', category: 'Beverages', unit: '12 pack', image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=200' },
  { id: 'p77', name: 'Apple Juice 100%, 64 oz', category: 'Beverages', unit: '64 oz', image_url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=200' },
  { id: 'p78', name: 'English Breakfast Tea, 20 ct', category: 'Beverages', unit: '20 ct', image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=200' },
  { id: 'p79', name: 'Gatorade Variety Pack, 12 ct', category: 'Beverages', unit: '12 ct', image_url: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=200' },
  { id: 'p80', name: 'Dr Pepper Soda, 12 pack', category: 'Beverages', unit: '12 pack', image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=200' },
  { id: 'p81', name: 'Whole Bean Espresso Coffee, 12 oz', category: 'Beverages', unit: '12 oz', image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=200' },
  { id: 'p82', name: 'Organic Green Tea, 20 ct', category: 'Beverages', unit: '20 ct', image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=200' },
  { id: 'p83', name: 'Bud Light Beer, 12 pack', category: 'Beverages', unit: '12 pack', image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&q=80&w=200' },

  // Snacks & Candy
  { id: 'p84', name: "Lay's Classic Potato Chips, 8 oz", category: 'Snacks & Candy', unit: '8 oz', image_url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&q=80&w=200' },
  { id: 'p85', name: 'Ritz Crackers Original, 13.7 oz', category: 'Snacks & Candy', unit: '13.7 oz', image_url: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p86', name: 'Granola Bars Oats & Honey, 12 ct', category: 'Snacks & Candy', unit: '12 ct', image_url: 'https://images.unsplash.com/photo-1568254183919-78a4f43a2877?auto=format&fit=crop&q=80&w=200' },
  { id: 'p87', name: 'Roasted Salted Almonds, 16 oz', category: 'Snacks & Candy', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1508061253366-f7da158b6854?auto=format&fit=crop&q=80&w=200' },
  { id: 'p88', name: 'Oreo Chocolate Sandwich Cookies, 14.3 oz', category: 'Snacks & Candy', unit: '14.3 oz', image_url: 'https://images.unsplash.com/photo-1558961309-dbdf0f061d4a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p89', name: 'Tostitos Tortilla Chips, 10 oz', category: 'Snacks & Candy', unit: '10 oz', image_url: 'https://images.unsplash.com/photo-1518047601542-79f18c655718?auto=format&fit=crop&q=80&w=200' },
  { id: 'p90', name: 'Cheez-It Baked Snack Crackers, 12.4 oz', category: 'Snacks & Candy', unit: '12.4 oz', image_url: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p91', name: 'Goldfish Crackers Cheddar, 6.6 oz', category: 'Snacks & Candy', unit: '6.6 oz', image_url: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p92', name: 'SkinnyPop Original Popcorn, 4.4 oz', category: 'Snacks & Candy', unit: '4.4 oz', image_url: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?auto=format&fit=crop&q=80&w=200' },
  { id: 'p93', name: 'Mixed Roasted Nuts, 16 oz', category: 'Snacks & Candy', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1508061253366-f7da158b6854?auto=format&fit=crop&q=80&w=200' },
  { id: 'p94', name: 'Chocolate Chip Cookies, 12 ct', category: 'Snacks & Candy', unit: '12 ct', image_url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p95', name: 'Pretzel Twists, 16 oz', category: 'Snacks & Candy', unit: '16 oz', image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=200' },

  // Household
  { id: 'p96', name: 'Paper Towels, 6 Double Rolls', category: 'Household', unit: '6 rolls', image_url: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&q=80&w=200' },
  { id: 'p97', name: 'Toilet Paper, 12 Mega Rolls', category: 'Household', unit: '12 rolls', image_url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p98', name: 'Dawn Ultra Dish Soap, 18 oz', category: 'Household', unit: '18 oz', image_url: 'https://images.unsplash.com/photo-1607006342411-9a3a8dc5735e?auto=format&fit=crop&q=80&w=200' },
  { id: 'p99', name: 'Tide Liquid Laundry Detergent, 92 oz', category: 'Household', unit: '92 oz', image_url: 'https://images.unsplash.com/photo-1610557892470-76d747e2f5dd?auto=format&fit=crop&q=80&w=200' },
  { id: 'p101', name: 'Trash Bags 13 Gal, 40 ct', category: 'Household', unit: '40 ct', image_url: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&q=80&w=200' },
  { id: 'p102', name: 'Lysol Disinfectant Spray, 19 oz', category: 'Household', unit: '19 oz', image_url: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=200' },
  { id: 'p103', name: 'Clorox Disinfecting Wipes, 75 ct', category: 'Household', unit: '75 ct', image_url: 'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&q=80&w=200' },
  { id: 'p104', name: 'Ziploc Storage Bags Gallon, 38 ct', category: 'Household', unit: '38 ct', image_url: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&q=80&w=200' },
  { id: 'p105', name: 'Windex Glass Cleaner, 23 oz', category: 'Household', unit: '23 oz', image_url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=200' },
  { id: 'p106', name: 'Colgate Cavity Protection Toothpaste, 6 oz', category: 'Household', unit: '6 oz', image_url: 'https://images.unsplash.com/photo-1559599101-f09722fb4948?auto=format&fit=crop&q=80&w=200' }
];

function seedFromName(name) {
  return (name || '').split('').reduce((sum, c) => sum + c.charCodeAt(0), 0);
}

function generatePrice(productSeed, storeSlug) {
  const basePrice = 1.50 + (productSeed % 14);
  let storeModifier = 1.0;
  
  // Apply store-specific personality modifier
  switch (storeSlug) {
    case 'aldi': storeModifier = 0.85; break;
    case 'walmart': storeModifier = 0.90; break;
    case 'edwards': storeModifier = 0.92; break;
    case 'kroger': 
      storeModifier = 0.97; 
      if (productSeed % 4 === 0) storeModifier = 0.82; // Occasional deep sale
      break;
    case 'target': storeModifier = 1.02; break;
    case 'publix': storeModifier = 1.05; break;
    case 'heb': storeModifier = 0.98; break;
    case 'safeway': storeModifier = 1.03; break;
    case 'trader-joes': storeModifier = 0.95; break;
    case 'costco': storeModifier = 0.80; break;
    case 'sams-club': storeModifier = 0.82; break;
  }
  
  // Bulk quantity adjustment for Costco and Sam's Club
  if (storeSlug === 'costco' || storeSlug === 'sams-club') {
    const bulkMultiplier = 2 + (productSeed % 3); // 2, 3, or 4
    return parseFloat((basePrice * bulkMultiplier * storeModifier).toFixed(2));
  }
  
  return parseFloat((basePrice * storeModifier).toFixed(2));
}

// Build in-memory prices for all product × store combinations
const FALLBACK_PRICES = [];
for (const product of FALLBACK_PRODUCTS) {
  for (const store of FALLBACK_STORES) {
    const prodSeed = seedFromName(product.id);
    const isBulkStore = store.slug === 'costco' || store.slug === 'sams-club';
    const bulkMultiplier = isBulkStore ? (2 + (prodSeed % 3)) : 1;
    
    const price = generatePrice(prodSeed, store.slug);
    const unitPrice = isBulkStore ? parseFloat((price / bulkMultiplier).toFixed(4)) : price;
    const name = isBulkStore ? `${product.name}, ${bulkMultiplier} pack` : product.name;
    const unit = isBulkStore ? `${bulkMultiplier} ct` : product.unit;

    FALLBACK_PRICES.push({
      product_id: product.id,
      product_name: name,
      category: product.category,
      unit: unit,
      image_url: product.image_url || '',
      price: price,
      unit_price: unitPrice,
      store_name: store.name,
      store_slug: store.slug,
      store_url: store.url,
      fetched_at: new Date().toISOString()
    });
  }
}

// Build in-memory price history (daily entries for the last 30 days)
const FALLBACK_PRICE_HISTORY = [];
let historyIdSeq = 1;
const today = new Date();

for (const product of FALLBACK_PRODUCTS) {
  const prodSeed = seedFromName(product.id);
  for (const store of FALLBACK_STORES) {
    const storeSeed = seedFromName(store.slug);
    const currentPrice = generatePrice(prodSeed, storeSeed);
    
    // Generate daily entries for the last 30 days
    for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
      const date = new Date(today);
      date.setDate(today.getDate() - dayOffset);
      
      // Calculate a deterministic fluctuation based on product and store seeds and dayOffset
      const wave = Math.sin((prodSeed + storeSeed + dayOffset) * 0.4);
      const noise = wave * (currentPrice * 0.1) + ((dayOffset % 5) - 2) * (currentPrice * 0.02);
      const historicalPrice = parseFloat(Math.max(0.5, currentPrice + noise).toFixed(2));
      
      FALLBACK_PRICE_HISTORY.push({
        id: historyIdSeq++,
        product_id: product.id,
        store_id: store.id,
        price: historicalPrice,
        unit_price: historicalPrice,
        fetched_at: date.toISOString().split('T')[0]
      });
    }
  }
}

/**
 * Fallback in-memory query for environments without team-db CLI.
 */
function fallbackQuery(sql) {
  const lower = sql.toLowerCase().trim();

  if (lower.includes('from price_history') || lower.includes('join price_history')) {
    const prodMatch = sql.match(/product_id = '([^']+)'/i);
    const storeMatch = sql.match(/store_id = '([^']+)'/i);
    const storeSlugMatch = sql.match(/s\.slug = '([^']+)'/i) || sql.match(/store_slug = '([^']+)'/i);
    
    let results = FALLBACK_PRICE_HISTORY.map(ph => {
      const storeObj = FALLBACK_STORES.find(s => s.id === ph.store_id);
      return {
        ...ph,
        store_name: storeObj ? storeObj.name : '',
        store_slug: storeObj ? storeObj.slug : ''
      };
    });

    if (prodMatch) {
      results = results.filter(h => h.product_id === prodMatch[1]);
    }
    if (storeMatch) {
      results = results.filter(h => h.store_id === storeMatch[1]);
    } else if (storeSlugMatch) {
      results = results.filter(h => h.store_slug === storeSlugMatch[1]);
    }

    results.sort((a, b) => a.fetched_at.localeCompare(b.fetched_at));
    return results;
  }

  if (lower.includes('from stores')) {
    return FALLBACK_STORES.filter(s => s.active);
  }

  if (lower.includes('distinct category')) {
    return [...new Set(FALLBACK_PRICES.map(p => p.category))].map(c => ({ category: c }));
  }

  if (lower.includes('from products')) {
    const match = sql.match(/LIKE '%([^']+)%'/i);
    const searchTerm = match ? match[1].toLowerCase() : '';

    let results = FALLBACK_PRICES.filter(p =>
      p.product_name.toLowerCase().includes(searchTerm)
    );

    const storeMatch = sql.match(/slug = '([^']+)'/);
    if (storeMatch) {
      results = results.filter(p => p.store_slug === storeMatch[1]);
    }

    results.sort((a, b) => a.price - b.price);
    return results;
  }

  if (lower.includes('where pr.product_id = ')) {
    const match = sql.match(/product_id = '([^']+)'/);
    if (match) {
      return FALLBACK_PRICES
        .filter(p => p.product_id === match[1])
        .sort((a, b) => a.price - b.price);
    }
  }

  if (lower.includes('min(price)')) {
    const cheapest = {};
    for (const p of FALLBACK_PRICES) {
      if (!cheapest[p.product_id] || p.price < cheapest[p.product_id].price) {
        cheapest[p.product_id] = { ...p };
      }
    }
    return Object.values(cheapest).slice(0, 20);
  }

  if (lower.includes('in (')) {
    const match = sql.match(/product_id IN \('([^)]+)'\)/);
    if (match) {
      const ids = match[1].split("','");
      return FALLBACK_PRICES
        .filter(p => ids.includes(p.product_id))
        .sort((a, b) => a.product_id.localeCompare(b.product_id) || a.price - b.price);
    }
  }

  return [];
}

/**
 * Executes a SQL query using the team-db CLI with in-memory fallback for Vercel.
 */
function query(sql, retries = 5, delay = 500) {
  try {
    if (!execSync) throw new Error('child_process not available');
    const output = execSync(`team-db "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8', timeout: 5000 });
    return JSON.parse(output);
  } catch (error) {
    const errorMsg = error.message || '';
    const isLockError = errorMsg.includes('Locking error') || errorMsg.includes('locked') || errorMsg.includes('sync engine operation failed');

    if (isLockError && retries > 0) {
      const backoff = delay + Math.random() * 500;
      console.warn(`[DB] Locked, retrying in ${backoff.toFixed(0)}ms... (${retries} left)`);
      return new Promise(resolve => setTimeout(() => resolve(query(sql, retries - 1, delay * 1.5)), backoff));
    }

    console.warn('[DB] team-db not available, using in-memory fallback');
    return fallbackQuery(sql);
  }
}

module.exports = { query, FALLBACK_PRODUCTS, FALLBACK_STORES };
