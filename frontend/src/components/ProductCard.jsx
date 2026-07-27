import React, { useState, useEffect } from 'react';

const ProductCard = ({ product, prices }) => {
  const cheapestPrice = Math.min(...prices.map(p => p.price));

  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState([]);
  const [selectedStore, setSelectedStore] = useState('all');
  const [bestTime, setBestTime] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const storeColors = {
    'target': '#EF4444', // Red
    'walmart': '#3B82F6', // Blue
    'kroger': '#8B5CF6', // Purple
    'aldi': '#F59E0B', // Orange
    'costco': '#374151', // Dark Gray
    'sams-club': '#06B6D4', // Cyan
    'publix': '#10B981', // Emerald Green
    'heb': '#F43F5E', // Rose
    'safeway': '#0EA5E9', // Light Blue
    'trader-joes': '#DC2626', // Dark Red
    'edwards': '#16A34A', // Medium Green
  };

  useEffect(() => {
    if (showHistory) {
      fetchHistory();
      fetchBestTime();
    }
  }, [showHistory]);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/products/${product.id}/history`);
      const data = await response.json();
      setHistoryData(data);
    } catch (err) {
      console.error('Failed to fetch price history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchBestTime = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/products/${product.id}/best-time`);
      const data = await response.json();
      setBestTime(data);
    } catch (err) {
      console.error('Failed to fetch best time insight:', err);
    }
  };

  const handleShopClick = async (e, storeSlug, productId, originalUrl) => {
    e.preventDefault();
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/affiliate/${storeSlug}/${productId}?url=${encodeURIComponent(originalUrl)}`);
      const data = await response.json();
      if (data.affiliateUrl) {
        window.open(data.affiliateUrl, '_blank');
      } else {
        window.open(originalUrl, '_blank');
      }
    } catch (err) {
      console.error('Affiliate link error:', err);
      window.open(originalUrl, '_blank');
    }
  };

  // Get unique stores in the history data for the dropdown
  const uniqueStores = [...new Set(historyData.map(h => h.store_slug))].map(slug => {
    const item = historyData.find(h => h.store_slug === slug);
    return { slug, name: item ? item.store_name : slug };
  });

  // Filter history data by store
  const filteredHistory = selectedStore === 'all' 
    ? historyData 
    : historyData.filter(h => h.store_slug === selectedStore);

  // Group history for "all" view
  const groups = {};
  if (selectedStore === 'all') {
    for (const h of filteredHistory) {
      if (!groups[h.store_slug]) {
        groups[h.store_slug] = [];
      }
      groups[h.store_slug].push(h);
    }
    for (const slug in groups) {
      groups[slug].sort((a, b) => a.fetched_at.localeCompare(b.fetched_at));
    }
  } else {
    filteredHistory.sort((a, b) => a.fetched_at.localeCompare(b.fetched_at));
  }

  // Chart setup
  const width = 500;
  const height = 180;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 15;
  const paddingBottom = 25;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const pricesList = filteredHistory.map(h => h.price);
  let minPrice = Math.min(...pricesList);
  let maxPrice = Math.max(...pricesList);

  if (minPrice === Infinity || maxPrice === -Infinity) {
    minPrice = 0;
    maxPrice = 10;
  } else if (minPrice === maxPrice) {
    minPrice = Math.max(0, minPrice - 1);
    maxPrice = maxPrice + 1;
  } else {
    const diff = maxPrice - minPrice;
    minPrice = Math.max(0, minPrice - diff * 0.15);
    maxPrice = maxPrice + diff * 0.15;
  }

  const uniqueDates = [...new Set(filteredHistory.map(h => h.fetched_at))].sort();

  const getX = (dateStr) => {
    if (uniqueDates.length <= 1) return paddingLeft + chartWidth / 2;
    const idx = uniqueDates.indexOf(dateStr);
    return paddingLeft + (idx / (uniqueDates.length - 1)) * chartWidth;
  };

  const getY = (price) => {
    const scale = (price - minPrice) / (maxPrice - minPrice);
    return paddingTop + chartHeight - scale * chartHeight;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-4 flex flex-col gap-4">
        <div className="flex gap-4">
          <div className="w-24 h-24 bg-gray-50 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
            {product.image_url ? (
              <img src={product.image_url} alt={product.product_name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-gray-300">No Image</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-gray-900 truncate">{product.product_name}</h3>
                <p className="text-sm text-gray-500 mb-1">{product.category} • {product.unit}</p>
                
                {/* Price History Toggle Button */}
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 mt-1 ${
                    showHistory 
                      ? 'bg-green-600 text-white shadow-sm' 
                      : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  {showHistory ? 'Hide Price History' : 'Price History & Insights'}
                </button>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Cheapest</p>
                <p className="text-xl font-black text-green-600">${cheapestPrice.toFixed(2)}</p>
              </div>
            </div>
            
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {prices.slice(0, 4).map((price, idx) => (
                <div key={idx} className={`p-3 rounded-xl border ${price.price === cheapestPrice ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm text-gray-700">{price.store_name}</span>
                    <span className={`text-sm font-bold ${price.price === cheapestPrice ? 'text-green-600' : 'text-gray-900'}`}>
                      ${price.price.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 uppercase tracking-tighter">Unit: ${price.unit_price?.toFixed(2)}/{product.unit}</span>
                      {price.fetched_at && (
                        <span className="text-[8px] text-gray-300">
                          Updated: {new Date(price.fetched_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.dispatchEvent(new CustomEvent('add-to-basket', { detail: { product, price } }))}
                        className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-1 rounded-md hover:bg-green-200 transition-colors"
                      >
                        + List
                      </button>
                      <button 
                        onClick={(e) => handleShopClick(e, price.store_slug, product.id, price.store_url || 'https://www.google.com')}
                        className="text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1"
                      >
                        Shop <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {prices.length > 4 && (
              <details className="mt-2 text-xs">
                <summary className="text-gray-400 hover:text-gray-600 font-bold cursor-pointer list-none flex items-center gap-1">
                  <span>Show {prices.length - 4} more store prices</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {prices.slice(4).map((price, idx) => (
                    <div key={idx} className="p-3 rounded-xl border bg-white border-gray-100">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-sm text-gray-700">{price.store_name}</span>
                        <span className="text-sm font-bold text-gray-900">
                          ${price.price.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between items-end">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 uppercase tracking-tighter">Unit: ${price.unit_price?.toFixed(2)}/{product.unit}</span>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => window.dispatchEvent(new CustomEvent('add-to-basket', { detail: { product, price } }))}
                            className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-1 rounded-md hover:bg-green-200 transition-colors"
                          >
                            + List
                          </button>
                          <button 
                            onClick={(e) => handleShopClick(e, price.store_slug, product.id, price.store_url || 'https://www.google.com')}
                            className="text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1"
                          >
                            Shop
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        </div>

        {/* Price History Section */}
        {showHistory && (
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 relative mt-2">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Price History & Insights
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Store:</span>
                <select
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                  className="bg-white border border-gray-200 rounded-lg text-xs font-bold px-2 py-1 text-gray-600 outline-none focus:ring-1 focus:ring-green-500 cursor-pointer"
                >
                  <option value="all">All Stores</option>
                  {uniqueStores.map(s => (
                    <option key={s.slug} value={s.slug}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {loadingHistory ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
              </div>
            ) : historyData.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-xs">
                No historical price tracking data available for this item yet.
              </div>
            ) : (
              <div className="space-y-4">
                {/* SVG Line Chart */}
                <div className="bg-white p-3 rounded-xl border border-gray-100 relative overflow-hidden shadow-sm">
                  {hoveredPoint && (
                    <div className="absolute top-2 right-2 bg-gray-950 text-white text-[10px] px-2.5 py-1 rounded-md shadow-sm font-semibold z-10 border border-gray-800">
                      <span className="text-green-400 font-bold">${hoveredPoint.price.toFixed(2)}</span> at {hoveredPoint.store_name}
                      <div className="text-[8px] text-gray-400 font-normal">{new Date(hoveredPoint.fetched_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</div>
                    </div>
                  )}
                  
                  <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                    {/* Grid Lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                      const y = paddingTop + ratio * chartHeight;
                      const val = maxPrice - ratio * (maxPrice - minPrice);
                      return (
                        <g key={idx}>
                          <line 
                            x1={paddingLeft} 
                            y1={y} 
                            x2={width - paddingRight} 
                            y2={y} 
                            stroke="#F3F4F6" 
                            strokeWidth="1" 
                            strokeDasharray="4 4"
                          />
                          <text 
                            x={paddingLeft - 8} 
                            y={y + 3} 
                            textAnchor="end" 
                            fill="#9CA3AF" 
                            fontSize="8" 
                            fontWeight="600"
                          >
                            ${val.toFixed(2)}
                          </text>
                        </g>
                      );
                    })}

                    {/* X Axis Date Labels (Limit to 4 labels for spacing) */}
                    {uniqueDates.length > 0 && [0, Math.floor(uniqueDates.length / 3), Math.floor(uniqueDates.length * 2 / 3), uniqueDates.length - 1].map((idx) => {
                      if (idx >= uniqueDates.length) return null;
                      const dateStr = uniqueDates[idx];
                      const x = getX(dateStr);
                      const formattedDate = new Date(dateStr).toLocaleDateString(undefined, {month: 'short', day: 'numeric'});
                      return (
                        <text 
                          key={idx}
                          x={x} 
                          y={height - 5} 
                          textAnchor="middle" 
                          fill="#9CA3AF" 
                          fontSize="8" 
                          fontWeight="600"
                        >
                          {formattedDate}
                        </text>
                      );
                    })}

                    {/* Gradient Area under curve (only when single store selected for visual clarity) */}
                    {selectedStore !== 'all' && filteredHistory.length > 0 && (
                      <g>
                        <defs>
                          <linearGradient id={`gradient-${product.id}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={storeColors[selectedStore] || '#10B981'} stopOpacity="0.15" />
                            <stop offset="100%" stopColor={storeColors[selectedStore] || '#10B981'} stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        <path
                          d={`
                            M ${getX(filteredHistory[0].fetched_at)} ${paddingTop + chartHeight}
                            ${filteredHistory.map(pt => `L ${getX(pt.fetched_at)} ${getY(pt.price)}`).join(' ')}
                            L ${getX(filteredHistory[filteredHistory.length - 1].fetched_at)} ${paddingTop + chartHeight}
                            Z
                          `}
                          fill={`url(#gradient-${product.id})`}
                        />
                      </g>
                    )}

                    {/* Lines */}
                    {selectedStore === 'all' ? (
                      Object.entries(groups).map(([slug, pts]) => {
                        const color = storeColors[slug] || '#10B981';
                        const pathD = pts.map((pt, idx) => {
                          const x = getX(pt.fetched_at);
                          const y = getY(pt.price);
                          return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                        }).join(' ');

                        return (
                          <path
                            key={slug}
                            d={pathD}
                            fill="none"
                            stroke={color}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      })
                    ) : (
                      filteredHistory.length > 0 && (
                        <path
                          d={filteredHistory.map((pt, idx) => {
                            const x = getX(pt.fetched_at);
                            const y = getY(pt.price);
                            return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                          }).join(' ')}
                          fill="none"
                          stroke={storeColors[selectedStore] || '#10B981'}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )
                    )}

                    {/* Circles for interactive data points */}
                    {filteredHistory.map((pt, idx) => {
                      const x = getX(pt.fetched_at);
                      const y = getY(pt.price);
                      const color = storeColors[pt.store_slug] || '#10B981';
                      const isHovered = hoveredPoint && hoveredPoint.store_slug === pt.store_slug && hoveredPoint.fetched_at === pt.fetched_at;

                      return (
                        <circle
                          key={idx}
                          cx={x}
                          cy={y}
                          r={isHovered ? "5" : "3"}
                          fill="white"
                          stroke={color}
                          strokeWidth={isHovered ? "2.5" : "1.5"}
                          className="cursor-pointer transition-all duration-100"
                          onMouseEnter={() => setHoveredPoint(pt)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      );
                    })}
                  </svg>
                </div>

                {/* Best Time to Buy Insight */}
                {bestTime && (
                  <div className="bg-green-50 p-3.5 rounded-xl border border-green-100 flex gap-3 items-start">
                    <div className="bg-green-100 text-green-700 p-1.5 rounded-lg flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-green-800 uppercase tracking-wider">Best Time to Buy</h5>
                      <p className="text-xs text-green-700 mt-0.5 leading-relaxed">{bestTime.recommendation}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-green-600 font-bold">
                        <span>Best Day: <strong className="text-green-800 font-extrabold">{bestTime.best_day}</strong></span>
                        <span>Cheapest Store: <strong className="text-green-800 font-extrabold">{bestTime.best_store}</strong></span>
                        <span>Lowest Historical Price: <strong className="text-green-800 font-extrabold">${bestTime.lowest_historical_price?.toFixed(2)}</strong></span>
                        <span>Avg Historical Price: <strong className="text-green-800 font-extrabold">${bestTime.average_historical_price?.toFixed(2)}</strong></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
