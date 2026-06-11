import React, { useState } from 'react';
import { 
  InventoryItem, 
  ReliefCamp 
} from '../types';
import { 
  Package, 
  Search, 
  Plus, 
  ArrowUpRight, 
  Trash2, 
  AlertCircle, 
  Building2, 
  Check, 
  FolderMinus,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface InventoryProps {
  items: InventoryItem[];
  camps: ReliefCamp[];
  onAddItem: (item: Omit<InventoryItem, 'id' | 'status'>) => void;
  onDispatchStock: (itemId: string, quantityToDispatch: number, targetCampId: string) => void;
  onDeleteItem: (id: string) => void;
  onUpdateItemQuantity?: (itemId: string, deltaQuantity: number) => void;
  dispatchHistory?: {
    id: string;
    itemName: string;
    quantity: number;
    unit: string;
    fromCamp: string;
    toCampName: string;
    timestamp: string;
  }[];
}

export default function InventoryManager({
  items,
  camps,
  onAddItem,
  onDispatchStock,
  onDeleteItem,
  onUpdateItemQuantity,
  dispatchHistory = []
}: InventoryProps) {
  
  // Tab control
  const [subTab, setSubTab] = useState<'warehouse' | 'camps'>('warehouse');
  const [selectedCampLogId, setSelectedCampLogId] = useState<string>(camps[0]?.id || '');

  // Local state for search & filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Form states for adding items
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<InventoryItem['category']>('Medical');
  const [newQty, setNewQty] = useState<number>(500);
  const [newCritical, setNewCritical] = useState<number>(100);
  const [newUnit, setNewUnit] = useState('Boxes');
  const [newCamp, setNewCamp] = useState(camps[0]?.name || 'General Reserve Storage');

  // Form states for dispatching stock
  const [dispatchItem, setDispatchItem] = useState<InventoryItem | null>(null);
  const [dispatchQty, setDispatchQty] = useState<number>(100);
  const [dispatchCampId, setDispatchCampId] = useState('');

  // Stockpile adjust helper state
  const [adjustItem, setAdjustItem] = useState<InventoryItem | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(10);

  // Camp wise stock inspection & speed dispatch states
  const [inspectCampId, setInspectCampId] = useState(camps[0]?.id || '');
  const [inspectDispatchItemId, setInspectDispatchItemId] = useState('');
  const [inspectDispatchQty, setInspectDispatchQty] = useState<number>(50);

  // Notification message helper
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 4000);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || newQty <= 0) {
      triggerToast('⚠️ Please enter a valid item name and raw quantity.');
      return;
    }

    onAddItem({
      name: newName.trim(),
      category: newCategory,
      quantity: newQty,
      criticalLimit: newCritical,
      unit: newUnit,
      allocatedCamp: newCamp,
      lastUpdated: 'Just now'
    });

    triggerToast(`✓ Registered relief item "${newName}" in inventory index!`);
    
    // Reset
    newName.trim();
    setNewName('');
    setNewQty(500);
    setNewCritical(100);
    setShowAddForm(false);
  };

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchItem) return;
    
    if (dispatchQty <= 0) {
      triggerToast('⚠️ Please supply a positive allocation quantity.');
      return;
    }

    if (dispatchQty > dispatchItem.quantity) {
      triggerToast(`⚠️ Over-allocation: Only ${dispatchItem.quantity} ${dispatchItem.unit} are available in stock.`);
      return;
    }

    const targetCamp = camps.find(c => c.id === dispatchCampId);
    if (!targetCamp) {
      triggerToast('⚠️ Please select a valid target relief shelter.');
      return;
    }

    // Call dispatch action of parent
    onDispatchStock(dispatchItem.id, dispatchQty, targetCamp.id);
    triggerToast(`✓ Dispatched ${dispatchQty} ${dispatchItem.unit} of "${dispatchItem.name}" to "${targetCamp.name}" successfully!`);
    
    // Clean
    setDispatchItem(null);
    setDispatchQty(100);
  };

  const handleInspectDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectCampId || !inspectDispatchItemId) {
      triggerToast('⚠️ Please select both a target camp and a supply item.');
      return;
    }
    const itemToDispatch = items.find(i => i.id === inspectDispatchItemId);
    const targetCamp = camps.find(c => c.id === inspectCampId);
    if (!itemToDispatch || !targetCamp) return;

    if (inspectDispatchQty <= 0) {
      triggerToast('⚠️ Please enter a positive dispatch quantity.');
      return;
    }
    if (inspectDispatchQty > itemToDispatch.quantity) {
      triggerToast(`⚠️ Exceeded stock limits: Only ${itemToDispatch.quantity} ${itemToDispatch.unit} available.`);
      return;
    }

    onDispatchStock(itemToDispatch.id, inspectDispatchQty, targetCamp.id);
    triggerToast(`✓ Dispatched ${inspectDispatchQty} ${itemToDispatch.unit} of "${itemToDispatch.name}" to "${targetCamp.name}" successfully!`);
    
    // reset selection
    setInspectDispatchItemId('');
    setInspectDispatchQty(50);
  };

  // Pre-seed search filter for central warehouse view
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.allocatedCamp.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories: string[] = ['All', 'Medical', 'Rations', 'Shelter', 'Logistics', 'Rescue Gear'];

  const selectedCamp = camps.find(c => c.id === inspectCampId);
  const selectedCampName = selectedCamp ? selectedCamp.name : '';
  const campAllocatedItems = items.filter(item => item.allocatedCamp === selectedCampName);
  const generalWarehouseItems = items.filter(item => item.allocatedCamp !== selectedCampName && item.quantity > 0);

  return (
    <div className="space-y-6">
      
      {/* Toast Alert Notice */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 border-l-4 border-emerald-500 text-white p-4 rounded-xl shadow-2xl text-xs flex items-center gap-2 max-w-sm animate-pulse">
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Intro Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-950 font-sans tracking-tight">
            Relief Supplies & Resources Inventory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time logistical visibility into current relief goods stocks, critical shortage indicator flags, and direct camp allocation dispatch boards.
          </p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setDispatchItem(null);
          }}
          className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
        >
          {showAddForm ? 'Close Intake Form' : 'Register New Supplies'}
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Static Sub-Tabs Navigation for Central Warehouse vs Camp-specific Logistics logs */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl border">
        <button
          onClick={() => setSubTab('warehouse')}
          className={`px-5 py-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
            subTab === 'warehouse' 
              ? 'border-emerald-600 text-emerald-600 font-black' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          📦 Central Warehouse & Global Stockpile
        </button>
        <button
          onClick={() => setSubTab('camps')}
          className={`px-5 py-3 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
            subTab === 'camps' 
              ? 'border-emerald-600 text-emerald-600 font-black' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          🏥 Camp-Wise Received Logs & Inventory
        </button>
      </div>

      {subTab === 'warehouse' ? (
        /* ======================== MODE 1: CENTRAL WAREHOUSE GLOBAL LEDGER ======================== */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main List Column */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Searching and Categorization Rails */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search items, locations..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium transition-colors"
                />
              </div>

              {/* Horizontal Category Pill Filter */}
              <div className="flex gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-[11px] px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer font-semibold ${
                      selectedCategory === cat 
                        ? 'bg-slate-900 text-white font-bold' 
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Master Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xs font-bold text-slate-500 uppercase font-mono tracking-wider">
                  Relief Stock Ledger ({filteredItems.length} listed)
                </h3>
                <div className="flex gap-3 text-[10px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-500" /> Critical Warning
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> In Stock
                  </span>
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center">
                  <Package className="w-12 h-12 text-slate-200 stroke-1" />
                  <p className="text-xs text-slate-500 mt-3 font-semibold">No relief goods matches found</p>
                  <p className="text-[10px] text-slate-400 mt-1">Try relaxing terms, or click "Register New Supplies" above to seed resource items.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/40 border-b border-slate-100 text-[10px] uppercase font-mono font-bold text-slate-500">
                        <th className="p-4">Item Name & Category</th>
                        <th className="p-4 mr-2">Avail. Quantity</th>
                        <th className="p-4">Safety Limit</th>
                        <th className="p-4">Assigned Location</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredItems.map((item) => {
                        const isCritical = item.quantity <= item.criticalLimit;
                        const isLow = item.quantity <= item.criticalLimit * 1.5 && item.quantity > item.criticalLimit;
                        
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-4 font-sans">
                              <div className="font-bold text-slate-900">{item.name}</div>
                              <span className="inline-block mt-0.5 text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">
                                {item.category.toUpperCase()}
                              </span>
                            </td>
                            <td className="p-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span className={isCritical ? 'text-red-650' : 'text-slate-950 font-black'}>{item.quantity}</span>
                                <span className="text-[10px] text-slate-500 font-medium mr-1">{item.unit}</span>
                                
                                {onUpdateItemQuantity && (
                                  <div className="flex items-center gap-0.5 ml-1 bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-2xs">
                                    <button
                                      onClick={() => {
                                        onUpdateItemQuantity(item.id, -10);
                                        triggerToast(`✓ Removed 10 ${item.unit} from "${item.name}"`);
                                      }}
                                      title="Remove 10"
                                      className="w-8 h-5 flex items-center justify-center rounded bg-white hover:bg-slate-100 text-[8px] font-black text-red-600 border border-slate-150 active:scale-95 cursor-pointer"
                                    >
                                      -10
                                    </button>
                                    <button
                                      onClick={() => {
                                        onUpdateItemQuantity(item.id, -1);
                                        triggerToast(`✓ Removed 1 ${item.unit} from "${item.name}"`);
                                      }}
                                      title="Remove 1"
                                      className="w-6 h-5 flex items-center justify-center rounded bg-white hover:bg-slate-100 text-[8px] font-black text-red-650 border border-slate-150 active:scale-95 cursor-pointer"
                                    >
                                      -1
                                    </button>
                                    <button
                                      onClick={() => {
                                        onUpdateItemQuantity(item.id, 1);
                                        triggerToast(`✓ Added 1 ${item.unit} to "${item.name}"`);
                                      }}
                                      title="Add 1"
                                      className="w-6 h-5 flex items-center justify-center rounded bg-emerald-50 hover:bg-emerald-100 text-[8px] font-black text-emerald-700 border border-emerald-150 active:scale-95 cursor-pointer"
                                    >
                                      +1
                                    </button>
                                    <button
                                      onClick={() => {
                                        onUpdateItemQuantity(item.id, 10);
                                        triggerToast(`✓ Added 10 ${item.unit} to "${item.name}"`);
                                      }}
                                      title="Add 10"
                                      className="w-8 h-5 flex items-center justify-center rounded bg-emerald-50 hover:bg-emerald-100 text-[8px] font-black text-emerald-700 border border-emerald-150 active:scale-95 cursor-pointer"
                                    >
                                      +10
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="p-4 text-slate-500 font-mono">
                              {item.criticalLimit} {item.unit}
                            </td>
                            <td className="p-4">
                              <span className="text-slate-650 font-bold text-slate-700 flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-slate-450" />
                                {item.allocatedCamp}
                              </span>
                              <span className="block text-[9px] text-slate-450 font-mono mt-0.5">Updated: {item.lastUpdated}</span>
                            </td>
                            <td className="p-4">
                              <span className={`inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                isCritical 
                                  ? 'bg-red-55/60 text-red-650 border-red-200/50' 
                                  : isLow 
                                  ? 'bg-amber-55/65 text-amber-700 border-amber-200/50' 
                                  : 'bg-emerald-55/60 text-emerald-700 border-emerald-250/30'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${isCritical ? 'bg-red-500 animate-ping' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                                {isCritical ? 'Critical' : isLow ? 'Low Stock' : 'In Stock'}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                              <button
                                onClick={() => {
                                  setDispatchItem(item);
                                  setDispatchQty(Math.min(item.quantity, 100));
                                  if (camps.length > 0) setDispatchCampId(camps[0].id);
                                  setShowAddForm(false);
                                  setAdjustItem(null);
                                }}
                                title="Dispatch allocation to custom camp"
                                disabled={item.quantity === 0}
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold font-sans text-[10px] px-2.5 py-1.5 rounded-lg transition-all border border-emerald-200/55 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                Dispatch
                              </button>
                              {onUpdateItemQuantity && (
                                <button
                                  onClick={() => {
                                    setAdjustItem(item);
                                    setAdjustAmount(10);
                                    setDispatchItem(null);
                                    setShowAddForm(false);
                                  }}
                                  title="Add or remove stock quantity directly"
                                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold font-sans text-[10px] px-2.5 py-1.5 rounded-lg transition-all border border-indigo-200/55 cursor-pointer text-center animate-fade-in"
                                >
                                  Adjust
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  if (window.confirm(`Permanently retire "${item.name}" item details from Operations?`)) {
                                    onDeleteItem(item.id);
                                    triggerToast(`Retreated ledger item successfully.`);
                                  }
                                }}
                                title="Delete Item Record"
                                className="text-slate-400 hover:text-red-500 p-1.5 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Context Panel Side */}
          <div className="space-y-6">
            
            {/* Action A: Add Item Intake Form */}
            {showAddForm && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white animate-fade-in relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-800">
                  <Package className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold">Relief Supply Intake Registry</h3>
                </div>

                <form onSubmit={handleCreate} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Item identifier Name</label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Clean Sleeping Mattresses"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Category</label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 mt-1 cursor-pointer"
                      >
                        <option value="Medical">Medical 🩺</option>
                        <option value="Rations">Rations 🌾</option>
                        <option value="Shelter">Shelter ⛺</option>
                        <option value="Rescue Gear">Rescue Gear ⚓</option>
                        <option value="Logistics">Logistics ⚙️</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Relief Unit Type</label>
                      <input
                        type="text"
                        value={newUnit}
                        onChange={(e) => setNewUnit(e.target.value)}
                        placeholder="e.g. Kits / Cartons"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Initial Qty</label>
                      <input
                        type="number"
                        value={newQty}
                        onChange={(e) => setNewQty(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none mt-1"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Safety Alert Limit</label>
                      <input
                        type="number"
                        value={newCritical}
                        onChange={(e) => setNewCritical(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider font-mono">Designated Camp Site</label>
                    <select
                      value={newCamp}
                      onChange={(e) => setNewCamp(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 mt-1 cursor-pointer"
                    >
                      <option value="General Reserve Storage">General Reserve Warehouse 🏢</option>
                      {camps.map(camp => (
                        <option key={camp.id} value={camp.name}>{camp.name}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 rounded-xl transition-all cursor-pointer font-sans"
                  >
                    Register Item and Set Rules
                  </button>
                </form>
              </div>
            )}

            {/* Action B: Direct Dispatch Board form */}
            {dispatchItem && (
              <div className="bg-white border-2 border-emerald-500/70 rounded-2xl p-5 shadow-2xl animate-fade-in">
                <div className="flex justify-between items-center pb-2 mb-3 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 text-slate-950">
                    <ArrowUpRight className="w-5 h-5 text-emerald-600 animate-bounce" />
                    <h3 className="text-sm font-bold">Active Cargo Dispatch</h3>
                  </div>
                  <button 
                    onClick={() => setDispatchItem(null)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    Cancel
                  </button>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg mb-3">
                  <p className="text-[10px] text-slate-500 font-mono uppercase font-bold leading-none">Selected Resource</p>
                  <div className="text-xs font-extrabold text-slate-900 mt-1 flex justify-between">
                    <span>{dispatchItem.name}</span>
                    <span className="font-mono text-emerald-600">Stock: {dispatchItem.quantity} {dispatchItem.unit}</span>
                  </div>
                </div>

                <form onSubmit={handleDispatchSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold tracking-wider font-mono">Quantity to dispatch</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="number"
                        max={dispatchItem.quantity}
                        min={1}
                        value={dispatchQty}
                        onChange={(e) => setDispatchQty(Math.min(dispatchItem.quantity, Math.max(1, parseInt(e.target.value) || 0)))}
                        className="w-20 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-900 font-mono focus:outline-none"
                      />
                      <span className="text-xs text-slate-500 font-medium">/ {dispatchItem.unit} total</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold tracking-wider font-mono">Target Relief Shelter Camp</label>
                    <select
                      value={dispatchCampId}
                      onChange={(e) => setDispatchCampId(e.target.value)}
                      className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                    >
                      <option value="">-- Choose Shelter --</option>
                      {camps.map(camp => (
                        <option key={camp.id} value={camp.id}>
                          {camp.name} ({camp.occupied}/{camp.capacity} beds filled)
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 rounded-xl transition-all shadow-md shadow-emerald-500/15 cursor-pointer"
                  >
                    Authorize Cargo Deployment
                  </button>
                </form>
              </div>
            )}

            {/* Action C: Direct Stock Level Adjustment Board */}
            {adjustItem && (
              <div className="bg-white border-2 border-indigo-500/70 rounded-2xl p-5 shadow-2xl animate-fade-in space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 text-slate-950">
                    <Package className="w-5 h-5 text-indigo-600 animate-pulse" />
                    <h3 className="text-sm font-bold">Adjust Stock stockpile</h3>
                  </div>
                  <button 
                    onClick={() => setAdjustItem(null)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-bold font-sans"
                  >
                    Cancel
                  </button>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg">
                  <p className="text-[10px] text-slate-500 font-mono uppercase font-bold leading-none">Selected Resource</p>
                  <p className="text-xs font-extrabold text-slate-900 mt-1">{adjustItem.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Current stockpile: <strong className="text-slate-800">{adjustItem.quantity} {adjustItem.unit}</strong>
                  </p>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (onUpdateItemQuantity) {
                    onUpdateItemQuantity(adjustItem.id, adjustAmount);
                    triggerToast(`✓ Adjusted "${adjustItem.name}" stock by ${adjustAmount > 0 ? '+' : ''}${adjustAmount} ${adjustItem.unit}.`);
                    setAdjustItem(null);
                  }
                }} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-bold tracking-wider font-mono">
                      Quantity to Add or Remove
                    </label>
                    <span className="block text-[9px] text-slate-400 mt-0.5 leading-relaxed font-sans">
                      Enter a positive number to add stock, or a negative number to remove stock.
                    </span>
                    <input
                      type="number"
                      required
                      value={adjustAmount}
                      onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
                      placeholder="e.g. 500 or -200"
                      className="w-full mt-2 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900 font-bold"
                    />
                  </div>

                  {/* Immediate quick shortcuts for rapid adjustment inside form */}
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAdjustAmount(-50)}
                      className="py-1 border border-slate-200 rounded bg-slate-50 hover:bg-slate-100 text-[10px] font-bold cursor-pointer"
                    >
                      -50
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustAmount(-10)}
                      className="py-1 border border-slate-200 rounded bg-slate-50 hover:bg-slate-100 text-[10px] font-bold cursor-pointer"
                    >
                      -10
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustAmount(10)}
                      className="py-1 border border-emerald-250 border-emerald-100 rounded bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold text-emerald-800 cursor-pointer"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustAmount(50)}
                      className="py-1 border border-emerald-250 border-emerald-100 rounded bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold text-emerald-800 cursor-pointer"
                    >
                      +50
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-2 rounded-xl transition-all shadow-md text-xs cursor-pointer active:scale-90"
                    >
                      Apply Adjustment
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Campsite Stock Inspector Bento Card */}
            <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm space-y-4 font-sans">
              <div>
                <div className="flex items-center gap-1.5 text-indigo-700">
                  <Building2 className="w-5 h-5 text-indigo-650" />
                  <h3 className="text-sm font-bold">Campsite Stock Inspector</h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Check stock levels allocated to each camp and choose to dispatch materials to the selected camp instantly.
                </p>
              </div>

              {/* Camp selector dropdown */}
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Select Shelter Camp to Inspect
                </label>
                <select
                  value={inspectCampId}
                  onChange={(e) => {
                    setInspectCampId(e.target.value);
                    setInspectDispatchItemId('');
                  }}
                  className="w-full bg-slate-55 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium"
                >
                  {camps.map(camp => (
                    <option key={camp.id} value={camp.id}>{camp.name}</option>
                  ))}
                </select>
              </div>

              {/* List of custom items at this camp */}
              <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2.5">
                <span className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest block leading-none">
                  📦 Allocated Stocks at Site ({campAllocatedItems.length})
                </span>
                
                {campAllocatedItems.length === 0 ? (
                  <p className="text-[10.5px] text-slate-400 italic text-center py-4 bg-white border border-dashed border-slate-200 rounded-lg">
                    No custom stocks allocated to this shelter.
                  </p>
                ) : (
                  <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                    {campAllocatedItems.map(item => (
                      <div key={item.id} className="bg-white border border-slate-150 p-2 rounded-lg flex justify-between items-center text-[10.5px]">
                        <div>
                          <span className="font-bold text-slate-900 block leading-tight">{item.name}</span>
                          <span className="text-[9px] text-slate-400 font-mono">{item.category}</span>
                        </div>
                        <div className="text-right">
                          <strong className="font-mono text-slate-950 block">{item.quantity} {item.unit}</strong>
                          <span className="text-[9px] text-slate-405 font-mono">ID: {item.id}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Micro Dispatcher widget to feed this camp */}
              {camps.length > 0 && (
                <form onSubmit={handleInspectDispatchSubmit} className="border-t border-dashed border-slate-200 pt-3.5 space-y-3">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase block tracking-wider">
                    🚀 Swift Dispatch to {selectedCampName || 'this campsite'}
                  </span>

                  <div>
                    <label className="block text-[9.5px] font-mono text-slate-500 uppercase leading-none mb-1">
                      Select Material from overall stock
                    </label>
                    <select
                      value={inspectDispatchItemId}
                      onChange={(e) => {
                        setInspectDispatchItemId(e.target.value);
                        const matchedItem = items.find(i => i.id === e.target.value);
                        if (matchedItem) {
                          setInspectDispatchQty(Math.min(matchedItem.quantity, 25));
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium"
                    >
                      <option value="">-- Choose Material Stock --</option>
                      {generalWarehouseItems.map(item => (
                        <option key={item.id} value={item.id}>
                          ⚡ {item.name} ({item.quantity} {item.unit} at {item.allocatedCamp})
                        </option>
                      ))}
                    </select>
                  </div>

                  {inspectDispatchItemId && (
                    <div className="grid grid-cols-2 gap-2.5 align-middle items-end animate-fade-in">
                      <div>
                        <label className="block text-[9.5px] font-mono text-slate-500 uppercase leading-none mb-1">
                          Quantity To Dispatch
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={inspectDispatchQty}
                          onChange={(e) => {
                            const matchedItem = items.find(i => i.id === inspectDispatchItemId);
                            const limit = matchedItem ? matchedItem.quantity : 1;
                            setInspectDispatchQty(Math.min(limit, Math.max(1, parseInt(e.target.value) || 0)));
                          }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-900 font-mono focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs py-1.5 rounded-xl block text-center transition-all cursor-pointer shadow-sm active:scale-95"
                      >
                        Dispatch Now
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* Core Analytics Quick View */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-800">Warehouse Safety Advisory</h4>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Critical stocks alert is raised dynamically when any inventory class falls below its safety target threshold.
                </p>
              </div>

              <div className="space-y-2 text-[11px]">
                <div className="bg-white p-2.5 rounded-lg border border-slate-150 flex justify-between items-center">
                  <span className="text-slate-600 font-medium">🔋 Total Ration Reserves</span>
                  <strong className="font-mono text-slate-900">
                    {items.filter(i => i.category === 'Rations').reduce((sum, item) => sum + item.quantity, 0)} Units
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-150 flex justify-between items-center">
                  <span className="text-slate-600 font-medium">🩺 Medical Supplies Stock</span>
                  <strong className="font-mono text-slate-900">
                    {items.filter(i => i.category === 'Medical').reduce((sum, item) => sum + item.quantity, 0)} Boxes
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-150 flex justify-between items-center">
                  <span className="text-slate-600 font-medium">⛵ Rescue Gear Accessories</span>
                  <strong className="font-mono text-slate-900">
                    {items.filter(i => i.category === 'Rescue Gear').reduce((sum, item) => sum + item.quantity, 0)} Items
                  </strong>
                </div>
              </div>

              <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-[10px] text-slate-500 leading-relaxed">
                🏕️ <strong>Camp Autonomy:</strong> When you dispatch inventory items to custom camps, the quantities are instantly logged inside the shelter operations received manifest database stream.
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* ======================== MODE 2: CAMP-WISE RECEIVED DETAILED LOG PAGES ======================== */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start font-sans">
          
          {/* Left Column: Camp Selector */}
          <div className="space-y-4">
            <div className="bg-white p-4.5 p-4 rounded-xl border border-slate-205 border-slate-200">
              <h4 className="text-xs font-extrabold text-slate-500 font-mono uppercase tracking-wider mb-2.5 leading-none">
                Shelter Centers List
              </h4>
              <p className="text-[10px] text-slate-400 mb-3 block">Select a camp below to view its separated dynamic log & stockpile page.</p>
              <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
                {camps.map((camp) => {
                  const isSel = selectedCampLogId ? (selectedCampLogId === camp.id) : camps[0]?.id === camp.id;
                  return (
                    <button
                      key={camp.id}
                      onClick={() => setSelectedCampLogId(camp.id)}
                      className={`w-full text-left p-3 rounded-xl transition-all border text-xs cursor-pointer flex flex-col gap-1 ${
                        isSel 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950 font-bold shadow-xs' 
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="font-sans font-bold block truncate max-w-[140px]">{camp.name}</span>
                        <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSel ? 'translate-x-0.5 text-emerald-600' : 'text-slate-350'}`} />
                      </div>
                      <span className="text-[10px] font-mono mt-0.5 text-slate-450 block text-slate-500 leading-none">
                        Beds occupied: {camp.occupied} / {camp.capacity}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Detailed Emergency Inventory Page of selected Camp */}
          <div className="lg:col-span-3 space-y-6">
            {(() => {
              const activeCamp = camps.find(c => c.id === selectedCampLogId) || camps[0];
              if (!activeCamp) {
                return (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
                    No active camps currently registered. Setup a center first.
                  </div>
                );
              }

              const campItems = items.filter(item => item.allocatedCamp === activeCamp.name);
              const campHistory = dispatchHistory.filter(h => h.toCampName === activeCamp.name);

              return (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Camp Banner Info Header Page */}
                  <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 relative overflow-hidden shadow-md">
                    <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <span className="bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 text-[9.5px] uppercase font-mono tracking-widest px-2.5 py-1 rounded font-bold">
                          🏢 RECEIVED DISPACHED LOGISTICS HUB
                        </span>
                        <h2 className="text-lg md:text-xl font-extrabold font-sans mt-2.5 text-white leading-tight">{activeCamp.name}</h2>
                        <p className="text-xs text-slate-400 mt-1">
                          Helpline Guard Phone: <strong className="font-mono text-emerald-400">{activeCamp.phone}</strong>
                        </p>
                      </div>
                      <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-805 border-slate-800 text-right min-w-[155px]">
                        <span className="block text-[8.5px] font-mono text-slate-500 uppercase tracking-wider">BED SPACE UTILIZATION</span>
                        <span className="text-lg font-mono font-black text-white">{activeCamp.occupied} / {activeCamp.capacity} Beds</span>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1 text-right">
                          <div className="bg-emerald-555 bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, (activeCamp.occupied / activeCamp.capacity) * 100)}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Two Main Cards Grid for details */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                    
                    {/* Panel 1: Live Allocated Stock Manifest */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      <div className="p-4 border-b border-slate-150 bg-slate-50/50 flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <Package className="w-4.5 h-4.5 text-emerald-600" />
                          <h3 className="text-xs font-bold text-slate-700 uppercase font-mono tracking-wider">
                            Live Assigned Stockpile
                          </h3>
                        </div>
                        <span className="bg-emerald-100 text-emerald-950 font-bold px-2.5 py-0.5 rounded text-[10.5px] font-mono">
                          {campItems.length} categories
                        </span>
                      </div>

                      {campItems.length === 0 ? (
                        <div className="p-12 text-center text-slate-400">
                          <Package className="w-10 h-10 text-slate-200 mx-auto" />
                          <p className="font-bold text-xs mt-3 text-slate-600">No active stock assigned to camp</p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            Dispatched cargo items of the central warehouse will display as live allocated camp stocks inside this section list automatically.
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-slate-50/40 border-b border-slate-100 text-[9px] uppercase font-mono font-bold text-slate-500">
                                <th className="p-3">RELIEF MATERIAL</th>
                                <th className="p-3 mr-2 text-right">QUANTITY</th>
                                <th className="p-3">SAFETY ALERT</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-sans">
                              {campItems.map(item => {
                                const isShort = item.quantity <= item.criticalLimit;
                                return (
                                  <tr key={item.id} className="hover:bg-slate-50/10">
                                    <td className="p-3">
                                      <span className="font-bold text-slate-900 block leading-tight">{item.name}</span>
                                      <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-100 rounded px-1.5 py-0.2 uppercase font-mono font-bold mt-1 inline-block">
                                        {item.category}
                                      </span>
                                    </td>
                                    <td className="p-3 font-mono font-bold text-slate-900 text-right whitespace-nowrap">
                                      {item.quantity} <span className="text-[9.5px] text-slate-500 font-medium">{item.unit}</span>
                                    </td>
                                    <td className="p-3">
                                      <span className={`inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                        isShort 
                                          ? 'bg-red-50 text-red-500 border-red-200/50' 
                                          : 'bg-emerald-50 text-emerald-600 border-emerald-150'
                                      }`}>
                                        <span className={`w-1 h-1 rounded-full ${isShort ? 'bg-red-500' : 'bg-emerald-500'}`} />
                                        {isShort ? 'Shortage' : 'Adequate'}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Panel 2: Received Delivery History Log (Satisfies Requirement 1) */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                      <div className="p-4 border-b border-slate-150 bg-slate-50/50 flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <ArrowRight className="w-4.5 h-4.5 text-indigo-600 rotate-90" />
                          <h3 className="text-xs font-bold text-slate-700 uppercase font-mono tracking-wider">
                            Received Logistics Cargo Log
                          </h3>
                        </div>
                        <span className="bg-indigo-100 text-indigo-950 font-bold px-2.5 py-0.5 rounded text-[10.5px] font-mono">
                          {campHistory.length} batches
                        </span>
                      </div>

                      {campHistory.length === 0 ? (
                        <div className="p-12 text-center text-slate-450 space-y-3">
                          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto border border-slate-100">
                            <Plus className="w-5 h-5 text-slate-350" />
                          </div>
                          <p className="font-bold text-xs text-slate-600">No dispatch transactions logged yet</p>
                          <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                            Essentials dispatched by supervisors to <strong className="font-semibold text-slate-800">"{activeCamp.name}"</strong> will show up here chronologically as verified logged cargo receipts.
                          </p>
                        </div>
                      ) : (
                        <div className="p-4 space-y-3 max-h-[380px] overflow-y-auto">
                          {campHistory.map(log => (
                            <div key={log.id} className="bg-slate-55 bg-slate-50/60 border border-slate-150 rounded-xl p-3 text-xs flex justify-between items-start gap-3 hover:bg-slate-100/50 transition-colors">
                              <div className="space-y-0.5">
                                <div className="font-extrabold text-slate-950 flex items-center gap-1 leading-none">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-505 bg-emerald-500" />
                                  Received {log.quantity} {log.unit}
                                </div>
                                <p className="text-slate-700 font-bold mt-1">Material: {log.itemName}</p>
                                <span className="text-[9.5px] text-slate-450 font-mono block text-slate-400">Dispatch origin: {log.fromCamp}</span>
                              </div>
                              <div className="text-right">
                                <span className="bg-emerald-55/90 text-emerald-700 border border-emerald-200/50 font-bold text-[8.5px] px-1.5 py-0.5 rounded uppercase font-mono">
                                  LOGGED
                                </span>
                                <span className="block text-[9.5px] text-slate-450 font-mono mt-2 text-slate-400">{log.timestamp}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>

                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl text-[11px] text-slate-500">
                    ℹ️ <strong>Unified Log Validation:</strong> Dispatches made via the central warehouse or instant campsite speed action are parsed in near real-time, matching each campaign registry. If you delete inventory types in the general catalog, existing log receipts remain locked in this secure log for auditing.
                  </div>

                </div>
              );
            })()}
          </div>

        </div>
      )}

    </div>
  );
}
