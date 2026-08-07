const { getConnector } = require('./src/connectors/registry');

async function runTests() {
  console.log('--- Testing Product Catalog & Pricing Personalities (Fast Simulated Check) ---');
  
  const sampleProducts = [
    { id: 'p1', name: 'Whole Milk, 1 Gal', category: 'Dairy & Eggs', unit: '1 Gal' },
    { id: 'p5', name: 'Chicken Breast, 1 lb', category: 'Meat & Seafood', unit: '1 lb' },
    { id: 'p8', name: 'Almond Milk Vanilla, 64 oz', category: 'Dairy & Eggs', unit: '64 oz' }
  ];

  const stores = [
    'aldi', 'walmart', 'edwards', 'kroger', 'target', 
    'publix', 'heb', 'safeway', 'trader-joes', 'costco', 'sams-club'
  ];

  for (const product of sampleProducts) {
    console.log(`\n========================================`);
    console.log(`Product: "${product.name}"`);
    console.log(`========================================`);
    
    for (const slug of stores) {
      const ConnectorClass = getConnector(slug);
      const connector = new ConnectorClass();
      const result = connector.generateSimulatedPrice(product);
      
      console.log(`[${connector.storeName.padEnd(20)}] Price: $${result.price.toString().padEnd(6)} | Unit Price: $${result.unit_price.toString().padEnd(8)} | Unit: ${result.unit.padEnd(10)} | Name: "${result.name}"`);
    }
  }
}

runTests().catch(console.error);
