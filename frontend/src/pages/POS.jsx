import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Barcode, Banknote, Building2, Check, CreditCard, History, ImagePlus, Minus, Package, Plus, Printer, RefreshCw, Search, ShoppingCart, Trash2, UserRound, Wallet, X } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { authService } from '../services/authService';
import { posService } from '../services/posService';
import '../styles/POS.css';

const PREVIEW = import.meta.env.VITE_ENABLE_DASHBOARD_PREVIEW === 'true';
const THEME_KEY = 'rotl_dashboard_theme';
const DEMO_USER = { firstName: 'Jean', lastName: 'Dupont', role: 'ADMIN', companyName: 'ROTL SARL', notificationsCount: 3 };
const DEMO_PRODUCTS = [
 {id:'demo-1',name:'Riz parfumé 25 kg',reference:'ALI-001',categoryName:'Alimentation',salePrice:28000,stock:35,unit:'Sac'},
 {id:'demo-2',name:'Huile végétale 1 L',reference:'ALI-002',categoryName:'Alimentation',salePrice:5500,stock:48,unit:'Bouteille'},
 {id:'demo-3',name:'Sucre 1 kg',reference:'ALI-003',categoryName:'Alimentation',salePrice:3200,stock:60,unit:'Paquet'},
 {id:'demo-4',name:'Lait en poudre',reference:'ALI-004',categoryName:'Alimentation',salePrice:12500,stock:22,unit:'Boîte'},
 {id:'demo-5',name:'Thé',reference:'ALI-005',categoryName:'Alimentation',salePrice:4500,stock:19,unit:'Paquet'},
 {id:'demo-6',name:'Savon',reference:'HYG-001',categoryName:'Hygiène',salePrice:1800,stock:90,unit:'Pièce'},
 {id:'demo-7',name:'Eau minérale',reference:'BOI-001',categoryName:'Boissons',salePrice:1000,stock:120,unit:'Bouteille'},
 {id:'demo-8',name:'Biscuits',reference:'ALI-006',categoryName:'Alimentation',salePrice:2500,stock:42,unit:'Paquet'},
];
const METHODS = [{id:'CASH',label:'Espèces',icon:Banknote},{id:'MOBILE_MONEY',label:'Mobile Money',icon:Wallet},{id:'CARD',label:'Carte bancaire',icon:CreditCard},{id:'BANK_TRANSFER',label:'Virement',icon:Building2}];
const money = n => new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(Number(n)||0);
const dataOf = v => v?.data ?? v?.result ?? v ?? {};
const listOf = v => {const d=dataOf(v);return Array.isArray(d)?d:d?.content??d?.products??d?.items??[];};
const pid = p => p?.id ?? p?.productId;
const pname = p => p?.name ?? p?.productName ?? 'Produit';
const pref = p => p?.reference ?? p?.code ?? '—';
const price = p => Number(p?.salePrice ?? p?.sellingPrice ?? p?.price ?? 0);
const stock = p => Number(p?.stock ?? p?.quantity ?? p?.availableQuantity ?? 0);\nconst imageOf = p => p?.imageUrl ?? p?.photoUrl ?? p?.image?.url ?? '';

