'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { dbLocal, Order, NfcCard, Product, AbandonedCheckout, supabase, StockAuditItem } from '@/lib/db';
import { authService } from '@/lib/auth';
import BulkAddBatchModal from '@/components/admin/BulkAddBatchModal';
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  ShoppingBag,
  ShoppingCart,
  Users,
  AlertTriangle,
  QrCode,
  CreditCard,
  Layers,
  MapPin,
  TrendingUp,
  Package,
  Plus,
  RefreshCw,
  Copy,
  Check,
  Filter,
  ExternalLink,
  Activity,
  PieChart,
  BarChart3,
  Search,
  CheckCircle2,
  Clock,
  Radio,
  Tag,
  Boxes,
  Truck,
  FileText,
  Minus,
  Sliders,
  History,
  ShieldCheck,
  Warehouse
} from 'lucide-react';
import { trackGA, itemsParaGA } from '@/lib/googleanalytics';

export interface InventoryBatch {
  id: string; // e.g. LOTE-2026-09A
  product_id: string;
  product_name: string;
  quantity_initial: number;
  quantity_remaining: number;
  unit_cost: number;
  supplier: string;
  received_at: string;
  notes?: string;
  status: 'active' | 'depleted' | 'in_transit';
}

export interface StockMovement {
  id: string;
  created_at: string;
  type: 'entrada_lote' | 'salida_venta' | 'ajuste_manual' | 'merma';
  product_name: string;
  quantity_change: number;
  resulting_stock: number;
  reference: string;
}

export interface ProductStockInfo {
  product_id: string;
  sku: string;
  name: string;
  category: string;
  current_stock: number;
  min_alert_stock: number;
  unit_cost: number;
  selling_price: number;
  is_bundle?: boolean;
}

type MainTab = 'inventario_lotes' | 'tags_hardware' | 'resumen_analiticas';

