export interface StoreProduct {
  barcode: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  description: string;
  initialStock: Record<string, number>; // warehouseId -> quantity
  reorderThreshold: number;
  expirationDays?: number; // Days from today, if applicable (e.g. food)
}

export interface StoreDataset {
  id: string;
  name: string;
  brandColor: string; // Tailwind color class e.g. 'bg-yellow-500' or 'bg-blue-600'
  accentColor: string; // e.g. 'text-yellow-400' or 'text-blue-500'
  description: string;
  tagline: string;
  products: StoreProduct[];
}

export const STORE_DATASETS: Record<string, StoreDataset> = {
  bestbuy: {
    id: "bestbuy",
    name: "Best Buy",
    brandColor: "bg-blue-600",
    accentColor: "text-blue-400",
    tagline: "Expert Tech & Electronics Hub",
    description: "Premium consumer electronics, computing gear, smart workstations, and high-fidelity sound devices.",
    products: [
      {
        barcode: "194253384210",
        name: "Apple MacBook Pro 14\" (M3 Pro, 18GB, 512GB)",
        category: "Electronics",
        price: 1999.00,
        costPrice: 1450.00,
        description: "High-performance workstation laptop featuring Apple Silicon, Liquid Retina XDR display, and space black finish.",
        initialStock: { "wh-a": 25, "wh-b": 12, "wh-c": 8 },
        reorderThreshold: 15
      },
      {
        barcode: "195949012354",
        name: "Sony WH-1000XM5 Noise Canceling Headphones",
        category: "Electronics",
        price: 399.99,
        costPrice: 240.00,
        description: "Industry-leading active noise canceling wireless headphones with dual processors and crystal-clear hands-free calling.",
        initialStock: { "wh-a": 45, "wh-b": 28, "wh-c": 15 },
        reorderThreshold: 20
      },
      {
        barcode: "880609475112",
        name: "Samsung 55\" Class QN90C Neo QLED 4K Smart TV",
        category: "Electronics",
        price: 1299.99,
        costPrice: 850.00,
        description: "Ultra-precise Quantum Matrix Mini LEDs, Neural Quantum Processor, and Neo Slim design with high dynamic range.",
        initialStock: { "wh-a": 8, "wh-b": 4, "wh-c": 12 },
        reorderThreshold: 6
      },
      {
        barcode: "097855184234",
        name: "Logitech MX Master 3S Wireless Mouse",
        category: "Stationery",
        price: 99.99,
        costPrice: 48.00,
        description: "Ergonomic precision controller featuring 8K DPI track-on-glass sensor, quiet-click mechanics, and MagSpeed scrolling.",
        initialStock: { "wh-a": 80, "wh-b": 40, "wh-c": 35 },
        reorderThreshold: 30
      },
      {
        barcode: "194252814321",
        name: "Apple iPad Air 10.9\" (64GB, Wi-Fi, Blue)",
        category: "Electronics",
        price: 599.00,
        costPrice: 410.00,
        description: "Stunning Liquid Retina display with M1 chip processor, Touch ID, advanced cameras, and superfast Wi-Fi 6 connectivity.",
        initialStock: { "wh-a": 35, "wh-b": 18, "wh-c": 14 },
        reorderThreshold: 15
      },
      {
        barcode: "041220024567",
        name: "Anker Prime 20,000mAh Power Bank (200W)",
        category: "Electronics",
        price: 129.99,
        costPrice: 65.00,
        description: "High-capacity smart charger featuring dynamic display, dual USB-C ports, and ultra-fast 200W cumulative charging capabilities.",
        initialStock: { "wh-a": 60, "wh-b": 30, "wh-c": 22 },
        reorderThreshold: 25
      }
    ]
  },
  wholefoods: {
    id: "wholefoods",
    name: "Whole Foods Market",
    brandColor: "bg-emerald-600",
    accentColor: "text-emerald-400",
    tagline: "Organic Groceries & Perishables",
    description: "Premium organic vegetables, plant-based dairy, single-origin coffee beans, and fresh direct-trade foods with strict expiration monitoring.",
    products: [
      {
        barcode: "021130074521",
        name: "Organic Unsweetened Almond Milk (1L)",
        category: "Groceries",
        price: 4.80,
        costPrice: 2.10,
        description: "Direct-trade organic almond base with no added sugars or artificial preservatives. Highly perishable after opening.",
        initialStock: { "wh-a": 120, "wh-b": 60, "wh-c": 90 },
        reorderThreshold: 40,
        expirationDays: 14
      },
      {
        barcode: "051111407592",
        name: "Premium Organic Arabica Coffee Beans (1kg)",
        category: "Groceries",
        price: 29.99,
        costPrice: 12.50,
        description: "Single-origin volcanic soil medium-roast beans sourced sustainably from high-altitude estates in Peru.",
        initialStock: { "wh-a": 50, "wh-b": 35, "wh-c": 40 },
        reorderThreshold: 20,
        expirationDays: 180
      },
      {
        barcode: "078000002143",
        name: "Gourmet Omega-3 Trail Mix (750g)",
        category: "Groceries",
        price: 14.25,
        costPrice: 6.80,
        description: "Raw walnut halves, dry-roasted almonds, pepitas, and dried cranberries selected for high nutritional density.",
        initialStock: { "wh-a": 85, "wh-b": 50, "wh-c": 55 },
        reorderThreshold: 30,
        expirationDays: 90
      },
      {
        barcode: "034000002145",
        name: "Kerrygold Pure Irish Salted Butter (250g)",
        category: "Groceries",
        price: 6.50,
        costPrice: 2.90,
        description: "Crafted exclusively from grass-fed Irish cows, delivering a rich golden color and creamy, natural taste profile.",
        initialStock: { "wh-a": 140, "wh-b": 80, "wh-c": 110 },
        reorderThreshold: 50,
        expirationDays: 25
      },
      {
        barcode: "012000042314",
        name: "Pure Premium Maple Syrup (Grade A, 500ml)",
        category: "Groceries",
        price: 18.99,
        costPrice: 9.50,
        description: "100% pure single-ingredient dark amber maple syrup harvested in organic Vermont maple forests.",
        initialStock: { "wh-a": 40, "wh-b": 20, "wh-c": 15 },
        reorderThreshold: 15,
        expirationDays: 365
      },
      {
        barcode: "074521008291",
        name: "Organic Cold Pressed Virgin Olive Oil (1L)",
        category: "Groceries",
        price: 24.99,
        costPrice: 11.00,
        description: "Robust first cold press organic olives grown sustainably in cooperative orchards across Seville, Spain.",
        initialStock: { "wh-a": 65, "wh-b": 30, "wh-c": 40 },
        reorderThreshold: 18,
        expirationDays: 200
      }
    ]
  },
  ikea: {
    id: "ikea",
    name: "IKEA",
    brandColor: "bg-amber-500",
    accentColor: "text-amber-400",
    tagline: "Scandi Flatpack Furnishings",
    description: "Modern minimalist flatpack bookcases, armchairs, storage units, and workspace desks designed for high-density storage.",
    products: [
      {
        barcode: "302638441012",
        name: "BILLY Bookcase (White, 80x28x202 cm)",
        category: "Furniture",
        price: 89.00,
        costPrice: 38.00,
        description: "Adjustable shelves to configure spatial dimensions as needed. A classic minimalist Scandi storage staple.",
        initialStock: { "wh-a": 18, "wh-b": 10, "wh-c": 15 },
        reorderThreshold: 12
      },
      {
        barcode: "502784221430",
        name: "KALLAX Shelf Unit (4x4 Matrix, Black-Brown)",
        category: "Furniture",
        price: 119.50,
        costPrice: 55.00,
        description: "Versatile cube modular frame that can be placed against a wall, as a room divider, or combined for bespoke workspace layouts.",
        initialStock: { "wh-a": 14, "wh-b": 8, "wh-c": 10 },
        reorderThreshold: 8
      },
      {
        barcode: "001254714321",
        name: "POÄNG Armchair (Birch Veneer, Knisa Light Gray)",
        category: "Furniture",
        price: 149.00,
        costPrice: 70.00,
        description: "Layer-glued bent birch frame with unique curved contours, offering comfortable resilient resilience and optimal lumbar angle.",
        initialStock: { "wh-a": 22, "wh-b": 15, "wh-c": 12 },
        reorderThreshold: 10
      },
      {
        barcode: "303274581290",
        name: "MALM 6-Drawer Dresser (White Stained Oak)",
        category: "Furniture",
        price: 229.00,
        costPrice: 110.00,
        description: "Clean simple lines with smooth running drawers and built-in drawer dampening stops. Ideal for space-saving bedroom layouts.",
        initialStock: { "wh-a": 10, "wh-b": 5, "wh-c": 7 },
        reorderThreshold: 6
      },
      {
        barcode: "701042314562",
        name: "LACK Side Table (High Gloss Black, 55x55 cm)",
        category: "Furniture",
        price: 19.99,
        costPrice: 6.50,
        description: "Ultra lightweight flatpack table with solid honeycomb paper-filling core, extremely easy to assemble and stack.",
        initialStock: { "wh-a": 110, "wh-b": 60, "wh-c": 75 },
        reorderThreshold: 40
      },
      {
        barcode: "102855042131",
        name: "TERTIAL Work Lamp (Classic Silver-Tone Steel)",
        category: "Furniture",
        price: 14.99,
        costPrice: 5.00,
        description: "Fully adjustable spring-balanced architect desk lamp with clamp-on socket base and classic industrial design.",
        initialStock: { "wh-a": 95, "wh-b": 50, "wh-c": 60 },
        reorderThreshold: 30
      }
    ]
  },
  homedepot: {
    id: "homedepot",
    name: "The Home Depot",
    brandColor: "bg-orange-600",
    accentColor: "text-orange-400",
    tagline: "Heavy Industrial Hardware & Tools",
    description: "Pro-grade torque wrenches, brushless battery-powered drill kits, robust parts organizers, and professional construction materials.",
    products: [
      {
        barcode: "039123456112",
        name: "Husky Micro-Meter Click Torque Wrench (1/2\" Drive)",
        category: "Hardware",
        price: 145.00,
        costPrice: 85.00,
        description: "Heavy-duty steel construction torque multiplier featuring pre-calibrated locking mechanics and micro-meter adjustment locks.",
        initialStock: { "wh-a": 30, "wh-b": 15, "wh-c": 18 },
        reorderThreshold: 12
      },
      {
        barcode: "045123456223",
        name: "Ryobi ONE+ 18V Brushless Lithium-Ion Drill Kit",
        category: "Hardware",
        price: 119.99,
        costPrice: 65.00,
        description: "Brushless motor delivering 500 in-lbs of torque, including high-capacity rechargeable core batteries and heavy charger deck.",
        initialStock: { "wh-a": 40, "wh-b": 22, "wh-c": 28 },
        reorderThreshold: 15
      },
      {
        barcode: "840001024314",
        name: "Milwaukee PACKOUT Modular Deep Toolbox",
        category: "Hardware",
        price: 89.97,
        costPrice: 42.00,
        description: "Impact-resistant polymer base body with IP65-rated environmental weather seals, metal-reinforced corners, and heavy locking bars.",
        initialStock: { "wh-a": 25, "wh-b": 15, "wh-c": 20 },
        reorderThreshold: 10
      },
      {
        barcode: "075111008291",
        name: "DeWalt 20V Max 6-1/2\" Circular Saw (Tool Only)",
        category: "Hardware",
        price: 159.00,
        costPrice: 95.00,
        description: "Brushless high-frequency motor spinning at 5,150 RPM, featuring bevel-cut capacity up to 50 degrees and heavy metal guide shoe.",
        initialStock: { "wh-a": 18, "wh-b": 10, "wh-c": 12 },
        reorderThreshold: 8
      },
      {
        barcode: "887754314562",
        name: "Ring Video Doorbell Pro 2 (Hardwired)",
        category: "Electronics",
        price: 249.99,
        costPrice: 160.00,
        description: "Advanced smart home front door monitor with 1536p HD head-to-toe video coverage, 3D motion detection, and active noise cancellation.",
        initialStock: { "wh-a": 15, "wh-b": 8, "wh-c": 10 },
        reorderThreshold: 6
      }
    ]
  },
  homegarden: {
    id: "homegarden",
    name: "Botany Oasis & Garden",
    brandColor: "bg-emerald-800",
    accentColor: "text-emerald-650",
    tagline: "Premium Indoor Plants & Artisan Garden Tools",
    description: "Premium heirloom seeds, healthy tropical indoor plants, hand-forged pruners, and organic soils. All stock tracked with detailed low-stock supplier routes and freshness expiration controls.",
    products: [
      {
        barcode: "729012345001",
        name: "Fiddle Leaf Fig Premium Plant (Large)",
        category: "Indoor Plants",
        price: 75.00,
        costPrice: 32.00,
        description: "An elegant, architectural indoor statement plant with large, glossy fiddle-shaped leaves. Hand-selected for exceptional foliage density.",
        initialStock: { "wh-a": 25, "wh-b": 12, "wh-c": 10 },
        reorderThreshold: 15,
        expirationDays: 30
      },
      {
        barcode: "729012345002",
        name: "Monstera Deliciosa (Split-Leaf Philodendron)",
        category: "Indoor Plants",
        price: 34.99,
        costPrice: 15.00,
        description: "Classic Swiss-cheese plant featuring majestic split leaves. Thrives in bright indirect sunlight and high humidity environments.",
        initialStock: { "wh-a": 40, "wh-b": 18, "wh-c": 15 },
        reorderThreshold: 20,
        expirationDays: 35
      },
      {
        barcode: "729012345003",
        name: "Artisan Hand-Forged Brass Garden Shears",
        category: "Garden Tools",
        price: 49.99,
        costPrice: 19.50,
        description: "Bespoke solid brass pruners hand-hammered by veteran blacksmiths. Highly durable Japanese high-carbon steel blades.",
        initialStock: { "wh-a": 12, "wh-b": 8, "wh-c": 6 },
        reorderThreshold: 10
      },
      {
        barcode: "729012345004",
        name: "Heirloom French Lavender Seeds (Organic)",
        category: "Seeds & Bulbs",
        price: 4.95,
        costPrice: 1.10,
        description: "100% certified organic non-GMO heirloom seeds producing incredibly aromatic, deep purple English & French lavender blooms.",
        initialStock: { "wh-a": 150, "wh-b": 80, "wh-c": 110 },
        reorderThreshold: 50,
        expirationDays: 365
      },
      {
        barcode: "729012345005",
        name: "Artisan Terracotta Clay Pot (Medium, Set of 2)",
        category: "Planters & Pots",
        price: 28.50,
        costPrice: 12.00,
        description: "Porous natural Italian clay pots allowing roots to breathe. Develops a gorgeous vintage patina over time with natural watering.",
        initialStock: { "wh-a": 18, "wh-b": 15, "wh-c": 22 },
        reorderThreshold: 12
      },
      {
        barcode: "729012345006",
        name: "Premium Bio-Organic Worm Castings Compost",
        category: "Organic Soils",
        price: 24.99,
        costPrice: 9.80,
        description: "Pure organic microbial worm castings compost. Rich in active soil nutrients, natural humic acids, and trace elements.",
        initialStock: { "wh-a": 55, "wh-b": 30, "wh-c": 45 },
        reorderThreshold: 25,
        expirationDays: 180
      },
      {
        barcode: "729012345007",
        name: "Pure Cold-Pressed Neem Oil Spray (500ml)",
        category: "Garden Tools",
        price: 18.50,
        costPrice: 7.20,
        description: "Natural organic pest defense spray. Pre-diluted with botanical soap base to eliminate mites, aphids, and black spots safely.",
        initialStock: { "wh-a": 85, "wh-b": 40, "wh-c": 35 },
        reorderThreshold: 30,
        expirationDays: 120
      },
      {
        barcode: "729012345008",
        name: "Rare Variegated Albo Monstera Cutting",
        category: "Indoor Plants",
        price: 185.00,
        costPrice: 90.00,
        description: "Exquisite leaf cutting of the highly-coveted Variegated Monstera Albo Borsigiana, with striking blocks of pure snowy white.",
        initialStock: { "wh-a": 8, "wh-b": 3, "wh-c": 4 },
        reorderThreshold: 5,
        expirationDays: 15
      }
    ]
  }
}
