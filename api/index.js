const { query } = require('../backend/db');

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json');

  // Vercel rewrite changes req.url to /api
  // Read original URL from headers or reconstruct from req
  const originalUrl = req.headers['x-vercel-forwarded-url'] || req.headers['x-original-url'] || req.url;
  const url = new URL(originalUrl, `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname;
  const searchParams = url.searchParams || new URLSearchParams(req.url.split('?')[1] || '');

  try {
    if (path === '/api/health' || path === '/health') {
      return res.end(JSON.stringify({ status: 'ok' }));
    }
    
    if (path === '/api/stores' || path === '/stores') {
      return res.end(JSON.stringify(query('SELECT * FROM stores WHERE active = 1')));
    }
    
    if (path === '/api/deals' || path === '/deals') {
      const sql = `
        SELECT p.id as product_id, p.name as product_name, p.category, p.unit, p.image_url, pr.price, pr.unit_price, s.name as store_name, s.url as store_url 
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
      return res.end(JSON.stringify(query(sql)));
    }
    
    if (path === '/api/categories' || path === '/categories') {
      const results = query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category ASC');
      return res.end(JSON.stringify(results.map(r => r.category)));
    }
    
    if (path.includes('/products/search')) {
      const q = searchParams.get('q') || '';
      const store = searchParams.get('store') || '';
      let sql = `
        SELECT p.id as product_id, p.name as product_name, p.category, p.unit, p.image_url, pr.price, pr.unit_price, pr.fetched_at, s.name as store_name, s.slug as store_slug, s.url as store_url 
        FROM products p 
        JOIN prices pr ON p.id = pr.product_id 
        JOIN stores s ON pr.store_id = s.id 
        WHERE p.name LIKE '%${q.replace(/'/g, "''")}%'
      `;
      if (store) sql += ` AND s.slug = '${store.replace(/'/g, "''")}'`;
      sql += ' ORDER BY pr.price ASC';
      return res.end(JSON.stringify(query(sql)));
    }

    if (path.includes('/history')) {
      const parts = path.split('/');
      const historyIdx = parts.indexOf('history');
      const id = parts[historyIdx - 1] || '';
      const store = searchParams.get('store') || '';
      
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
      return res.end(JSON.stringify(query(sql)));
    }

    if (path.includes('/best-time')) {
      const parts = path.split('/');
      const bestTimeIdx = parts.indexOf('best-time');
      const id = parts[bestTimeIdx - 1] || '';
      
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

      const historySql = `
        SELECT fetched_at, price, store_id
        FROM price_history
        WHERE product_id = '${id.replace(/'/g, "''")}'
      `;
      const history = query(historySql);
      
      if (!history || history.length === 0) {
        return res.end(JSON.stringify({
          product_id: id,
          best_day: 'Tuesday',
          best_store: bestStore || 'Walmart',
          lowest_historical_price: currentPrice || 0.0,
          average_historical_price: currentPrice || 0.0,
          current_price: currentPrice || 0.0,
          recommendation: "Not enough historical data yet. Tuesday is generally the best day to shop!"
        }));
      }

      const dayAverages = {};
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      let lowestPrice = Infinity;
      let totalPrice = 0;

      for (const h of history) {
        const date = new Date(h.fetched_at);
        const dayNum = date.getDay();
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

      return res.end(JSON.stringify({
        product_id: id,
        best_day: bestDayName,
        best_store: bestStore || 'Walmart',
        lowest_historical_price: lowestPrice === Infinity ? currentPrice : parseFloat(lowestPrice.toFixed(2)),
        average_historical_price: averagePrice,
        current_price: currentPrice,
        recommendation: `${bestDayName} is historically the cheapest day to buy this product at ${bestStore || 'your local store'}, with savings of up to ${savingsPercent}% compared to average prices.`
      }));
    }
    
    if (path.startsWith('/api/products/') || path.startsWith('/products/')) {
      const id = path.split('/').pop();
      const sql = `
        SELECT pr.*, s.name as store_name, s.slug as store_slug, s.url as store_url 
        FROM prices pr 
        JOIN stores s ON pr.store_id = s.id 
        WHERE pr.product_id = '${id.replace(/'/g, "''")}' 
        ORDER BY pr.price ASC
      `;
      return res.end(JSON.stringify(query(sql)));
    }

    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not found', path, originalUrl }));
  } catch (e) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: e.message }));
  }
};
