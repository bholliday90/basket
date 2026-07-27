const express = require('express');
const cors = require('cors');
const path = require('path');
const { query } = require('./db');
const { getAffiliateLink } = require('./src/affiliate');

/**
 * Creates and configures the Express application.
 * This is exported for serverless deployment (e.g. Vercel) 
 * and can be run directly for local development.
 */
function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  /**
   * GET /api/stores
   * List all active stores
   */
  app.get('/api/stores', async (req, res) => {
    try {
      const stores = query('SELECT * FROM stores WHERE active = 1');
      res.json(stores);
    } catch (error) {
      console.error('Error fetching stores:', error);
      res.status(500).json({ error: 'Failed to fetch stores' });
    }
  });

  /**
   * GET /api/products/search
   * Search products with prices across stores
   * Query params: q (search term), store (optional store slug)
   */
  app.get('/api/products/search', async (req, res) => {
    const { q, store } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query (q) is required' });
    }

    try {
      let sql = `
        SELECT 
          p.id as product_id, 
          p.name as product_name, 
          p.category, 
          p.unit, 
          p.image_url,
          pr.price, 
          pr.unit_price, 
          pr.fetched_at,
          s.name as store_name, 
          s.slug as store_slug,
          s.url as store_url
        FROM products p
        JOIN prices pr ON p.id = pr.product_id
        JOIN stores s ON pr.store_id = s.id
        WHERE p.name LIKE '%${q.replace(/'/g, "''")}%'
      `;

      if (store) {
        sql += ` AND s.slug = '${store.replace(/'/g, "''")}'`;
      }

      sql += ` ORDER BY pr.price ASC`;

      const results = query(sql);
      res.json(results);
    } catch (error) {
      console.error('Error searching products:', error);
      res.status(500).json({ error: 'Failed to search products' });
    }
  });

  /**
   * GET /api/products/:id/prices
   * Get prices for a specific product across all stores
   */
  app.get('/api/products/:id/prices', async (req, res) => {
    const { id } = req.params;

    try {
      const sql = `
        SELECT 
          pr.*, 
          s.name as store_name, 
          s.slug as store_slug,
          s.url as store_url
        FROM prices pr
        JOIN stores s ON pr.store_id = s.id
        WHERE pr.product_id = '${id.replace(/'/g, "''")}'
        ORDER BY pr.price ASC
      `;
      const prices = query(sql);
      res.json(prices);
    } catch (error) {
      console.error('Error fetching prices:', error);
      res.status(500).json({ error: 'Failed to fetch prices' });
    }
  });

  /**
   * GET /api/products/:id/history
   * Get historical prices for a specific product
   * Query params: store (optional store slug)
   */
  app.get('/api/products/:id/history', async (req, res) => {
    const { id } = req.params;
    const { store } = req.query;

    try {
      let sql = `
        SELECT ph.price, ph.unit_price, ph.fetched_at, s.name as store_name, s.slug as store_slug
        FROM price_history ph
        JOIN stores s ON ph.store_id = s.id
        WHERE ph.product_id = '${id.replace(/'/g, "''")}'
      `;

      if (store) {
        sql += ` AND s.slug = '${store.replace(/'/g, "''")}'`;
      }

      sql += ` ORDER BY ph.fetched_at ASC`;
      const history = query(sql);
      res.json(history);
    } catch (error) {
      console.error('Error fetching price history:', error);
      res.status(500).json({ error: 'Failed to fetch price history' });
    }
  });

  /**
   * GET /api/products/:id/best-time
   * Get the best day/time to buy a product based on historical data
   */
  app.get('/api/products/:id/best-time', async (req, res) => {
    const { id } = req.params;
    try {
      // 1. Fetch current cheapest price
      const currentCheapestSql = `
        SELECT pr.price, s.name as store_name, s.slug as store_slug
        FROM prices pr
        JOIN stores s ON pr.store_id = s.id
        WHERE pr.product_id = '${id.replace(/'/g, "''")}'
        ORDER BY pr.price ASC LIMIT 1
      `;
      const currentCheapest = query(currentCheapestSql);
      const currentPrice = currentCheapest && currentCheapest[0] ? currentCheapest[0].price : null;
      const bestStore = currentCheapest && currentCheapest[0] ? currentCheapest[0].store_name : null;

      // 2. Query history to find best day of week
      const historySql = `
        SELECT fetched_at, price, store_id
        FROM price_history
        WHERE product_id = '${id.replace(/'/g, "''")}'
      `;
      const history = query(historySql);
      
      if (!history || history.length === 0) {
        return res.json({
          product_id: id,
          best_day: 'Tuesday', // Fallback recommendation
          best_store: bestStore || 'Walmart',
          lowest_historical_price: currentPrice || 0.0,
          average_historical_price: currentPrice || 0.0,
          current_price: currentPrice || 0.0,
          recommendation: "Not enough historical data yet. Tuesday is generally the best day to shop!"
        });
      }

      // Analyze day of week
      const dayAverages = {};
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      let lowestPrice = Infinity;
      let totalPrice = 0;

      for (const h of history) {
        const date = new Date(h.fetched_at);
        const dayNum = date.getDay(); // 0-6
        const dayName = daysOfWeek[dayNum];
        
        if (!dayAverages[dayName]) {
          dayAverages[dayName] = { sum: 0, count: 0 };
        }
        dayAverages[dayName].sum += h.price;
        dayAverages[dayName].count += 1;
        
        if (h.price < lowestPrice) {
          lowestPrice = h.price;
        }
        totalPrice += h.price;
      }

      let bestDayName = 'Tuesday';
      let lowestAvg = Infinity;
      for (const day of daysOfWeek) {
        if (dayAverages[day] && dayAverages[day].count > 0) {
          const avg = dayAverages[day].sum / dayAverages[day].count;
          if (avg < lowestAvg) {
            lowestAvg = avg;
            bestDayName = day;
          }
        }
      }

      const averagePrice = parseFloat((totalPrice / history.length).toFixed(2));
      const savingsPercent = currentPrice && averagePrice ? Math.max(0, Math.round(((averagePrice - lowestPrice) / averagePrice) * 100)) : 10;

      res.json({
        product_id: id,
        best_day: bestDayName,
        best_store: bestStore || 'Walmart',
        lowest_historical_price: lowestPrice === Infinity ? currentPrice : parseFloat(lowestPrice.toFixed(2)),
        average_historical_price: averagePrice,
        current_price: currentPrice,
        recommendation: `${bestDayName} is historically the cheapest day to buy this product at ${bestStore || 'your local store'}, with savings of up to ${savingsPercent}% compared to average prices.`
      });
    } catch (error) {
      console.error('Error in /api/products/:id/best-time:', error);
      res.status(500).json({ error: 'Failed to calculate best time to buy' });
    }
  });

  /**
   * GET /api/categories
   * List all product categories
   */
  app.get('/api/categories', async (req, res) => {
    try {
      const results = query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category ASC');
      const categories = results.map(r => r.category);
      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  /**
   * GET /api/deals
   * Find best prices/discounts
   */
  app.get('/api/deals', async (req, res) => {
    try {
      const sql = `
        SELECT 
          p.id as product_id, 
          p.name as product_name, 
          p.category, 
          p.unit, 
          p.image_url,
          pr.price, 
          pr.unit_price, 
          s.name as store_name,
          s.url as store_url
        FROM products p
        JOIN (
          SELECT product_id, MIN(price) as min_price
          FROM prices
          GROUP BY product_id
        ) min_prices ON p.id = min_prices.product_id
        JOIN prices pr ON p.id = pr.product_id AND pr.price = min_prices.min_price
        JOIN stores s ON pr.store_id = s.id
        LIMIT 10
      `;
      const deals = query(sql);
      res.json(deals);
    } catch (error) {
      console.error('Error fetching deals:', error);
      res.status(500).json({ error: 'Failed to fetch deals' });
    }
  });

  /**
   * GET /api/compare
   * Get prices for a list of products across all stores
   */
  app.get('/api/compare', async (req, res) => {
    const { ids } = req.query;
    
    if (!ids) {
      return res.status(400).json({ error: 'Product IDs (ids) are required' });
    }

    const idList = ids.split(',').map(id => `'${id.replace(/'/g, "''")}'`).join(',');

    try {
      const sql = `
        SELECT 
          pr.*, 
          p.name as product_name,
          p.unit as product_unit,
          s.name as store_name, 
          s.slug as store_slug,
          s.url as store_url
        FROM prices pr
        JOIN stores s ON pr.store_id = s.id
        JOIN products p ON pr.product_id = p.id
        WHERE pr.product_id IN (${idList})
        ORDER BY pr.product_id, pr.price ASC
      `;
      const results = query(sql);
      res.json(results);
    } catch (error) {
      console.error('Error fetching comparison data:', error);
      res.status(500).json({ error: 'Failed to fetch comparison data' });
    }
  });

  /**
   * GET /api/affiliate/:store/:productId
   * Get tracked affiliate link
   */
  app.get('/api/affiliate/:store/:productId', async (req, res) => {
    const { store, productId } = req.params;
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'Original URL is required' });
    }

    try {
      const affiliateUrl = getAffiliateLink(store, productId, url);
      res.json({ affiliateUrl });
    } catch (error) {
      console.error('Error generating affiliate link:', error);
      res.status(500).json({ error: 'Failed to generate affiliate link' });
    }
  });

  // Production: serve built frontend static files
  // Only active when NOT running on Vercel (Vercel handles static files via vercel.json)
  if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
    const frontendDist = path.join(__dirname, '../frontend/dist');
    app.use(express.static(frontendDist));
    
    // Catch-all for SPA routing
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(frontendDist, 'index.html'));
      }
      next();
    });
  }

  // Basic error handling middleware
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
  });

  return app;
}

// Local development server and background tasks
if (require.main === module) {
  const port = process.env.PORT || 3001;
  const app = createApp();
  
  app.listen(port, '0.0.0.0', () => {
    console.log(`Backend listening on port ${port}`);
    
    // Start the background price fetching scheduler (default: every 4 hours)
    // Only run this when starting the server directly, not in serverless functions.
    const { scheduler } = require('./src/connectors');
    const interval = process.env.SCHEDULER_INTERVAL_MS || 4 * 60 * 60 * 1000;
    scheduler.start(interval);
  });
}

module.exports = createApp;
