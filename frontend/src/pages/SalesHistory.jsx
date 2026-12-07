import { useEffect,useState } from 'react';
import { Navigate,useNavigate } from 'react-router-dom';
import { ArrowLeft,RefreshCw,Search,ReceiptText } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { authService } from '../services/authService';
import { posService } from '../services/posService';
import '../styles/POS.css';
const PREVIEW=import.meta.env.VITE_ENABLE_DASHBOARD_PREVIEW==='true';
const money=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(Number(n)||0);
const dataOf=v=>v?.data??v?.result??v??{};
const rowsOf=v=>{const d=dataOf(v);return Array.isArray(d)?d:d?.content??d?.sales??d?.items??[];};
export default function SalesHistory(){
 const navigate=useNavigate(),token=localStorage.getItem('rotl_access_token')||sessionStorage.getItem('rotl_access_token'),preview=PREVIEW&&!token;
 const [theme,setTheme]=useState(localStorage.getItem('rotl_dashboard_theme')||'light'),[user,setUser]=useState(preview?{firstName:'Jean',lastName:'Dupont',role:'SELLER',companyName:'ROTL SARL'}:null);
 const [sales,setSales]=useState([]),[query,setQuery]=useState(''),[loading,setLoading]=useState(!preview),[error,setError]=useState('');
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('rotl_dashboard_theme',theme);},[theme]);
 useEffect(()=>{if(!token&&!preview)return;let active=true;(async()=>{try{if(preview){if(active)setSales([]);return;}const [me,result]=await Promise.all([authService.getCurrentUser(token),posService.sales(token,{q:query})]);if(active){setUser(dataOf(me).user??dataOf(me));setSales(rowsOf(result));}}catch(e){if(active)setError(e.message||'Impossible de charger les ventes.');}finally{if(active)setLoading(false);}})();return()=>{active=false;};},[token,preview,query]);
 const logout=()=>{localStorage.removeItem('rotl_access_token');sessionStorage.removeItem('rotl_access_token');navigate('/login',{replace:true});};
 if(!token&&!preview)return <Navigate to="/login" replace/>;
 return <AppLayout user={user??{}} theme={theme} onTheme={()=>setTheme(v=>v==='dark'?'light':'dark')} onLogout={logout} activePath="/pos" title="Historique des ventes"><main className="pos-page"><header className="pos-hero"><div className="pos-hero-icon"><ReceiptText size={28}/></div><div><span>ROTL SARL · POINT DE VENTE</span><h1>Historique des ventes</h1><p>Consultez les transactions enregistrées</p></div><button className="pos-btn ghost" onClick={()=>navigate('/pos')}><ArrowLeft size={16}/>Retour à la vente</button></header>{error&&<div className="pos-alert error">{error}</div>}<section className="pos-catalog"><div className="pos-search-row"><label className="pos-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher par numéro de vente…"/></label><button onClick={()=>{setLoading(true);setQuery(v=>v);}}><RefreshCw size={17}/></button></div>{loading?<div className="pos-empty">Chargement…</div>:<div className="pos-table-wrap"><table className="pos-sales-table"><thead><tr><th>N° vente</th><th>Date</th><th>Vendeur</th><th>Client</th><th>Articles</th><th>Total</th><th>Devise</th><th>Statut</th></tr></thead><tbody>{sales.map(s=><tr key={s.id??s.saleNumber}><td>{s.saleNumber??s.reference??s.id}</td><td>{s.createdAt?new Date(s.createdAt).toLocaleString('fr-FR'):'—'}</td><td>{s.sellerName??s.seller?.name??'—'}</td><td>{s.customer?.name??s.customerName??'Client comptoir'}</td><td>{s.itemsCount??s.items?.length??'—'}</td><td>{money(s.total??s.totalAmount)}</td><td>{s.currency??'CDF'}</td><td>{s.status??'—'}</td></tr>)}</tbody></table>{!sales.length&&<div className="pos-empty">Aucune vente à afficher.</div>}</div>}</section>{preview&&<small className="pos-preview-caption">Mode aperçu : l'historique sera alimenté par le backend une fois connecté.</small>}</main></AppLayout>;
}
