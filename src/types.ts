export interface InventoryItem {
  id: string;
  barcode: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  costPrice: number;
  warehouseId: string;
  reorderThreshold: number;
  expirationDate: string | null;
  batchNumber: string;
  lastUpdated: string;
  imageUrl?: string;
  description?: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
}

export interface StockMovement {
  id: string;
  itemId: string;
  itemName: string;
  barcode: string;
  type: 'RECEIVE' | 'SALE' | 'ROUTE';
  quantity: number;
  fromWarehouseId?: string;
  toWarehouseId?: string;
  timestamp: string;
  operator: string;
}

export interface ForecastResult {
  itemId: string;
  itemName: string;
  currentStock: number;
  historicalVariance: number;
  predictedPeakMultiplier: number;
  predictedDemand: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommendedRefill: number;
  routingTriggered: boolean;
}

export interface ProductDetails {
  name: string;
  category: string;
  price: number;
  costPrice: number;
  description: string;
}
