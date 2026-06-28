/**
 * Product Image mapping utility
 * Provides high-quality, professional, and photorealistic product photograph URLs from Unsplash
 * specifically curated for each retail barcode, or returns a high-end tailored Unsplash Featured search as a fallback.
 */

export function getProductImageUrl(barcode: string, category: string, name: string, customImageUrl?: string): string {
  if (customImageUrl) {
    return customImageUrl;
  }

  const barcodeToUrl: Record<string, string> = {
    // Best Buy (Electronics)
    "194253384210": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80", // MacBook Pro
    "195949012354": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80", // Sony WH-1000XM5
    "880609475112": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=500&auto=format&fit=crop&q=80", // TV
    "097855184234": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&auto=format&fit=crop&q=80", // Logitech Mouse
    "194252814321": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&auto=format&fit=crop&q=80", // iPad Air
    "041220024567": "https://images.unsplash.com/photo-1609592424085-f6dfa04b901a?w=500&auto=format&fit=crop&q=80", // Power Bank

    // Whole Foods (Groceries)
    "021130074521": "https://images.unsplash.com/photo-1568651341772-5b9437a346da?w=500&auto=format&fit=crop&q=80", // Almond Milk
    "051111407592": "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=500&auto=format&fit=crop&q=80", // Coffee Beans
    "078000002143": "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=500&auto=format&fit=crop&q=80", // Trail Mix
    "034000002145": "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&auto=format&fit=crop&q=80", // Butter
    "012000042314": "https://images.unsplash.com/photo-1582291530948-289b418a0998?w=500&auto=format&fit=crop&q=80", // Maple Syrup
    "074521008291": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80", // Olive Oil

    // IKEA (Furniture)
    "302638441012": "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=500&auto=format&fit=crop&q=80", // BILLY Bookcase
    "502784221430": "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=500&auto=format&fit=crop&q=80", // KALLAX Shelf
    "001254714321": "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=500&auto=format&fit=crop&q=80", // POÄNG Armchair
    "303274581290": "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=500&auto=format&fit=crop&q=80", // MALM Dresser
    "701042314562": "https://images.unsplash.com/photo-1532372320978-9b4d6a3a854c?w=500&auto=format&fit=crop&q=80", // LACK Side Table
    "102855042131": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&auto=format&fit=crop&q=80", // Work Lamp

    // The Home Depot (Hardware)
    "039123456112": "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=500&auto=format&fit=crop&q=80", // Torque Wrench
    "045123456223": "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500&auto=format&fit=crop&q=80", // Ryobi Drill
    "840001024314": "https://images.unsplash.com/photo-1607223565812-19e3565ff0e3?w=500&auto=format&fit=crop&q=80", // Toolbox
    "075111008291": "https://images.unsplash.com/photo-1534224039826-c7a0eda0e6b3?w=500&auto=format&fit=crop&q=80", // Circular Saw
    "887754314562": "https://images.unsplash.com/photo-1558002038-1055907df827?w=500&auto=format&fit=crop&q=80", // Ring Doorbell

    // Botany Oasis & Garden (Home & Garden)
    "729012345001": "https://images.unsplash.com/photo-1597055181300-e3633a207518?w=500&auto=format&fit=crop&q=80", // Fiddle Leaf Fig
    "729012345002": "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500&auto=format&fit=crop&q=80", // Monstera Deliciosa
    "729012345003": "https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?w=500&auto=format&fit=crop&q=80", // Garden Shears
    "729012345004": "https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?w=500&auto=format&fit=crop&q=80", // Lavender Seeds
    "729012345005": "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop&q=80", // Terracotta Pots
    "729012345006": "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=500&auto=format&fit=crop&q=80", // Premium Worm Compost
    "729012345007": "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=500&auto=format&fit=crop&q=80", // Neem Oil Spray
    "729012345008": "https://images.unsplash.com/photo-1628155930542-3c7a64e2c833?w=500&auto=format&fit=crop&q=80", // Variegated Albo Cutting
  };

  if (barcodeToUrl[barcode]) {
    return barcodeToUrl[barcode];
  }

  // Fallback high-end curated featured photography matching the category & name
  const cleanTerm = encodeURIComponent(`${category},${name.split(' (')[0]}`);
  return `https://images.unsplash.com/featured/500x500?${cleanTerm}`;
}
