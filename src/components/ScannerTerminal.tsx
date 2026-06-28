import React, { useState } from "react";
import { ProductDetails, Warehouse, InventoryItem, StockMovement } from "../types";
import { Barcode, ArrowUpRight, ArrowDownRight, RefreshCw, Layers, ShieldCheck, Check, Sparkles, Database, Upload, Image as ImageIcon, Trash2, HelpCircle, Eye } from "lucide-react";
import { getProductImageUrl } from "../utils/productImages";

interface ScannerTerminalProps {
  warehouses: Warehouse[];
  items: InventoryItem[];
  onAddOrUpdateItem: (itemData: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
  onDeductStock: (barcode: string, quantity: number, warehouseId: string, operator: string) => { success: boolean; error?: string };
  selectedWarehouseId: string;
}

export default function ScannerTerminal({
  warehouses,
  items,
  onAddOrUpdateItem,
  onDeductStock,
  selectedWarehouseId
}: ScannerTerminalProps) {
  // Get unique barcode chips dynamically from loaded store inventory items
  const activeChips = Array.from(new Map(items.map(item => [item.barcode, item])).values())
    .slice(0, 6)
    .map(item => ({
      code: item.barcode,
      name: item.name.split(' (')[0], // Clean up long titles for button size
      cat: item.category
    }));

  const chipsToRender = activeChips.length > 0 ? activeChips : [
    { code: "194253384210", name: "MacBook Pro 14\"", cat: "Electronics" },
    { code: "195949012354", name: "Sony WH-1000XM5", cat: "Electronics" },
    { code: "021130074521", name: "Organic Almond Milk", cat: "Groceries" },
    { code: "302638441012", name: "BILLY Bookcase", cat: "Furniture" },
    { code: "039123456112", name: "Husky Torque Wrench", cat: "Hardware" }
  ];

  // Setup Scanner terminal states
  const [barcode, setBarcode] = useState("");
  const [scanMode, setScanMode] = useState<'RECEIVE' | 'SELL'>('RECEIVE');
  const [quantity, setQuantity] = useState<number>(10);
  const [selectedWhId, setSelectedWhId] = useState<string>(selectedWarehouseId || "wh-a");
  const [operator, setOperator] = useState("Store Manager Node");
  const [isScanning, setIsScanning] = useState(false);
  const [aiAutoFillActive, setAiAutoFillActive] = useState(false);
  
  // Scanned / Lookup Result States
  const [scannedProduct, setScannedProduct] = useState<ProductDetails | null>(null);
  const [scanDataSource, setScanDataSource] = useState<string>("");
  const [expirationDate, setExpirationDate] = useState<string>("");
  const [reorderPoint, setReorderPoint] = useState<number>(15);
  const [scanStatusMsg, setScanStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Image Upload and AI-clarity enhancement states
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [aiEnhancedImageUrl, setAiEnhancedImageUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processImageFile(files[0]);
    }
  };

  const processImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setScanStatusMsg({ type: 'error', text: 'Please upload a valid image file.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64String = event.target?.result as string;
      setUploadedImage(base64String);
      setAiEnhancedImageUrl(null);
      
      // Automatically trigger visual reconstruction
      await handleEnhanceImageWithAI(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleEnhanceImageWithAI = async (imgBase64: string) => {
    setIsAnalyzingImage(true);
    setScanStatusMsg({ type: 'info', text: 'Analyzing image clarity and reconstructing product details with Gemini AI...' });
    try {
      const res = await fetch("/api/analyze-product-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imgBase64 })
      });
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      if (data.success) {
        setAiEnhancedImageUrl(data.details.enhancedImageUrl);
        setScannedProduct({
          name: data.details.name,
          category: data.details.category,
          price: data.details.price,
          costPrice: data.details.costPrice,
          description: data.details.description
        });
        setScanDataSource("Gemini AI Image Analysis");
        
        // Generate a clean barcode if not exists
        if (!barcode.trim()) {
          const generatedBarcode = "IMG-" + Math.floor(1000000000 + Math.random() * 9000000000).toString();
          setBarcode(generatedBarcode);
        }
        
        setScanStatusMsg({
          type: 'success',
          text: 'AI Clarity Enhancement complete! Blurry image resolved into high-clarity specifications.'
        });
        playBeep('success');
      } else {
        setScanStatusMsg({ type: 'error', text: 'AI analysis failed to identify product.' });
        playBeep('error');
      }
    } catch (err) {
      console.error(err);
      setScanStatusMsg({ type: 'error', text: 'Visual server connection timeout. Using native photo.' });
      playBeep('error');
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  const handleClearImage = () => {
    setUploadedImage(null);
    setAiEnhancedImageUrl(null);
  };

  // Play a beautiful synthetic scanner sound (satisfying UI experience)
  const playBeep = (type: 'success' | 'error') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, audioCtx.currentTime); // High pitched beep
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.08); // Short beep
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, audioCtx.currentTime); // Buzz
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.25);
      }
    } catch (e) {
      console.log("Audio Context blocked or not supported yet.");
    }
  };

  // Perform full scanned workflow: Auto-fill fields by invoking server API
  const handlePerformScanLookup = async (manualBarcode?: string) => {
    const targetBarcode = manualBarcode || barcode;
    if (!targetBarcode.trim()) {
      setScanStatusMsg({ type: 'error', text: 'Please enter a valid barcode SKU.' });
      return;
    }

    setIsScanning(true);
    setScanStatusMsg({ type: 'info', text: 'Initializing localized Laser-Scanner...' });
    setScannedProduct(null);

    // Simulate scanning beam animation delay
    setTimeout(async () => {
      try {
        const response = await fetch("/api/scan-barcode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            barcode: targetBarcode,
            categoryPreference: scanMode === 'RECEIVE' ? 'Stationery' : undefined
          })
        });

        if (!response.ok) throw new Error("Database server unreachable");
        
        const data = await response.json();
        
        playBeep('success');
        setScannedProduct(data.details);
        setScanDataSource(data.source);
        setIsScanning(false);
        setScanStatusMsg({ 
          type: 'success', 
          text: `Barcode SKU recognized! Auto-filled details from ${data.source}.` 
        });

        // Set realistic reorder point & expiration based on categories
        if (data.details.category === 'Groceries') {
          // Auto-set standard expiry in 30 days
          const futureDate = new Date();
          futureDate.setDate(futureDate.getDate() + 30);
          setExpirationDate(futureDate.toISOString().split('T')[0]);
          setReorderPoint(20);
        } else {
          setExpirationDate("");
          setReorderPoint(15);
        }

      } catch (err) {
        setIsScanning(false);
        playBeep('error');
        setScanStatusMsg({ type: 'error', text: 'Local retail integration error.' });
      }
    }, 1200);
  };

  // Commit scanned details into database
  const handleCommitStockUpdate = () => {
    if (!scannedProduct) {
      setScanStatusMsg({ type: 'error', text: 'No scanned product loaded.' });
      return;
    }

    if (quantity <= 0) {
      setScanStatusMsg({ type: 'error', text: 'Quantity must be positive.' });
      return;
    }

    const cleanBarcode = barcode.trim();

    if (scanMode === 'RECEIVE') {
      // Create/Receive item
      onAddOrUpdateItem({
        barcode: cleanBarcode,
        name: scannedProduct.name,
        category: scannedProduct.category,
        quantity: quantity,
        price: scannedProduct.price,
        costPrice: scannedProduct.costPrice,
        warehouseId: selectedWhId,
        reorderThreshold: reorderPoint,
        expirationDate: expirationDate || null,
        batchNumber: `BATCH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        imageUrl: aiEnhancedImageUrl || uploadedImage || undefined,
        description: scannedProduct.description,
      });
      
      setScanStatusMsg({
        type: 'success',
        text: `Successfully received +${quantity} units of "${scannedProduct.name}" into ${warehouses.find(w => w.id === selectedWhId)?.name}.`
      });

    } else {
      // Sell/Deduct item
      const result = onDeductStock(cleanBarcode, quantity, selectedWhId, operator);
      
      if (result.success) {
        setScanStatusMsg({
          type: 'success',
          text: `Deducted -${quantity} units from store stock. Pricing synchronized accurately!`
        });
      } else {
        playBeep('error');
        setScanStatusMsg({
          type: 'error',
          text: result.error || 'Deduction failed. Insufficient stock levels.'
        });
      }
    }

    // Reset scanner state after successful commit
    setScannedProduct(null);
    setBarcode("");
    setUploadedImage(null);
    setAiEnhancedImageUrl(null);
  };

  const selectBarcodeSample = (code: string) => {
    setBarcode(code);
    handlePerformScanLookup(code);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT: Simulated Scanner Lens Component */}
      <div className="lg:col-span-5 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-semibold text-lg text-slate-100 flex items-center gap-2">
              <Barcode className="text-emerald-400 w-5 h-5" /> Laser Scan Terminal
            </h3>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
              scanMode === 'RECEIVE' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}>
              Mode: {scanMode}
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Integrates with local retail database for pricing lookup. Real-time Gemini auto-fill categorizes incoming products instantly.
          </p>

          {/* Holographic camera lens scanner area */}
          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex flex-col justify-center items-center shadow-inner">
            {/* Holographic matrix background */}
            <div className="absolute inset-0 bg-radial-gradient from-slate-900 via-slate-950 to-black opacity-80" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.3)_1px,transparent_1px)] bg-[size:10px_10px] opacity-20" />

            {/* Simulated green camera lens view overlay with target */}
            <div className="absolute inset-8 border border-dashed border-slate-800/80 rounded flex justify-center items-center">
              <div className="w-12 h-12 border-2 border-emerald-500/40 rounded-full flex justify-center items-center">
                <div className={`w-3.5 h-3.5 rounded-full ${isScanning ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'} transition-colors`} />
              </div>
            </div>

            {/* Scanning Moving laser line */}
            {isScanning && (
              <div className="absolute left-0 right-0 h-0.5 bg-rose-500/80 shadow-[0_0_12px_rgba(239,68,68,0.8)] animate-laser" />
            )}

            <div className="z-10 text-center space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">
                {isScanning ? "READING SKU CHIPS..." : "READY TO EMULATE SCAN"}
              </span>
              <p className="text-xs font-mono text-slate-400">
                {barcode ? `SKU: ${barcode}` : "Aim simulated laser or select SKU below"}
              </p>
            </div>
          </div>

          {/* Quick-select common barcode templates for fast evaluation */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
              Pre-Seeded Barcode Chips (Click to Scan)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {chipsToRender.map((chip) => (
                <button
                  key={chip.code}
                  onClick={() => selectBarcodeSample(chip.code)}
                  className="bg-slate-950/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg p-2.5 text-left transition-all text-xs animate-fade-in"
                >
                  <p className="font-medium text-slate-300 line-clamp-1">{chip.name}</p>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-[9px] text-emerald-500 font-mono">{chip.code}</span>
                    <span className="text-[8px] bg-slate-900 text-slate-400 px-1 rounded font-mono">
                      {chip.cat}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scan node status block */}
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Local Database Endpoint: Active</span>
          </div>
        </div>
      </div>

      {/* RIGHT: Operational Entry form (Autofilled via scan lookup) */}
      <div className="lg:col-span-7 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col justify-between">
        <div className="space-y-5">
          <div className="border-b border-slate-800/80 pb-3">
            <h4 className="font-display font-medium text-slate-200">Terminal Dispatch Node</h4>
            <p className="text-xs text-slate-500">Configure receiving parameters or sell-off quantities.</p>
          </div>

          {/* Status Message Display */}
          {scanStatusMsg && (
            <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              scanStatusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : scanStatusMsg.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                : 'bg-slate-800/40 border-slate-700 text-slate-300'
            }`}>
              <div className="font-semibold">{scanStatusMsg.type.toUpperCase()}:</div>
              <div>{scanStatusMsg.text}</div>
            </div>
          )}

          {/* Operational Parameters Input Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Toggle Modes */}
            <div className="col-span-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1.5">Operation Mode</span>
              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => { setScanMode('RECEIVE'); setScannedProduct(null); }}
                  className={`py-2 rounded-lg font-medium text-xs flex justify-center items-center gap-2 transition-all ${
                    scanMode === 'RECEIVE'
                      ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" /> Receive from Dealers
                </button>
                <button
                  type="button"
                  onClick={() => { setScanMode('SELL'); setScannedProduct(null); }}
                  className={`py-2 rounded-lg font-medium text-xs flex justify-center items-center gap-2 transition-all ${
                    scanMode === 'SELL'
                      ? 'bg-rose-500 text-slate-950 shadow-md font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                  }`}
                >
                  <ArrowDownRight className="w-4 h-4" /> Sell via Register
                </button>
              </div>
            </div>

            {/* Manual Barcode Input */}
            <div>
              <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Barcode SKU Code</label>
              <div className="relative">
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="e.g. 081234567890"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-3 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-slate-700"
                />
                <button
                  type="button"
                  disabled={isScanning || !barcode}
                  onClick={() => handlePerformScanLookup()}
                  className="absolute right-2 top-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded text-[10px] font-mono flex items-center gap-1 transition-all"
                >
                  <RefreshCw className={`w-3 h-3 ${isScanning ? 'animate-spin' : ''}`} /> Scan
                </button>
              </div>
            </div>

            {/* Quantity Input */}
            <div>
              <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Stock Amount</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-3 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-slate-700"
              />
            </div>

            {/* Target Warehouse Node */}
            <div>
              <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Warehouse Node Target</label>
              <select
                value={selectedWhId}
                onChange={(e) => setSelectedWhId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-3 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-slate-700"
              >
                {warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>

            {/* Operator Credentials */}
            <div>
              <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Operator Credentials</label>
              <input
                type="text"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-400 px-3 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-slate-700"
              />
            </div>
          </div>

          {/* OPTIONAL IMAGE UPLOAD FOR RECEIVE MODE (WITH AI CLARITY RECONSTRUCTION) */}
          {scanMode === 'RECEIVE' && (
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  Optional Product Image Ingest
                </span>
                {uploadedImage && (
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="text-rose-400 hover:text-rose-300 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear Photo
                  </button>
                )}
              </div>

              {!uploadedImage ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('product-image-file-input')?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
                  }`}
                >
                  <input
                    type="file"
                    id="product-image-file-input"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        processImageFile(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />
                  <Upload className="w-6 h-6 mx-auto mb-2 text-slate-500" />
                  <p className="text-xs text-slate-300 font-medium">Drag & Drop Product Image</p>
                  <p className="text-[10px] text-slate-500 mt-1">or click to browse local files</p>
                  <div className="mt-2.5 bg-slate-900 border border-slate-800 rounded-lg p-1.5 px-2 max-w-[280px] mx-auto text-[9px] text-slate-400 flex items-center gap-1.5 justify-center">
                    <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>Blurry/low-clarity? AI auto-reconstructs item!</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 animate-fade-in">
                  {/* Raw uploaded photo */}
                  <div className="bg-slate-950 rounded-xl p-2.5 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                        Your Raw Upload
                      </span>
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-900 border border-slate-800/60">
                        <img
                          src={uploadedImage}
                          alt="Uploaded product raw"
                          className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 bg-rose-500/5 backdrop-blur-[1px] flex items-center justify-center">
                          <span className="text-[8px] font-mono bg-rose-950/80 text-rose-400 px-1.5 py-0.5 rounded border border-rose-500/20">
                            Raw Clarity
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-500 mt-2 leading-tight italic">
                      Original picture ingested. Low clarity detected.
                    </p>
                  </div>

                  {/* AI Enhanced photo */}
                  <div className="bg-slate-950 rounded-xl p-2.5 border border-emerald-950 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[8px] font-mono text-emerald-400 uppercase tracking-wider font-bold block">
                          ✨ AI Enhanced Image
                        </span>
                        {isAnalyzingImage && (
                          <RefreshCw className="w-3 h-3 text-emerald-400 animate-spin" />
                        )}
                      </div>
                      <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-900 border border-emerald-900/60 flex items-center justify-center">
                        {isAnalyzingImage ? (
                          <div className="flex flex-col items-center justify-center p-2 text-center">
                            <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin mb-1" />
                            <span className="text-[8px] font-mono text-emerald-400">Reconstructing...</span>
                          </div>
                        ) : aiEnhancedImageUrl ? (
                          <>
                            <img
                              src={aiEnhancedImageUrl}
                              alt="AI Reconstructed product"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-emerald-500/5 flex items-center justify-center">
                              <span className="text-[8px] font-mono bg-emerald-950/90 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" /> Studio Quality
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="text-center p-2">
                            <span className="text-[9px] text-slate-500 font-mono">Pending AI analysis</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-2 leading-tight font-medium">
                      {isAnalyzingImage ? (
                        <span className="text-emerald-400 animate-pulse">Running advanced machine vision...</span>
                      ) : aiEnhancedImageUrl ? (
                        "Pristine product representation generated based on identified characteristics."
                      ) : (
                        "Ready to reconstruct."
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AUTO-FILLED REAL-TIME DATA COMPONENT */}
          {scannedProduct ? (
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden shadow-inner relative space-y-0">
              {/* Product Photo Header */}
              <div className="relative aspect-[16/6] w-full overflow-hidden bg-slate-900 border-b border-slate-800">
                <img
                  src={getProductImageUrl(barcode.trim(), scannedProduct.category, scannedProduct.name, aiEnhancedImageUrl || uploadedImage || undefined)}
                  alt={scannedProduct.name}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className="flex items-center gap-1 text-[8px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 backdrop-blur-sm">
                    <Sparkles className="w-2.5 h-2.5 text-emerald-400" /> AI Classify Active
                  </span>
                  <span className="flex items-center gap-1 text-[8px] font-mono bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded border border-sky-500/20 backdrop-blur-sm">
                    <Database className="w-2.5 h-2.5 text-sky-400" /> Pricing Sync
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Product Name</span>
                  <p className="font-display font-semibold text-sm text-slate-100">{scannedProduct.name}</p>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-900 pt-3">
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Category class</span>
                    <p className="text-xs font-mono text-slate-300 font-semibold">{scannedProduct.category}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Retail Price</span>
                    <p className="text-xs font-mono text-emerald-400 font-bold">${scannedProduct.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">Wholesale Cost</span>
                    <p className="text-xs font-mono text-slate-400 font-medium">${scannedProduct.costPrice.toFixed(2)}</p>
                  </div>
                </div>

                {scanMode === 'RECEIVE' && (
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-900 pt-3">
                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase block mb-1">Expiration Date (Optional)</label>
                      <input
                        type="date"
                        value={expirationDate}
                        onChange={(e) => setExpirationDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-2 py-1.5 rounded-lg text-xs font-mono focus:outline-none focus:border-slate-700"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-mono text-slate-500 uppercase block mb-1">Reorder Threshold Warn</label>
                      <input
                        type="number"
                        value={reorderPoint}
                        onChange={(e) => setReorderPoint(parseInt(e.target.value) || 10)}
                        className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-2 py-1.5 rounded-lg text-xs font-mono focus:outline-none focus:border-slate-700"
                      />
                    </div>
                  </div>
                )}

                <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-900 pt-2.5 italic">
                  {scannedProduct.description}
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-slate-800 rounded-2xl py-12 text-center text-slate-500 bg-slate-950/20">
              <Barcode className="w-10 h-10 mx-auto mb-2 text-slate-700" />
              <p className="text-xs">No active scan product details loaded.</p>
              <p className="text-[10px] text-slate-600 mt-1">Aim standard barcode or input manual code to start real-time updates.</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-6 pt-4 border-t border-slate-800/60">
          <button
            type="button"
            disabled={!scannedProduct}
            onClick={handleCommitStockUpdate}
            className={`w-full py-3 rounded-xl font-display font-bold text-sm transition-all shadow-lg flex justify-center items-center gap-2 ${
              scannedProduct
                ? scanMode === 'RECEIVE'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 hover:shadow-emerald-950/30'
                  : 'bg-rose-500 hover:bg-rose-400 text-slate-950 hover:shadow-rose-950/30'
                : 'bg-slate-800 text-slate-600 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4" /> 
            {scanMode === 'RECEIVE' ? 'Commit Incoming Stock Update' : 'Deduct Sold Stock Levels'}
          </button>
        </div>
      </div>
    </div>
  );
}
