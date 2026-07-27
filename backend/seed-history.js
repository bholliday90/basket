const { execSync } = require('child_process');

function runQuery(sql) {
  let retries = 10;
  while (retries > 0) {
    try {
      const output = execSync(`team-db "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8', timeout: 15000 });
      return JSON.parse(output);
    } catch (err) {
      retries--;
      if (retries === 0) throw err;
      console.warn(`[Seed] query failed, retrying in 2s... (${retries} left). Error: ${err.message}`);
      execSync('sleep 2');
    }
  }
}

async function seedHistory() {
  try {
    console.log('Generating historical price data...');
    // Fetch products
    const products = runQuery('SELECT id, name FROM products');
    const stores = runQuery('SELECT id, slug FROM stores');
    
    if (!products || products.length === 0 || !stores || stores.length === 0) {
      console.log('No products or stores found in SQLite database. Make sure db is initialized first.');
      return;
    }

    console.log(`Found ${products.length} products and ${stores.length} stores.`);
    
    // Check if price_history already has data
    const existing = runQuery('SELECT COUNT(*) as count FROM price_history');
    if (existing && existing[0] && existing[0].count > 0) {
      console.log('price_history table already has data. Skipping seed.');
      return;
    }

    const today = new Date();
    console.log('Generating daily price snapshots...');
    
    const selectStatements = [];
    for (const product of products) {
      const prodSeed = (product.name || '').split('').reduce((sum, c) => sum + c.charCodeAt(0), 0);
      
      for (const store of stores) {
        const storeSeed = (store.slug || '').split('').reduce((sum, c) => sum + c.charCodeAt(0), 0);
        
        const basePrice = 1.50 + (prodSeed % 14);
        const modifier = 0.85 + ((storeSeed % 31) / 100);
        const currentPrice = parseFloat((basePrice * modifier).toFixed(2));
        
        for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
          const date = new Date(today);
          date.setDate(today.getDate() - dayOffset);
          
          const wave = Math.sin((prodSeed + storeSeed + dayOffset) * 0.4);
          const noise = wave * (currentPrice * 0.1) + ((dayOffset % 5) - 2) * (currentPrice * 0.02);
          const historicalPrice = parseFloat(Math.max(0.5, currentPrice + noise).toFixed(2));
          const dateStr = date.toISOString().split('T')[0];
          
          selectStatements.push(`SELECT '${product.id.replace(/'/g, "''")}', '${store.id.replace(/'/g, "''")}', ${historicalPrice}, ${historicalPrice}, '${dateStr}'`);
        }
      }
    }

    console.log(`Total statements to seed: ${selectStatements.length}. Executing in batches...`);
    
    const chunkSize = 150;
    let seededCount = 0;
    for (let i = 0; i < selectStatements.length; i += chunkSize) {
      const chunk = selectStatements.slice(i, i + chunkSize);
      const sql = `
        INSERT INTO price_history (product_id, store_id, price, unit_price, fetched_at)
        ${chunk.join(' UNION ALL ')}
      `;
      runQuery(sql);
      seededCount += chunk.length;
      console.log(`Seeded progress: ${seededCount}/${selectStatements.length}...`);
    }

    console.log('Historical price data seeded successfully.');
  } catch (err) {
    console.error('Failed to seed history:', err);
  }
}

seedHistory();
