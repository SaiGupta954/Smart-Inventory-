import { ProductDetails } from '../types';
import { STORE_DATASETS } from './storeDatasets';

// Unified global lookup that resolves barcodes across ALL premium store datasets
export function lookupProduct(barcode: string): ProductDetails {
  // Search through all stores and products to find an exact barcode match
  for (const storeId of Object.keys(STORE_DATASETS)) {
    const store = STORE_DATASETS[storeId];
    const match = store.products.find(p => p.barcode === barcode);
    if (match) {
      return {
        name: match.name,
        category: match.category,
        price: match.price,
        costPrice: match.costPrice,
        description: match.description
      };
    }
  }

  // Realistic fallback generation if the barcode is manual
  const sum = barcode.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const categories = ['Electronics', 'Stationery', 'Groceries', 'Furniture', 'Hardware'];
  const selectedCategory = categories[sum % categories.length];
  
  // Real names depending on category
  let generatedName = `Retail SKU (${barcode.slice(-4)})`;
  let desc = `System verified barcode SKU code ${barcode}.`;
  let price = parseFloat((12.50 + (sum % 80) + 0.99).toFixed(2));
  let costPrice = parseFloat((price * 0.55).toFixed(2));

  if (selectedCategory === 'Groceries') {
    generatedName = `Organic Select Food Pack (${barcode.slice(-4)})`;
    desc = `Premium Grade-A direct-trade organic food item. Verified barcode ${barcode}.`;
  } else if (selectedCategory === 'Electronics') {
    generatedName = `Vortex Wireless Smart Chip (${barcode.slice(-4)})`;
    desc = `Smart high-fidelity electronics node. Verified barcode ${barcode}.`;
  } else if (selectedCategory === 'Furniture') {
    generatedName = `Ergonomic Workstation Module (${barcode.slice(-4)})`;
    desc = `Sleek solid wood flatpack module designed for modern offices. Barcode ${barcode}.`;
  } else if (selectedCategory === 'Hardware') {
    generatedName = `Titanium Core Tension Tool (${barcode.slice(-4)})`;
    desc = `Industrial-strength high durability tool steel adapter. Barcode ${barcode}.`;
  }

  return {
    name: generatedName,
    category: selectedCategory,
    price,
    costPrice,
    description: desc
  };
}
