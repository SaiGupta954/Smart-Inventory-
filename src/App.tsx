import React, { useState, useEffect } from "react";
import { InventoryItem, Warehouse, StockMovement, ForecastResult } from "./types";
import ThreeDStackingView from "./components/ThreeDStackingView";
import ScannerTerminal from "./components/ScannerTerminal";
import { STORE_DATASETS } from "./data/storeDatasets";
import { getProductImageUrl } from "./utils/productImages";
import { motion, AnimatePresence } from "motion/react";
import {
  TrendingUp,
  AlertTriangle,
  Calendar,
  Layers,
  Barcode,
  Sparkles,
  ArrowRightLeft,
  DollarSign,
  Info,
  Clock,
  RefreshCw,
  FileSpreadsheet,
  Store,
  ShoppingCart,
  Sliders,
  CheckCircle2,
  ChevronRight,
  Plus,
  Trash2,
  Mail,
  Phone,
  User,
  Copy,
  ExternalLink,
  GitCompare,
  FileText,
  Sprout,
  Sun,
  Moon,
  ChevronDown,
  Search,
  X
} from "lucide-react";
import { getSupplierDetails } from "./utils/supplierLookup";

const INITIAL_WAREHOUSES: Warehouse[] = [
  { id: "wh-a", name: "Central Hub (Silo A)", location: "East Rutherford, NJ", capacity: 500 },
  { id: "wh-b", name: "Metro Depot (Silo B)", location: "Brooklyn, NY", capacity: 300 },
  { id: "wh-c", name: "Western Gateway (Silo C)", location: "Secaucus, NJ", capacity: 400 }
];

const COLOR_SCHEMES: Record<string, { name: string; brandBg: string; brandBorder: string; brandText: string; brandHover: string; gradient: string }> = {
  emerald: {
    name: "Emerald Green",
    brandBg: "bg-emerald-500",
    brandBorder: "border-emerald-500/20",
    brandText: "text-emerald-400",
    brandHover: "hover:bg-emerald-650",
    gradient: "from-emerald-500/10"
  },
  indigo: {
    name: "Electric Indigo",
    brandBg: "bg-indigo-500",
    brandBorder: "border-indigo-500/20",
    brandText: "text-indigo-400",
    brandHover: "hover:bg-indigo-650",
    gradient: "from-indigo-500/10"
  },
  sky: {
    name: "Sky Blue",
    brandBg: "bg-sky-500",
    brandBorder: "border-sky-500/20",
    brandText: "text-sky-400",
    brandHover: "hover:bg-sky-650",
    gradient: "from-sky-500/10"
  },
  amber: {
    name: "Amber Gold",
    brandBg: "bg-amber-500",
    brandBorder: "border-amber-500/20",
    brandText: "text-amber-400",
    brandHover: "hover:bg-amber-650",
    gradient: "from-amber-500/10"
  },
  rose: {
    name: "Crimson Rose",
    brandBg: "bg-rose-500",
    brandBorder: "border-rose-500/20",
    brandText: "text-rose-400",
    brandHover: "hover:bg-rose-650",
    gradient: "from-rose-500/10"
  }
};