export default function POS(){
 const navigate=useNavigate(),token=localStorage.getItem('rotl_access_token')||sessionStorage.getItem('rotl_access_token'),preview=PREVIEW&&!token;
 const [theme,setTheme]=useState(()=>localStorage.getItem(THEME_KEY)||'light');
 const [user,setUser]=useState(preview?DEMO_USER:null),[products,setProducts]=useState(preview?DEMO_PRODUCTS:[]),[categories,setCategories]=useState([]);
 const [query,setQuery]=useState(''),[category,setCategory]=useState('ALL'),[cart,setCart]=useState([]),[currency,setCurrency]=useState('CDF'),[method,setMethod]=useState('CASH');
 const [client,setClient]=useState(''),[received,setReceived]=useState(''),[paymentReference,setPaymentReference]=useState(''),[provider,setProvider]=useState('');
 const [cashOpen,setCashOpen]=useState(preview),[openingCDF,setOpeningCDF]=useState(''),[openingUSD,setOpeningUSD]=useState(''),[cashModal,setCashModal]=useState(''),[counted,setCounted]=useState('');
 const [loading,setLoading]=useState(!preview),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[receipt,setReceipt]=useState(null);
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme);},[theme]);
 const logout=useCallback(()=>{localStorage.removeItem('rotl_access_token');sessionStorage.removeItem('rotl_access_token');navigate('/login',{replace:true});},[navigate]);
 const refresh=useCallback(async()=>{if(preview||!token)return;setLoading(true);setError('');try{const [me,items,cats,cash]=await Promise.all([authService.getCurrentUser(token),posService.products(token),posService.categories(token),posService.currentCashSession(token).catch(()=>null)]);setUser(dataOf(me).user??dataOf(me));setProducts(listOf(items));setCategories(listOf(cats));setCashOpen(Boolean(dataOf(cash)?.id??dataOf(cash)?.open??dataOf(cash)?.status==='OPEN'));}catch(e){setError(e.message||'Impossible de charger les données de vente.');}finally{setLoading(false);}},[preview,token]);
 useEffect(()=>{if(token||preview)refresh();},[token,preview,refresh]);
 const categoryNames=useMemo(()=>[...new Set(products.map(p=>p.category?.name??p.categoryName).filter(Boolean))],[products]);
 const filtered=useMemo(()=>products.filter(p=>String(p.status??'ACTIVE').toUpperCase()!=='INACTIVE'&&stock(p)>0&&(category==='ALL'||(p.category?.name??p.categoryName)===category)&&(query===''||[pname(p),pref(p),p.barcode].some(v=>String(v??'').toLowerCase().includes(query.toLowerCase())))),[products,query,category]);
 const subtotal=cart.reduce((s,line)=>s+price(line.product)*line.quantity,0),total=subtotal,receivedValue=Number(received)||0,change=Math.max(0,receivedValue-total);
 function add(product){if(stock(product)<=0)return;setCart(old=>{const found=old.find(x=>String(pid(x.product))===String(pid(product)));if(found){if(found.quantity>=stock(product))return old;return old.map(x=>String(pid(x.product))===String(pid(product))?{...x,quantity:x.quantity+1}:x);}return [...old,{product,quantity:1}];});}
 function setQty(id,value){const q=Math.max(1,Math.floor(Number(value)||1));const p=products.find(x=>String(pid(x))===String(id));setCart(old=>old.map(x=>String(pid(x.product))===String(id)?{...x,quantity:Math.min(q,stock(p??x.product))}:x));}
 function scan(value){const code=value.trim();if(!code)return;const p=products.find(x=>String(x.barcode??'')===code||String(pref(x))===code);if(p)add(p);else setError('Aucun produit correspondant à ce code-barres.');setQuery('');}
 async function openCash(e){e.preventDefault();setBusy(true);setError('');try{if(!preview)await posService.openCashSession(token,{openingBalanceCDF:Number(openingCDF)||0,openingBalanceUSD:Number(openingUSD)||0});setCashOpen(true);setCashModal('');setNotice('Session de caisse ouverte.');}catch(e){setError(e.message||'Ouverture de caisse impossible.');}finally{setBusy(false);}}
 async function closeCash(e){e.preventDefault();setBusy(true);try{if(!preview)await posService.closeCashSession(token,{countedAmount:Number(counted)||0,currency});setCashOpen(false);setCashModal('');setNotice('Session de caisse clôturée.');}catch(e){setError(e.message||'Fermeture de caisse impossible.');}finally{setBusy(false);}}
 async function checkout(){if(!cart.length){setError('Ajoutez au moins un produit au panier.');return;}if(method==='CASH'&&receivedValue<total){setError('Le montant reçu est inférieur au total à payer.');return;}if(method!=='CASH'&&!paymentReference.trim()){setError('Saisissez la référence de transaction.');return;}setBusy(true);setError('');try{const payload={customerId:client.trim()||null,currency,items:cart.map(x=>({productId:pid(x.product),quantity:x.quantity})),payments:[{method,amount:method==='CASH'?receivedValue:total,currency,reference:paymentReference||null,provider:provider||null}]};const result=preview?{saleNumber:'APERÇU-'+Date.now(),total,currency,items:cart.map(x=>({name:pname(x.product),quantity:x.quantity,unitPrice:price(x.product)})),createdAt:new Date().toISOString()}:dataOf(await posService.createSale(token,payload));setReceipt(result);setCart([]);setReceived('');setPaymentReference('');setClient('');if(!preview)await refresh();}catch(e){setError(e.message||'La vente n’a pas pu être enregistrée.');}finally{setBusy(false);}}
 if(!token&&!preview)return <Navigate to="/login" replace/>;
 return <AppLayout user={user??{}} theme={theme} onTheme={()=>setTheme(v=>v==='dark'?'light':'dark')} onLogout={logout} activePath="/pos" title="Vente POS">
 <main className="pos-page">
  <div className="pos-toolbar">
   <label className="pos-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un produit… (Nom, Référence ou Code-barres)"/></label>
   <label className="pos-search pos-barcode"><Barcode size={19}/><input aria-label="Scanner un code-barres" placeholder="Scanner un code-barres…" onKeyDown={e=>{if(e.key==='Enter'){scan(e.currentTarget.value);e.currentTarget.value='';}}}/></label>
   <select className="pos-filter" value={category} onChange={e=>setCategory(e.target.value)}><option value="ALL">Toutes catégories</option>{categoryNames.map(c=><option key={c}>{c}</option>)}</select>
   <select className="pos-filter" defaultValue="ALL"><option value="ALL">Tous</option><option value="AVAILABLE">Disponibles</option></select>
   <button className="pos-btn refresh-btn" onClick={refresh} disabled={preview||loading}><RefreshCw size={16}/> Actualiser</button>
  </div>
  <div className="pos-status-row"><span className={'pos-cash-state '+(cashOpen?'open':'closed')}>{cashOpen?'Caisse ouverte':'Caisse fermée'}</span><button className="pos-history-link" onClick={()=>navigate('/pos/sales')}><History size={15}/> Historique des ventes</button>{preview&&<small>Mode aperçu</small>}</div>
  {error&&<div className="pos-alert error"><AlertCircle size={17}/>{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}{notice&&<div className="pos-alert success"><Check size={17}/>{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
  {!cashOpen&&<section className="pos-cash-gate"><Wallet size={34}/><h2>Aucune session de caisse ouverte</h2><p>Ouvrez une caisse avant de commencer les ventes.</p><button className="pos-btn primary" onClick={()=>setCashModal('open')}>Ouvrir la caisse</button></section>}
  <div className="pos-workspace">
   <section className="pos-catalog"><div className="pos-section-head"><div><h2>Catalogue des produits</h2><p>{filtered.length} produit(s) disponible(s)</p></div></div>

    {loading?<div className="pos-empty">Chargement du catalogue…</div>:filtered.length===0?<div className="pos-empty"><Package size={32}/>Aucun produit disponible.</div>:<div className="pos-products-grid">{filtered.map(p=><button className="pos-product-card" key={pid(p)} onClick={()=>add(p)} disabled={!cashOpen||stock(p)<=0}><span className="pos-product-image">{imageOf(p)?<img src={imageOf(p)} alt={pname(p)}/>:<span className="pos-no-image"><ImagePlus size={25}/><small>Photo à ajouter</small></span>}</span><b>{pname(p)}</b><small>{pref(p)} · Stock {stock(p)}</small><strong>{money(price(p))} {currency}</strong><span className="pos-add"><Plus size={14}/> Ajouter</span></button>)}</div>}
   </section>
   <aside className="pos-cart-panel"><div className="pos-section-head"><div><h2>Panier de vente</h2><p>{cart.reduce((s,x)=>s+x.quantity,0)} article(s)</p></div><button className="pos-text-btn" onClick={()=>setCart([])} disabled={!cart.length}>Vider</button></div>
    {!cart.length?<div className="pos-empty cart-empty"><ShoppingCart size={35}/><b>Votre panier est vide</b><span>Sélectionnez des produits pour commencer.</span></div>:<div className="pos-cart-lines">{cart.map(line=><article className="pos-cart-line" key={pid(line.product)}><div className="pos-line-info"><b>{pname(line.product)}</b><small>{money(price(line.product))} {currency} / unité</small></div><div className="pos-qty"><button onClick={()=>setQty(pid(line.product),line.quantity-1)}><Minus size={13}/></button><input aria-label="Quantité" type="number" min="1" max={stock(line.product)} value={line.quantity} onChange={e=>setQty(pid(line.product),e.target.value)}/><button onClick={()=>setQty(pid(line.product),line.quantity+1)}><Plus size={13}/></button></div><strong>{money(price(line.product)*line.quantity)}</strong><button className="pos-remove" onClick={()=>setCart(old=>old.filter(x=>pid(x.product)!==pid(line.product)))}><Trash2 size={15}/></button></article>)}</div>}
    <div className="pos-total-box"><div><span>Sous-total</span><b>{money(subtotal)} {currency}</b></div><div className="grand"><span>Total à payer</span><strong>{money(total)} {currency}</strong></div></div>
    <div className="pos-checkout-fields"><label className="pos-field"><span><UserRound size={14}/> Client (facultatif)</span><input value={client} onChange={e=>setClient(e.target.value)} placeholder="ID client ou laisser vide"/></label><div className="pos-field"><span>Devise</span><div className="pos-currency"><button className={currency==='CDF'?'selected':''} onClick={()=>setCurrency('CDF')}>CDF</button><button className={currency==='USD'?'selected':''} onClick={()=>setCurrency('USD')}>USD</button></div></div><div className="pos-field"><span>Moyen de paiement</span><div className="pos-methods">{METHODS.map(m=><button key={m.id} className={method===m.id?'selected':''} onClick={()=>setMethod(m.id)}><m.icon size={17}/>{m.label}</button>)}</div></div>{method==='CASH'?<label className="pos-field"><span>Montant reçu ({currency})</span><input type="number" min={total} value={received} onChange={e=>setReceived(e.target.value)} placeholder={String(total)}/><small>Monnaie à rendre : <b>{money(change)} {currency}</b></small></label>:<><label className="pos-field"><span>{method==='MOBILE_MONEY'?'Opérateur / fournisseur':'Référence de transaction'}</span><input value={method==='MOBILE_MONEY'?provider:paymentReference} onChange={e=>method==='MOBILE_MONEY'?setProvider(e.target.value):setPaymentReference(e.target.value)} placeholder={method==='MOBILE_MONEY'?'M-Pesa, Airtel Money…':'Référence'}/></label>{method==='MOBILE_MONEY'&&<label className="pos-field"><span>Référence de transaction</span><input value={paymentReference} onChange={e=>setPaymentReference(e.target.value)} placeholder="Référence"/></label>}</>}
    <button className="pos-checkout" disabled={!cashOpen||!cart.length||busy} onClick={checkout}>{busy?'Traitement…':<>ENCAISSER LA VENTE <span>{money(total)} {currency}</span></>}</button>
   </div>
   </aside>
  </div>
  <div className="pos-bottom-actions">{cashOpen?<button className="pos-btn danger" onClick={()=>setCashModal('close')}>Fermer la caisse</button>:<button className="pos-btn primary" onClick={()=>setCashModal('open')}>Ouvrir la caisse</button>}{preview&&<small>Mode aperçu : données fictives, aucune vente ni modification de stock n'est envoyée au backend.</small>}</div>
 </main>
 {cashModal&&<div className="pos-overlay"><form className="pos-dialog" onSubmit={cashModal==='open'?openCash:closeCash}><button type="button" className="pos-dialog-close" onClick={()=>setCashModal('')}><X size={18}/></button><h2>{cashModal==='open'?'Ouverture de caisse':'Clôture de caisse'}</h2>{cashModal==='open'?<><p>Indiquez les fonds initiaux présents dans la caisse.</p><label>Fonds initial CDF<input type="number" min="0" value={openingCDF} onChange={e=>setOpeningCDF(e.target.value)}/></label><label>Fonds initial USD<input type="number" min="0" value={openingUSD} onChange={e=>setOpeningUSD(e.target.value)}/></label></>:<><p>Saisissez le montant réellement compté. Le rapprochement définitif est effectué par le backend.</p><label>Montant compté ({currency})<input required type="number" min="0" value={counted} onChange={e=>setCounted(e.target.value)}/></label></>}<button className="pos-btn primary" disabled={busy}>{busy?'Traitement…':'Confirmer'}</button></form></div>}
 {receipt&&<div className="pos-overlay"><section className="pos-dialog pos-receipt"><button className="pos-dialog-close" onClick={()=>setReceipt(null)}><X size={18}/></button><div className="receipt-success"><Check size={28}/><h2>Vente effectuée avec succès</h2></div><p>Numéro : <b>{receipt.saleNumber??receipt.saleNumberDisplay??receipt.id??'Enregistrée'}</b></p><p>Total : <b>{money(receipt.total??total)} {receipt.currency??currency}</b></p><p>Client : <b>{client||'Client comptoir'}</b></p><button className="pos-btn primary" onClick={()=>window.print()}><Printer size={16}/>Imprimer le reçu</button><button className="pos-btn ghost" onClick={()=>setReceipt(null)}>Nouvelle vente</button></section></div>}
 </AppLayout>;
}
