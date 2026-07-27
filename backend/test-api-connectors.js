const { getConnector } = require('./src/connectors/registry');

async function testApiConnectors() {
  console.log('--- Testing API Connectors Fallback ---');
  const dummyProduct = { id: 'p1', name: 'Whole Milk, 1 Gal', category: 'Dairy & Eggs', unit: '1 Gal' };

  const stores = ['target', 'walmart', 'kroger'];
  for (const slug of stores) {
    console.log(`\nTesting ${slug}...`);
    const ConnectorClass = getConnector(slug);
    console.log(`Resolved connector class name: ${ConnectorClass.name}`);
    const connector = new ConnectorClass();
    const result = await connector.fetchPrice(dummyProduct);
    console.log('Result:', result);
  }
}

testApiConnectors().catch(console.error);
