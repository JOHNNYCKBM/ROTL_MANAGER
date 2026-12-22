import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Box, Check,
  ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Download, Eye,
  FileSpreadsheet, Filter, History, Image as ImageIcon, Package, Plus,
  RefreshCw, Search, ShieldAlert, SlidersHorizontal, Truck, Warehouse, X,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { authService } from '../services/authService';
import { stockService } from '../services/stockService';
import '../styles/Stock.css';

const PREVIEW = import.meta.env.VITE_ENABLE_DASHBOARD_PREVIEW === 'true';
const THEME_KEY = 'rotl_dashboard_theme';
const DEMO_USER = { firstName: 'Jean', lastName: 'Dupont', role: 'ADMIN', companyName: 'ROTL SARL', notificationsCount: 3 };
const DEMO_STORES = [{ id: 'store-1', name: 'Magasin central' }, { id: 'store-2', name: 'Magasin secondaire' }];
const DEMO_CATEGORIES = [{ id: 'cat-food', name: 'Alimentation' }, { id: 'cat-care', name: 'Entretien' }, { id: 'cat-drink', name: 'Boissons' }];
const DEMO_STOCKS = [
  { id: 'stk-1', productId: 'p-1', product: { id: 'p-1', name: 'Riz parfumé 25 kg', reference: 'ALI-001', categoryName: 'Alimentation', salePrice: 32000, purchasePrice: 25000 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 45, reservedQuantity: 0, minimumStock: 10, unit: 'Sac' },
  { id: 'stk-2', productId: 'p-2', product: { id: 'p-2', name: 'Huile végétale 1 L', reference: 'MAIS-001', categoryName: 'Alimentation', salePrice: 4500, purchasePrice: 3000 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 8, reservedQuantity: 0, minimumStock: 10, unit: 'Bouteille' },
  { id: 'stk-3', productId: 'p-3', product: { id: 'p-3', name: 'Sucre 1 kg', reference: 'SUCR-001', categoryName: 'Alimentation', salePrice: 2000, purchasePrice: 1500 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 120, reservedQuantity: 0, minimumStock: 20, unit: 'Paquet' },
  { id: 'stk-4', productId: 'p-4', product: { id: 'p-4', name: 'Lait en poudre 400 g', reference: 'LAIT-001', categoryName: 'Alimentation', salePrice: 6000, purchasePrice: 4800 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 0, reservedQuantity: 0, minimumStock: 10, unit: 'Boîte' },
  { id: 'stk-5', productId: 'p-5', product: { id: 'p-5', name: 'Lessive Ariel 1 kg', reference: 'BURE-001', categoryName: 'Entretien', salePrice: 2800, purchasePrice: 2000 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 5, reservedQuantity: 0, minimumStock: 10, unit: 'Paquet' },
  { id: 'stk-6', productId: 'p-6', product: { id: 'p-6', name: 'Coca-Cola 50 cl', reference: 'COCA-001', categoryName: 'Boissons', salePrice: 1500, purchasePrice: 1000 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 32, reservedQuantity: 0, minimumStock: 10, unit: 'Bouteille' },
  { id: 'stk-7', productId: 'p-7', product: { id: 'p-7', name: 'Biscuits Petit Beurre', reference: 'BIS-001', categoryName: 'Alimentation', salePrice: 1500, purchasePrice: 1000 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 0, reservedQuantity: 0, minimumStock: 5, unit: 'Paquet' },
  { id: 'stk-8', productId: 'p-8', product: { id: 'p-8', name: 'Spaghetti 500 g', reference: 'SPA-001', categoryName: 'Alimentation', salePrice: 1800, purchasePrice: 1200 }, storeId: 'store-1', storeName: 'Magasin central', availableQuantity: 76, reservedQuantity: 0, minimumStock: 10, unit: 'Paquet' },
];
const DEMO_MOVEMENTS = [
  { id: 'mv-1', number: 'ENT-2026-0012', type: 'ENTRY', productName: 'Riz parfumé 25 kg', reference: 'ALI-001', storeName: 'Magasin central', quantity: 50, createdAt: '2026-12-21T14:20:00', userName: 'Administrateur', reason: 'Réapprovisionnement', status: 'COMPLETED' },
  { id: 'mv-2', number: 'SOR-2026-0008', type: 'EXIT', productName: 'Huile végétale 1 L', reference: 'MAIS-001', storeName: 'Magasin central', quantity: -10, createdAt: '2026-12-21T13:45:00', userName: 'Gestionnaire', reason: 'Produit endommagé', status: 'COMPLETED' },
  { id: 'mv-3', number: 'ADJ-2026-0004', type: 'ADJUSTMENT', productName: 'Sucre 1 kg', reference: 'SUCR-001', storeName: 'Magasin central', quantity: 5, createdAt: '2026-12-20T10:45:00', userName: 'Administrateur', reason: 'Comptage physique', status: 'COMPLETED' },
];
const dataOf = value => value?.data ?? value?.result ?? value ?? {};
const listOf = value => { const data = dataOf(value); return Array.isArray(data) ? data : data?.content ?? data?.items ?? data?.stocks ?? data?.movements ?? data?.alerts ?? data?.stores ?? []; };
const money = value => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Number(value) || 0);
const productOf = row => row?.product ?? row ?? {};
const productId = row => row?.productId ?? productOf(row)?.id ?? row?.id;
const productName = row => productOf(row)?.name ?? productOf(row)?.productName ?? row?.productName ?? 'Produit';
const productRef = row => productOf(row)?.reference ?? productOf(row)?.code ?? row?.reference ?? '—';
const productImage = row => productOf(row)?.imageUrl ?? productOf(row)?.photoUrl ?? productOf(row)?.image?.url ?? '';
const quantityOf = row => Number(row?.availableQuantity ?? row?.quantityAvailable ?? row?.availableStock ?? row?.stock ?? row?.quantity ?? 0);
const reservedOf = row => Number(row?.reservedQuantity ?? row?.reservedStock ?? 0);
const minimumOf = row => Number(row?.minimumStock ?? row?.minStock ?? row?.alertThreshold ?? row?.threshold ?? 0);
const categoryOf = row => productOf(row)?.category?.name ?? productOf(row)?.categoryName ?? row?.categoryName ?? '—';
const statusOf = row => {
  if (String(productOf(row)?.status ?? '').toUpperCase() === 'INACTIVE') return 'UNAVAILABLE';
  const status = String(row?.stockStatus ?? row?.status ?? '').toUpperCase();
  if (['OUT', 'OUT_OF_STOCK', 'EMPTY', 'RUPTURE'].includes(status)) return 'OUT';
  if (['LOW', 'LOW_STOCK', 'WARNING', 'FAIBLE'].includes(status)) return 'LOW';
  if (['UNAVAILABLE', 'INACTIVE'].includes(status)) return 'UNAVAILABLE';
  const quantity = quantityOf(row);
  return quantity <= 0 ? 'OUT' : quantity <= minimumOf(row) ? 'LOW' : 'AVAILABLE';
};
const STATUS_LABEL = { AVAILABLE: 'En stock', LOW: 'Stock faible', OUT: 'Rupture', UNAVAILABLE: 'Indisponible' };
const MOVEMENT_LABEL = { ENTRY: 'Entrée', EXIT: 'Sortie', SALE: 'Vente POS', TRANSFER_IN: 'Transfert entrant', TRANSFER_OUT: 'Transfert sortant', ADJUSTMENT: 'Ajustement', RETURN: 'Retour' };
const ACTIONS = [
  { id: 'entry', label: 'Entrée de stock', icon: ArrowDownLeft },
  { id: 'exit', label: 'Sortie de stock', icon: ArrowUpRight },
  { id: 'transfer', label: 'Transfert', icon: ArrowLeftRight },
  { id: 'adjustment', label: 'Ajustement', icon: SlidersHorizontal },
  { id: 'inventory', label: 'Inventaire', icon: ClipboardList },
];
const EMPTY_FORM = { storeId: '', destinationStoreId: '', productId: '', quantity: '', physicalQuantity: '', unitCost: '', supplier: '', reference: '', reason: 'OTHER', date: new Date().toISOString().slice(0, 10), comment: '' };

const ACTION_PERMISSIONS = {
  entry: ['stock.entry.create', 'stock.write', 'stock.manage'],
  exit: ['stock.exit.create', 'stock.write', 'stock.manage'],
  transfer: ['stock.transfer.create', 'stock.manage'],
  adjustment: ['stock.adjustment.create', 'stock.manage'],
  inventory: ['stock.inventory.create', 'inventory.manage', 'stock.manage'],
  import: ['stock.import', 'stock.manage'],
  export: ['stock.export', 'stock.read', 'stock.manage'],
};
function canOperateStock(user, action) {
  const rawRole = user?.role?.name ?? user?.role ?? user?.roles?.[0]?.name ?? user?.roles?.[0] ?? '';
  const role = String(rawRole).toUpperCase().replaceAll('-', '_');
  const permissions = user?.permissions ?? user?.role?.permissions ?? [];
  if (Array.isArray(permissions) && permissions.length) {
    return (ACTION_PERMISSIONS[action] ?? []).some(permission => permissions.includes(permission));
  }
  return ['SUPER_ADMIN', 'ADMIN', 'MANAGER'].includes(role);
}

function Metric({ icon: Icon, label, value, note, tone }) {
  return <article className="stk-metric"><span className={'stk-metric-icon ' + tone}><Icon size={21}/></span><div><small>{label}</small><strong>{value}</strong><em>{note}</em></div></article>;
}
function ProductThumb({ row }) {
  const src = productImage(row);
  return <span className="stk-thumb">{src ? <img src={src} alt={productName(row)}/> : <ImageIcon size={18}/>}</span>;
}
function Modal({ title, onClose, children }) {
  return <div className="stk-overlay" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="stk-modal"><header><div><Warehouse size={19}/><h2>{title}</h2></div><button type="button" onClick={onClose}><X size={18}/></button></header>{children}</section></div>;
}

export default function Stock() {
  const navigate = useNavigate();
  const token = localStorage.getItem('rotl_access_token') || sessionStorage.getItem('rotl_access_token');
  const preview = PREVIEW && !token;
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [user, setUser] = useState(preview ? DEMO_USER : null);
  const [stocks, setStocks] = useState(preview ? DEMO_STOCKS : []);
  const [stores, setStores] = useState(preview ? DEMO_STORES : []);
  const [categories, setCategories] = useState(preview ? DEMO_CATEGORIES : []);
  const [movements, setMovements] = useState(preview ? DEMO_MOVEMENTS : []);
  const [alerts, setAlerts] = useState(preview ? DEMO_STOCKS.filter(row => ['LOW', 'OUT'].includes(statusOf(row))) : []);
  const [summary, setSummary] = useState(preview ? { totalProducts: 8, availableQuantity: 286, lowStockCount: 2, outOfStockCount: 2, stockValue: 382200, currency: 'CDF' } : null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [storeId, setStoreId] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [view, setView] = useState('stocks');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(!preview);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [importFile, setImportFile] = useState(null);
  const [importPreview, setImportPreview] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const logout = useCallback(() => {
    localStorage.removeItem('rotl_access_token');
    sessionStorage.removeItem('rotl_access_token');
    navigate('/login', { replace: true });
  }, [navigate]);

  const refresh = useCallback(async () => {
    if (preview || !token) return;
    setLoading(true);
    setError('');
    const params = { q: query, categoryId: category === 'ALL' ? '' : category, storeId: storeId === 'ALL' ? '' : storeId, status: status === 'ALL' ? '' : status, page: page - 1, size: 8 };
    const jobs = await Promise.allSettled([
      authService.getCurrentUser(token),
      stockService.list(token, params),
      stockService.summary(token, params),
      stockService.stores(token),
      stockService.categories(token),
      stockService.alerts(token, { storeId: params.storeId }),
      stockService.movements(token, { storeId: params.storeId, page: page - 1, size: 8 }),
    ]);
    if (jobs[0].status === 'fulfilled') setUser(dataOf(jobs[0].value).user ?? dataOf(jobs[0].value));
    if (jobs[1].status === 'fulfilled') setStocks(listOf(jobs[1].value));
    if (jobs[2].status === 'fulfilled') setSummary(dataOf(jobs[2].value));
    if (jobs[3].status === 'fulfilled') setStores(listOf(jobs[3].value));
    if (jobs[4].status === 'fulfilled') setCategories(listOf(jobs[4].value));
    if (jobs[5].status === 'fulfilled') setAlerts(listOf(jobs[5].value));
    if (jobs[6].status === 'fulfilled') setMovements(listOf(jobs[6].value));
    const failed = jobs.filter((job, index) => job.status === 'rejected' && index > 0);
    if (failed.length) setError('Certaines données de stock ne sont pas accessibles. Vérifie les endpoints avec le développeur backend.');
    setLoading(false);
  }, [preview, token, query, category, storeId, status, page]);

  useEffect(() => { if (token || preview) refresh(); }, [token, preview, refresh]);

  const filteredStocks = useMemo(() => stocks.filter(row => {
    const text = [productName(row), productRef(row), productOf(row)?.barcode, categoryOf(row)].some(value => String(value ?? '').toLowerCase().includes(query.toLowerCase()));
    const catOk = category === 'ALL' || String(productOf(row)?.categoryId ?? productOf(row)?.category?.id ?? '') === category || categoryOf(row) === category;
    const storeOk = storeId === 'ALL' || String(row.storeId ?? row.store?.id ?? '') === storeId;
    const state = statusOf(row);
    const statusOk = status === 'ALL' || (status === 'AVAILABLE' ? state === 'AVAILABLE' : status === 'LOW' ? state === 'LOW' : status === 'OUT' ? state === 'OUT' : state === 'UNAVAILABLE');
    return text && catOk && storeOk && statusOk;
  }), [stocks, query, category, storeId, status]);

  const visibleActions = ACTIONS.filter(action => canOperateStock(user, action.id));
  const canEntry = canOperateStock(user, 'entry');
  const canImport = canOperateStock(user, 'import');
  const canExport = canOperateStock(user, 'export');

  const metrics = useMemo(() => {
    const source = summary ?? {};
    return {
      totalProducts: source.totalProducts ?? source.productsCount ?? '—',
      availableQuantity: source.availableQuantity ?? source.totalAvailableQuantity ?? source.totalQuantity ?? '—',
      lowStockCount: source.lowStockCount ?? source.lowStockProducts ?? '—',
      outOfStockCount: source.outOfStockCount ?? source.outOfStockProducts ?? '—',
      stockValue: source.stockValue ?? source.totalValue ?? null,
      currency: source.currency ?? 'CDF',
    };
  }, [summary]);

  function openAction(action, row) {
    setSelected(row ?? null);
    setForm({ ...EMPTY_FORM, storeId: row?.storeId ?? row?.store?.id ?? stores[0]?.id ?? '', productId: row ? String(productId(row)) : '', quantity: row ? String(Math.max(1, quantityOf(row))) : '', physicalQuantity: row ? String(quantityOf(row)) : '', destinationStoreId: stores.find(store => String(store.id) !== String(row?.storeId ?? stores[0]?.id))?.id ?? '' });
    setModal(action);
  }

  async function submitAction(event) {
    event.preventDefault();
    if (modal !== 'inventory' && (!form.storeId || !form.productId)) { setError('Sélectionne un magasin et un produit.'); return; }
    if (modal !== 'inventory' && modal !== 'adjustment' && Number(form.quantity) <= 0) { setError('La quantité doit être supérieure à zéro.'); return; }
    if (modal === 'transfer' && (!form.destinationStoreId || form.destinationStoreId === form.storeId)) { setError('Choisis deux magasins différents.'); return; }
    if (modal === 'adjustment' && Number(form.physicalQuantity) < 0) { setError('La quantité physique ne peut pas être négative.'); return; }
    setBusy(true);
    setError('');
    try {
      const payload = {
        storeId: form.storeId || null,
        destinationStoreId: form.destinationStoreId || null,
        productId: form.productId || null,
        quantity: Number(form.quantity) || 0,
        physicalQuantity: Number(form.physicalQuantity) || 0,
        unitCost: form.unitCost === '' ? null : Number(form.unitCost),
        supplier: form.supplier || null,
        reference: form.reference || null,
        reason: form.reason,
        date: form.date,
        comment: form.comment || null,
      };
      if (preview) {
        setNotice('Mode aperçu : opération simulée localement, aucune quantité réelle modifiée.');
      } else {
        if (modal === 'entry') await stockService.entry(token, payload);
        else if (modal === 'exit') await stockService.exit(token, payload);
        else if (modal === 'transfer') await stockService.transfer(token, payload);
        else if (modal === 'adjustment') await stockService.adjustment(token, payload);
        else if (modal === 'inventory') await stockService.createInventory(token, { storeId: form.storeId || null, categoryId: category === 'ALL' ? null : category, comment: form.comment || null });
        const messages = { entry: 'Entrée de stock enregistrée.', exit: 'Sortie de stock enregistrée.', transfer: 'Transfert créé.', adjustment: 'Ajustement envoyé au backend.', inventory: 'Session d’inventaire créée.' };
        setNotice(messages[modal]);
      }
      setModal('');
      if (!preview) await refresh();
    } catch (caught) {
      setError(caught.message || 'L’opération n’a pas pu être enregistrée.');
    } finally {
      setBusy(false);
    }
  }

  async function exportStock() {
    if (preview) {
      setNotice('Export indisponible en mode aperçu : aucune donnée réelle à exporter.');
      return;
    }
    try {
      const blob = await stockService.export(token, { q: query, categoryId: category === 'ALL' ? '' : category, storeId: storeId === 'ALL' ? '' : storeId, status: status === 'ALL' ? '' : status });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ROTL_MANAGER_Etat_Stocks.xlsx';
      link.click();
      URL.revokeObjectURL(url);
    } catch (caught) { setError(caught.message || 'Export impossible.'); }
  }

  async function previewImport() {
    if (!importFile) return;
    setBusy(true);
    setError('');
    try {
      if (preview) {
        setImportPreview({ rows: [], message: 'Le mode aperçu ne transmet aucun fichier au serveur.' });
      } else {
        setImportPreview(dataOf(await stockService.previewImport(token, importFile)));
      }
    } catch (caught) { setError(caught.message || 'Impossible de lire ce fichier.'); }
    finally { setBusy(false); }
  }

  async function confirmImport() {
    if (!importFile) return;
    setBusy(true);
    try {
      if (preview) setNotice('Mode aperçu : aucune importation réelle effectuée.');
      else {
        await stockService.confirmImport(token, importFile, storeId === 'ALL' ? '' : storeId);
        setNotice('Importation envoyée au backend.');
        await refresh();
      }
      setModal('');
      setImportPreview(null);
      setImportFile(null);
    } catch (caught) { setError(caught.message || 'Importation impossible.'); }
    finally { setBusy(false); }
  }

  if (!token && !preview) return <Navigate to="/login" replace />;

  const currentRows = view === 'movements' ? movements : filteredStocks;
  return (
    <AppLayout user={user ?? {}} theme={theme} onTheme={() => setTheme(value => value === 'dark' ? 'light' : 'dark')} onLogout={logout} activePath="/inventory" title="Gestion des Stocks">
      <main className="stock-content">
        <header className="stk-heading">
          <div className="stk-heading-icon"><Box size={29}/></div>
          <div className="stk-heading-copy"><h1>Gestion des Stocks</h1><p>Suivez et contrôlez les marchandises de vos magasins.</p></div>
          <div className="stk-heading-actions"><span className="stk-scope">{storeId === 'ALL' ? 'Tous les magasins' : stores.find(store => String(store.id) === storeId)?.name ?? 'Magasin sélectionné'}</span>{canEntry && <button className="stk-button primary" onClick={() => openAction('entry')}><Plus size={16}/> Entrée de stock</button>}</div>
        </header>
        {error && <div className="stk-message error"><AlertCircle size={17}/><span>{error}</span><button onClick={() => setError('')}><X size={15}/></button></div>}
        {notice && <div className="stk-message success"><Check size={17}/><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
        {preview && <div className="stk-preview"><ShieldAlert size={15}/> Mode aperçu : les chiffres affichés sont fictifs et aucune opération n'est enregistrée.</div>}
        <section className="stk-metrics">
          <Metric icon={Package} label="Total des produits" value={metrics.totalProducts} note="Références suivies" tone="red"/>
          <Metric icon={Warehouse} label="Quantité disponible" value={metrics.availableQuantity === '—' ? '—' : money(metrics.availableQuantity)} note="Unités, selon les produits" tone="green"/>
          <Metric icon={AlertCircle} label="Stock faible" value={metrics.lowStockCount} note="Sous le seuil minimum" tone="gold"/>
          <Metric icon={ShieldAlert} label="Rupture de stock" value={metrics.outOfStockCount} note="Quantité disponible égale à zéro" tone="red"/>
          <Metric icon={Box} label="Valeur du stock" value={metrics.stockValue == null ? '—' : money(metrics.stockValue) + ' ' + metrics.currency} note="Valorisation renvoyée par le backend" tone="blue"/>
        </section>
        <section className="stk-filters">
          <label className="stk-search"><Search size={17}/><input value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder="Rechercher un produit, une référence ou un code-barres…"/></label>
          <label className="stk-select"><Filter size={15}/><select value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}><option value="ALL">Toutes catégories</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown size={14}/></label>
          <label className="stk-select"><Warehouse size={15}/><select value={storeId} onChange={event => { setStoreId(event.target.value); setPage(1); }}><option value="ALL">Tous les magasins</option>{stores.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown size={14}/></label>
          <label className="stk-select"><select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option value="ALL">Tous les statuts</option><option value="AVAILABLE">En stock</option><option value="LOW">Stock faible</option><option value="OUT">Rupture</option><option value="UNAVAILABLE">Indisponible</option></select><ChevronDown size={14}/></label>
          <button className="stk-icon-button" onClick={() => { setQuery(''); setCategory('ALL'); setStoreId('ALL'); setStatus('ALL'); setPage(1); }} title="Réinitialiser les filtres"><X size={16}/></button>
          <button className="stk-button refresh" onClick={refresh} disabled={loading}><RefreshCw size={16}/> Actualiser</button>
        </section>
        <section className="stk-actions">
          <div className="stk-action-group">{visibleActions.map(action => <button key={action.id} className="stk-button action" onClick={() => openAction(action.id)}><action.icon size={16}/>{action.label}</button>)}</div>
          <div className="stk-action-group">{canImport && <button className="stk-button neutral" onClick={() => { setImportFile(null); setImportPreview(null); setModal('import'); }}><FileSpreadsheet size={16}/> Importer Excel</button>}{canExport && <button className="stk-button neutral" onClick={exportStock}><Download size={16}/> Exporter Excel</button>}</div>
        </section>
        <div className="stk-view-tabs" role="tablist" aria-label="Vue des stocks"><button className={view === 'stocks' ? 'active' : ''} onClick={() => setView('stocks')}><Package size={15}/> Stocks ({filteredStocks.length})</button><button className={view === 'movements' ? 'active' : ''} onClick={() => setView('movements')}><History size={15}/> Mouvements récents</button><button className={view === 'alerts' ? 'active' : ''} onClick={() => { setView('stocks'); setStatus('LOW'); }}><AlertCircle size={15}/> Alertes ({alerts.length})</button></div>
        <div className="stk-layout">
          <section className="stk-panel stk-table-panel">
            <div className="stk-panel-heading"><div><h2>{view === 'movements' ? 'Historique des mouvements' : 'État des stocks'}</h2><p>{view === 'movements' ? 'Dernières opérations enregistrées' : 'Quantités par produit et par magasin'}</p></div><span>{loading ? 'Chargement…' : currentRows.length + ' résultat(s)'}</span></div>
            {loading ? <div className="stk-empty">Chargement des données de stock…</div> : view === 'movements' ? (
              <div className="stk-table-wrap"><table className="stk-table"><thead><tr><th>Mouvement</th><th>Produit</th><th>Magasin</th><th>Type</th><th>Quantité</th><th>Date</th><th>Responsable</th></tr></thead><tbody>{movements.map(item => <tr key={item.id ?? item.number}><td><b>{item.number ?? item.reference ?? item.id}</b></td><td>{item.productName ?? item.product?.name ?? '—'}<small>{item.reference ?? item.product?.reference ?? ''}</small></td><td>{item.storeName ?? item.store?.name ?? '—'}</td><td><span className="stk-movement-type">{MOVEMENT_LABEL[item.type] ?? item.type ?? '—'}</span></td><td className={Number(item.quantity) < 0 ? 'negative' : 'positive'}>{Number(item.quantity) > 0 ? '+' : ''}{money(item.quantity)}</td><td>{item.createdAt ? new Date(item.createdAt).toLocaleString('fr-FR') : '—'}</td><td>{item.userName ?? item.createdBy?.name ?? '—'}</td></tr>)}</tbody></table>{!movements.length && <div className="stk-empty">Aucun mouvement à afficher.</div>}</div>
            ) : (
              <div className="stk-table-wrap"><table className="stk-table"><thead><tr><th>Produit</th><th>Référence</th><th>Catégorie</th><th>Magasin</th><th>Disponible</th><th>Réservé</th><th>Seuil min.</th><th>Unité</th><th>Statut</th><th>Actions</th></tr></thead><tbody>{filteredStocks.map(row => {
                const state = statusOf(row);
                return <tr key={row.id ?? String(productId(row)) + String(row.storeId ?? '')}><td><div className="stk-product-cell"><ProductThumb row={row}/><span><b>{productName(row)}</b><small>{row.barcode ?? productOf(row)?.barcode ?? ''}</small></span></div></td><td>{productRef(row)}</td><td>{categoryOf(row)}</td><td>{row.storeName ?? row.store?.name ?? '—'}</td><td><b className="stk-quantity">{money(quantityOf(row))}</b></td><td>{money(reservedOf(row))}</td><td>{money(minimumOf(row))}</td><td>{row.unit ?? productOf(row)?.unit ?? '—'}</td><td><span className={'stk-status ' + state}>{STATUS_LABEL[state]}</span></td><td><div className="stk-row-actions"><button title="Voir le détail" onClick={() => { setSelected(row); setModal('details'); }}><Eye size={15}/></button><button title="Historique du produit" onClick={() => { setQuery(productRef(row)); setView('movements'); }}><History size={15}/></button>{canOperateStock(user, 'adjustment') && <button title="Ajuster le stock" onClick={() => openAction('adjustment', row)}><SlidersHorizontal size={15}/></button>}</div></td></tr>;
              })}</tbody></table>{!filteredStocks.length && <div className="stk-empty"><Package size={28}/>Aucun stock ne correspond aux filtres.</div>}</div>
            )}
            <footer className="stk-table-footer"><span>{view === 'movements' ? movements.length + ' mouvement(s)' : filteredStocks.length + ' ligne(s) affichée(s)'}</span><div><button disabled={page <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft size={15}/></button><b>{page}</b><button onClick={() => setPage(value => value + 1)}><ChevronRight size={15}/></button></div></footer>
          </section>
          <aside className="stk-side-column">
            <section className="stk-panel"><div className="stk-panel-heading"><div><h2><AlertCircle size={16}/> Alertes de stock</h2><p>Produits à surveiller</p></div><button onClick={() => { setStatus('LOW'); setView('stocks'); }}>Voir tout</button></div>
              <div className="stk-alert-list">{alerts.slice(0, 5).map(row => <button key={row.id ?? productId(row)} onClick={() => { setSelected(row); setModal('details'); }}><ProductThumb row={row}/><span><b>{productName(row)}</b><small>{statusOf(row) === 'OUT' ? 'Stock épuisé' : 'Stock faible'} · {money(quantityOf(row))} {row.unit ?? ''}</small></span><AlertCircle size={16}/></button>)}{!alerts.length && <div className="stk-side-empty">Aucune alerte de stock.</div>}</div>
            </section>
            <section className="stk-panel"><div className="stk-panel-heading"><div><h2><History size={16}/> Mouvements récents</h2><p>Dernières opérations</p></div><button onClick={() => setView('movements')}>Tout voir</button></div>
              <div className="stk-recent-list">{movements.slice(0, 4).map(item => <div key={item.id ?? item.number}><span className={'stk-movement-icon ' + (Number(item.quantity) < 0 ? 'minus' : 'plus')}>{Number(item.quantity) < 0 ? <ArrowUpRight size={16}/> : <ArrowDownLeft size={16}/>}</span><span><b>{MOVEMENT_LABEL[item.type] ?? item.type ?? 'Mouvement'} · {item.productName ?? item.product?.name ?? 'Produit'}</b><small>{item.createdAt ? new Date(item.createdAt).toLocaleString('fr-FR') : item.reason ?? '—'}</small></span><strong className={Number(item.quantity) < 0 ? 'negative' : 'positive'}>{Number(item.quantity) > 0 ? '+' : ''}{money(item.quantity)}</strong></div>)}{!movements.length && <div className="stk-side-empty">Aucune activité récente.</div>}</div>
            </section>
          </aside>
        </div>
        <footer className="stk-footer-actions"><div><Warehouse size={16}/><span>Périmètre : <b>{storeId === 'ALL' ? 'Tous les magasins' : stores.find(store => String(store.id) === storeId)?.name ?? 'Magasin'}</b></span></div><small>{preview ? 'Exemples de démonstration' : 'Les quantités sont gérées par le backend.'}</small></footer>
      </main>
      {modal && modal !== 'details' && modal !== 'import' && (
        <Modal title={{ entry: 'Entrée de stock', exit: 'Sortie de stock', transfer: 'Transfert entre magasins', adjustment: 'Ajustement de stock', inventory: 'Nouvel inventaire' }[modal]} onClose={() => setModal('')}>
          <form className="stk-form" onSubmit={submitAction}>
            {modal !== 'inventory' && <label>Produit<select required value={form.productId} onChange={event => setForm({ ...form, productId: event.target.value })}><option value="">Sélectionner un produit</option>{stocks.map(row => <option key={row.id ?? productId(row)} value={productId(row)}>{productName(row)} · {productRef(row)}</option>)}</select></label>}
            <label>{modal === 'transfer' ? 'Magasin source' : 'Magasin'}<select required value={form.storeId} onChange={event => setForm({ ...form, storeId: event.target.value })}><option value="">Sélectionner un magasin</option>{stores.map(store => <option key={store.id} value={store.id}>{store.name}</option>)}</select></label>
            {modal === 'transfer' && <label>Magasin destination<select required value={form.destinationStoreId} onChange={event => setForm({ ...form, destinationStoreId: event.target.value })}><option value="">Sélectionner la destination</option>{stores.filter(store => String(store.id) !== String(form.storeId)).map(store => <option key={store.id} value={store.id}>{store.name}</option>)}</select></label>}
            {modal === 'adjustment' ? <><label>Quantité physique constatée<input required type="number" min="0" value={form.physicalQuantity} onChange={event => setForm({ ...form, physicalQuantity: event.target.value })}/></label><div className="stk-delta">Écart calculé : <b>{(Number(form.physicalQuantity) || 0) - (quantityOf(selected ?? {}) ) > 0 ? '+' : ''}{money((Number(form.physicalQuantity) || 0) - quantityOf(selected ?? {}))}</b> · La valeur finale sera vérifiée par le backend.</div></> : modal !== 'inventory' && <label>Quantité<input required type="number" min="1" step="any" value={form.quantity} onChange={event => setForm({ ...form, quantity: event.target.value })}/></label>}
            {modal === 'entry' && <><label>Coût unitaire (facultatif)<input type="number" min="0" step="any" value={form.unitCost} onChange={event => setForm({ ...form, unitCost: event.target.value })}/></label><label>Fournisseur (facultatif)<input value={form.supplier} onChange={event => setForm({ ...form, supplier: event.target.value })}/></label><label>Bon de livraison (facultatif)<input value={form.reference} onChange={event => setForm({ ...form, reference: event.target.value })}/></label></>}
            {modal === 'exit' && <label>Motif de sortie<select value={form.reason} onChange={event => setForm({ ...form, reason: event.target.value })}><option value="DAMAGED">Produit endommagé</option><option value="LOST">Produit perdu</option><option value="INTERNAL_USE">Utilisation interne</option><option value="SUPPLIER_RETURN">Retour fournisseur</option><option value="OTHER">Autre</option></select></label>}
            {modal === 'adjustment' && <label>Motif de l'ajustement<select value={form.reason} onChange={event => setForm({ ...form, reason: event.target.value })}><option value="PHYSICAL_COUNT">Inventaire physique</option><option value="DAMAGE">Produit endommagé</option><option value="CORRECTION">Correction d'erreur</option><option value="OTHER">Autre</option></select></label>}
            {modal === 'inventory' && <p className="stk-form-help">Une session d'inventaire sera créée pour le magasin sélectionné. La saisie et la validation des quantités physiques suivront le workflow du backend.</p>}
            <label>Date de l'opération<input type="date" value={form.date} onChange={event => setForm({ ...form, date: event.target.value })}/></label>
            <label>Commentaire (facultatif)<textarea rows="3" value={form.comment} onChange={event => setForm({ ...form, comment: event.target.value })}/></label>
            <div className="stk-form-actions"><button type="button" className="stk-button neutral" onClick={() => setModal('')}>Annuler</button><button className="stk-button primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Confirmer l’opération'}</button></div>
          </form>
        </Modal>
      )}
      {modal === 'details' && selected && <Modal title="Détail du stock" onClose={() => setModal('')}><div className="stk-detail"><ProductThumb row={selected}/><h3>{productName(selected)}</h3><p>{productRef(selected)} · {categoryOf(selected)}</p><div><span>Stock disponible</span><b>{money(quantityOf(selected))} {selected.unit ?? ''}</b></div><div><span>Stock réservé</span><b>{money(reservedOf(selected))}</b></div><div><span>Seuil minimum</span><b>{money(minimumOf(selected))}</b></div><div><span>Magasin</span><b>{selected.storeName ?? selected.store?.name ?? '—'}</b></div><div><span>Statut</span><b>{STATUS_LABEL[statusOf(selected)]}</b></div><p>Les informations commerciales complètes restent consultables dans le module Produits.</p></div></Modal>}
      {modal === 'import' && <Modal title="Importer un état de stock" onClose={() => setModal('')}><div className="stk-import"><FileSpreadsheet size={30}/><input type="file" accept=".xlsx,.xls" onChange={event => { setImportFile(event.target.files?.[0] ?? null); setImportPreview(null); }}/><small>Fichier Excel XLSX ou XLS. Le backend doit d'abord contrôler les lignes avant confirmation.</small><button className="stk-button neutral" disabled={!importFile || busy} onClick={previewImport}>Vérifier le fichier</button>{importPreview && <div className="stk-import-result"><b>{importPreview.message ?? 'Aperçu reçu du backend'}</b><small>{(importPreview.errors ?? []).length} erreur(s) détectée(s)</small><pre>{JSON.stringify(importPreview, null, 2)}</pre></div>}</div><div className="stk-form-actions"><button className="stk-button neutral" onClick={() => setModal('')}>Annuler</button><button className="stk-button primary" disabled={!importFile || !importPreview || busy} onClick={confirmImport}>Confirmer l'importation</button></div></Modal>}
    </AppLayout>
  );
}