export default function InventarioPage() {
  const [activeTab, setActiveTab] = useState<MainTab>('inventario_lotes');

  const [orders, setOrders] = useState<Order[]>([]);
  const [cards, setCards] = useState<NfcCard[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [abandoned, setAbandoned] = useState<AbandonedCheckout[]>([]);
  const [loading, setLoading] = useState(true);

  // Inventory & Batch Custom Storage
  const [batches, setBatches] = useState<InventoryBatch[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [productStocks, setProductStocks] = useState<{ [productId: string]: ProductStockInfo }>({});

  // Search & Filters for Product Stock Table
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stockStatusFilter, setStockStatusFilter] = useState<'all' | 'normal' | 'low' | 'out'>('all');

  // New Batch Form State
  const [batchCodeInput, setBatchCodeInput] = useState('');
  const [batchProductSelect, setBatchProductSelect] = useState('');
  const [batchQtyInput, setBatchQtyInput] = useState('');
  const [batchCostInput, setBatchCostInput] = useState('');
  const [batchSupplierInput, setBatchSupplierInput] = useState('Shenzhen NTAG Tech Ltd');
  const [batchNotesInput, setBatchNotesInput] = useState('');
  const [batchSuccessMsg, setBatchSuccessMsg] = useState('');

  // Quick Stock Edit Modal / Inline State
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [newStockValInput, setNewStockValInput] = useState('');

  // Period Filter State for Resumen Analíticas
  const [period, setPeriod] = useState<'hoy' | 'ayer' | 'semana' | 'mes' | 'custom'>('mes');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // TAG Hardware Inventory State
  const [tagHardwareType, setTagHardwareType] = useState<'stand' | 'plate' | 'card' | 'demo'>('stand');
  const [tagHardwareFilter, setTagHardwareFilter] = useState<'all' | 'stand' | 'plate' | 'card' | 'demo'>('all');
  const [tagSearch, setTagSearch] = useState('');
  const [tagChannelFilter, setTagChannelFilter] = useState<'all' | 'both' | 'nfc' | 'qr'>('all');
  const [tagClaimFilter, setTagClaimFilter] = useState<'all' | 'claimed' | 'unclaimed'>('all');
  const [tagCode, setTagCode] = useState('');
  const [tagLabel, setTagLabel] = useState('');
  const [tagUrl, setTagUrl] = useState('');
  const [tagType, setTagType] = useState('google');
  const [tagChannels, setTagChannels] = useState<'both' | 'nfc' | 'qr'>('both');
  const [tagOwnerEmail, setTagOwnerEmail] = useState('');
  const [tagOwnerName, setTagOwnerName] = useState('');
  const [tagTipoActivacion, setTagTipoActivacion] = useState<'venta' | 'regalia' | 'prueba'>('venta');
  const [tagPrecioVenta, setTagPrecioVenta] = useState<string>('35.00');
  const [tagMetodoPago, setTagMetodoPago] = useState<'Yappy' | 'Efectivo' | 'ACH' | 'Tarjeta / POS'>('Yappy');
  const [tagSuccessMsg, setTagSuccessMsg] = useState('');
  const [tagPage, setTagPage] = useState<number>(1);
  const [tagPageSize, setTagPageSize] = useState<number>(15);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Bulk Add Modal & Stock Audit State
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkHardwareType, setBulkHardwareType] = useState<'stand' | 'plate' | 'card' | 'demo'>('stand');
  const [auditItems, setAuditItems] = useState<StockAuditItem[]>([]);
  const [reconcileSuccessMsg, setReconcileSuccessMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    let dbOrders = dbLocal.getOrders();
    let dbCards = dbLocal.getCards();
    let dbProducts = dbLocal.getProducts();
    let dbAbandoned = dbLocal.getAbandonedCheckouts();
    let dbStocks: any[] = [];
    let dbBatches: any[] = [];
    let dbKardex: any[] = [];

    if (supabase) {
      try {
        const session = await authService.getSession();
        const token = session?.access_token;
        const [resOrders, resCardsApi, resProducts, resAbandoned, resStocks, resBatches, resKardex] = await Promise.all([
          supabase.from('orders').select('*').order('created_at', { ascending: false }),
          fetch('/api/admin/cards', {
            headers: {
              ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            }
          }).then(r => r.json()).catch(() => ({ success: false, cards: [] })),
          supabase.from('products').select('*'),
          supabase.from('abandoned_checkouts').select('*').order('created_at', { ascending: false }),
          supabase.from('inventory_stocks').select('*'),
          supabase.from('inventory_batches').select('*').order('received_at', { ascending: false }),
          supabase.from('inventory_kardex').select('*').order('created_at', { ascending: false }),
        ]);

        if (!resOrders.error && resOrders.data && resOrders.data.length > 0) dbOrders = resOrders.data as Order[];
        if (resCardsApi?.success && Array.isArray(resCardsApi.cards) && resCardsApi.cards.length > 0) {
          dbCards = resCardsApi.cards as NfcCard[];
          dbLocal.setStorageItem('nfc_cards', dbCards);
        }
        if (!resProducts.error && resProducts.data && resProducts.data.length > 0) dbProducts = resProducts.data as Product[];
        if (!resAbandoned.error && resAbandoned.data && resAbandoned.data.length > 0) dbAbandoned = resAbandoned.data as AbandonedCheckout[];
        if (!resStocks.error && resStocks.data && resStocks.data.length > 0) dbStocks = resStocks.data;
        if (!resBatches.error && resBatches.data && resBatches.data.length > 0) dbBatches = resBatches.data;
        if (!resKardex.error && resKardex.data && resKardex.data.length > 0) dbKardex = resKardex.data;
      } catch (err) {
        console.error('Error sincronizando con Supabase:', err);
      }
    }

    setOrders(dbOrders);
    setCards(dbCards);
    setProducts(dbProducts);
    setAbandoned(dbAbandoned);

    // Initial Product Stocks setup & persistence
    const savedStocks = dbLocal.getStorageItem<{ [id: string]: ProductStockInfo }>('inventory_product_stocks', {});
    const cleanStocks: { [id: string]: ProductStockInfo } = {};

    // 1. Cargar stock prioritariamente desde Supabase (Fuente Única de Verdad)
    if (dbStocks && dbStocks.length > 0) {
      dbStocks.forEach((s: any) => {
        cleanStocks[s.product_id] = {
          product_id: s.product_id,
          sku: s.sku,
          name: s.name,
          category: s.category,
          current_stock: s.current_stock,
          min_alert_stock: s.min_alert_stock,
          unit_cost: Number(s.unit_cost),
          selling_price: Number(s.selling_price),
          is_bundle: Boolean(s.is_bundle),
        };
      });
    } else {
      // Fallback si Supabase estuviera sin datos iniciales
      dbProducts.forEach((p, idx) => {
        if (!p || !p.id) return;
        const pid = (p.id || '').toLowerCase();
        let defaultQty = 10;
        let officialUnitCost = 2.25;

        if (pid.includes('tarjeta')) {
          defaultQty = 18;
          officialUnitCost = 1.50;
        } else if (pid.includes('placa')) {
          defaultQty = 50;
          officialUnitCost = 2.25;
        } else if (pid.includes('stand')) {
          defaultQty = 99;
          officialUnitCost = 2.00;
        } else if (pid.includes('pack')) {
          defaultQty = 9;
          officialUnitCost = 5.25;
        }

        const existing = savedStocks[p.id];
        cleanStocks[p.id] = {
          product_id: p.id,
          sku: (p as any).sku || existing?.sku || `STP-${(100 + idx + 1).toString().padStart(4, '0')}`,
          name: p.name || existing?.name || p.id,
          category: p.category || existing?.category || 'plates',
          current_stock: existing && typeof existing.current_stock === 'number' ? existing.current_stock : defaultQty,
          min_alert_stock: existing && typeof existing.min_alert_stock === 'number' ? existing.min_alert_stock : 10,
          unit_cost: officialUnitCost,
          selling_price: p.price || existing?.selling_price || 0,
          is_bundle: pid.includes('pack'),
        };
      });
    }

    // Asegurar que el combo Pack Trío siempre refleje el stock disponible armable (1 Placa + 2 Tarjetas)
    if (cleanStocks['pack-trio-comercial']) {
      const pStock = cleanStocks['placa-nfc-mostrador']?.current_stock ?? 50;
      const tStock = cleanStocks['tarjeta-nfc-bolsillo']?.current_stock ?? 18;
      cleanStocks['pack-trio-comercial'].current_stock = Math.min(pStock, Math.floor(tStock / 2));
      cleanStocks['pack-trio-comercial'].unit_cost = 5.25;
      cleanStocks['pack-trio-comercial'].is_bundle = true;
    }

    setProductStocks(cleanStocks);
    dbLocal.setStorageItem('inventory_product_stocks', cleanStocks);

    // Initial Batches setup
    const savedBatches = dbLocal.getStorageItem<InventoryBatch[]>('inventory_batches', []);
    const cleanBatches: InventoryBatch[] = (dbBatches && dbBatches.length > 0)
      ? (dbBatches as InventoryBatch[])
      : (savedBatches.length > 0 ? savedBatches : [
          {
            id: 'LOTE-2026-10S',
            product_id: 'stand-nfc-mesa',
            product_name: 'Stand NFC para Reseñas de Google',
            quantity_initial: 100,
            quantity_remaining: cleanStocks['stand-nfc-mesa']?.current_stock ?? 99,
            unit_cost: 2.00,
            supplier: 'Shenzhen Micro-NFC Tech',
            received_at: new Date(Date.now() - 86400000 * 2).toISOString(),
            status: 'active' as const,
            notes: 'Stand Acrílico triangular 3mm + Impresión UV + Chip NTAG216. 1 unidad vendida en visita (STTS-1051).'
          },
          {
            id: 'LOTE-2026-09A',
            product_id: 'placa-nfc-mostrador',
            product_name: 'Placa NFC para Reseñas de Google',
            quantity_initial: 50,
            quantity_remaining: cleanStocks['placa-nfc-mostrador']?.current_stock ?? 50,
            unit_cost: 2.25,
            supplier: 'Shenzhen Micro-NFC Tech',
            received_at: new Date(Date.now() - 86400000 * 12).toISOString(),
            status: 'active' as const,
            notes: 'Acrílico 3mm + Impresión UV + Chip NTAG216'
          },
          {
            id: 'LOTE-2026-08B',
            product_id: 'tarjeta-nfc-bolsillo',
            product_name: 'Tarjeta NFC de Bolsillo',
            quantity_initial: 20,
            quantity_remaining: cleanStocks['tarjeta-nfc-bolsillo']?.current_stock ?? 18,
            unit_cost: 1.50,
            supplier: 'SmartCard Global Panama',
            received_at: new Date(Date.now() - 86400000 * 25).toISOString(),
            status: 'active' as const,
            notes: 'PVC Mate 0.76mm contactless. 2 unidades entregadas como regalía (STTT-1003, STTT-1004).'
          }
        ]);

    setBatches(cleanBatches);
    dbLocal.setStorageItem('inventory_batches', cleanBatches);

    // Initial Movements Kardex setup
    const savedMovements = dbLocal.getStorageItem<StockMovement[]>('inventory_kardex', []);
    const cleanMovements: StockMovement[] = (dbKardex && dbKardex.length > 0)
      ? (dbKardex as StockMovement[])
      : (savedMovements.length > 0 ? savedMovements : [
          {
            id: 'MOV-VENTA-STTS1051',
            created_at: '2026-09-24T01:30:00+00:00',
            type: 'salida_visita' as any,
            product_name: 'Stand NFC de Mesa',
            quantity_change: -1,
            resulting_stock: 100,
            reference: 'Venta Presencial #PED-VISITA-STTS1051 ($25.00) - Arepitas Q Chimba'
          },
          {
            id: 'MOV-VENTA-STT1004',
            created_at: '2026-09-24T01:30:00+00:00',
            type: 'salida_visita' as any,
            product_name: 'Placa NFC para Reseñas de Google',
            quantity_change: -1,
            resulting_stock: 51,
            reference: 'Venta Pack Trío #PED-VISITA-STT1004 ($50.00)'
          },
          {
            id: 'MOV-REG-STTT1003',
            created_at: '2026-09-24T01:30:00+00:00',
            type: 'salida_regalia' as any,
            product_name: 'Tarjeta NFC de Bolsillo',
            quantity_change: -1,
            resulting_stock: 19,
            reference: 'Regalía Pack Trío #PED-VISITA-STTT1003 ($0.00) vinculada a Placa STT-1004'
          },
          {
            id: 'MOV-REG-STTT1004',
            created_at: '2026-09-24T01:30:00+00:00',
            type: 'salida_regalia' as any,
            product_name: 'Tarjeta NFC de Bolsillo',
            quantity_change: -1,
            resulting_stock: 18,
            reference: 'Regalía Pack Trío #PED-VISITA-STTT1004 ($0.00) vinculada a Placa STT-1004'
          },
        ]);

    setStockMovements(cleanMovements);
    dbLocal.setStorageItem('inventory_kardex', cleanMovements);

    setBatchProductSelect(dbProducts[0]?.id || '');
    setBatchCodeInput(`LOTE-2027-${(cleanBatches.length + 10).toString()}`);
    const initialTagCode = dbLocal.getNextStickerCode('stand');
    setTagCode(initialTagCode);
    setTagLabel(`Stand NFC de Mesa (${initialTagCode})`);
    
    // Actualizar Auditoría de Cuadre
    setAuditItems(dbLocal.getStockAudit(dbCards, cleanStocks));
    setLoading(false);
  };

  const handleOpenBulkModal = (type: 'stand' | 'plate' | 'card' | 'demo' = 'stand') => {
    setBulkHardwareType(type);
    setIsBulkModalOpen(true);
  };

  const handleReconcileStock = () => {
    if (window.confirm('¿Deseas cuadrar automáticamente el inventario disponible para que coincida exactamente con los tags físicos no reclamados (claimed: false) en stock?')) {
      const res = dbLocal.reconcileStockWithUnclaimedTags();
      setReconcileSuccessMsg(res.message);
      loadData();
      setTimeout(() => setReconcileSuccessMsg(''), 5000);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Total Inventory Financial Valuation (Solo contando ítems físicos reales para no duplicar combos)
  const inventoryMetrics = useMemo(() => {
    const stockList = Object.values(productStocks).filter(Boolean);
    const physicalItems = stockList.filter(item => !item.is_bundle && !item.product_id.includes('pack'));

    const totalPhysicalUnits = physicalItems.reduce((sum, item) => sum + (item.current_stock || 0), 0);
    const totalValuationCost = physicalItems.reduce((sum, item) => sum + ((item.current_stock || 0) * (item.unit_cost || 0)), 0);
    const totalRetailValuation = physicalItems.reduce((sum, item) => sum + ((item.current_stock || 0) * (item.selling_price || 0)), 0);

    const lowStockCount = stockList.filter(item => (item.current_stock || 0) <= (item.min_alert_stock || 10) && (item.current_stock || 0) > 0).length;
    const outOfStockCount = stockList.filter(item => (item.current_stock || 0) === 0).length;
    const activeBatchesCount = (batches || []).filter(b => b && b.status === 'active').length;

    return {
      totalPhysicalUnits,
      totalValuationCost,
      totalRetailValuation,
      lowStockCount,
      outOfStockCount,
      activeBatchesCount,
    };
  }, [productStocks, batches]);

  // Filtered Product Stock List
  const filteredProductStocks = useMemo(() => {
    return Object.values(productStocks).filter(p => {
      if (!p) return false;
      const pName = p.name || '';
      const pSku = p.sku || '';

      const matchSearch =
        !productSearch ||
        pName.toLowerCase().includes(productSearch.toLowerCase()) ||
        pSku.toLowerCase().includes(productSearch.toLowerCase());

      const matchCategory =
        categoryFilter === 'all' || p.category === categoryFilter;

      const currentStock = p.current_stock || 0;
      const minStock = p.min_alert_stock || 10;

      const matchStatus =
        stockStatusFilter === 'all' ||
        (stockStatusFilter === 'normal' && currentStock > minStock) ||
        (stockStatusFilter === 'low' && currentStock <= minStock && currentStock > 0) ||
        (stockStatusFilter === 'out' && currentStock === 0);

      return matchSearch && matchCategory && matchStatus;
    });
  }, [productStocks, productSearch, categoryFilter, stockStatusFilter]);

  // Switch Hardware Type for new TAG
  const handleHardwareTypeChange = (type: 'stand' | 'plate' | 'card' | 'demo') => {
    setTagHardwareType(type);
    const nextCode = dbLocal.getNextStickerCode(type);
    setTagCode(nextCode);
    const labelMap: Record<'stand' | 'plate' | 'card' | 'demo', string> = {
      stand: 'Stand NFC de Mesa',
      plate: 'Placa NFC de Mostrador',
      card: 'Tarjeta NFC de Bolsillo',
      demo: 'Muestra Demo / Regalo',
    };
    setTagLabel(`${labelMap[type]} (${nextCode})`);
  };

  // Filtered TAG Cards Memo
  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      const q = tagSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        card.card_id.toLowerCase().includes(q) ||
        (card.label && card.label.toLowerCase().includes(q)) ||
        (card.owner_name && card.owner_name.toLowerCase().includes(q)) ||
        (card.owner_email && card.owner_email.toLowerCase().includes(q));

      const matchClaim =
        tagClaimFilter === 'all' ||
        (tagClaimFilter === 'claimed' && card.claimed) ||
        (tagClaimFilter === 'unclaimed' && !card.claimed);

      const matchChannel =
        tagChannelFilter === 'all' || card.channels === tagChannelFilter;

      const codeUpper = (card.card_id || card.activation_code || '').toUpperCase();
      const isDemo = codeUpper.startsWith('STTD-') || card.tipo_activacion === 'prueba';
      const isStand = !isDemo && (codeUpper.startsWith('STTS-') || (card.label && card.label.toLowerCase().includes('stand')));
      const isCard = !isDemo && !isStand && (codeUpper.startsWith('STTT-') || (card.label && card.label.toLowerCase().includes('tarjeta')));
      const isPlate = !isDemo && !isStand && !isCard;

      const matchHardware =
        tagHardwareFilter === 'all' ||
        (tagHardwareFilter === 'demo' && isDemo) ||
        (tagHardwareFilter === 'stand' && isStand) ||
        (tagHardwareFilter === 'card' && isCard) ||
        (tagHardwareFilter === 'plate' && isPlate);

      return matchSearch && matchClaim && matchChannel && matchHardware;
    });
  }, [cards, tagSearch, tagClaimFilter, tagChannelFilter, tagHardwareFilter]);

  useEffect(() => {
    setTagPage(1);
  }, [tagSearch, tagClaimFilter, tagChannelFilter, tagHardwareFilter, tagPageSize]);

  const totalTagPages = Math.max(1, Math.ceil(filteredCards.length / tagPageSize));
  const safeTagPage = Math.min(tagPage, totalTagPages);
  const paginatedCards = useMemo(() => {
    const start = (safeTagPage - 1) * tagPageSize;
    return filteredCards.slice(start, start + tagPageSize);
  }, [filteredCards, safeTagPage, tagPageSize]);

  // Handle Manual Stock Adjustment (+ / -)
  const handleAdjustStock = async (productId: string, delta: number) => {
    const target = productStocks[productId];
    if (!target) return;

    const newStock = Math.max(0, target.current_stock + delta);
    const updatedStocks = {
      ...productStocks,
      [productId]: {
        ...target,
        current_stock: newStock,
      },
    };

    // If placa or tarjeta, update combo pack trio
    if (productId === 'placa-nfc-mostrador' || productId === 'tarjeta-nfc-bolsillo') {
      const pStock = productId === 'placa-nfc-mostrador' ? newStock : (updatedStocks['placa-nfc-mostrador']?.current_stock ?? 50);
      const tStock = productId === 'tarjeta-nfc-bolsillo' ? newStock : (updatedStocks['tarjeta-nfc-bolsillo']?.current_stock ?? 18);
      if (updatedStocks['pack-trio-comercial']) {
        updatedStocks['pack-trio-comercial'].current_stock = Math.min(pStock, Math.floor(tStock / 2));
      }
    }

    setProductStocks(updatedStocks);
    dbLocal.setStorageItem('inventory_product_stocks', updatedStocks);

    // Record movement in Kardex
    const newMovement: StockMovement = {
      id: `MOV-${Date.now().toString().slice(-4)}`,
      created_at: new Date().toISOString(),
      type: 'ajuste_manual',
      product_name: target.name,
      quantity_change: delta,
      resulting_stock: newStock,
      reference: `Ajuste manual (${delta > 0 ? '+' : ''}${delta})`,
    };

    const updatedMovements = [newMovement, ...stockMovements];
    setStockMovements(updatedMovements);
    dbLocal.setStorageItem('inventory_kardex', updatedMovements);

    // Persist to Supabase
    if (supabase) {
      try {
        await supabase
          .from('inventory_stocks')
          .update({ current_stock: newStock, updated_at: new Date().toISOString() })
          .eq('product_id', productId);

        if (updatedStocks['pack-trio-comercial']) {
          await supabase
            .from('inventory_stocks')
            .update({ current_stock: updatedStocks['pack-trio-comercial'].current_stock, updated_at: new Date().toISOString() })
            .eq('product_id', 'pack-trio-comercial');
        }

        await supabase.from('inventory_kardex').insert({
          id: newMovement.id,
          type: newMovement.type,
          product_id: productId,
          product_name: target.name,
          quantity_change: delta,
          resulting_stock: newStock,
          reference: newMovement.reference,
          channel: 'ajuste_admin'
        });
      } catch (err) {
        console.error('Error persisting stock adjustment to Supabase:', err);
      }
    }
  };

  // Handle Create New Production Batch
  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchCodeInput.trim()) return alert('Por favor ingresa un código de lote');
    if (!batchProductSelect) return alert('Selecciona un producto para el lote');

    const qty = parseInt(batchQtyInput) || 0;
    const cost = parseFloat(batchCostInput) || 0;

    if (qty <= 0) return alert('La cantidad del lote debe ser mayor a 0');

    const selectedProd = products.find(p => p.id === batchProductSelect);
    const prodName = selectedProd ? selectedProd.name : 'Producto General';

    const newBatch: InventoryBatch = {
      id: batchCodeInput.trim().toUpperCase(),
      product_id: batchProductSelect,
      product_name: prodName,
      quantity_initial: qty,
      quantity_remaining: qty,
      unit_cost: cost,
      supplier: batchSupplierInput.trim() || 'Proveedor Internacional',
      received_at: new Date().toISOString(),
      status: 'active',
      notes: batchNotesInput.trim(),
    };

    const updatedBatches = [newBatch, ...batches];
    setBatches(updatedBatches);
    dbLocal.setStorageItem('inventory_batches', updatedBatches);

    // Auto-update stock for this product
    let newStockVal = 0;
    let newMovement: StockMovement | null = null;
    let updatedStocks = { ...productStocks };

    if (productStocks[batchProductSelect]) {
      const current = productStocks[batchProductSelect];
      newStockVal = current.current_stock + qty;
      updatedStocks = {
        ...productStocks,
        [batchProductSelect]: {
          ...current,
          current_stock: newStockVal,
        },
      };

      if (batchProductSelect === 'placa-nfc-mostrador' || batchProductSelect === 'tarjeta-nfc-bolsillo') {
        const pStock = batchProductSelect === 'placa-nfc-mostrador' ? newStockVal : (updatedStocks['placa-nfc-mostrador']?.current_stock ?? 50);
        const tStock = batchProductSelect === 'tarjeta-nfc-bolsillo' ? newStockVal : (updatedStocks['tarjeta-nfc-bolsillo']?.current_stock ?? 18);
        if (updatedStocks['pack-trio-comercial']) {
          updatedStocks['pack-trio-comercial'].current_stock = Math.min(pStock, Math.floor(tStock / 2));
        }
      }

      setProductStocks(updatedStocks);
      dbLocal.setStorageItem('inventory_product_stocks', updatedStocks);

      // Record Kardex movement
      newMovement = {
        id: `MOV-${Date.now().toString().slice(-4)}`,
        created_at: new Date().toISOString(),
        type: 'entrada_lote',
        product_name: prodName,
        quantity_change: qty,
        resulting_stock: newStockVal,
        reference: newBatch.id,
      };
      const updatedMovements = [newMovement, ...stockMovements];
      setStockMovements(updatedMovements);
      dbLocal.setStorageItem('inventory_kardex', updatedMovements);
    }

    // Persist to Supabase
    if (supabase) {
      try {
        await supabase.from('inventory_batches').insert({
          id: newBatch.id,
          product_id: newBatch.product_id,
          product_name: newBatch.product_name,
          quantity_initial: newBatch.quantity_initial,
          quantity_remaining: newBatch.quantity_remaining,
          unit_cost: newBatch.unit_cost,
          supplier: newBatch.supplier,
          received_at: newBatch.received_at,
          status: newBatch.status,
          notes: newBatch.notes
        });

        if (newStockVal > 0) {
          await supabase
            .from('inventory_stocks')
            .update({ current_stock: newStockVal, updated_at: new Date().toISOString() })
            .eq('product_id', batchProductSelect);

          if (updatedStocks['pack-trio-comercial']) {
            await supabase
              .from('inventory_stocks')
              .update({ current_stock: updatedStocks['pack-trio-comercial'].current_stock, updated_at: new Date().toISOString() })
              .eq('product_id', 'pack-trio-comercial');
          }
        }

        if (newMovement) {
          await supabase.from('inventory_kardex').insert({
            id: newMovement.id,
            type: newMovement.type,
            product_id: batchProductSelect,
            product_name: prodName,
            quantity_change: qty,
            resulting_stock: newStockVal,
            reference: newBatch.id,
            channel: 'proveedor_lote'
          });
        }
      } catch (err) {
        console.error('Error persisting batch to Supabase:', err);
      }
    }

    setBatchSuccessMsg(`¡Lote ${newBatch.id} de ${qty} unidades registrado con éxito!`);
    setBatchQtyInput('');
    setBatchCostInput('');
    setBatchNotesInput('');
    setBatchCodeInput(`LOTE-2027-${(updatedBatches.length + 10).toString()}`);
    setTimeout(() => setBatchSuccessMsg(''), 4000);
  };

  // Filter orders by selected date period for Resumen Analíticas
  const filteredOrders = useMemo(() => {
    const now = new Date();
    return orders.filter(o => {
      const date = new Date(o.created_at);

      if (period === 'hoy') return date.toDateString() === now.toDateString();
      if (period === 'ayer') {
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        return date.toDateString() === yesterday.toDateString();
      }
      if (period === 'semana') {
        const weekAgo = new Date(now);
        weekAgo.setDate(now.getDate() - 7);
        return date >= weekAgo;
      }
      if (period === 'mes') {
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }
      if (period === 'custom' && startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        return date >= start && date <= end;
      }
      return true;
    });
  }, [orders, period, startDate, endDate]);

  const totalRevenue = useMemo(() => {
    return filteredOrders
      .filter(o => o.payment_status === 'completed')
      .reduce((sum, o) => sum + (o.total || 0), 0);
  }, [filteredOrders]);

  const totalProductsSold = useMemo(() => {
    return filteredOrders.reduce((sum, o) => {
      const orderItems = o.items || [];
      return sum + orderItems.reduce((iSum, item) => iSum + (item.quantity || 1), 0);
    }, 0);
  }, [filteredOrders]);

  const totalOrdersCount = filteredOrders.length;
  const avgOrderTicket = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;

  // TAG creation handler
  const handleCreateTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagCode.trim()) return alert('Ingresa el código serial (ej. STT-1050)');

    const cleanCode = tagCode.trim().toUpperCase();
    const cleanEmail = tagOwnerEmail.trim().toLowerCase() || 'admin@startap.com.pa';
    const cleanName = tagOwnerName.trim() || 'Cliente starTAP';
    const numericPrice = tagTipoActivacion === 'venta' ? (parseFloat(tagPrecioVenta) || 0) : 0;

    const newCardObj: NfcCard = {
      card_id: cleanCode,
      activation_code: cleanCode,
      owner_id: 'user-session',
      owner_name: cleanName,
      owner_email: cleanEmail,
      label: tagLabel.trim() || `Dispositivo TAP (${cleanCode})`,
      target_url: tagUrl.trim() || 'https://search.google.com/local/writereview?placeid=...',
      nfc_target_url: tagUrl.trim() || 'https://search.google.com/local/writereview?placeid=...',
      is_active: true,
      claimed: true,
      estado: 'configurado',
      tipo_activacion: tagTipoActivacion,
      precio_venta: numericPrice,
      type: tagType,
      channels: tagChannels,
      created_at: new Date().toISOString(),
    };

    const existingIdx = cards.findIndex(c => c.card_id === cleanCode);
    const updated = existingIdx !== -1
      ? cards.map((c, idx) => (idx === existingIdx ? newCardObj : c))
      : [newCardObj, ...cards];
    setCards(updated);
    dbLocal.setStorageItem('nfc_cards', updated);

    authService.getSession().then(session => {
      const token = session?.access_token;
      fetch('/api/admin/cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ action: 'upsert', card: newCardObj })
      }).catch(err => console.error('Error insertando tarjeta en API admin:', err));
    });

    // Registrar orden presencial en OMS / Inventario y disparar Analítica GA4
    if (tagTipoActivacion === 'venta' && numericPrice > 0) {
      const resVenta = dbLocal.registrarVentaVisita({
        cardId: cleanCode,
        precioVenta: numericPrice,
        customerName: cleanName,
        customerEmail: cleanEmail !== 'admin@startap.com.pa' ? cleanEmail : undefined,
        label: newCardObj.label,
        targetUrl: newCardObj.target_url,
        tipoActivacion: 'venta',
      });

      const txId = resVenta.order?.id || `PED-VISITA-${cleanCode.replace(/[^A-Za-z0-9]/g, '')}`;
      const prodId = cleanCode.startsWith('STTS-')
        ? 'stand-nfc-mesa'
        : cleanCode.startsWith('STTT-')
        ? 'tarjeta-nfc-bolsillo'
        : 'placa-nfc-mostrador';
      const prodName = cleanCode.startsWith('STTS-')
        ? 'Stand NFC de Mesa'
        : cleanCode.startsWith('STTT-')
        ? 'Tarjeta NFC de Bolsillo'
        : 'Placa NFC para Reseñas de Google';

      trackGA('purchase', {
        transaction_id: txId,
        value: numericPrice,
        currency: 'USD',
        affiliation: 'Venta Física Presencial',
        payment_type: tagMetodoPago,
        items: itemsParaGA([
          {
            product_id: prodId,
            sku: cleanCode,
            item_category: prodId,
            product_name: prodName,
            quantity: 1,
            price: numericPrice,
          },
        ]),
      });
    } else {
      if (tagTipoActivacion === 'regalia') {
        dbLocal.registrarVentaVisita({
          cardId: cleanCode,
          precioVenta: 0,
          customerName: cleanName,
          customerEmail: cleanEmail !== 'admin@startap.com.pa' ? cleanEmail : undefined,
          label: newCardObj.label,
          targetUrl: newCardObj.target_url,
          tipoActivacion: 'regalia',
        });
      }

      // Filtro de Regalías y Demos (total === 0): NO disparar 'purchase'
      trackGA('regalia_demo', {
        card_id: cleanCode,
        tipo_activacion: tagTipoActivacion,
      });
    }

    setTagSuccessMsg(`¡TAG "${newCardObj.card_id}" creado y registrado exitosamente!`);
    const nextTagCode = dbLocal.getNextStickerCode(tagHardwareType);
    setTagCode(nextTagCode);
    const labelMap: Record<'stand' | 'plate' | 'card' | 'demo', string> = {
      stand: 'Stand NFC de Mesa',
      plate: 'Placa NFC de Mostrador',
      card: 'Tarjeta NFC de Bolsillo',
      demo: 'Muestra Demo / Regalo',
    };
    setTagLabel(`${labelMap[tagHardwareType]} (${nextTagCode})`);
    setTagUrl('');
    setTagOwnerEmail('');
    setTagOwnerName('');
    setTimeout(() => setTagSuccessMsg(''), 4000);
  };

  // Pedidos que quedaron con tags pendientes (se reutilizan los 'orders' ya cargados)
  const pedidosConTagsPendientes = useMemo(
    () => (orders || []).filter((o) => o && Number((o as any).tags_pendientes || 0) > 0),
    [orders]
  );

  const copyToClipboard = (text: string, id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto text-center text-slate-500 py-24 space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-amber-500" />
        <p className="font-semibold text-sm">Cargando sistema de inventario por lotes y stock físico...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">

      {/* AVISO: pedidos que esperan tags porque no alcanzo el stock fisico */}
      {pedidosConTagsPendientes.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2 className="text-sm font-black text-amber-900">
              {pedidosConTagsPendientes.length} {pedidosConTagsPendientes.length === 1 ? 'pedido espera tags' : 'pedidos esperan tags'}
            </h2>
          </div>
          <p className="text-xs text-amber-800 mt-1">
            Estos pedidos se cobraron pero no habia tags libres en stock. Asignalos cuando entre el lote nuevo.
          </p>
          <ul className="mt-2 space-y-1">
            {pedidosConTagsPendientes.map((p) => (
              <li key={p.id} className="text-xs font-bold text-amber-900">
                Pedido {p.id} — faltan {p.tags_pendientes} tag{(p.tags_pendientes || 0) === 1 ? '' : 's'}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* TOP BAR & SUB-MODULE TABS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/master-control"
            className="p-2.5 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition shadow-2xs"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Boxes className="w-6 h-6 text-amber-500" />
                Gestión de Inventario & Control por Lotes
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {inventoryMetrics.totalPhysicalUnits} Uds. Físicas
              </span>
            </div>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              Control detallado de existencias en depósito, registro de lotes de importación y auditoría Kardex
            </p>
          </div>
        </div>

        {/* MAIN NAVIGATION TABS & BULK ACTION */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleOpenBulkModal('stand')}
            className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-2xl text-xs transition shadow-md ring-2 ring-amber-400/20"
          >
            <Boxes className="w-4 h-4" />
            <span>📦 Agregar en Lote (+Stock & Tags)</span>
          </button>

          <div className="flex items-center gap-1.5 bg-slate-200/70 p-1.5 rounded-2xl border border-slate-300/80 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('inventario_lotes')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'inventario_lotes'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <Boxes className="w-4 h-4 text-amber-400" />
              <span>Inventario & Lotes</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tags_hardware')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'tags_hardware'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <QrCode className="w-4 h-4 text-amber-400" />
              <span>Fichas TAGs ({cards.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('resumen_analiticas')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'resumen_analiticas'
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <PieChart className="w-4 h-4 text-amber-400" />
              <span>Rendimiento Financiero</span>
            </button>
          </div>
        </div>
      </div>

      {/* RECONCILIATION SUCCESS BANNER */}
      {reconcileSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{reconcileSuccessMsg}</span>
          </div>
          <button
            onClick={() => setReconcileSuccessMsg('')}
            className="text-emerald-700 hover:text-emerald-900 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: INVENTARIO DETALLADO DE PRODUCTOS Y REGISTRO POR LOTES             */}
      {/* ========================================================================= */}
      {activeTab === 'inventario_lotes' && (
        <div className="space-y-5">
          
          {/* FILA 1: TARJETAS KPI DE VALORACIÓN Y SALUD DE STOCK */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-amber-50/70 text-slate-900 p-3.5 rounded-2xl shadow-2xs border border-amber-200 flex flex-col justify-between">
              <span className="text-amber-900 text-[10px] font-bold uppercase tracking-wider block">Valoración de Stock (Costo)</span>
              <div className="mt-1.5">
                <span className="text-2xl font-black text-amber-700 font-mono">${inventoryMetrics.totalValuationCost.toFixed(2)}</span>
                <span className="text-[10px] text-amber-800/80 block mt-0.5">costo total en almacén</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Valoración Comercial</span>
              <div className="mt-1.5">
                <span className="text-2xl font-black text-emerald-600 font-mono">${inventoryMetrics.totalRetailValuation.toFixed(2)}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">PVP estimado de venta</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Unidades Físicas Total</span>
              <div className="mt-1.5">
                <span className="text-2xl font-black text-slate-900 font-mono">{inventoryMetrics.totalPhysicalUnits}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">piezas en existencia</span>
              </div>
            </div>

            <div className="bg-white border border-amber-200 p-3.5 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-amber-700 text-[10px] font-bold uppercase tracking-wider block">Alertas de Stock Bajo</span>
              <div className="mt-1.5">
                <span className="text-2xl font-black text-amber-700 font-mono">{inventoryMetrics.lowStockCount}</span>
                <span className="text-[10px] text-amber-600 block mt-0.5">SKUs requieren reorden</span>
              </div>
            </div>

            <div className="bg-white border border-rose-200 p-3.5 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-rose-600 text-[10px] font-bold uppercase tracking-wider block">Productos Agotados</span>
              <div className="mt-1.5">
                <span className="text-2xl font-black text-rose-700 font-mono">{inventoryMetrics.outOfStockCount}</span>
                <span className="text-[10px] text-rose-500 block mt-0.5">sin stock disponible</span>
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-3.5 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Lotes Activos</span>
              <div className="mt-1.5">
                <span className="text-2xl font-black text-blue-600 font-mono">{inventoryMetrics.activeBatchesCount}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">remesas en stock</span>
              </div>
            </div>
          </div>

          {/* FILA 2: ASISTENTE CORRELATIVO EN LOTE (5 COLS) + AUDITORÍA DE CUADRE HORIZONTAL (7 COLS) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            
            {/* IZQUIERDA: MÓDULO DE AGREGAR EN LOTE */}
            <div className="lg:col-span-5 bg-gradient-to-br from-amber-50 via-white to-orange-50/50 text-slate-900 rounded-3xl p-5 shadow-xs border-2 border-amber-200 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                    <Boxes className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-tight text-slate-900">
                      Módulo de Agregar en Lote
                    </h2>
                    <span className="text-[10px] text-amber-700 font-bold block">
                      Generador Correlativo (<code className="font-mono">STTS-</code>, <code className="font-mono">STT-</code>, <code className="font-mono">STTT-</code>) + Cuadre Automático
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenBulkModal('stand')}
                  className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-[11px] uppercase tracking-wider transition flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Asistente</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenBulkModal('stand')}
                  className="p-2.5 rounded-xl bg-white hover:bg-amber-500 hover:text-slate-950 border border-amber-200 text-slate-800 font-bold text-xs transition text-center shadow-2xs flex flex-col items-center justify-center gap-0.5"
                >
                  <span>🏢 + Stand NFC</span>
                  <span className="text-[9px] font-mono opacity-75">Serie STTS-</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenBulkModal('plate')}
                  className="p-2.5 rounded-xl bg-white hover:bg-amber-500 hover:text-slate-950 border border-amber-200 text-slate-800 font-bold text-xs transition text-center shadow-2xs flex flex-col items-center justify-center gap-0.5"
                >
                  <span>🏷️ + Placa NFC</span>
                  <span className="text-[9px] font-mono opacity-75">Serie STT-</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenBulkModal('card')}
                  className="p-2.5 rounded-xl bg-white hover:bg-amber-500 hover:text-slate-950 border border-amber-200 text-slate-800 font-bold text-xs transition text-center shadow-2xs flex flex-col items-center justify-center gap-0.5"
                >
                  <span>💳 + Tarjeta NFC</span>
                  <span className="text-[9px] font-mono opacity-75">Serie STTT-</span>
                </button>
              </div>
            </div>

            {/* DERECHA: AUDITORÍA DE CUADRE EN TARJETAS HORIZONTALES */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">
                      Auditoría de Cuadre (Tags No Reclamados vs Stock Almacén)
                    </h3>
                    <p className="text-[10px] text-slate-500">Verificación en tiempo real entre dispositivos físicos libres y existencias contables.</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={loadData}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 transition"
                    title="Recalcular auditoría"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleReconcileStock}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-[11px] transition flex items-center gap-1.5 shadow-2xs"
                  >
                    <RefreshCw className="w-3 h-3 text-amber-400" />
                    <span>Sincronizar & Cuadrar</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {auditItems.map(item => (
                  <div
                    key={item.productId}
                    className="p-3 rounded-2xl border bg-slate-50/80 border-slate-200 text-xs flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-bold text-slate-900 text-[11px] leading-tight line-clamp-1">{item.productName}</span>
                      {item.isBalanced ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300 shrink-0">
                          <Check className="w-2.5 h-2.5 text-emerald-600" /> OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-300 shrink-0">
                          Dif: {item.difference > 0 ? `+${item.difference}` : item.difference}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/70">
                      <span className="text-slate-500">
                        Tags: <strong className="text-slate-900 font-mono">{item.unclaimedTagsCount}</strong>
                      </span>
                      <span className="text-slate-500">
                        Stock: <strong className="text-slate-900 font-mono">{item.recordedStock}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* FILA 3: TABLA DE CONTROL DE EXISTENCIAS A ANCHO COMPLETO (SIN ESPACIOS VACÍOS) */}
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <Warehouse className="w-5 h-5 text-slate-700" />
                  Inventario Físico de Productos ({filteredProductStocks.length})
                </h2>
                <p className="text-xs text-slate-500">Existencias actuales, valoración en costo/comercial y ajuste directo de stock.</p>
              </div>

              {/* CONTROLES DE BÚSQUEDA Y FILTRO EN LÍNEA */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs w-full lg:w-auto lg:min-w-[540px]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    placeholder="Buscar producto o SKU..."
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-xl font-medium outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 outline-none cursor-pointer"
                >
                  <option value="all">Todas las Categorías</option>
                  <option value="plates">Placas de Mostrador</option>
                  <option value="cards">Tarjetas NFC</option>
                  <option value="accessories">Accesorios</option>
                </select>

                <select
                  value={stockStatusFilter}
                  onChange={e => setStockStatusFilter(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-800 outline-none cursor-pointer"
                >
                  <option value="all">Todos los Estados</option>
                  <option value="normal">Normal (En Stock)</option>
                  <option value="low">Alerta Stock Bajo</option>
                  <option value="out">Agotado</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
                    <th className="py-3 px-4">SKU / Producto</th>
                    <th className="py-3 px-3 text-center">Stock Actual</th>
                    <th className="py-3 px-3 text-right">Costo Unit.</th>
                    <th className="py-3 px-3 text-right">Precio Venta</th>
                    <th className="py-3 px-3 text-right">Valor Costo</th>
                    <th className="py-3 px-3 text-right">Valor Comercial</th>
                    <th className="py-3 px-3 text-center">Estado</th>
                    <th className="py-3 px-4 text-center">Ajuste Directo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredProductStocks.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-slate-400 italic">
                        No se encontraron productos en el filtro seleccionado.
                      </td>
                    </tr>
                  ) : (
                    filteredProductStocks.map(prod => {
                      const currentStock = prod.current_stock || 0;
                      const minAlert = prod.min_alert_stock || 10;
                      const unitCost = typeof prod.unit_cost === 'number' && !isNaN(prod.unit_cost) ? prod.unit_cost : 0;
                      const sellingPrice = typeof prod.selling_price === 'number' && !isNaN(prod.selling_price) ? prod.selling_price : 0;

                      const isLow = currentStock <= minAlert && currentStock > 0;
                      const isOut = currentStock === 0;
                      const isBundle = prod.is_bundle || prod.product_id.includes('pack');
                      const costVal = currentStock * unitCost;
                      const retailVal = currentStock * sellingPrice;

                      return (
                        <tr key={prod.product_id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 shrink-0">
                                {prod.sku || 'STP-0000'}
                              </span>
                              <span className="font-bold text-slate-900 truncate">
                                {prod.name || prod.product_id}
                              </span>
                              {isBundle && (
                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-purple-100 text-purple-800 border border-purple-300 rounded shrink-0">
                                  Combo Virtual
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-center font-mono font-black text-base text-slate-900">
                            {currentStock} ud.
                            {isBundle && <span className="text-[10px] font-bold text-purple-700 block -mt-1">(armables)</span>}
                          </td>

                          <td className="py-3 px-3 text-right font-mono font-semibold text-slate-600">
                            ${unitCost.toFixed(2)}
                          </td>

                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                            ${sellingPrice.toFixed(2)}
                          </td>

                          <td className="py-3 px-3 text-right font-mono font-black">
                            {isBundle ? (
                              <span className="text-[11px] font-bold text-slate-400 italic" title="No suma al total para evitar duplicar existencias de insumos">
                                $0.00 (Combo)
                              </span>
                            ) : (
                              <span className="text-amber-700">${costVal.toFixed(2)}</span>
                            )}
                          </td>

                          <td className="py-3 px-3 text-right font-mono font-black">
                            {isBundle ? (
                              <span className="text-[11px] font-bold text-slate-400 italic" title="Derivado de 1 Placa + 2 Tarjetas físicas">
                                $0.00 (Combo)
                              </span>
                            ) : (
                              <span className="text-emerald-700">${retailVal.toFixed(2)}</span>
                            )}
                          </td>

                          <td className="py-3 px-3 text-center">
                            {isOut ? (
                              <span className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-300 rounded font-bold uppercase text-[10px]">
                                Agotado
                              </span>
                            ) : isLow ? (
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded font-bold uppercase text-[10px]">
                                Stock Bajo ({prod.min_alert_stock})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-bold uppercase text-[10px]">
                                Disponible
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4 text-center">
                            <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(prod.product_id, -1)}
                                className="w-6 h-6 bg-white hover:bg-rose-50 text-rose-600 rounded-lg flex items-center justify-center font-bold shadow-2xs border border-slate-200 active:scale-95"
                                title="Disminuir 1 unidad"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-mono font-bold px-1.5 text-[11px] text-slate-800">{prod.current_stock}</span>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(prod.product_id, 1)}
                                className="w-6 h-6 bg-white hover:bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center font-bold shadow-2xs border border-slate-200 active:scale-95"
                                title="Aumentar 1 unidad"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* FILA 4: 3 PANELES SIMÉTRICOS (ENTRADA MANUAL 4 COLS + LOTES 5 COLS + KARDEX 3 COLS) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            
            {/* COL 1 (4 COLS): FORMULARIO ENTRADA MANUAL RÁPIDA */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="border-b border-slate-100 pb-3 mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Truck className="w-4 h-4 text-amber-600" />
                      Entrada Manual Rápida
                    </h3>
                    <p className="text-[11px] text-slate-500">Registro contable directo de remesas.</p>
                  </div>
                </div>

                {batchSuccessMsg && (
                  <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{batchSuccessMsg}</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleCreateBatch} className="space-y-3 text-xs flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 text-[11px]">Código de Lote *</label>
                      <input
                        type="text"
                        required
                        value={batchCodeInput}
                        onChange={e => setBatchCodeInput(e.target.value)}
                        placeholder="LOTE-2027-09C"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 text-[11px]">Proveedor</label>
                      <input
                        type="text"
                        value={batchSupplierInput}
                        onChange={e => setBatchSupplierInput(e.target.value)}
                        placeholder="Fabricante / Origen"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 text-[11px]">Producto Asociado *</label>
                    <select
                      value={batchProductSelect}
                      onChange={e => setBatchProductSelect(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 outline-none cursor-pointer"
                    >
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (${p.price.toFixed(2)})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 text-[11px]">Cantidad (Piezas) *</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={batchQtyInput}
                        onChange={e => setBatchQtyInput(e.target.value)}
                        placeholder="Ej. 100"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 text-[11px]">Costo Unit. ($ USD) *</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={batchCostInput}
                        onChange={e => setBatchCostInput(e.target.value)}
                        placeholder="Ej. 4.50"
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 text-[11px]">Notas / Especificaciones</label>
                    <input
                      type="text"
                      value={batchNotesInput}
                      onChange={e => setBatchNotesInput(e.target.value)}
                      placeholder="Detalles de acabado acrílico, chip NTAG216, etc."
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 mt-3 bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  <Plus className="w-4 h-4 text-amber-400" />
                  <span>Ingresar Lote a Inventario</span>
                </button>
              </form>
            </div>

            {/* COL 2 (5 COLS): HISTORIAL DE LOTES DE IMPORTACIÓN Y PRODUCCIÓN */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <History className="w-4 h-4 text-slate-700" />
                      Lotes de Importación ({batches.length})
                    </h2>
                    <p className="text-[11px] text-slate-500">Histórico de remesas recibidas y saldo por lote.</p>
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[290px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-slate-50 z-10">
                      <tr className="text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                        <th className="p-3">Código Lote</th>
                        <th className="p-3">Producto</th>
                        <th className="p-3 text-center">Rest. / Inicial</th>
                        <th className="p-3 text-right">Costo</th>
                        <th className="p-3 text-center">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {batches.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 italic">No se registran lotes aún.</td>
                        </tr>
                      ) : (
                        batches.map(b => (
                          <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-2.5 font-mono font-black text-slate-900 whitespace-nowrap">
                              <span className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded text-[11px] inline-block font-bold">
                                {b.id}
                              </span>
                            </td>
                            <td className="p-2.5 font-bold text-slate-900 max-w-[140px] truncate">
                              {b.product_name}
                            </td>
                            <td className="p-2.5 text-center font-mono">
                              <span className="font-black text-amber-700">{b.quantity_remaining}</span>
                              <span className="text-slate-400"> / {b.quantity_initial}</span>
                            </td>
                            <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                              ${b.unit_cost.toFixed(2)}
                            </td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-bold uppercase text-[9px]">
                                {b.status === 'active' ? 'Activo' : 'Agotado'}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                <span>
                  Total inicial: <strong className="font-mono text-slate-900">{batches.reduce((acc, b) => acc + (b.quantity_initial || 0), 0)} ud.</strong>
                </span>
                <span>
                  Disponible en lotes: <strong className="font-mono text-amber-700">{batches.reduce((acc, b) => acc + (b.quantity_remaining || 0), 0)} ud.</strong>
                </span>
              </div>
            </div>

            {/* COL 3 (3 COLS): AUDITORÍA KARDEX DE MOVIMIENTOS RECIENTES */}
            <div className="lg:col-span-3 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-slate-700" />
                      Kardex ({stockMovements.length})
                    </h2>
                    <p className="text-[11px] text-slate-500">Últimas entradas y salidas.</p>
                  </div>
                </div>

                <div className="space-y-2 p-3 max-h-[290px] overflow-y-auto">
                  {stockMovements.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-6 text-center">No hay movimientos registrados.</p>
                  ) : (
                    stockMovements.slice(0, 12).map(m => (
                      <div key={m.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${
                              m.quantity_change > 0
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-rose-100 text-rose-800 border border-rose-300'
                            }`}>
                              {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                            </span>
                            <span className="font-bold text-slate-900 truncate text-[11px]">{m.product_name}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono truncate">
                            {m.reference} · {new Date(m.created_at).toLocaleTimeString('es-PA', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                        <span className="font-mono font-black text-slate-900 text-[11px] shrink-0">
                          {m.resulting_stock} ud.
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
                <span>
                  Entradas: <strong className="font-mono text-emerald-700">{stockMovements.filter(m => m.quantity_change > 0).length}</strong>
                </span>
                <span>
                  Salidas: <strong className="font-mono text-rose-700">{stockMovements.filter(m => m.quantity_change < 0).length}</strong>
                </span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: INVENTARIO DE FICHAS Y DISPOSITIVOS TAGS (STT-XXXX)                */}
      {/* ========================================================================= */}
      {activeTab === 'tags_hardware' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* LEFT: REGISTRO Y PROGRAMACIÓN DE DISPOSITIVO TAG */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-amber-500" />
                    Programar Dispositivo TAG
                  </h2>
                  <p className="text-xs text-slate-500">Asigna el código de pegatina a la URL de redirección final.</p>
                </div>
              </div>

              {tagSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{tagSuccessMsg}</span>
                </div>
              )}

              {/* Selector de Hardware / Formato */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Formato de Dispositivo / Hardware *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleHardwareTypeChange('stand')}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      tagHardwareType === 'stand'
                        ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-sm">🏢</span>
                      <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${
                        tagHardwareType === 'stand' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        STTS-
                      </span>
                    </div>
                    <p className="text-[11px] font-black text-slate-900 leading-tight">Stand NFC</p>
                    <p className="text-[9px] text-slate-500">Mesa / Mostrador</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleHardwareTypeChange('plate')}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      tagHardwareType === 'plate'
                        ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-sm">🏷️</span>
                      <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${
                        tagHardwareType === 'plate' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        STT-
                      </span>
                    </div>
                    <p className="text-[11px] font-black text-slate-900 leading-tight">Placa NFC</p>
                    <p className="text-[9px] text-slate-500">Acrílica Pequeña</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleHardwareTypeChange('card')}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      tagHardwareType === 'card'
                        ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-sm">💳</span>
                      <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${
                        tagHardwareType === 'card' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        STTT-
                      </span>
                    </div>
                    <p className="text-[11px] font-black text-slate-900 leading-tight">Tarjeta NFC</p>
                    <p className="text-[9px] text-slate-500">PVC Bolsillo</p>
                  </button>
                </div>
              </div>

              <form onSubmit={handleCreateTag} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Código TAG (Serial) *</label>
                    <input
                      type="text"
                      required
                      value={tagCode}
                      onChange={e => setTagCode(e.target.value)}
                      placeholder="Ej. STTS-1001"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Etiqueta / Local *</label>
                    <input
                      type="text"
                      required
                      value={tagLabel}
                      onChange={e => setTagLabel(e.target.value)}
                      placeholder="Ej. Stand NFC - Café Panamá"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">URL de Destino (Redirección NFC / QR) *</label>
                  <input
                    type="url"
                    required
                    value={tagUrl}
                    onChange={e => setTagUrl(e.target.value)}
                    placeholder="https://search.google.com/local/writereview?placeid=..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Tipo de Ficha</label>
                    <select
                      value={tagType}
                      onChange={e => setTagType(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="google">Google Reviews ⭐</option>
                      <option value="instagram">Instagram 📸</option>
                      <option value="tiktok">TikTok 🎵</option>
                      <option value="whatsapp">WhatsApp 💬</option>
                      <option value="facebook">Facebook 👍</option>
                      <option value="tripadvisor">TripAdvisor 🦉</option>
                      <option value="vcard">vCard / Contacto 👤</option>
                      <option value="airbnb">Airbnb 🏠</option>
                      <option value="custom">Menú / Sitio Web 🔗</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Canales Habilitados</label>
                    <select
                      value={tagChannels}
                      onChange={e => setTagChannels(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="both">NFC + Código QR (Ambos)</option>
                      <option value="nfc">Solo NFC Contactless</option>
                      <option value="qr">Solo Código QR</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Email del Cliente</label>
                    <input
                      type="email"
                      value={tagOwnerEmail}
                      onChange={e => setTagOwnerEmail(e.target.value)}
                      placeholder="cliente@correo.com"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Nombre Propietario</label>
                    <input
                      type="text"
                      value={tagOwnerName}
                      onChange={e => setTagOwnerName(e.target.value)}
                      placeholder="Nombre del negocio"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium text-slate-900 outline-none"
                    />
                  </div>
                </div>

                {/* Tipo de Activación (Venta Física vs Regalía / Demo) */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">Modalidad de Activación (GA4 + OMS)</label>
                    <div className="flex bg-white border border-slate-200 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTagTipoActivacion('venta');
                          if (tagPrecioVenta === '0') setTagPrecioVenta('35');
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                          tagTipoActivacion === 'venta'
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        💵 Venta ($ &gt; 0)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTagTipoActivacion('regalia');
                          setTagPrecioVenta('0');
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                          tagTipoActivacion === 'regalia'
                            ? 'bg-amber-500 text-white shadow-2xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        🎁 Regalía / Demo ($0)
                      </button>
                    </div>
                  </div>

                  {tagTipoActivacion === 'venta' ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600">Monto Cobrado ($ USD)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={tagPrecioVenta}
                          onChange={e => setTagPrecioVenta(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-600">Método de Pago</label>
                        <select
                          value={tagMetodoPago}
                          onChange={e => setTagMetodoPago(e.target.value as 'Yappy' | 'Efectivo' | 'ACH' | 'Tarjeta / POS')}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 outline-none"
                        >
                          <option value="Yappy">Yappy Comercial</option>
                          <option value="Efectivo">Efectivo</option>
                          <option value="ACH">Transferencia ACH</option>
                          <option value="Tarjeta / POS">Tarjeta / POS</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg font-medium">
                      Se registrará con costo <strong>$0.00</strong> y disparará <code>regalia_demo</code> en GA4 sin distorsionar el ticket promedio de ventas.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>Crear y Vincular Dispositivo TAG</span>
                </button>
              </form>
            </div>

            {/* RIGHT: LISTADO DE TAGS REGISTRADOS CON FILTRO POR DISPOSITIVO Y PAGINACIÓN */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between">
              <div className="p-5 bg-slate-50 border-b border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-slate-700" />
                      Inventario de TAGs Registrados ({filteredCards.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      {filteredCards.length > 0
                        ? `Mostrando ${(safeTagPage - 1) * tagPageSize + 1}–${Math.min(safeTagPage * tagPageSize, filteredCards.length)} de ${filteredCards.length} fichas registradas.`
                        : 'Fichas activas y listas para clientes.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Por página:</label>
                    <select
                      value={tagPageSize}
                      onChange={e => setTagPageSize(Number(e.target.value))}
                      className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value={10}>10 TAGs</option>
                      <option value={15}>15 TAGs</option>
                      <option value={25}>25 TAGs</option>
                      <option value={50}>50 TAGs</option>
                      <option value={100}>100 TAGs</option>
                    </select>
                  </div>
                </div>

                {/* Filtros de Hardware y Búsqueda */}
                <div className="space-y-2 pt-1">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={tagSearch}
                        onChange={e => setTagSearch(e.target.value)}
                        placeholder="Buscar por serial, local o propietario..."
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  {/* Pills de formato de dispositivo */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setTagHardwareFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        tagHardwareFilter === 'all'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <span>Todos los Formatos</span>
                      <span className="text-[10px] opacity-75 font-mono">({cards.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTagHardwareFilter('stand')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        tagHardwareFilter === 'stand'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <span>🏢 Stands NFC (STTS-)</span>
                      <span className="text-[10px] opacity-75 font-mono">
                        ({cards.filter(c => (c.card_id || '').toUpperCase().startsWith('STTS-') || (c.label && c.label.toLowerCase().includes('stand'))).length})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTagHardwareFilter('plate')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        tagHardwareFilter === 'plate'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <span>🏷️ Placas (STT-)</span>
                      <span className="text-[10px] opacity-75 font-mono">
                        ({cards.filter(c => !(c.card_id || '').toUpperCase().startsWith('STTS-') && !(c.card_id || '').toUpperCase().startsWith('STTT-') && !(c.label && (c.label.toLowerCase().includes('stand') || c.label.toLowerCase().includes('tarjeta')))).length})
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTagHardwareFilter('card')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        tagHardwareFilter === 'card'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <span>💳 Tarjetas (STTT-)</span>
                      <span className="text-[10px] opacity-75 font-mono">
                        ({cards.filter(c => (c.card_id || '').toUpperCase().startsWith('STTT-') || (c.label && c.label.toLowerCase().includes('tarjeta'))).length})
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto p-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider">
                      <th className="p-3">Serial TAG</th>
                      <th className="p-3">Formato</th>
                      <th className="p-3">Etiqueta</th>
                      <th className="p-3">Red</th>
                      <th className="p-3">Propietario</th>
                      <th className="p-3 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {paginatedCards.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400 italic">No hay dispositivos TAG que coincidan con el filtro.</td>
                      </tr>
                    ) : (
                      paginatedCards.map(c => {
                        const redirectUrl = `https://startap.com.pa/r/${c.card_id}`;
                        const isStandTag = (c.card_id || '').toUpperCase().startsWith('STTS-') || (c.label && c.label.toLowerCase().includes('stand'));
                        const isCardTag = (c.card_id || '').toUpperCase().startsWith('STTT-') || (c.label && c.label.toLowerCase().includes('tarjeta'));
                        
                        return (
                          <tr key={c.card_id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 font-mono font-black text-slate-900">
                              <span className="bg-slate-100 border border-slate-300 px-2 py-0.5 rounded">
                                {c.card_id}
                              </span>
                            </td>
                            <td className="p-3">
                              {isStandTag ? (
                                <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded font-bold text-[10px] border border-purple-200">
                                  🏢 Stand NFC
                                </span>
                              ) : isCardTag ? (
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-bold text-[10px] border border-blue-200">
                                  💳 Tarjeta NFC
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded font-bold text-[10px] border border-amber-200">
                                  🏷️ Placa NFC
                                </span>
                              )}
                            </td>
                            <td className="p-3 font-bold text-slate-900 max-w-[150px] truncate">
                              {c.label || 'Sin etiqueta'}
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 bg-amber-50 text-amber-800 rounded font-bold uppercase text-[10px] border border-amber-200">
                                {c.type || 'google'}
                              </span>
                            </td>
                            <td className="p-3">
                              <p className="font-semibold text-slate-800">{c.owner_name || 'En Stock'}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{c.owner_email}</p>
                            </td>
                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => copyToClipboard(redirectUrl, c.card_id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold transition"
                              >
                                {copiedId === c.card_id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span className="text-emerald-700">¡Copiado!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                                    <span>Copiar Enlace</span>
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* BARRA DE PAGINACIÓN DE INVENTARIO DE TAGS */}
              {filteredCards.length > 0 && (
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="text-slate-600 font-semibold">
                    Mostrando{' '}
                    <span className="font-black text-slate-900">
                      {(safeTagPage - 1) * tagPageSize + 1}
                    </span>
                    {' – '}
                    <span className="font-black text-slate-900">
                      {Math.min(safeTagPage * tagPageSize, filteredCards.length)}
                    </span>{' '}
                    de <span className="font-black text-slate-900">{filteredCards.length}</span> TAGs
                  </div>

                  <div className="flex items-center gap-1 flex-wrap justify-center">
                    <button
                      type="button"
                      onClick={() => setTagPage(1)}
                      disabled={safeTagPage <= 1}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold disabled:opacity-40 disabled:pointer-events-none transition"
                      title="Primera página"
                    >
                      «
                    </button>
                    <button
                      type="button"
                      onClick={() => setTagPage(p => Math.max(1, p - 1))}
                      disabled={safeTagPage <= 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold disabled:opacity-40 disabled:pointer-events-none transition"
                    >
                      ‹ Anterior
                    </button>

                    {Array.from({ length: totalTagPages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === totalTagPages || Math.abs(p - safeTagPage) <= 1)
                      .reduce<Array<number | 'ellipsis'>>((acc, p, idx, arr) => {
                        if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                          acc.push('ellipsis');
                        }
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span key={`ellipsis-${idx}`} className="px-1.5 text-slate-400 font-bold">
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setTagPage(item)}
                            className={`min-w-[32px] px-2.5 py-1.5 rounded-lg font-black transition ${
                              safeTagPage === item
                                ? 'bg-amber-500 text-slate-950 shadow-2xs'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}

                    <button
                      type="button"
                      onClick={() => setTagPage(p => Math.min(totalTagPages, p + 1))}
                      disabled={safeTagPage >= totalTagPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold disabled:opacity-40 disabled:pointer-events-none transition"
                    >
                      Siguiente ›
                    </button>
                    <button
                      type="button"
                      onClick={() => setTagPage(totalTagPages)}
                      disabled={safeTagPage >= totalTagPages}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold disabled:opacity-40 disabled:pointer-events-none transition"
                      title="Última página"
                    >
                      »
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: RENDIMIENTO FINANCIERO & ANALÍTICAS                                */}
      {/* ========================================================================= */}
      {activeTab === 'resumen_analiticas' && (
        <div className="space-y-8">
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-amber-50 border border-amber-200 p-4.5 rounded-2xl shadow-2xs">
              <span className="text-amber-800 text-[10px] font-bold uppercase tracking-wider block">Ventas Totales ($ USD)</span>
              <span className="text-2xl font-black text-amber-700 font-mono mt-1 block">${totalRevenue.toFixed(2)}</span>
            </div>

            <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-2xs">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Unidades Vendidas</span>
              <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">{totalProductsSold}</span>
            </div>

            <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-2xs">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Órdenes Procesadas</span>
              <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">{totalOrdersCount}</span>
            </div>

            <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-2xs">
              <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Ticket Promedio</span>
              <span className="text-2xl font-black text-emerald-600 font-mono mt-1 block">${avgOrderTicket.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
            <h2 className="text-base font-black text-slate-900 uppercase tracking-tight mb-2">
              Resumen Financiero Comercial
            </h2>
            <p className="text-xs text-slate-500">
              Métricas consolidadas de transacciones y ventas acumuladas.
            </p>
          </div>

        </div>
      )}

      {/* BULK ADD BATCH MODAL */}
      <BulkAddBatchModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onSuccess={loadData}
        initialHardwareType={bulkHardwareType}
      />

    </div>
  );
}
