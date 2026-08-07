const BaseConnector = require('./connector');

/**
 * Data connector for Sam's Club.
 * Attempts to query samsclub.com, with a graceful fallback to simulated pricing 
 * when anti-bot protections or membership blocks are encountered.
 */
class SamsClubConnector extends BaseConnector {
  constructor(options = {}) {
    super('sams-club', options);
  }

  /**
   * Fetches the price for a specific product at Sam's Club.
   * @param {Object} product - DB product record
   * @returns {Promise<Object>} Standardized price and product data
   */
  async fetchPrice(product) {
    console.log(`[${this.storeName}] Fetching price for "${product.name}"...`);
    const searchUrl = `https://www.samsclub.com/s/${encodeURIComponent(product.name)}`;

    try {
      // Try lightweight HTTP fetch via the base class helper (handles retries & user-agents)
      await this.fetch(searchUrl);
      
      // Since Sam's Club is client-side rendered, or requires login/membership for full price data,
      // we log a warning and fall back gracefully to simulated pricing.
      console.warn(`[${this.storeName}] HTML page retrieved, but dynamic content rendering or membership is required. Falling back to simulated pricing.`);
      return this.generateSimulatedPrice(product);
    } catch (err) {
      console.warn(`[${this.storeName}] Request blocked or failed: ${err.message}. Falling back to simulated pricing.`);
      return this.generateSimulatedPrice(product);
    }
  }

  /**
   * Generates a stable, reproducible price unique to the product + store combination.
   * @param {Object} product - DB product record
   * @returns {Object} Standardized price and product data
   */
  generateSimulatedPrice(product) {
    const prodSeed = (product.id || product.name || '').split('').reduce((sum, c) => sum + c.charCodeAt(0), 0);
    
    // Base price range: $1.50 to $15.50 based on product seed
    const basePrice = 1.50 + (prodSeed % 14);
    
    // Sam's Club specific: -18% personality modifier with bulk quantity adjustment
    const bulkMultiplier = 2 + (prodSeed % 3); // will be 2, 3, or 4
    const storeModifier = 0.82; // -18%
    
    const price = parseFloat((basePrice * bulkMultiplier * storeModifier).toFixed(2));
    const name = `${bulkMultiplier} pack ${product.name}`;

    return this.normalizeProductData({
      price,
      name,
      category: product.category,
      unit: `${bulkMultiplier} ct`,
      image_url: product.image_url
    }, product);
  }
}

module.exports = SamsClubConnector;
