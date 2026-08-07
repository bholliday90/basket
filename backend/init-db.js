const { query, FALLBACK_PRODUCTS } = require('./db');

async function initDb() {
  try {
    console.log('Creating tables...');
    
    query(`CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      url TEXT,
      active INTEGER DEFAULT 1
    )`);

    query(`CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      unit TEXT,
      image_url TEXT
    )`);

    query(`CREATE TABLE IF NOT EXISTS prices (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      store_id TEXT NOT NULL,
      price REAL NOT NULL,
      unit_price REAL,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products (id),
      FOREIGN KEY (store_id) REFERENCES stores (id)
    )`);

    query(`CREATE TABLE IF NOT EXISTS price_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT NOT NULL,
      store_id TEXT NOT NULL,
      price REAL NOT NULL,
      unit_price REAL NOT NULL,
      fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (store_id) REFERENCES stores(id)
    )`);

    console.log('Seeding stores...');
    const stores = [
      ['target-id', 'Target', 'target', 'https://www.target.com', 1],
      ['walmart-id', 'Walmart', 'walmart', 'https://www.walmart.com', 1],
      ['kroger-id', 'Kroger', 'kroger', 'https://www.kroger.com', 1],
      ['aldi-id', 'Aldi', 'aldi', 'https://www.aldi.us', 1],
      ['costco-id', 'Costco', 'costco', 'https://www.costco.com', 1],
      ['sams-club-id', "Sam's Club", 'sams-club', 'https://www.samsclub.com', 1],
      ['publix-id', 'Publix', 'publix', 'https://www.publix.com', 1],
      ['heb-id', 'H-E-B', 'heb', 'https://www.heb.com', 1],
      ['safeway-id', 'Safeway', 'safeway', 'https://www.safeway.com', 1],
      ['trader-joes-id', "Trader Joe's", 'trader-joes', 'https://www.traderjoes.com', 1],
      ['edwards-id', 'Edwards Cash Saver', 'edwards', 'https://www.edwardsfoods.com', 1]
    ];

    for (const [id, name, slug, url, active] of stores) {
      const nameEscaped = name.replace(/'/g, "''");
      query(`
        INSERT INTO stores (id, name, slug, url, active) 
        VALUES ('${id}', '${nameEscaped}', '${slug}', '${url}', ${active})
        ON CONFLICT(id) DO UPDATE SET 
          name = excluded.name, 
          slug = excluded.slug, 
          url = excluded.url, 
          active = excluded.active
      `);
    }

    console.log(`Seeding ${FALLBACK_PRODUCTS.length} products...`);
    for (const product of FALLBACK_PRODUCTS) {
      const nameEscaped = product.name.replace(/'/g, "''");
      const categoryEscaped = product.category.replace(/'/g, "''");
      query(`
        INSERT INTO products (id, name, category, unit, image_url) 
        VALUES ('${product.id}', '${nameEscaped}', '${categoryEscaped}', '${product.unit}', '${product.image_url}')
        ON CONFLICT(id) DO UPDATE SET 
          name = excluded.name, 
          category = excluded.category, 
          unit = excluded.unit, 
          image_url = excluded.image_url
      `);
    }

    console.log('Database initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

initDb();
