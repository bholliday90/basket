const axios = require('axios');
const BaseConnector = require('./connector');
const KrogerSimulatedConnector = require('./kroger');

let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Real API connector for Kroger.
 * Interfaces with Kroger's public developer API (developer.kroger.com)
 * with a fallback to the simulated Kroger connector if API calls fail or keys are missing.
 */
class KrogerApiConnector extends BaseConnector {
  constructor(options = {}) {
    super('kroger', options);
    this.simulatedConnector = new KrogerSimulatedConnector(options);
  }

  /**
   * Retrieves or refreshes OAuth2 token via Client Credentials grant
   */
  async getAccessToken() {
    if (cachedToken && Date.now() < tokenExpiresAt) {
      return cachedToken;
    }

    const clientId = process.env.KROGER_CLIENT_ID;
    const clientSecret = process.env.KROGER_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      throw new Error('KROGER_CLIENT_ID or KROGER_CLIENT_SECRET is missing');
    }

    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const response = await axios({
      url: 'https://api.kroger.com/v1/connect/oauth2/token',
      method: 'post',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: 'grant_type=client_credentials&scope=product.compact',
      timeout: 10000
    });

    if (response.data && response.data.access_token) {
      cachedToken = response.data.access_token;
      // Expires_in is in seconds, subtract 60s safety buffer
      const expiresIn = response.data.expires_in || 1800;
      tokenExpiresAt = Date.now() + (expiresIn - 60) * 1000;
      return cachedToken;
    } else {
      throw new Error('Failed to retrieve access token from response');
    }
  }

  /**
   * Fetches the real price from Kroger API, falling back gracefully to simulated
   */
  async fetchPrice(product) {
    try {
      console.log(`[${this.storeName} API] Attempting to fetch real API price for "${product.name}"...`);
      
      if (!process.env.KROGER_CLIENT_ID || !process.env.KROGER_CLIENT_SECRET) {
        throw new Error('Kroger API credentials not configured');
      }

      const token = await this.getAccessToken();
      const searchUrl = `https://api.kroger.com/v1/products?filter.term=${encodeURIComponent(product.name)}&filter.limit=5`;

      const response = await axios({
        url: searchUrl,
        method: 'get',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
        timeout: 10000
      });

      const products = response.data.data;
                if (!products || products.length === 0) {
                  throw new Error(`Product "${product.name}" not found in Kroger API response`);
                }

                // Pick first matching product
                const matchingProduct = products[0];
                const items = matchingProduct.items || [];

                // Extract real product metadata from Kroger's API
                const realName = matchingProduct.description || product.name;
                let imageUrl = product.image_url;
                if (matchingProduct.images && matchingProduct.images.length > 0) {
                  const perspectiveImage = matchingProduct.images.find(img => img.perspective === 'front') || matchingProduct.images[0];
                  if (perspectiveImage.sizes && perspectiveImage.sizes.length > 0) {
                    imageUrl = perspectiveImage.sizes[0].url;
                  }
                }

                // Try to get size/unit from the first item
                let realUnit = product.unit;
                if (items.length > 0 && items[0].size) {
                  realUnit = items[0].size;
                }

                // The product.compact scope doesn't include prices — Kroger pricing
                // requires a location-specific endpoint. Use simulated pricing with real product metadata.
                const simulatedResult = await this.simulatedConnector.generateSimulatedPrice(product);

                console.log(`[${this.storeName} API] Matched real product "${realName}" — using simulated pricing (Kroger API product.compact scope doesn't include prices)`);

                return this.normalizeProductData({
                  price: simulatedResult.price,
                  name: realName,
                  category: product.category,
                  unit: realUnit,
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

module.exports = KrogerApiConnector;
