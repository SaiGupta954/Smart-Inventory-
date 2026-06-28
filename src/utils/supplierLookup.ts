import { InventoryItem } from "../types";

export interface SupplierDetails {
  company: string;
  representative: string;
  email: string;
  phone: string;
  leadTimeDays: number;
}

const CATEGORY_SUPPLIERS: Record<string, SupplierDetails> = {
  "Electronics": {
    company: "Nexis Tech Logistics",
    representative: "Sarah Connor (Enterprise Lead)",
    email: "s.connor@nexis-tech.com",
    phone: "+1 (555) 382-9104",
    leadTimeDays: 3
  },
  "Stationery": {
    company: "Cascade Office Supplies & Co.",
    representative: "Arthur Pendelton (Client Relations)",
    email: "a.pendelton@cascade-office.com",
    phone: "+1 (555) 721-0495",
    leadTimeDays: 2
  },
  "Groceries": {
    company: "Sovereign Organic Farms",
    representative: "Amara Vance (Farming Coordinator)",
    email: "a.vance@sovereign-organic.com",
    phone: "+1 (555) 912-3840",
    leadTimeDays: 1
  },
  "Apparel": {
    company: "ThreadCraft Textiles Ltd.",
    representative: "Liam Sterling (Supply Specialist)",
    email: "l.sterling@threadcraft-textiles.co",
    phone: "+1 (555) 482-1928",
    leadTimeDays: 5
  },
  "Perishables": {
    company: "FreshWay Cold-Chain Co.",
    representative: "Elena Rostova (Logistics Manager)",
    email: "e.rostova@freshway-coldchain.com",
    phone: "+1 (555) 604-2194",
    leadTimeDays: 1
  },
  "Indoor Plants": {
    company: "Evergreen Nursery Wholesalers",
    representative: "Diana Moss (Horticulturalist Lead)",
    email: "d.moss@evergreen-nurseries.com",
    phone: "+1 (555) 301-4491",
    leadTimeDays: 2
  },
  "Garden Tools": {
    company: "IronOak Forge & Tool Co.",
    representative: "Marcus Thorne (Production Supervisor)",
    email: "m.thorne@ironoaktool.com",
    phone: "+1 (555) 459-2810",
    leadTimeDays: 4
  },
  "Seeds & Bulbs": {
    company: "Heritage Seed Preservers",
    representative: "Clement Vance (Heirloom Specialist)",
    email: "c.vance@heritageseed.org",
    phone: "+1 (555) 832-1144",
    leadTimeDays: 3
  },
  "Planters & Pots": {
    company: "Tuscany Clay & Kiln Works",
    representative: "Sofia Rossi (Artisan Coordinator)",
    email: "s.rossi@tuscanyclay.com",
    phone: "+1 (555) 709-1225",
    leadTimeDays: 5
  },
  "Organic Soils": {
    company: "BioHumus Earth Products",
    representative: "Oliver Green (Soil Biologist)",
    email: "o.green@biohumusearth.com",
    phone: "+1 (555) 612-4018",
    leadTimeDays: 2
  }
};

const DEFAULT_SUPPLIER: SupplierDetails = {
  company: "Universal Wholesale Supply Inc.",
  representative: "Jordan Miller (Senior Account Rep)",
  email: "j.miller@universal-wholesale.com",
  phone: "+1 (555) 103-9482",
  leadTimeDays: 4
};

export function getSupplierDetails(item: InventoryItem): SupplierDetails {
  const category = item.category || "General";
  
  // Try to find supplier by matching category name (case-insensitive)
  const matchedKey = Object.keys(CATEGORY_SUPPLIERS).find(
    (key) => key.toLowerCase() === category.toLowerCase()
  );
  
  if (matchedKey) {
    return CATEGORY_SUPPLIERS[matchedKey];
  }
  
  return DEFAULT_SUPPLIER;
}
