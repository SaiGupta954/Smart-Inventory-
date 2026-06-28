import React from "react";
import { InventoryItem, Warehouse } from "../types";
import { Box, Layers, MapPin, Shield, AlertTriangle, DollarSign, Barcode, Calendar, Phone, Mail, User, Clock } from "lucide-react";
import { getProductImageUrl } from "../utils/productImages";
import { getSupplierDetails } from "../utils/supplierLookup";

interface ThreeDStackingViewProps {
  items: InventoryItem[];
  warehouses: Warehouse[];
  selectedWarehouseId: string;
  onSelectWarehouse: (id: string) => void;
  onSelectItem: (item: InventoryItem) => void;
  selectedItemId: string | null;
  lowStockThreshold?: number;
}

export default function ThreeDStackingView({
  items,
  warehouses,
  selectedWarehouseId,
  onSelectWarehouse,
  onSelectItem,
  selectedItemId,
  lowStockThreshold = 20,
}: ThreeDStackingViewProps) {
  const selectedWarehouse = warehouses.find((w) => w.id === selectedWarehouseId);
  const warehouseItems = items.filter((item) => item.warehouseId === selectedWarehouseId);
  const selectedItem = items.find((i) => i.id === selectedItemId);

  // Calculates total stock and capacity usage
  const totalStock = warehouseItems.reduce((acc, item) => acc + item.quantity, 0);
  const capacityPct = selectedWarehouse ? Math.min(100, Math.round((totalStock / selectedWarehouse.capacity) * 100)) : 0;

  // Helper to render an isometric 3D box stack
  // quantity: number of boxes to draw (capped to max 6 for visual neatness, with a "+X" indicator)
  const render3DStack = (quantity: number, category: string) => {
    // Determine color scheme based on category
    let primaryColor = "bg-emerald-500";
    let topColor = "bg-emerald-400";
    let sideColor = "bg-emerald-600";
    
    if (category === "Electronics") {
      primaryColor = "bg-sky-500";
      topColor = "bg-sky-400";
      sideColor = "bg-sky-600";
    } else if (category === "Groceries") {
      primaryColor = "bg-amber-500";
      topColor = "bg-amber-400";
      sideColor = "bg-amber-600";
    } else if (category === "Stationery") {
      primaryColor = "bg-purple-500";
      topColor = "bg-purple-400";
      sideColor = "bg-purple-600";
    } else if (category === "Hardware") {
      primaryColor = "bg-rose-500";
      topColor = "bg-rose-400";
      sideColor = "bg-rose-600";
    }

    // Determine how many boxes to visually draw (e.g., 1 box per 10 items, min 1 if quantity > 0)
    const boxCount = quantity === 0 ? 0 : Math.min(6, Math.max(1, Math.ceil(quantity / 12)));
    const extraCount = quantity > 60 ? quantity - 60 : 0;

    return (
      <div className="relative w-28 h-40 flex flex-col justify-end items-center perspective-container">
        {quantity === 0 ? (
          <div className="text-gray-500 text-xs font-mono mb-4 text-center border border-dashed border-gray-700 rounded p-2 bg-slate-900/40">
            Empty Stack
          </div>
        ) : (
          <div className="relative w-16 h-full flex flex-col-reverse justify-start items-center">
            {Array.from({ length: boxCount }).map((_, idx) => {
              // Staggered translate offset for 3D stacking effect
              const offsetBottom = idx * 18; // offset upwards
              return (
                <div
                  key={idx}
                  className="absolute w-14 h-14 transition-all duration-300 hover:scale-105"
                  style={{
                    bottom: `${offsetBottom}px`,
                    transform: "rotateX(55deg) rotateZ(-45deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* 3D Box Faces */}
                  {/* Top Face */}
                  <div className={`absolute top-0 left-0 w-full h-full ${topColor} rounded-sm shadow-sm opacity-90 border border-white/10`}
                       style={{ transform: "translateZ(14px)" }} />
                  {/* Left Face */}
                  <div className={`absolute bottom-0 left-0 w-full h-3.5 ${sideColor} origin-bottom`}
                       style={{ transform: "rotateX(-90deg) translateY(0px)" }} />
                  {/* Right Face */}
                  <div className={`absolute top-0 right-0 w-3.5 h-full ${primaryColor} origin-right`}
                       style={{ transform: "rotateY(90deg) translateX(0px)" }} />
                </div>
              );
            })}
            
            {/* Visual overlay for extra counts */}
            {extraCount > 0 && (
              <div 
                className="absolute z-10 -top-2 left-1/2 transform -translate-x-1/2 px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-900 text-emerald-400 font-bold border border-emerald-500/30 shadow-lg shadow-emerald-950"
                style={{ transform: `translateY(-${boxCount * 14}px)` }}
              >
                +{extraCount} items
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar: Warehouse Locations list & Capacity indicators */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-5 shadow-2xl">
          <div className="flex items-center gap-3 mb-4">
            <Layers className="text-emerald-400 w-5 h-5" />
            <h3 className="font-display font-semibold text-lg text-slate-100">Warehouse Nodes</h3>
          </div>
          <p className="text-xs text-slate-400 mb-5 leading-relaxed">
            Select a physical node. The local 3D stacking algorithm compiles stock heights to optimize spatial usage without visual hardware sensors.
          </p>

          <div className="space-y-3">
            {warehouses.map((wh) => {
              const whItems = items.filter((i) => i.warehouseId === wh.id);
              const whStock = whItems.reduce((acc, i) => acc + i.quantity, 0);
              const whCapacityPct = Math.min(100, Math.round((whStock / wh.capacity) * 100));
              const isSelected = selectedWarehouseId === wh.id;

              return (
                <button
                  key={wh.id}
                  onClick={() => onSelectWarehouse(wh.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-300 ${
                    isSelected
                      ? "bg-slate-800/80 border-emerald-500/50 shadow-lg shadow-emerald-950/20"
                      : "bg-slate-950/40 border-slate-800 hover:bg-slate-900/50 hover:border-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-display font-medium text-sm text-slate-200">{wh.name}</h4>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                        <MapPin className="w-3 h-3 text-slate-400" /> {wh.location}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-300">
                      {whStock} <span className="text-[10px] text-slate-500">/ {wh.capacity}</span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        whCapacityPct > 90
                          ? "bg-rose-500"
                          : whCapacityPct > 70
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                      style={{ width: `${whCapacityPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                      <Shield className="w-3 h-3 text-emerald-500/70" /> Secured Node
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{whCapacityPct}% Capacity</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Warehouse Node Stats card */}
        {selectedWarehouse && (
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <h4 className="font-display font-medium text-xs text-slate-400 uppercase tracking-widest mb-3">
              Node Parameters ({selectedWarehouse.name})
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900/50 border border-slate-800/60 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-mono">Silo Capacity</span>
                <p className="text-lg font-mono font-bold text-slate-200 mt-1">{selectedWarehouse.capacity}</p>
              </div>
              <div className="bg-slate-900/50 border border-slate-800/60 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-500 uppercase font-mono">Unique SKUs</span>
                <p className="text-lg font-mono font-bold text-slate-200 mt-1">{warehouseItems.length}</p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-900/30 border border-slate-800/40 rounded-xl flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${capacityPct > 85 ? "bg-rose-500" : "bg-emerald-500"} animate-pulse shrink-0`} />
              <div className="text-xs">
                <p className="text-slate-300 font-medium">Auto-Stacking Active</p>
                <p className="text-[10px] text-slate-500">Real-time shelf balancing metrics calculated locally.</p>
              </div>
            </div>
          </div>
        )}

        {/* Selected Product Visualizer Card with AI Photo */}
        {selectedItem ? (
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 animate-fade-in space-y-0">
            {/* Header / Banner Image */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
              <img
                src={getProductImageUrl(selectedItem.barcode, selectedItem.category, selectedItem.name, selectedItem.imageUrl)}
                alt={selectedItem.name}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-slate-900/80 backdrop-blur-md text-slate-300 border border-slate-800/60 uppercase">
                  {selectedItem.category}
                </span>
                <span className="text-[9px] font-mono text-slate-400 bg-slate-950/80 px-2 py-1 rounded-md border border-slate-850">
                  {selectedItem.batchNumber}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <h4 className="font-display font-semibold text-sm text-slate-100">{selectedItem.name}</h4>
                <p className="text-[10px] font-mono text-slate-500 mt-1 flex items-center gap-1">
                  <Barcode className="w-3.5 h-3.5 text-slate-400" /> {selectedItem.barcode}
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed italic">
                "{selectedItem.description || 'No supplementary description logged for this item.'}"
              </p>

              <div className="grid grid-cols-2 gap-3 border-t border-b border-slate-850 py-3 font-mono">
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block">Retail MSRP</span>
                  <span className="text-xs font-bold text-emerald-400">${selectedItem.price.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 uppercase block">Wholesale Cost</span>
                  <span className="text-xs font-medium text-slate-300">${selectedItem.costPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-[10px] text-slate-400 uppercase">Stock Density</span>
                  <span className={`font-mono font-bold ${selectedItem.quantity <= selectedItem.reorderThreshold ? 'text-rose-400' : 'text-slate-200'}`}>
                    {selectedItem.quantity} units
                  </span>
                </div>

                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      selectedItem.quantity <= selectedItem.reorderThreshold
                        ? "bg-rose-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(100, (selectedItem.quantity / 120) * 100)}%` }}
                  />
                </div>

                <div className="flex justify-between text-[8px] font-mono text-slate-500">
                  <span>Reorder threshold: {selectedItem.reorderThreshold}</span>
                  {selectedItem.expirationDate && (
                    <span className="text-amber-500 flex items-center gap-0.5">
                      <Calendar className="w-2.5 h-2.5" /> Expires: {selectedItem.expirationDate}
                    </span>
                  )}
                </div>

                {/* Dynamic Supplier Contact Block for Low Stock */}
                {selectedItem.quantity <= lowStockThreshold && (() => {
                  const supplier = getSupplierDetails(selectedItem);
                  return (
                    <div className="mt-3.5 bg-rose-500/5 border border-rose-500/20 rounded-xl p-3 space-y-2 animate-fade-in">
                      <div className="flex items-center gap-1.5 text-rose-400 font-display font-semibold text-[10px] uppercase tracking-wider">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse" /> Urgent: Restock Required
                      </div>
                      
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        Stock level has dropped below safety margin ({lowStockThreshold}). Please initiate reorder.
                      </p>

                      <div className="space-y-1 text-[10px] font-mono text-slate-300 bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                        <div className="flex items-center gap-1.5 truncate">
                          <User className="w-3 h-3 text-rose-400 shrink-0" />
                          <span>Rep: <strong className="text-slate-200">{supplier.representative}</strong></span>
                        </div>
                        <div className="text-[9px] text-slate-500 pl-4 truncate">{supplier.company}</div>
                        
                        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-900 mt-1">
                          <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="text-slate-300 select-all truncate">{supplier.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="text-slate-300 select-all">{supplier.phone}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 bg-emerald-500/10 p-1.5 rounded-lg border border-emerald-500/10 justify-center">
                        <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>Estimated Delivery: <strong>In {supplier.leadTimeDays} {supplier.leadTimeDays === 1 ? 'day' : 'days'}</strong></span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-slate-800 rounded-2xl p-6 text-center text-slate-500 bg-slate-950/20">
            <Box className="w-8 h-8 text-slate-700 mx-auto mb-2" />
            <p className="text-xs">No active SKU selection</p>
            <p className="text-[10px] text-slate-600 mt-1">Select any pile in the 3D visual stack on the right to load photographic mockup and specifications.</p>
          </div>
        )}
      </div>

      {/* Main Panel: Interactive 3D Stack shelf grid */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-display font-semibold text-lg text-slate-100">
                {selectedWarehouse?.name} — 3D Visual Stack
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Hover to highlight spatial depth. Box stacks compile mathematically: 1 block = 12 items.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-sky-500 inline-block" />
                <span className="text-slate-400 text-[10px]">Electronics</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-purple-500 inline-block" />
                <span className="text-slate-400 text-[10px]">Stationery</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block" />
                <span className="text-slate-400 text-[10px]">Groceries</span>
              </div>
            </div>
          </div>

          {warehouseItems.length === 0 ? (
            <div className="text-center py-16 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-950/20">
              <Box className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 font-medium">No inventory stored in this location.</p>
              <p className="text-xs text-slate-500 mt-1">Scan items in the Scanner tab to receive stocks here!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {warehouseItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                const isLowStock = item.quantity <= item.reorderThreshold;

                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className={`cursor-pointer group flex flex-col justify-between p-4 rounded-xl border transition-all duration-300 relative overflow-hidden ${
                      isSelected
                        ? "bg-slate-800/40 border-emerald-500/40 shadow-xl shadow-emerald-950/10"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40"
                    }`}
                  >
                    {/* Low Stock Indicator Ribbon */}
                    {isLowStock && (
                      <div className="absolute top-0 right-0 bg-rose-500/20 text-rose-400 text-[8px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-bl border-l border-b border-rose-500/30 flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5 text-rose-400" /> REORDER
                      </div>
                    )}

                    <div className="flex justify-between items-start gap-3">
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-slate-900 text-slate-400 border border-slate-800">
                          {item.category}
                        </span>
                        <h4 className="font-display font-medium text-sm text-slate-200 group-hover:text-white transition-colors pt-1 line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono">SKU: {item.barcode}</p>
                      </div>
                    </div>

                    {/* Stacking illustration & Quantity parameters */}
                    <div className="flex justify-between items-end mt-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-slate-500">Stock Pile</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className={`text-xl font-mono font-bold ${isLowStock ? "text-rose-400" : "text-slate-100"}`}>
                            {item.quantity}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">units</span>
                        </div>
                        <div className="text-[9px] font-mono text-slate-400">
                          Min limit: {item.reorderThreshold}
                        </div>
                      </div>

                      {/* Render 3D Stacking Visual representation */}
                      {render3DStack(item.quantity, item.category)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