export default function App() {
  // Store profile configuration states loaded from localStorage
  const [myStoreName, setMyStoreName] = useState<string>(() => {
    return localStorage.getItem("myStoreName") || "Botany Oasis & Garden Store";
  });
  const [myStoreTagline, setMyStoreTagline] = useState<string>(() => {
    return localStorage.getItem("myStoreTagline") || "Premium Greenhouse Nursery, Heirloom Seed Bank, & Automated Botanics Hub";
  });
  const [myStoreColor, setMyStoreColor] = useState<string>(() => {
    return localStorage.getItem("myStoreColor") || "emerald";
  });

  // Theme mode: Light mode (default) provides a gorgeous organic cream/moss garden look, Dark mode provides high-contrast Glasshouse.
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem("themeMode") as 'light' | 'dark') || 'light';
  });

  // Persist theme mode
  useEffect(() => {
    localStorage.setItem("themeMode", themeMode);
  }, [themeMode]);

  // Custom threshold & reminder limits ("i can set the reminder if the items only few of them and there need to be the expire date also for item")
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(() => {
    const saved = localStorage.getItem("lowStockThreshold");
    return saved ? parseInt(saved, 10) : 20;
  });
  const [expirationWarningDays, setExpirationWarningDays] = useState<number>(() => {
    const saved = localStorage.getItem("expirationWarningDays");
    return saved ? parseInt(saved, 10) : 60;
  });

  // Persist configurations
  useEffect(() => {
    localStorage.setItem("myStoreName", myStoreName);
    localStorage.setItem("myStoreTagline", myStoreTagline);
    localStorage.setItem("myStoreColor", myStoreColor);
    localStorage.setItem("lowStockThreshold", lowStockThreshold.toString());
    localStorage.setItem("expirationWarningDays", expirationWarningDays.toString());
  }, [myStoreName, myStoreTagline, myStoreColor, lowStockThreshold, expirationWarningDays]);

  // Inventory & Warehouse States
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => {
    const saved = localStorage.getItem("warehouses");
    return saved ? JSON.parse(saved) : INITIAL_WAREHOUSES;
  });

  // Persist warehouses
  useEffect(() => {
    localStorage.setItem("warehouses", JSON.stringify(warehouses));
  }, [warehouses]);

  // States for adding a new warehouse/store node
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreLocation, setNewStoreLocation] = useState("");
  const [newStoreCapacity, setNewStoreCapacity] = useState<number>(500);
  const [showAddStoreForm, setShowAddStoreForm] = useState(false);

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>("wh-a");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  
  // Navigation Controller
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | '3D_STACK' | 'SCANNER' | 'LEDGER'>('DASHBOARD');
  
  // State for the Supplier Contact and Restock modal
  const [selectedRestockItem, setSelectedRestockItem] = useState<InventoryItem | null>(null);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);
  
  // Forecast states
  const [forecasts, setForecasts] = useState<ForecastResult[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isForecasting, setIsForecasting] = useState(false);
  
  // Banner state
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Gmail-style store switcher states
  const [showStoreSwitcher, setShowStoreSwitcher] = useState(false);
  const [showAddStoreFormInDropdown, setShowAddStoreFormInDropdown] = useState(false);

  // Selected KPI Detail card view for interactive dashboard list
  const [selectedKpiDetail, setSelectedKpiDetail] = useState<'STOCK' | 'VALUATION' | 'REORDER' | 'EXPIRY'>('STOCK');
  const [dashboardSearch, setDashboardSearch] = useState("");

  // Load a combined dataset consisting of all categories of items (Electronics, Groceries, Furniture, Hardware)
  const loadCombinedDataset = async () => {
    setIsSyncing(true);
    const compiledItems: InventoryItem[] = [];
    const compiledMovements: StockMovement[] = [];

    let globalItemCounter = 0;
    // Iterate over pre-seeded brand datasets to compile a master inventory list for My Store
    Object.entries(STORE_DATASETS).forEach(([storeId, store]) => {
      store.products.forEach((prod, pIdx) => {
        Object.entries(prod.initialStock).forEach(([whId, quantity]) => {
          if (quantity <= 0) return;

          // Perishable items expiration logic
          let expirationDateString: string | null = null;
          if (prod.expirationDays) {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + prod.expirationDays);
            expirationDateString = futureDate.toISOString().split('T')[0];
          }

          const itemId = `item-my-${globalItemCounter}-${whId}`;
          const batchNo = `BATCH-MY-${storeId.toUpperCase().slice(0, 3)}-${100 + pIdx}`;

          compiledItems.push({
            id: itemId,
            barcode: prod.barcode,
            name: prod.name,
            category: prod.category,
            quantity: quantity,
            price: prod.price,
            costPrice: prod.costPrice,
            warehouseId: whId,
            reorderThreshold: prod.reorderThreshold,
            expirationDate: expirationDateString,
            batchNumber: batchNo,
            description: prod.description,
            lastUpdated: new Date().toISOString()
          });

          // Seed start receiving entry logs
          compiledMovements.push({
            id: `move-my-seed-${globalItemCounter}-${whId}`,
            itemId: itemId,
            itemName: prod.name,
            barcode: prod.barcode,
            type: 'RECEIVE',
            quantity: quantity + 15,
            toWarehouseId: whId,
            timestamp: new Date(Date.now() - 3600000 * (12 + globalItemCounter * 3)).toISOString(),
            operator: "Master Inventory Dispatcher"
          });
        });
        globalItemCounter++;
      });
    });

    setItems(compiledItems);
    setMovements(compiledMovements);

    try {
      await fetch("/api/inventory/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: compiledItems, movements: compiledMovements })
      });
      setBannerMsg({
        type: 'success',
        text: `Successfully populated unified real-world multi-department catalog! Seeded ${compiledItems.length} SKU nodes.`
      });
    } catch (err) {
      console.error("Failed to sync combined store dataset with server database:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const resetToBotanicalOasisTheme = async () => {
    setIsSyncing(true);
    setMyStoreName("Botany Oasis & Garden Store");
    setMyStoreTagline("Premium Greenhouse Nursery, Heirloom Seed Bank, & Automated Botanics Hub");
    setMyStoreColor("emerald");
    setThemeMode("light");
    setLowStockThreshold(20);
    setExpirationWarningDays(45);
    
    // Compile and save only botanical items for a hyper-curated, perfect Home & Garden website experience!
    const compiledItems: InventoryItem[] = [];
    const compiledMovements: StockMovement[] = [];
    let globalItemCounter = 0;
    
    // Focus entirely on the gorgeous 'homegarden' dataset for the garden shop look!
    const gardenDataset = STORE_DATASETS.homegarden;
    gardenDataset.products.forEach((prod, pIdx) => {
      Object.entries(prod.initialStock).forEach(([whId, quantity]) => {
        let expirationDateString: string | null = null;
        if (prod.expirationDays) {
          const futureDate = new Date();
          futureDate.setDate(futureDate.getDate() + prod.expirationDays);
          expirationDateString = futureDate.toISOString().split('T')[0];
        }

        const itemId = `item-garden-${globalItemCounter}-${whId}`;
        const batchNo = `BATCH-BOT-${100 + pIdx}`;

        compiledItems.push({
          id: itemId,
          barcode: prod.barcode,
          name: prod.name,
          category: prod.category,
          quantity: quantity,
          price: prod.price,
          costPrice: prod.costPrice,
          warehouseId: whId,
          reorderThreshold: prod.reorderThreshold,
          expirationDate: expirationDateString,
          batchNumber: batchNo,
          description: prod.description,
          lastUpdated: new Date().toISOString()
        });

        compiledMovements.push({
          id: `move-garden-${globalItemCounter}-${whId}`,
          itemId: itemId,
          itemName: prod.name,
          barcode: prod.barcode,
          type: 'RECEIVE',
          quantity: quantity + 15,
          toWarehouseId: whId,
          timestamp: new Date(Date.now() - 3600000 * (12 + globalItemCounter * 3)).toISOString(),
          operator: "Chief Horticulturalist"
        });
      });
      globalItemCounter++;
    });

    setItems(compiledItems);
    setMovements(compiledMovements);
    
    await syncWithServer(compiledItems, compiledMovements);
    
    setBannerMsg({
      type: 'success',
      text: "Successfully re-seeded database with organic botanical products & applied the Botanical Oasis light theme!"
    });
    setIsSyncing(false);
  };

  // Fetch from in-memory server database on load
  const fetchInventoryData = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/inventory");
      if (response.ok) {
        const data = await response.json();
        const hasMockItem = data.items.some((i: any) => i.barcode === "081234567890" && i.category === "Stationery" && i.name.includes("Notebook"));
        
        // If empty or has default mock stationery items, populate with the rich combined catalog
        if (data.items.length === 0 || hasMockItem) {
          console.log("Empty or generic database found. Populating consolidated custom catalog.");
          await loadCombinedDataset();
        } else {
          setItems(data.items);
          setMovements(data.movements);
        }
      }
    } catch (err) {
      console.error("Failed to fetch initial inventory state from API:", err);
      await loadCombinedDataset();
    } finally {
      setIsSyncing(false);
    }
  };

  // Sync state back to server
  const syncWithServer = async (updatedItems: InventoryItem[], updatedMovements: StockMovement[]) => {
    try {
      await fetch("/api/inventory/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: updatedItems, movements: updatedMovements })
      });
    } catch (err) {
      console.error("Failed to persist inventory state to server db:", err);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  // Compute ML Forecasting
  const runAlgorithmicForecast = async () => {
    setIsForecasting(true);
    try {
      const response = await fetch("/api/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      if (response.ok) {
        const data = await response.json();
        setForecasts(data.forecast);
      }
    } catch (err) {
      console.error("Forecasting pipeline error:", err);
    } finally {
      setIsForecasting(false);
    }
  };

  useEffect(() => {
    if (items.length > 0) {
      runAlgorithmicForecast();
    }
  }, [items]);

  // Handle Receiving item (scanning in)
  const handleReceiveItem = (itemData: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const existingIndex = items.findIndex(
      (i) => i.barcode === itemData.barcode && i.warehouseId === itemData.warehouseId
    );

    let updatedItems = [...items];
    let movementId = `move-${Date.now()}`;
    let itemId = "";

    if (existingIndex > -1) {
      itemId = items[existingIndex].id;
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + itemData.quantity,
        lastUpdated: new Date().toISOString()
      };
    } else {
      itemId = `item-my-${Date.now()}`;
      updatedItems.push({
        ...itemData,
        id: itemId,
        lastUpdated: new Date().toISOString()
      });
    }

    const newMovement: StockMovement = {
      id: movementId,
      itemId,
      itemName: itemData.name,
      barcode: itemData.barcode,
      type: 'RECEIVE',
      quantity: itemData.quantity,
      toWarehouseId: itemData.warehouseId,
      timestamp: new Date().toISOString(),
      operator: "Retail Ingest Station"
    };

    const updatedMovements = [newMovement, ...movements];
    setItems(updatedItems);
    setMovements(updatedMovements);
    syncWithServer(updatedItems, updatedMovements);
  };

  // Handle Deducting item (selling / checking out)
  const handleDeductStock = (barcode: string, quantity: number, warehouseId: string, operator: string) => {
    const itemIndex = items.findIndex(
      (i) => i.barcode === barcode && i.warehouseId === warehouseId
    );

    if (itemIndex === -1) {
      return { success: false, error: "SKU code not found in selected warehouse node." };
    }

    const currentItem = items[itemIndex];
    if (currentItem.quantity < quantity) {
      return {
        success: false,
        error: `Insufficient stock. Current level: ${currentItem.quantity} units, Requested: ${quantity}.`
      };
    }

    let updatedItems = [...items];
    updatedItems[itemIndex] = {
      ...currentItem,
      quantity: currentItem.quantity - quantity,
      lastUpdated: new Date().toISOString()
    };

    const newMovement: StockMovement = {
      id: `move-${Date.now()}`,
      itemId: currentItem.id,
      itemName: currentItem.name,
      barcode: currentItem.barcode,
      type: 'SALE',
      quantity: quantity,
      fromWarehouseId: warehouseId,
      timestamp: new Date().toISOString(),
      operator: operator || "Checkout Scanner Console"
    };

    const updatedMovements = [newMovement, ...movements];
    setItems(updatedItems);
    setMovements(updatedMovements);
    syncWithServer(updatedItems, updatedMovements);
    return { success: true };
  };

  // Perform immediate restock / supply order action for warning alerts
  const handleRestockSupply = (itemId: string, restockQty: number = 50) => {
    const itemIndex = items.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return;

    const targetItem = items[itemIndex];
    let updatedItems = [...items];
    updatedItems[itemIndex] = {
      ...targetItem,
      quantity: targetItem.quantity + restockQty,
      lastUpdated: new Date().toISOString()
    };

    const restockMovement: StockMovement = {
      id: `restock-${Date.now()}`,
      itemId: targetItem.id,
      itemName: targetItem.name,
      barcode: targetItem.barcode,
      type: 'RECEIVE',
      quantity: restockQty,
      toWarehouseId: targetItem.warehouseId,
      timestamp: new Date().toISOString(),
      operator: "Manual Alarm Overdrive restock"
    };

    const updatedMovements = [restockMovement, ...movements];
    setItems(updatedItems);
    setMovements(updatedMovements);
    syncWithServer(updatedItems, updatedMovements);

    setBannerMsg({
      type: 'success',
      text: `Instantly restocked 50 units of "${targetItem.name}" at ${
        warehouses.find(w => w.id === targetItem.warehouseId)?.name || 'Unknown Warehouse'
      }.`
    });
  };

  // Automated load-balancing between warehouses
  const executePreemptiveRoute = (itemId: string, barcode: string, targetWhId: string) => {
    const targetItemIndex = items.findIndex(i => i.id === itemId);
    if (targetItemIndex === -1) return;

    const sourceItemIndex = items.findIndex(
      i => i.barcode === barcode && i.warehouseId !== targetWhId && i.quantity > lowStockThreshold + 10
    );

    if (sourceItemIndex === -1) {
      setBannerMsg({
        type: 'info',
        text: "Logistics Router evaluated: No surplus stock exists on alternative nodes to dispatch preemptive transit."
      });
      return;
    }

    const sourceItem = items[sourceItemIndex];
    const targetItem = items[targetItemIndex];
    const transitQty = 15;

    let updatedItems = [...items];
    updatedItems[sourceItemIndex] = {
      ...sourceItem,
      quantity: sourceItem.quantity - transitQty,
      lastUpdated: new Date().toISOString()
    };

    updatedItems[targetItemIndex] = {
      ...targetItem,
      quantity: targetItem.quantity + transitQty,
      lastUpdated: new Date().toISOString()
    };

    const transitMovement: StockMovement = {
      id: `route-${Date.now()}`,
      itemId: targetItem.id,
      itemName: targetItem.name,
      barcode: targetItem.barcode,
      type: 'ROUTE',
      quantity: transitQty,
      fromWarehouseId: sourceItem.warehouseId,
      toWarehouseId: targetWhId,
      timestamp: new Date().toISOString(),
      operator: "ML Router Daemon"
    };

    const updatedMovements = [transitMovement, ...movements];
    setItems(updatedItems);
    setMovements(updatedMovements);
    syncWithServer(updatedItems, updatedMovements);
    
    setBannerMsg({
      type: 'success',
      text: `Autonomous stock transfer complete: Transferred 15 units of "${targetItem.name}" from ${
        warehouses.find(w => w.id === sourceItem.warehouseId)?.name || 'Unknown Warehouse'
      } to ${warehouses.find(w => w.id === targetWhId)?.name || 'Unknown Warehouse'}.`
    });
  };

  // Add a new warehouse/store dynamically
  const handleAddWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName.trim()) {
      setBannerMsg({
        type: 'info',
        text: 'Please enter a valid store/warehouse name.'
      });
      return;
    }
    if (!newStoreLocation.trim()) {
      setBannerMsg({
        type: 'info',
        text: 'Please enter a valid store/warehouse location.'
      });
      return;
    }

    const newWhId = `wh-${Date.now()}`;
    const newWh: Warehouse = {
      id: newWhId,
      name: newStoreName.trim(),
      location: newStoreLocation.trim(),
      capacity: Number(newStoreCapacity) || 500
    };

    const updatedWarehouses = [...warehouses, newWh];
    setWarehouses(updatedWarehouses);

    // Reset inputs
    setNewStoreName("");
    setNewStoreLocation("");
    setNewStoreCapacity(500);
    setShowAddStoreForm(false);

    setBannerMsg({
      type: 'success',
      text: `Successfully added Store Node: "${newWh.name}".`
    });
  };

  // Add warehouse from top dropdown switcher
  const handleAddWarehouseInDropdown = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName.trim()) {
      setBannerMsg({
        type: 'info',
        text: 'Please enter a valid store/warehouse name.'
      });
      return;
    }
    if (!newStoreLocation.trim()) {
      setBannerMsg({
        type: 'info',
        text: 'Please enter a valid store/warehouse location.'
      });
      return;
    }

    const newWhId = `wh-${Date.now()}`;
    const newWh: Warehouse = {
      id: newWhId,
      name: newStoreName.trim(),
      location: newStoreLocation.trim(),
      capacity: Number(newStoreCapacity) || 500
    };

    const updatedWarehouses = [...warehouses, newWh];
    setWarehouses(updatedWarehouses);

    // Reset inputs
    setNewStoreName("");
    setNewStoreLocation("");
    setNewStoreCapacity(500);
    setShowAddStoreFormInDropdown(false);

    setBannerMsg({
      type: 'success',
      text: `Successfully added Store Node: "${newWh.name}".`
    });
  };

  // Delete a warehouse/store dynamically
  const handleDeleteWarehouse = (whId: string) => {
    const hasItems = items.some(item => item.warehouseId === whId);
    if (hasItems) {
      setBannerMsg({
        type: 'info',
        text: `Cannot delete store. There are active inventory items assigned to it. Please reallocate or delete those items first.`
      });
      return;
    }

    if (warehouses.length <= 1) {
      setBannerMsg({
        type: 'info',
        text: `Cannot delete the last remaining Store/Warehouse Node.`
      });
      return;
    }

    const updatedWarehouses = warehouses.filter(w => w.id !== whId);
    setWarehouses(updatedWarehouses);

    if (selectedWarehouseId === whId) {
      setSelectedWarehouseId(updatedWarehouses[0].id);
    }

    setBannerMsg({
      type: 'success',
      text: `Successfully deleted Store Node.`
    });
  };

  // Calculations driven by user custom thresholds ("i can set the reminder if the items only few of them and there need to be the expire date also for item")
  const totalStockLevels = items.reduce((acc, i) => acc + i.quantity, 0);
  const totalFinancialValue = items.reduce((acc, i) => acc + (i.quantity * i.price), 0);
  
  // Custom Low Stock warning (dynamic threshold slider setting)
  const lowStockItems = items.filter(i => i.quantity <= lowStockThreshold);
  
  // Custom Expiry warning (dynamic days setting)
  const nowTime = new Date();
  const expiringItems = items.filter(i => {
    if (!i.expirationDate) return false;
    const expiry = new Date(i.expirationDate);
    const diffDays = Math.ceil((expiry.getTime() - nowTime.getTime()) / (1000 * 3600 * 24));
    return diffDays <= expirationWarningDays;
  });

  const isLight = themeMode === "light";

  const getAdaptiveScheme = () => {
    const scheme = COLOR_SCHEMES[myStoreColor] || COLOR_SCHEMES.emerald;
    if (isLight) {
      switch (myStoreColor) {
        case "emerald":
          return {
            ...scheme,
            brandBg: "bg-emerald-800",
            brandText: "text-emerald-800",
            brandBorder: "border-emerald-800/20",
            brandHover: "hover:bg-emerald-900",
            gradient: "from-emerald-800/5",
          };
        case "indigo":
          return {
            ...scheme,
            brandBg: "bg-indigo-800",
            brandText: "text-indigo-800",
            brandBorder: "border-indigo-800/20",
            brandHover: "hover:bg-indigo-900",
            gradient: "from-indigo-800/5",
          };
        case "sky":
          return {
            ...scheme,
            brandBg: "bg-sky-800",
            brandText: "text-sky-800",
            brandBorder: "border-sky-800/20",
            brandHover: "hover:bg-sky-900",
            gradient: "from-sky-800/5",
          };
        case "amber":
          return {
            ...scheme,
            brandBg: "bg-amber-800",
            brandText: "text-amber-800",
            brandBorder: "border-amber-800/20",
            brandHover: "hover:bg-amber-900",
            gradient: "from-amber-800/5",
          };
        case "rose":
          return {
            ...scheme,
            brandBg: "bg-rose-800",
            brandText: "text-rose-800",
            brandBorder: "border-rose-800/20",
            brandHover: "hover:bg-rose-900",
            gradient: "from-rose-800/5",
          };
        default:
          return scheme;
      }
    }
    return scheme;
  };

  const activeScheme = getAdaptiveScheme();

  const themeClasses = {
    bg: isLight ? "bg-[#FAF8F2] text-stone-900" : "bg-slate-950 text-slate-100",
    headerBg: isLight ? "bg-white/90 border-stone-200 text-stone-800" : "bg-slate-900/40 border-slate-900 text-slate-100",
    card: isLight ? "bg-white border border-stone-200/80 shadow-sm text-stone-800" : "bg-slate-900/60 border border-slate-850 text-slate-100",
    innerCard: isLight ? "bg-[#F5F3EC] border border-stone-200/60" : "bg-slate-950/50 border border-slate-850",
    input: isLight ? "bg-white border border-stone-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 text-stone-900" : "bg-slate-900 border border-slate-800 focus:border-slate-700 text-slate-200",
    textMuted: isLight ? "text-stone-500" : "text-slate-400",
    textLabel: isLight ? "text-stone-400" : "text-slate-500",
    textTitle: isLight ? "font-serif text-stone-900 font-bold" : "font-display text-slate-100 font-semibold",
    border: isLight ? "border-stone-200" : "border-slate-800",
    borderMuted: isLight ? "border-stone-100" : "border-slate-900",
    badge: isLight ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
  };

  return (
    <div className={`min-h-screen ${themeClasses.bg} font-sans selection:bg-emerald-800 selection:text-white pb-12 transition-colors duration-300`}>
      {/* Header */}
      <header className={`border-b ${isLight ? "border-stone-200 bg-white/90" : "border-slate-900 bg-slate-900/40"} sticky top-0 backdrop-blur-md z-40 transition-colors`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Name (Click to Toggle Switcher) */}
          <div className="relative">
            <button
              id="store-switcher-trigger"
              onClick={() => setShowStoreSwitcher(!showStoreSwitcher)}
              className={`flex items-center gap-3 text-left p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-slate-900/60 transition-all cursor-pointer group focus:outline-none`}
            >
              <div className={`p-2.5 rounded-xl shadow-md transition-all ${isLight ? "bg-emerald-800 text-white group-hover:scale-105" : `${activeScheme.brandBg} text-slate-950 group-hover:scale-105`}`}>
                <Sprout className="w-6 h-6" />
              </div>
              <div className="min-w-0 pr-1">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border font-bold uppercase tracking-wider ${isLight ? "bg-emerald-50 text-emerald-800 border-emerald-200" : `${activeScheme.brandBg} bg-opacity-20 ${activeScheme.brandText} border-current`}`}>
                    {myStoreName.split(' ')[0] || "Botany"}
                  </span>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border font-semibold uppercase flex items-center gap-1 ${isLight ? "bg-stone-100 text-stone-600 border-stone-200" : "bg-slate-800 text-slate-400 border-slate-700/50"}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Active Node: {warehouses.find(w => w.id === selectedWarehouseId)?.name.replace(" (Silo A)", "").replace(" (Silo B)", "").replace(" (Silo C)", "") || "None"}
                  </span>
                </div>
                <h1 className={`text-base tracking-tight font-bold ${isLight ? "font-serif text-stone-900" : "font-display text-slate-100"} flex items-center gap-1`}>
                  <span className="truncate max-w-[150px] sm:max-w-[200px]">{myStoreName}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showStoreSwitcher ? "rotate-180" : ""}`} />
                </h1>
              </div>
            </button>

            <AnimatePresence>
              {showStoreSwitcher && (
                <>
                  {/* Click outside backdrop overlay */}
                  <div 
                    className="fixed inset-0 z-40 cursor-default" 
                    onClick={() => setShowStoreSwitcher(false)} 
                  />
                  
                  {/* Switcher Dropdown Menu */}
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={`absolute left-0 mt-3 w-[360px] sm:w-[420px] rounded-2xl shadow-2xl border z-50 overflow-hidden ${
                      isLight 
                        ? "bg-white border-stone-200 text-stone-800" 
                        : "bg-slate-900 border-slate-850 text-slate-100"
                    }`}
                  >
                    {/* Header of Switcher */}
                    <div className={`p-4 border-b ${themeClasses.border} flex justify-between items-center bg-stone-50 dark:bg-slate-950`}>
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Active Store & Nodes
                      </span>
                      <button 
                        onClick={() => setShowStoreSwitcher(false)}
                        className="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-slate-800 transition-colors cursor-pointer text-stone-500 dark:text-slate-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Scrollable contents */}
                    <div className="max-h-[500px] overflow-y-auto p-4 space-y-5">
                      
                      {/* Current Active Account Profile Display (Store Metadata Details) */}
                      <div className={`p-4 rounded-xl border ${isLight ? "bg-emerald-50/15 border-emerald-800/15" : "bg-slate-950/60 border-slate-800"} space-y-4`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shadow-sm ${
                            isLight ? "bg-emerald-800 text-white" : `${activeScheme.brandBg} text-slate-950`
                          }`}>
                            {myStoreName.charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-sm font-bold truncate text-stone-900 dark:text-slate-100">{myStoreName}</h3>
                            <p className="text-[11px] text-stone-500 dark:text-slate-400 font-mono italic truncate">{myStoreTagline}</p>
                          </div>
                        </div>

                        {/* Editable inputs for branding details (Personalize Store Branding Details) */}
                        <div className="space-y-3 pt-3 border-t border-stone-200/50 dark:border-slate-800/50">
                          <span className={`text-[9px] font-mono ${activeScheme.brandText} uppercase tracking-widest font-bold block`}>
                            Personalize Store Branding
                          </span>
                          <div>
                            <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400 mb-1">Store Name</label>
                            <input
                              type="text"
                              value={myStoreName}
                              onChange={(e) => setMyStoreName(e.target.value)}
                              className={`w-full ${themeClasses.input} focus:outline-none rounded-lg px-2.5 py-1 text-xs`}
                              placeholder="e.g. Botany Oasis & Garden Store"
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400 mb-1">Tagline & Description</label>
                            <textarea
                              value={myStoreTagline}
                              onChange={(e) => setMyStoreTagline(e.target.value)}
                              className={`w-full h-12 resize-none ${themeClasses.input} focus:outline-none rounded-lg px-2.5 py-1 text-xs`}
                              placeholder="e.g. Premium Greenhouse Nursery..."
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400 mb-1.5">Primary Theme Color Accent</label>
                            <div className="flex gap-2">
                              {Object.entries(COLOR_SCHEMES).map(([key, config]) => {
                                const isSelected = myStoreColor === key;
                                return (
                                  <button
                                    key={key}
                                    onClick={() => setMyStoreColor(key)}
                                    className={`w-6 h-6 rounded-full border-2 ${config.brandBg} ${
                                      isSelected 
                                        ? isLight ? "border-emerald-900 scale-110 shadow-md" : "border-slate-100 scale-110 shadow-lg" 
                                        : "border-transparent opacity-60 hover:opacity-100"
                                    } transition-all`}
                                    title={config.name}
                                  />
                                );
                              })}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-stone-200/50 dark:border-slate-800/50 space-y-3">
                            <span className={`text-[9px] font-mono ${activeScheme.brandText} uppercase tracking-widest font-bold block`}>
                              Alarm Guardrail Settings
                            </span>

                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400">Low Stock Alert Limit</label>
                                <span className="text-[10px] font-mono font-bold text-rose-500">≤ {lowStockThreshold} qty</span>
                              </div>
                              <input
                                type="range"
                                min="2"
                                max="100"
                                step="1"
                                value={lowStockThreshold}
                                onChange={(e) => setLowStockThreshold(parseInt(e.target.value))}
                                className="w-full accent-rose-500 cursor-ew-resize bg-stone-200 dark:bg-slate-900 rounded-lg h-1"
                              />
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400">Expiration Watch Window</label>
                                <span className="text-[10px] font-mono font-bold text-amber-500">{expirationWarningDays} days</span>
                              </div>
                              <input
                                type="range"
                                min="5"
                                max="180"
                                step="5"
                                value={expirationWarningDays}
                                onChange={(e) => setExpirationWarningDays(parseInt(e.target.value))}
                                className="w-full accent-amber-500 cursor-ew-resize bg-stone-200 dark:bg-slate-900 rounded-lg h-1"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Store & Silo Nodes Switcher List */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-400 dark:text-slate-500">
                            Store & Silo Nodes
                          </span>
                          <button
                            onClick={() => setShowAddStoreFormInDropdown(!showAddStoreFormInDropdown)}
                            className={`text-[9px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 transition-all cursor-pointer ${
                              showAddStoreFormInDropdown 
                                ? isLight ? "bg-stone-200 border-stone-300 text-stone-750" : "bg-slate-800 border-slate-700 text-slate-300" 
                                : isLight ? "bg-emerald-800 text-white border-transparent hover:bg-emerald-900" : `${activeScheme.brandBg} text-slate-950 border-transparent font-bold ${activeScheme.brandHover}`
                            }`}
                          >
                            <Plus className="w-2.5 h-2.5" />
                            {showAddStoreFormInDropdown ? "Cancel" : "Add Store"}
                          </button>
                        </div>

                        {/* Add Store Form inside Dropdown */}
                        {showAddStoreFormInDropdown && (
                          <form 
                            onSubmit={handleAddWarehouseInDropdown} 
                            className={`space-y-3 p-3 rounded-lg border ${
                              isLight ? "bg-stone-50 border-stone-200" : "bg-slate-950 border-slate-850"
                            } animate-fade-in`}
                          >
                            <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block font-bold mb-1">
                              ✨ Register New Store / Silo Node
                            </span>
                            
                            <div>
                              <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400 mb-0.5">Store / Silo Name</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Northeast Silo D"
                                value={newStoreName}
                                onChange={(e) => setNewStoreName(e.target.value)}
                                className={`w-full ${themeClasses.input} focus:outline-none rounded-lg px-2.5 py-1 text-xs`}
                              />
                            </div>

                            <div>
                              <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400 mb-0.5">Location / Address</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Boston, MA"
                                value={newStoreLocation}
                                onChange={(e) => setNewStoreLocation(e.target.value)}
                                className={`w-full ${themeClasses.input} focus:outline-none rounded-lg px-2.5 py-1 text-xs`}
                              />
                            </div>

                            <div>
                              <label className="block text-[9px] font-mono text-stone-500 dark:text-slate-400 mb-0.5">Capacity (Max Units)</label>
                              <input
                                type="number"
                                min="50"
                                max="2000"
                                required
                                placeholder="e.g. 500"
                                value={newStoreCapacity}
                                onChange={(e) => setNewStoreCapacity(Number(e.target.value))}
                                className={`w-full ${themeClasses.input} focus:outline-none rounded-lg px-2.5 py-1 text-xs font-mono`}
                              />
                            </div>

                            <button
                              type="submit"
                              className={`w-full py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 ${
                                isLight ? "bg-emerald-800 text-white hover:bg-emerald-900" : `${activeScheme.brandBg} text-slate-950 hover:bg-opacity-90`
                              } cursor-pointer`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Save Node
                            </button>
                          </form>
                        )}

                        {/* Warehouses list for Node Switcher */}
                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                          {warehouses.map((wh) => {
                            const itemCount = items.filter(item => item.warehouseId === wh.id).reduce((sum, item) => sum + item.quantity, 0);
                            const isSelected = selectedWarehouseId === wh.id;
                            return (
                              <div 
                                key={wh.id}
                                onClick={() => {
                                  setSelectedWarehouseId(wh.id);
                                  setShowStoreSwitcher(false);
                                  setBannerMsg({
                                    type: 'success',
                                    text: `Switched active node to: ${wh.name}`
                                  });
                                }}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex justify-between items-center group/item ${
                                  isSelected 
                                    ? isLight 
                                      ? "bg-emerald-50 border-emerald-600 shadow-sm ring-1 ring-emerald-600/20" 
                                      : `bg-slate-950 border-${myStoreColor}-500/50 shadow-inner ring-1 ring-emerald-500/20` 
                                    : isLight 
                                      ? "bg-white border-stone-200 hover:border-stone-300 hover:bg-stone-50" 
                                      : 'bg-slate-900 border-slate-850 hover:border-slate-800 hover:bg-slate-900/60'
                                }`}
                              >
                                <div className="min-w-0 pr-2">
                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${
                                      isSelected ? "bg-emerald-500 animate-pulse" : "bg-stone-300 dark:bg-slate-700"
                                    } shrink-0`} />
                                    <h4 className="text-xs font-bold truncate text-stone-900 dark:text-slate-100">{wh.name}</h4>
                                    {isSelected && (
                                      <span className="text-[8px] font-mono px-1 py-0.2 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase font-bold">
                                        Active
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-stone-500 dark:text-slate-400 font-mono truncate mt-0.5">{wh.location}</p>
                                  <div className="flex items-center gap-2 mt-1 text-[9px] font-mono text-stone-400 dark:text-slate-500">
                                    <span className="font-semibold">Stock: {itemCount} units</span>
                                    <span>•</span>
                                    <span>Cap: {wh.capacity} max</span>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteWarehouse(wh.id);
                                    // if deleting active node, fallback to another
                                    if (selectedWarehouseId === wh.id) {
                                      const remaining = warehouses.filter(w => w.id !== wh.id);
                                      if (remaining.length > 0) {
                                        setSelectedWarehouseId(remaining[0].id);
                                      }
                                    }
                                  }}
                                  className="text-rose-500 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer opacity-60 group-hover/item:opacity-100"
                                  title="Delete Store Node"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Center Website-like Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 bg-stone-100/50 dark:bg-slate-900/30 p-1 rounded-xl border border-stone-200/50 dark:border-slate-900">
            <button
              onClick={() => setActiveTab('DASHBOARD')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'DASHBOARD'
                  ? isLight ? "bg-emerald-800 text-white shadow-sm" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                  : isLight ? "text-stone-600 hover:text-stone-900 hover:bg-stone-100" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab('3D_STACK')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === '3D_STACK'
                  ? isLight ? "bg-emerald-800 text-white shadow-sm" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                  : isLight ? "text-stone-600 hover:text-stone-900 hover:bg-stone-100" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> 3D Silos
            </button>
            <button
              onClick={() => setActiveTab('SCANNER')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'SCANNER'
                  ? isLight ? "bg-emerald-800 text-white shadow-sm" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                  : isLight ? "text-stone-600 hover:text-stone-900 hover:bg-stone-100" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <Barcode className="w-3.5 h-3.5" /> Scanner Terminal
            </button>
            <button
              onClick={() => setActiveTab('LEDGER')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'LEDGER'
                  ? isLight ? "bg-emerald-800 text-white shadow-sm" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                  : isLight ? "text-stone-600 hover:text-stone-900 hover:bg-stone-100" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" /> Stock Ledger
            </button>
          </nav>

          {/* Right Controls: theme switch + botanical preset + DB Sync */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Quick Botanical reset shortcut! */}
            <button
              onClick={resetToBotanicalOasisTheme}
              disabled={isSyncing}
              className={`p-2 rounded-xl transition-all border cursor-pointer ${
                isLight 
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200/50 hover:bg-emerald-100" 
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
              }`}
              title="Apply Botanical Oasis & light Garden Store Theme (Seed Products)"
            >
              <Sparkles className={`w-4 h-4 ${isSyncing ? "animate-pulse text-emerald-500" : ""}`} />
            </button>

            {/* Light/Dark Toggle */}
            <button
              onClick={() => setThemeMode(isLight ? "dark" : "light")}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isLight 
                  ? "bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200" 
                  : "bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800"
              }`}
              title={isLight ? "Switch to Dark Mode" : "Switch to Botanical Light Theme"}
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {/* DB Sync */}
            <button
              onClick={fetchInventoryData}
              disabled={isSyncing}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isLight 
                  ? "bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200" 
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800"
              }`}
              title={isSyncing ? "Syncing..." : "Sync Database"}
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Panel container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">

        {/* Mobile Navigation Tabs (visible on mobile screens only) */}
        <div className="md:hidden flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveTab('DASHBOARD')}
            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'DASHBOARD'
                ? isLight ? "bg-emerald-850 text-white shadow" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                : isLight ? "bg-white text-stone-600 border border-stone-200" : "bg-slate-900/60 text-slate-400 border border-slate-850"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab('3D_STACK')}
            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === '3D_STACK'
                ? isLight ? "bg-emerald-850 text-white shadow" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                : isLight ? "bg-white text-stone-600 border border-stone-200" : "bg-slate-900/60 text-slate-400 border border-slate-850"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> 3D Silos
          </button>

          <button
            onClick={() => setActiveTab('SCANNER')}
            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'SCANNER'
                ? isLight ? "bg-emerald-850 text-white shadow" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                : isLight ? "bg-white text-stone-600 border border-stone-200" : "bg-slate-900/60 text-slate-400 border border-slate-850"
            }`}
          >
            <Barcode className="w-3.5 h-3.5" /> Scanner
          </button>

          <button
            onClick={() => setActiveTab('LEDGER')}
            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === 'LEDGER'
                ? isLight ? "bg-emerald-850 text-white shadow" : `bg-slate-800 ${activeScheme.brandText} border ${activeScheme.brandBorder}`
                : isLight ? "bg-white text-stone-600 border border-stone-200" : "bg-slate-900/60 text-slate-400 border border-slate-850"
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" /> Stock Ledger
          </button>
        </div>

        {/* Tab Subsections */}
        
        {/* TAB 1: Predictive Analytics & Active Reminders Alerts Console */}
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-6">

            {/* Banner Alert Toast notifications */}
            {bannerMsg && (
              <div className={`p-4 rounded-xl border ${isLight ? "bg-white border-stone-200 text-emerald-800" : "bg-slate-900 border-slate-800 text-emerald-400"} shadow-md flex items-center justify-between transition-all animate-fade-in`}>
                <div className="flex items-center gap-3 text-xs md:text-sm font-medium">
                  <Sparkles className={`w-5 h-5 shrink-0 ${isLight ? "text-emerald-800" : "text-emerald-400"} animate-pulse`} />
                  <span>{bannerMsg.text}</span>
                </div>
                <button
                  onClick={() => setBannerMsg(null)}
                  className="text-xs font-mono font-bold hover:underline opacity-80"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* KPI Analytical Cards Overview */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Active Stock Pile */}
              <button
                type="button"
                onClick={() => setSelectedKpiDetail('STOCK')}
                className={`text-left w-full ${themeClasses.card} p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:-translate-y-0.5 focus:outline-none cursor-pointer group ${
                  selectedKpiDetail === 'STOCK'
                    ? isLight 
                      ? "ring-2 ring-emerald-700 bg-emerald-50/25 border-emerald-300 shadow-md" 
                      : `ring-2 ring-emerald-500 bg-slate-900 border-${myStoreColor}-500/45 shadow-lg`
                    : ""
                }`}
              >
                {selectedKpiDetail === 'STOCK' && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 animate-pulse" />
                )}
                <div className={`absolute top-4 right-4 p-2 rounded-lg ${
                  selectedKpiDetail === 'STOCK'
                    ? isLight ? "bg-emerald-100 text-emerald-800" : "bg-emerald-500/20 text-emerald-400"
                    : isLight ? "bg-emerald-50 border border-emerald-100 text-emerald-800" : "bg-emerald-500/10 border border-emerald-500/10 text-emerald-400"
                }`}>
                  <Layers className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-mono ${themeClasses.textMuted} uppercase tracking-widest`}>Active Stock Pile</span>
                <p className={`text-2xl font-mono font-bold ${isLight ? "text-stone-900" : "text-slate-100"} mt-2`}>
                  {totalStockLevels} <span className={`text-xs ${themeClasses.textLabel} font-normal`}>units</span>
                </p>
                <p className={`text-[10px] ${themeClasses.textMuted} mt-1`}>Cross-warehouse integrated count</p>
              </button>

              {/* Capital Asset Valuation */}
              <button
                type="button"
                onClick={() => setSelectedKpiDetail('VALUATION')}
                className={`text-left w-full ${themeClasses.card} p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:-translate-y-0.5 focus:outline-none cursor-pointer group ${
                  selectedKpiDetail === 'VALUATION'
                    ? isLight 
                      ? "ring-2 ring-emerald-700 bg-emerald-50/25 border-emerald-300 shadow-md" 
                      : `ring-2 ring-emerald-500 bg-slate-900 border-${myStoreColor}-500/45 shadow-lg`
                    : ""
                }`}
              >
                {selectedKpiDetail === 'VALUATION' && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500 animate-pulse" />
                )}
                <div className={`absolute top-4 right-4 p-2 rounded-lg ${
                  selectedKpiDetail === 'VALUATION'
                    ? isLight ? "bg-emerald-100 text-emerald-800" : "bg-emerald-500/20 text-emerald-400"
                    : isLight ? "bg-emerald-50 border border-emerald-100 text-emerald-800" : "bg-emerald-500/10 border border-emerald-500/10 text-emerald-400"
                }`}>
                  <DollarSign className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-mono ${themeClasses.textMuted} uppercase tracking-widest`}>Capital Asset Valuation</span>
                <p className={`text-2xl font-mono font-bold ${isLight ? "text-stone-900" : "text-slate-100"} mt-2`}>
                  ${totalFinancialValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className={`text-[10px] ${themeClasses.textMuted} mt-1`}>Real-world MSRP pricing catalog</p>
              </button>

              {/* Reorder Alerts */}
              <button
                type="button"
                onClick={() => setSelectedKpiDetail('REORDER')}
                className={`text-left w-full ${themeClasses.card} p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:-translate-y-0.5 focus:outline-none cursor-pointer group ${
                  selectedKpiDetail === 'REORDER'
                    ? isLight 
                      ? "ring-2 ring-rose-650 bg-rose-50/25 border-rose-300 shadow-md" 
                      : "ring-2 ring-rose-500 bg-slate-900 border-rose-500/45 shadow-lg"
                    : lowStockItems.length > 0 
                      ? isLight ? "border-rose-300 bg-rose-50/30" : "border-rose-500/25 bg-rose-950/5" 
                      : ""
                }`}
              >
                {selectedKpiDetail === 'REORDER' && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-rose-500 animate-pulse" />
                )}
                <div className={`absolute top-4 right-4 p-2 rounded-lg ${
                  selectedKpiDetail === 'REORDER'
                    ? "bg-rose-100 text-rose-600"
                    : isLight ? "bg-rose-100 text-rose-500" : "bg-rose-500/10 text-rose-500"
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-mono ${themeClasses.textMuted} uppercase tracking-widest`}>Reorder Alerts (≤{lowStockThreshold})</span>
                <p className="text-2xl font-mono font-bold text-rose-500 mt-2">
                  {lowStockItems.length} <span className={`text-xs ${themeClasses.textLabel} font-normal`}>SKUs</span>
                </p>
                <p className={`text-[10px] ${themeClasses.textMuted} mt-1`}>Items below customized reminder limit</p>
              </button>

              {/* Expiration Warn */}
              <button
                type="button"
                onClick={() => setSelectedKpiDetail('EXPIRY')}
                className={`text-left w-full ${themeClasses.card} p-5 rounded-2xl relative overflow-hidden transition-all hover:scale-[1.02] hover:-translate-y-0.5 focus:outline-none cursor-pointer group ${
                  selectedKpiDetail === 'EXPIRY'
                    ? isLight 
                      ? "ring-2 ring-amber-650 bg-amber-50/25 border-amber-300 shadow-md" 
                      : "ring-2 ring-amber-500 bg-slate-900 border-amber-500/45 shadow-lg"
                    : expiringItems.length > 0 
                      ? isLight ? "border-amber-300 bg-amber-50/30" : "border-amber-500/25 bg-amber-950/5" 
                      : ""
                }`}
              >
                {selectedKpiDetail === 'EXPIRY' && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-amber-500 animate-pulse" />
                )}
                <div className={`absolute top-4 right-4 p-2 rounded-lg ${
                  selectedKpiDetail === 'EXPIRY'
                    ? "bg-amber-100 text-amber-600"
                    : isLight ? "bg-amber-100 text-amber-500" : "bg-amber-500/10 text-amber-500"
                }`}>
                  <Calendar className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-mono ${themeClasses.textMuted} uppercase tracking-widest`}>Expiration Warn ({expirationWarningDays}d)</span>
                <p className="text-2xl font-mono font-bold text-amber-500 mt-2">
                  {expiringItems.length} <span className={`text-xs ${themeClasses.textLabel} font-normal`}>batches</span>
                </p>
                <p className={`text-[10px] ${themeClasses.textMuted} mt-1`}>Expiring within watch safety margins</p>
              </button>
            </section>
            
            {/* Split row: Interactive list on the left, ML forecasting matrix on the right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left pane: Active Interactive KPI Details Panel */}
              <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
                
                {/* 1. STOCK LIST TAB DETAIL */}
                {selectedKpiDetail === 'STOCK' && (
                  <>
                    <div className="border-b border-slate-850 pb-3 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <h3 className="font-display font-semibold text-sm text-slate-200 flex items-center gap-1.5">
                          <Layers className="text-emerald-400 w-4 h-4" /> Active Stock Pile Breakdown
                        </h3>
                        <p className="text-[10px] text-slate-500 mt-0.5">Comprehensive real-time counts across all registered storage nodes</p>
                      </div>
                      
                      {/* Search box for stock items */}
                      <div className="relative shrink-0">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search stock..."
                          value={dashboardSearch}
                          onChange={(e) => setDashboardSearch(e.target.value)}
                          className="w-full sm:w-48 bg-slate-950 border border-slate-850 rounded-lg pl-8 pr-3 py-1 text-[11px] text-slate-200 font-mono focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {items.filter(item => {
                        if (!dashboardSearch) return true;
                        const term = dashboardSearch.toLowerCase();
                        return item.name.toLowerCase().includes(term) || item.barcode.includes(term) || item.category.toLowerCase().includes(term);
                      }).length === 0 ? (
                        <div className="py-12 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                          No matching stock items found.
                        </div>
                      ) : (
                        items.filter(item => {
                          if (!dashboardSearch) return true;
                          const term = dashboardSearch.toLowerCase();
                          return item.name.toLowerCase().includes(term) || item.barcode.includes(term) || item.category.toLowerCase().includes(term);
                        }).map((item) => (
                          <div
                            key={item.id}
                            className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs hover:bg-slate-950/80 transition-all gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                                <img
                                  src={getProductImageUrl(item.barcode, item.category, item.name, item.imageUrl)}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase font-bold">
                                    {item.category}
                                  </span>
                                  <span className="text-[9px] font-mono text-slate-500">{item.barcode}</span>
                                </div>
                                <h4 className="font-display font-medium text-slate-200 mt-1 line-clamp-1">{item.name}</h4>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                                  Silo: <span className="text-slate-300 font-semibold">{(warehouses.find(w => w.id === item.warehouseId)?.name || 'Unknown Store').split(' (')[0]}</span>
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-[9px] text-slate-500 block uppercase font-mono">Stock Level</span>
                              <strong className={`text-xs font-mono font-bold ${item.quantity <= lowStockThreshold ? "text-rose-400" : "text-emerald-400"}`}>
                                {item.quantity} units
                              </strong>
                              <p className="text-[9px] text-slate-500 font-mono mt-0.5">${item.price.toFixed(2)}/ea</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}

                {/* 2. VALUATION TAB DETAIL */}
                {selectedKpiDetail === 'VALUATION' && (
                  <>
                    <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
                      <div>
                        <h3 className="font-display font-semibold text-sm text-slate-200 flex items-center gap-1.5">
                          <DollarSign className="text-emerald-400 w-4 h-4" /> Capital Asset Valuation Ledger
                        </h3>
                        <p className="text-[10px] text-slate-500 mt-0.5">MSRP inventory valuation sorted by highest financial asset block</p>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20 font-bold">
                        Total: ${totalFinancialValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {[...items].sort((a, b) => (b.quantity * b.price) - (a.quantity * a.price)).map((item) => (
                        <div
                          key={item.id}
                          className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs hover:bg-slate-950/80 transition-all gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                              <img
                                  src={getProductImageUrl(item.barcode, item.category, item.name, item.imageUrl)}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase font-bold">
                                Asset Block
                              </span>
                              <h4 className="font-display font-medium text-slate-200 mt-1 line-clamp-1">{item.name}</h4>
                              <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                                Pricing: <span className="text-slate-400">${item.price.toFixed(2)} × {item.quantity} units</span>
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-[9px] text-slate-500 block uppercase font-mono">Asset Valuation</span>
                            <strong className="text-xs font-mono text-emerald-400 font-bold">
                              ${(item.quantity * item.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </strong>
                            <p className="text-[9px] text-slate-500 font-mono mt-0.5">Silo: {(warehouses.find(w => w.id === item.warehouseId)?.name || 'Unknown Store').split(' (')[0]}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* 3. REORDER WARN DETAIL LIST */}
                {selectedKpiDetail === 'REORDER' && (
                  <>
                    <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
                      <div>
                        <h3 className="font-display font-semibold text-sm text-slate-200 flex items-center gap-1.5">
                          <AlertTriangle className="text-rose-400 w-4 h-4" /> Low Stock Warning Reminders
                        </h3>
                        <p className="text-[10px] text-slate-500 mt-0.5">Alarms triggering for stock levels ≤ {lowStockThreshold} units</p>
                      </div>
                      <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/25">
                        {lowStockItems.length} Warnings
                      </span>
                    </div>

                    {lowStockItems.length === 0 ? (
                      <div className="py-12 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                        <span>All stock piles reside safely above reminder limit.</span>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                        {lowStockItems.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => setSelectedRestockItem(item)}
                            className="p-3 bg-slate-950/50 border border-slate-850 rounded-xl flex items-center justify-between text-xs transition-all hover:bg-slate-950/80 gap-3 cursor-pointer hover:border-rose-500/30 group"
                            title="Click to view Supplier Contact & Restock Details"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                                <img
                                  src={getProductImageUrl(item.barcode, item.category, item.name, item.imageUrl)}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 uppercase">
                                    Deficit
                                  </span>
                                  <span className="text-[9px] font-mono text-slate-500">{item.barcode}</span>
                                </div>
                                <h4 className="font-display font-medium text-slate-200 mt-1 line-clamp-1">{item.name}</h4>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                                  Warehouse: <span className="text-slate-300 font-semibold">{(warehouses.find(w => w.id === item.warehouseId)?.name || 'Unknown Store').split(' (')[0]}</span>
                                </p>
                                <span className="text-[9px] text-rose-400 font-mono mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                  <Phone className="w-2.5 h-2.5" /> Contact Supplier ({getSupplierDetails(item).leadTimeDays}d delivery)
                                </span>
                              </div>
                            </div>

                            <div className="text-right pl-3 shrink-0 space-y-1.5">
                              <div>
                                <span className="text-[9px] text-slate-500 block uppercase font-mono">Stock Level</span>
                                <strong className="text-xs font-mono text-rose-400 font-bold">{item.quantity} units</strong>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRestockSupply(item.id);
                                }}
                                className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-emerald-400 font-mono text-[9px] py-1 px-2 rounded-lg flex items-center gap-1 font-bold transition-all ml-auto"
                              >
                                <Plus className="w-3 h-3 text-emerald-400" /> Restock 50
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* 4. EXPIRY DETAIL LIST */}
                {selectedKpiDetail === 'EXPIRY' && (
                  <>
                    <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
                      <div>
                        <h3 className="font-display font-semibold text-sm text-slate-200 flex items-center gap-1.5">
                          <Calendar className="text-amber-400 w-4 h-4" /> Fresh Expiration Schedule
                        </h3>
                        <p className="text-[10px] text-slate-500 mt-0.5">Monitors shelf life expiring within {expirationWarningDays} days</p>
                      </div>
                      <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/25 font-bold">
                        {expiringItems.length} Batches Warning
                      </span>
                    </div>

                    {expiringItems.length === 0 ? (
                      <div className="py-12 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
                        <span>All perishable organic lines reside safely fresh and secure.</span>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                        {expiringItems.map((item) => {
                          const expiry = new Date(item.expirationDate!);
                          const diffDays = Math.ceil((expiry.getTime() - nowTime.getTime()) / (1000 * 3600 * 24));
                          
                          return (
                            <div key={item.id} className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl flex justify-between items-center text-xs hover:bg-slate-950/80 transition-all gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-900 border border-slate-800 shrink-0">
                                  <img
                                    src={getProductImageUrl(item.barcode, item.category, item.name, item.imageUrl)}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <span className="text-[8px] font-mono bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/25 uppercase font-bold">
                                    {item.batchNumber}
                                  </span>
                                  <h4 className="font-display font-medium text-slate-200 mt-1.5 line-clamp-1">{item.name}</h4>
                                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                                    Silo: {(warehouses.find(w => w.id === item.warehouseId)?.name || 'Unknown Store').split(' (')[0]}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right shrink-0 pl-3">
                                <span className={`text-xs font-mono font-bold block ${diffDays <= 3 ? "text-rose-400 animate-pulse font-bold" : "text-amber-400"}`}>{diffDays} days left</span>
                                <p className="text-[9px] text-slate-500 font-mono mt-0.5">Expires: {item.expirationDate}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}

              </div>

              {/* Right Column (lg:col-span-5): Algorithmic Peak Demand Matrix forecasting card */}
              <div className="lg:col-span-5 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                  <div>
                    <h3 className="font-display font-semibold text-base text-slate-150 flex items-center gap-2">
                      <TrendingUp className="text-emerald-400 w-5 h-5" /> Algorithmic Peak Demand Matrix
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Models predictive variance to calculate seasonal load increases, allowing automatic preventative logistics routing between warehouses.
                    </p>
                  </div>
                  <button
                    onClick={runAlgorithmicForecast}
                    disabled={isForecasting}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1 rounded-xl text-[11px] transition-all flex items-center gap-1.5 shrink-0 self-start sm:self-center"
                  >
                    <Sparkles className="w-3 h-3 text-slate-950" />
                    <span>{isForecasting ? "AI Computing..." : "Forecast"}</span>
                  </button>
                </div>

                {forecasts.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                    <p className="text-slate-500 text-xs font-mono">Simulating real-time pipeline telemetry...</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                    {forecasts.slice(0, 8).map((f) => {
                      const origItem = items.find(i => i.id === f.itemId);
                      const isLow = origItem ? origItem.quantity <= lowStockThreshold : false;

                      return (
                        <div
                          key={f.itemId}
                          className={`p-3 rounded-xl border ${
                            f.urgency === 'CRITICAL' || isLow
                              ? 'bg-rose-500/5 border-rose-500/20 text-rose-200'
                              : f.urgency === 'HIGH'
                              ? 'bg-amber-500/5 border-amber-500/20 text-amber-200'
                              : 'bg-slate-950/40 border-slate-850 text-slate-300'
                          }`}
                        >
                          <div className="flex gap-3 items-start mb-2">
                            {/* Product Thumbnail */}
                            {origItem && (
                              <div className="w-10 h-10 rounded bg-slate-900 border border-slate-800 shrink-0 overflow-hidden">
                                <img
                                  src={getProductImageUrl(origItem.barcode, origItem.category, origItem.name, origItem.imageUrl)}
                                  alt={f.itemName}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display font-medium text-xs text-slate-250 line-clamp-1">{f.itemName}</h4>
                              <div className="flex justify-between items-center mt-1">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-mono border ${
                                  f.urgency === 'CRITICAL' || isLow
                                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
                                    : f.urgency === 'HIGH'
                                    ? 'bg-amber-500/20 border-amber-500/30 text-amber-400'
                                    : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                }`}>
                                  {isLow ? 'CRITICAL DEFICIT' : f.urgency}
                                </span>
                                <span className="text-[9px] font-mono text-slate-500">
                                  Var: +{Math.round(f.historicalVariance * 100)}%
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 my-2 text-center py-1.5 bg-slate-950/50 rounded-lg border border-slate-850">
                            <div>
                              <span className="text-[8px] font-mono text-slate-500 block">CURRENT</span>
                              <span className="text-xs font-mono font-bold text-slate-300">{f.currentStock}</span>
                            </div>
                            <div>
                              <span className="text-[8px] font-mono text-slate-500 block">DEMAND PEAK</span>
                              <span className="text-xs font-mono font-bold text-emerald-400">+{f.predictedDemand}</span>
                            </div>
                          </div>

                          {isLow && origItem ? (
                            <button
                              type="button"
                              onClick={() => executePreemptiveRoute(f.itemId, origItem.barcode, origItem.warehouseId)}
                              className="w-full mt-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-emerald-400 font-mono text-[9px] py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition-all"
                            >
                              <ArrowRightLeft className="w-3 h-3 text-emerald-400" /> Dispatch Preemptive Router
                            </button>
                          ) : (
                            <p className="text-[8px] text-slate-500 mt-2 font-mono text-center">
                              ✓ Node balanced. Low routing priority.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: 3D Stacking Silos */}
        {activeTab === '3D_STACK' && (
          <ThreeDStackingView
            items={items}
            warehouses={warehouses}
            selectedWarehouseId={selectedWarehouseId}
            onSelectWarehouse={setSelectedWarehouseId}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            selectedItemId={selectedItemId}
            lowStockThreshold={lowStockThreshold}
          />
        )}

        {/* TAB 3: Register & Barcode Scanner Node */}
        {activeTab === 'SCANNER' && (
          <ScannerTerminal
            warehouses={warehouses}
            items={items}
            onAddOrUpdateItem={handleReceiveItem}
            onDeductStock={handleDeductStock}
            selectedWarehouseId={selectedWarehouseId}
          />
        )}

        {/* TAB 4: Stock Movements Ledger */}
        {activeTab === 'LEDGER' && (
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 className="font-display font-semibold text-lg text-slate-100 flex items-center gap-2">
                  <ArrowRightLeft className="text-emerald-400 w-5 h-5" /> Audited Stock Movements Ledger
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Chronological audit records detailing receives, checkouts, and automatic load balancing operations.
                </p>
              </div>
              <div className="flex gap-2">
                <span className="text-[10px] font-mono bg-slate-950 text-slate-400 px-3 py-2 rounded-xl border border-slate-850 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Total Logs: {movements.length}
                </span>
              </div>
            </div>

            {movements.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs font-mono">
                No recorded transaction. Use the Barcode Scanner tab to check-in or sell stock.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 font-mono text-[10px] uppercase">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Barcode SKU</th>
                      <th className="py-3 px-4">Product Name</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Qty Flow</th>
                      <th className="py-3 px-4">Warehouse Nodes</th>
                      <th className="py-3 px-4">Credential Operator</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.map((move) => {
                      const fromWh = warehouses.find(w => w.id === move.fromWarehouseId);
                      const toWh = warehouses.find(w => w.id === move.toWarehouseId);

                      return (
                        <tr key={move.id} className="border-b border-slate-900 hover:bg-slate-900/20 transition-all font-mono">
                          <td className="py-3 px-4 text-slate-400 flex items-center gap-1 text-[11px]">
                            <Clock className="w-3.5 h-3.5 text-slate-600" />
                            {new Date(move.timestamp).toLocaleTimeString()} {new Date(move.timestamp).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-emerald-500 text-[11px]">{move.barcode}</td>
                          <td className="py-3 px-4 text-slate-200 max-w-[200px] truncate">{move.itemName}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              move.type === 'RECEIVE'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                : move.type === 'SALE'
                                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                                : 'bg-sky-500/15 text-sky-400 border border-sky-500/20'
                            }`}>
                              {move.type}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-100">
                            {move.type === 'RECEIVE' ? `+${move.quantity}` : `-${move.quantity}`}
                          </td>
                          <td className="py-3 px-4 text-[10px] text-slate-400">
                            {move.type === 'ROUTE' ? (
                              <span>{fromWh?.name.split(' ')[0]} → {toWh?.name.split(' ')[0]}</span>
                            ) : move.type === 'RECEIVE' ? (
                              <span>→ {toWh?.name.split(' ')[0]}</span>
                            ) : (
                              <span>{fromWh?.name.split(' ')[0]} → Retail Shelf</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-[11px] text-slate-500">{move.operator}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* GORGEOUS DYNAMIC SUPPLIER CONTACT & RESTOCK MODAL */}
      {selectedRestockItem && (() => {
        const supplier = getSupplierDetails(selectedRestockItem);
        const emailBody = `Hi ${supplier.representative.split(' (')[0]},\n\nWe need to place an order for 50 units of "${selectedRestockItem.name}" (SKU Barcode: ${selectedRestockItem.barcode}).\n\nPlease process this restock order to be shipped to our warehouse node:\n"${warehouses.find(w => w.id === selectedRestockItem.warehouseId)?.name || 'Central Hub'}".\n\nEstimated delivery lead time: ${supplier.leadTimeDays} days.\n\nBest regards,\n${myStoreName} Procurement`;

        const handleCopyEmail = () => {
          navigator.clipboard.writeText(emailBody);
          setCopiedStatus(true);
          setTimeout(() => setCopiedStatus(false), 2000);
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
              {/* Top Banner Accent */}
              <div className="h-1.5 bg-rose-500 w-full" />
              
              {/* Modal Scrollable Container */}
              <div className="p-6 overflow-y-auto space-y-4">
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded border border-rose-500/20 uppercase font-bold tracking-wider">
                      ⚠️ Low Stock Supplier Protocol
                    </span>
                    <h3 className="font-display font-semibold text-base text-slate-100 mt-2">
                      Supplier Reorder Sheet
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedRestockItem(null)}
                    className="text-xs font-mono text-slate-500 hover:text-slate-200 bg-slate-950 px-2 py-1 rounded border border-slate-850 hover:border-slate-800 transition-colors cursor-pointer"
                  >
                    Esc Close
                  </button>
                </div>

                {/* Product Breakdown Grid */}
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-850 flex gap-4 items-center">
                  <div className="w-16 h-16 bg-slate-900 rounded-lg overflow-hidden border border-slate-800 shrink-0">
                    <img
                      src={getProductImageUrl(selectedRestockItem.barcode, selectedRestockItem.category, selectedRestockItem.name, selectedRestockItem.imageUrl)}
                      alt={selectedRestockItem.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-mono text-slate-500">{selectedRestockItem.barcode}</span>
                      <span className="text-[9px] font-mono text-rose-400 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded">
                        Qty: {selectedRestockItem.quantity} / {lowStockThreshold}
                      </span>
                    </div>
                    <h4 className="font-display font-semibold text-sm text-slate-200 truncate mt-1">{selectedRestockItem.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Warehouse Node: <span className="text-slate-200">{warehouses.find(w => w.id === selectedRestockItem.warehouseId)?.name}</span>
                    </p>
                  </div>
                </div>

                {/* Supplier Contact Details Card */}
                <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-slate-900 pb-2">
                    <User className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-display font-semibold text-slate-200">Registered Contact Representative</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-500 block uppercase">Supplier Company</span>
                      <span className="text-slate-300 font-bold block truncate">{supplier.company}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-slate-500 block uppercase">Authorized Agent</span>
                      <span className="text-slate-300 font-semibold block truncate">{supplier.representative}</span>
                    </div>

                    <div className="space-y-1 sm:col-span-2 pt-1.5 border-t border-slate-900">
                      <span className="text-[9px] text-slate-500 block uppercase">Email Address</span>
                      <div className="flex items-center gap-1.5 text-slate-300 select-all truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{supplier.email}</span>
                      </div>
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <span className="text-[9px] text-slate-500 block uppercase">Telephone Hotlines</span>
                      <div className="flex items-center gap-1.5 text-slate-300 select-all">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span>{supplier.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Logistics Lead Time Alarm */}
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs font-mono">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Estimated Shipping Lead Time:</span>
                  </div>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 shrink-0">
                    {supplier.leadTimeDays} {supplier.leadTimeDays === 1 ? 'day' : 'days'}
                  </span>
                </div>

                {/* Automated Dispatch Email Template */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Pre-Formatted Email Template</span>
                    <button
                      onClick={handleCopyEmail}
                      className="text-[9px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedStatus ? "Copied!" : "Copy Template"}
                    </button>
                  </div>
                  <pre className="text-[10px] bg-slate-950 font-mono text-slate-400 p-3 rounded-lg border border-slate-900 overflow-x-auto max-h-[110px] select-all whitespace-pre-wrap leading-normal">
                    {emailBody}
                  </pre>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      handleRestockSupply(selectedRestockItem.id);
                      setSelectedRestockItem(null);
                    }}
                    className={`py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${activeScheme.brandBg} text-slate-950 hover:opacity-90`}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Place Order (+50)
                  </button>
                  <button
                    onClick={() => setSelectedRestockItem(null)}
                    className="py-2 rounded-xl text-xs font-mono font-bold bg-slate-950 border border-slate-800 text-slate-400 hover:bg-slate-900 transition-all cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>

              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
