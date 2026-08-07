const BaseConnector = require('./connector');
const TargetSimulatedConnector = require('./target');

/**
 * Real API connector for Target.
 * Interfaces with Target's Redsky product API search endpoint
 * with a fallback to the simulated Target connector if API calls fail or are blocked.
 */
class TargetApiConnector extends BaseConnector {
  constructor(options = {}) {
    super('target', options);
    this.simulatedConnector = new TargetSimulatedConnector(options);
  }

  /**
   * Fetches the real price from Target Redsky API, falling back gracefully to simulated
   */
  async fetchPrice(product) {
    try {
      console.log(`[${this.storeName} API] Attempting to fetch real API price for "${product.name}"...`);

      const searchUrl = `https://redsky.target.com/redsky_aggregations/v1/web/plp_search_v1?key=9f36a17f63d9421695f33682024d9f1e&channel=WEB&count=5&keyword=${encodeURIComponent(product.name)}&pricing_store_id=3991`;

      const responseData = await this.fetch(searchUrl, {
        headers: {
          'Origin': 'https://www.target.com',
          'Referer': 'https://www.target.com/'
        }
      });

      const products = responseData?.data?.search?.products || [];
      if (products.length === 0) {
        throw new Error(`Product "${product.name}" not found in Target API response`);
      }

      const matchingProduct = products[0];
      const priceData = matchingProduct.price;
      
      let price = priceData?.current_retail;
      if (price === undefined || price === null) {
        price = priceData?.current_retail_min;
      }

      if (price === undefined || price === null) {
        throw new Error('Price not found in Target API product item');
      }

      console.log(`[${this.storeName} API] Successfully fetched real price for "${product.name}": $${price}`);

      const title = matchingProduct.item?.product_description?.title || product.name;
      const imageUrl = matchingProduct.item?.enrichment?.images?.primary_image_url || product.image_url;

      return this.normalizeProductData({
        price,
        name: title,
        category: product.category,
        unit: product.unit,
        image_url: imageUrl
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

module.exports = TargetApiConnector;
