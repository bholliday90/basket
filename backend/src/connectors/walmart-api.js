const axios = require('axios');
const BaseConnector = require('./connector');
const WalmartSimulatedConnector = require('./walmart');

/**
 * Real API connector for Walmart.
 * Interfaces with Walmart's Affiliate Product API (api.walmartlabs.com / developer.walmart.com)
 * with a fallback to the simulated Walmart connector if API calls fail or keys are missing.
 */
class WalmartApiConnector extends BaseConnector {
  constructor(options = {}) {
    super('walmart', options);
    this.simulatedConnector = new WalmartSimulatedConnector(options);
  }

  /**
   * Fetches the real price from Walmart Affiliate API, falling back gracefully to simulated
   */
  async fetchPrice(product) {
    try {
      console.log(`[${this.storeName} API] Attempting to fetch real API price for "${product.name}"...`);
      
      const apiKey = process.env.WALMART_API_KEY;
      const publisherId = process.env.AFFILIATE_ID_WALMART;

      if (!apiKey) {
        throw new Error('WALMART_API_KEY not configured');
      }

      let url = `https://api.walmartlabs.com/v1/search?apiKey=${apiKey}&query=${encodeURIComponent(product.name)}`;
      if (publisherId) {
        url += `&publisherId=${publisherId}`;
      }

      const response = await axios({
        url,
        method: 'get',
        timeout: 10000
      });

      if (!response.data || !response.data.items || response.data.items.length === 0) {
        throw new Error(`Product "${product.name}" not found in Walmart API response`);
      }

      const item = response.data.items[0];
      const price = item.salePrice !== undefined ? item.salePrice : item.msrp;

      if (price === undefined || price === null) {
        throw new Error('Price not found in Walmart API product item');
      }

      console.log(`[${this.storeName} API] Successfully fetched real price for "${product.name}": $${price}`);

      return this.normalizeProductData({
        price,
        name: item.name || product.name,
        category: product.category,
        unit: product.unit,
        image_url: item.largeImage || item.mediumImage || product.image_url
      }, product);

    } catch (err) {
      console.warn(`[${this.storeName} API] Failed to fetch real price: ${err.message}. Falling back to simulated pricing.`);
      return this.simulatedConnector.generateSimulatedPrice(product);
    }
  }

  /**
   * Generates simulated price by proxying to the simulated connector
   */
  generateSimulatedPrice(product) {
    return this.simulatedConnector.generateSimulatedPrice(product);
  }
}

module.exports = WalmartApiConnector;
