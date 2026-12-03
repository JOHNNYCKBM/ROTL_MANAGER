import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, Box, Check, ChevronDown, ChevronLeft, ChevronRight,
  Eye, Filter, Hash, Layers3, Pencil, Plus, RefreshCw, Search, Tag,
  Trash2, X, Power, PackageCheck,
} from 'lucide-react';
import AppLayout from '../components/layout/AppLayout';
import { authService } from '../services/authService';
import { categoriesService } from '../services/categoriesService';
import '../styles/Categories.css';

const THEME_KEY = 'rotl_dashboard_theme';
const PREVIEW = import.meta.env.VITE_ENABLE_DASHBOARD_PREVIEW === 'true';
const PAGE_SIZE = 7;
const DEMO_USER = { firstName: 'Jean', lastName: 'Dupont', role: 'ADMIN', companyName: 'ROTL SARL', notificationsCount: 3 };
const DEMO_CATEGORIES = [
  { id: 'c1', code: 'ELEC-001', prefix: 'ELEC', name: 'Électronique', description: 'Appareils électroniques et accessoires', status: 'ACTIVE', createdAt: '2025-01-15T14:30:00' },
  { id: 'c2', code: 'AUTO-001', prefix: 'AUTO', name: 'Automobile', description: 'Pièces et accessoires automobiles', status: 'ACTIVE', createdAt: '2025-01-14T16:20:00' },
  { id: 'c3', code: 'QUIN-001', prefix: 'QUIN', name: 'Quincaillerie', description: 'Outils et matériel de bricolage', status: 'ACTIVE', createdAt: '2025-01-12T11:45:00' },
  { id: 'c4', code: 'MAIS-001', prefix: 'MAIS', name: 'Maison', description: 'Articles pour la maison', status: 'ACTIVE', createdAt: '2025-01-10T09:15:00' },
  { id: 'c5', code: 'BURE-001', prefix: 'BURE', name: 'Bureautique', description: 'Fournitures de bureau', status: 'ACTIVE', createdAt: '2025-01-08T14:10:00' },
  { id: 'c6', code: 'SPORT-001', prefix: 'SPORT', name: 'Sport & Loisirs', description: 'Articles de sport', status: 'SUSPENDED', createdAt: '2025-01-05T17:30:00' },
];

function tokenValue() {
  return localStorage.getItem('rotl_access_token') || sessionStorage.getItem('rotl_access_token');
}
function unwrap(value) { return value?.data ?? value?.result ?? value ?? {}; }
function listOf(value) {
  const data = unwrap(value);
  if (Array.isArray(data)) return data;
  return data?.content ?? data?.categories ?? data?.items ?? [];
}
function statusOf(category) {
  const value = String(category?.status ?? category?.state ?? 'ACTIVE').toUpperCase();
  return value.includes('SUSPEND') || value === 'INACTIVE' ? 'SUSPENDED' : 'ACTIVE';
}
function dateOf(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('fr-FR', {day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(date);
}
function nextCode(prefix, rows) {
  const max = rows.reduce((current, item) => {
    const match = String(item.code ?? '').match(new RegExp('^' + prefix + '-(\\d{3})$'));
    return match ? Math.max(current, Number(match[1])) : current;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}
function Modal({ title, subtitle, onClose, children }) {
  return <div className="cat-modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="cat-modal" role="dialog" aria-modal="true" aria-labelledby="cat-modal-title">
      <header className="cat-modal-head"><div className="cat-modal-heading-icon"><Box size={21}/></div><div><h2 id="cat-modal-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="cat-icon-btn" onClick={onClose} aria-label="Fermer"><X size={19}/></button></header>
      <div className="cat-modal-body">{children}</div>
    </section>
  </div>;
}
function Pager({ page, total, setPage }) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return <footer className="cat-table-footer"><span>{total ? `Affichage de ${(page-1)*PAGE_SIZE+1} à ${Math.min(page*PAGE_SIZE,total)} sur ${total} catégories` : 'Aucune catégorie'}</span>
    {pages > 1 && <div className="cat-pagination"><button disabled={page===1} onClick={()=>setPage(page-1)}><ChevronLeft size={17}/></button><b>{page}</b><button disabled={page===pages} onClick={()=>setPage(page+1)}><ChevronRight size={17}/></button></div>}
  </footer>;
}
function CategoryForm({ form, setForm, onSubmit, onCancel, busy, code, editing, preview }) {
  const change = e => setForm(v => ({...v,[e.target.name]:e.target.value}));
  return <form className="cat-form" onSubmit={onSubmit}>
    <div className="cat-form-grid">
      <label>Préfixe de la catégorie <em>*</em><input name="prefix" value={form.prefix} onChange={change} placeholder="Ex. ELEC" maxLength={8} required disabled={editing}/><small>2 à 8 lettres ou chiffres, sans espace.</small></label>
      <label>Nom de la catégorie <em>*</em><input name="name" value={form.name} onChange={change} placeholder="Ex. Électronique" required/></label>
      <label className="cat-form-wide">Description <span>(facultative)</span><textarea name="description" value={form.description} onChange={change} rows="3" placeholder="Décrivez cette catégorie…"/></label>
      <label>Statut<select name="status" value={form.status} onChange={change}><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspendue</option></select></label>
    </div>
    {!editing && <div className="cat-code-preview"><span className="cat-code-info"><Hash size={19}/></span><div><strong>Code généré automatiquement : <b>{code || '—'}</b></strong><small>{preview ? 'Aperçu local uniquement — le Backend générera le code définitif.' : 'Le code définitif sera attribué par le Backend.'}</small></div></div>}
    {preview && <p className="cat-preview-note">Mode aperçu : les changements sont conservés uniquement dans cette session de démonstration.</p>}
    <div className="cat-modal-actions"><button type="button" className="cat-btn muted" onClick={onCancel}>Annuler</button><button className="cat-btn primary" disabled={busy}><Check size={16}/>{busy ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Enregistrer'}</button></div>
  </form>;
}

export default function CategoriesPage() {
  const navigate = useNavigate();
  const token = tokenValue();
  const preview = PREVIEW && !token;
  const inFlight = useRef(false);
  const [theme,setTheme] = useState(()=>localStorage.getItem(THEME_KEY)||'light');
  const [user,setUser] = useState(preview ? DEMO_USER : null);
  const [categories,setCategories] = useState(preview ? DEMO_CATEGORIES : []);
  const [loading,setLoading] = useState(!preview);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('ALL');
  const [page,setPage] = useState(1);
  const [modal,setModal] = useState(null);
  const [form,setForm] = useState({prefix:'',name:'',description:'',status:'ACTIVE'});
  const [selected,setSelected] = useState(null);

  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem(THEME_KEY,theme);},[theme]);
  const logout=useCallback(()=>{localStorage.removeItem('rotl_access_token');sessionStorage.removeItem('rotl_access_token');navigate('/login',{replace:true});},[navigate]);

  const refresh=useCallback(async(initial=false)=>{
    if(preview || !token || inFlight.current) return;
    inFlight.current=true;
    if(initial) setLoading(true);
    setError('');
    try {
      const [profile,data]=await Promise.all([authService.getCurrentUser(token),categoriesService.list(token)]);
      setUser(unwrap(profile)?.user ?? unwrap(profile));
      setCategories(listOf(data));
    } catch(e) { setError(e?.status===401?'Session expirée. Reconnectez-vous.':e?.status===403?'Vous ne disposez pas des droits nécessaires.':e?.message || 'Impossible de charger les catégories.'); }
    finally { inFlight.current=false;setLoading(false); }
  },[preview,token]);

  useEffect(()=>{if(!token&&!preview)return;refresh(true);},[token,preview,refresh]);
  const stats=useMemo(()=>({total:categories.length,active:categories.filter(c=>statusOf(c)==='ACTIVE').length,suspended:categories.filter(c=>statusOf(c)==='SUSPENDED').length}),[categories]);
  const filtered=useMemo(()=>categories.filter(c=>{
    const matches=[c.name,c.code,c.prefix,c.description].some(v=>String(v??'').toLowerCase().includes(query.toLowerCase()));
    return matches&&(filter==='ALL'||statusOf(c)===filter);
  }),[categories,query,filter]);
  const pageRows=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
  const codePreview=useMemo(()=>form.prefix.trim() ? nextCode(form.prefix.trim().toUpperCase(),categories) : '',[form.prefix,categories]);

  function openCreate(){setForm({prefix:'',name:'',description:'',status:'ACTIVE'});setModal({type:'create'});}
  function openEdit(category){setSelected(category);setForm({prefix:category.prefix??String(category.code??'').split('-')[0],name:category.name??'',description:category.description??'',status:statusOf(category)});setModal({type:'edit'});}
  async function submit(event){
    event.preventDefault();
    const prefix=form.prefix.trim().toUpperCase();
    if(!modal || (!modal.type && !form.name.trim())) return;
    if(!modal.type || modal.type==='create'){
      if(!/^[A-Z0-9]{2,8}$/.test(prefix)){setError('Le préfixe doit contenir 2 à 8 lettres ou chiffres, sans espace.');return;}
    }
    if(!form.name.trim()){setError('Le nom de la catégorie est obligatoire.');return;}
    setBusy(true);setError('');
    try {
      if(preview){
        if(modal.type==='create'){
          const code=nextCode(prefix,categories);
          setCategories(rows=>[...rows,{id:`local-${Date.now()}`,prefix,code,name:form.name.trim(),description:form.description.trim(),status:form.status,createdAt:new Date().toISOString()}]);
          setNotice(`Catégorie créée dans l'aperçu : ${code}`);
        } else {
          setCategories(rows=>rows.map(c=>c.id===selected.id?{...c,name:form.name.trim(),description:form.description.trim(),status:form.status}:c));
          setNotice('Catégorie modifiée dans l’aperçu.');
        }
      } else {
        const payload={name:form.name.trim(),prefix,description:form.description.trim()||null,status:form.status};
        const response=modal.type==='create'?await categoriesService.create(token,payload):await categoriesService.update(token,selected.id,payload);
        const result=unwrap(response);
        setNotice(modal.type==='create'?`Catégorie créée : ${result.code ?? 'code attribué par le Backend'}`:'Catégorie modifiée avec succès.');
        await refresh();
      }
      setModal(null);
    } catch(e){setError(e?.message||'Enregistrement impossible.');}
    finally{setBusy(false);}
  }
  function openConfirm(category,action){setSelected(category);setModal({type:'confirm',action});}
  async function runAction(){
    if(!selected||!modal)return;
    setBusy(true);setError('');
    try{
      if(preview){
        if(modal.action==='delete')setCategories(rows=>rows.filter(c=>c.id!==selected.id));
        else setCategories(rows=>rows.map(c=>c.id===selected.id?{...c,status:modal.action==='suspend'?'SUSPENDED':'ACTIVE'}:c));
        setNotice(modal.action==='delete'?'Catégorie retirée de l’aperçu.':'Statut modifié dans l’aperçu.');
      }else{
        if(modal.action==='delete')await categoriesService.remove(token,selected.id);
        if(modal.action==='suspend')await categoriesService.suspend(token,selected.id);
        if(modal.action==='activate')await categoriesService.activate(token,selected.id);
        setNotice('Opération effectuée avec succès.');await refresh();
      }
      setModal(null);
    }catch(e){setError(e?.message||'Opération impossible. Vérifiez si des produits sont associés à cette catégorie.');}
    finally{setBusy(false);}
  }
  function showDetails(category){setSelected(category);setModal({type:'details'});}

  if(!token&&!preview)return <Navigate to="/login" replace/>;
  return <AppLayout user={user??{}} theme={theme} onTheme={()=>setTheme(v=>v==='dark'?'light':'dark')} onLogout={logout} activePath="/categories" title="Catégories">
    <main className="categories-content">
      <header className="cat-page-heading"><div><span className="cat-kicker">CATALOGUE PRODUITS</span><h1>Gestion des catégories</h1><p>Gérez les catégories de vos produits avec des codes automatiques.</p></div><button className="cat-btn primary add-category-btn" onClick={openCreate}><Plus size={18}/>Ajouter une catégorie</button></header>
      {error&&<div className="cat-alert error"><AlertTriangle size={17}/><span>{error}</span><button onClick={()=>setError('')}><X size={15}/></button></div>}
      {notice&&<div className="cat-alert success"><Check size={17}/><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
      <section className="cat-stats">
        <article className="cat-stat-card"><span className="cat-stat-icon red"><Layers3 size={21}/></span><div><small>Nombre total de catégories</small><strong>{stats.total}</strong></div></article>
        <article className="cat-stat-card"><span className="cat-stat-icon green"><PackageCheck size={21}/></span><div><small>Catégories actives</small><strong>{stats.active}</strong></div></article>
        <article className="cat-stat-card"><span className="cat-stat-icon gray"><Power size={21}/></span><div><small>Catégories suspendues</small><strong>{stats.suspended}</strong></div></article>
      </section>
      <section className="cat-table-panel">
        <div className="cat-toolbar">
          <label className="cat-search"><Search size={18}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}} placeholder="Rechercher une catégorie…"/></label>
          <label className="cat-filter"><Filter size={15}/><select value={filter} onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="ALL">Toutes les catégories</option><option value="ACTIVE">Actives</option><option value="SUSPENDED">Suspendues</option></select><ChevronDown size={15}/></label>
          <button className="cat-btn muted refresh-categories" onClick={()=>refresh()} disabled={preview||loading}><RefreshCw size={16}/>Actualiser</button>
        </div>
        {loading?<div className="cat-loading"><span/>Chargement des catégories…</div>:pageRows.length===0?<div className="cat-empty"><Tag size={31}/><strong>Aucune catégorie trouvée</strong><p>{query||filter!=='ALL'?'Modifiez votre recherche ou votre filtre.':'Créez votre première catégorie pour organiser les produits.'}</p><button className="cat-btn primary" onClick={openCreate}><Plus size={16}/>Ajouter une catégorie</button></div>:
          <div className="cat-table-wrap"><table className="cat-table"><thead><tr><th>Code</th><th>Catégorie</th><th>Description</th><th>Statut</th><th>Date de création</th><th>Actions</th></tr></thead><tbody>
            {pageRows.map(category=><tr key={category.id??category.categoryId??category.code}>
              <td><span className="cat-code">{category.code??'En attente'}</span></td><td><strong>{category.name}</strong></td><td className="cat-description" title={category.description}>{category.description||'—'}</td>
              <td><span className={`cat-status ${statusOf(category)==='ACTIVE'?'active':'suspended'}`}>{statusOf(category)==='ACTIVE'?'Active':'Suspendue'}</span></td><td>{dateOf(category.createdAt??category.created_at)}</td>
              <td><div className="cat-row-actions"><button className="cat-action view" onClick={()=>showDetails(category)}><Eye size={14}/>Voir</button><button className="cat-action edit" onClick={()=>openEdit(category)}><Pencil size={14}/>Modifier</button><button className={`cat-action ${statusOf(category)==='ACTIVE'?'suspend':'activate'}`} onClick={()=>openConfirm(category,statusOf(category)==='ACTIVE'?'suspend':'activate')}>{statusOf(category)==='ACTIVE'?<Power size={14}/>:<Check size={14}/>}{statusOf(category)==='ACTIVE'?'Suspendre':'Activer'}</button><button className="cat-action delete" onClick={()=>openConfirm(category,'delete')}><Trash2 size={14}/>Supprimer</button></div></td>
            </tr>)}
          </tbody></table></div>}
        {!loading&&<Pager page={page} total={filtered.length} setPage={setPage}/>}
      </section>
      {preview&&<p className="cat-preview-footnote">Aperçu de développement : les catégories affichées et les opérations locales sont fictives. Aucune donnée n'est envoyée au Backend.</p>}
    </main>
    {modal?.type==='create'||modal?.type==='edit'?<Modal title={modal.type==='create'?'Ajouter une catégorie':'Modifier une catégorie'} subtitle="Renseignez les informations de la catégorie." onClose={()=>setModal(null)}><CategoryForm form={form} setForm={setForm} onSubmit={submit} onCancel={()=>setModal(null)} busy={busy} code={codePreview} editing={modal.type==='edit'} preview={preview}/></Modal>:null}
    {modal?.type==='details'&&<Modal title="Détails de la catégorie" subtitle="Informations enregistrées pour cette catégorie." onClose={()=>setModal(null)}><div className="cat-detail-list"><div><span>Code</span><strong>{selected?.code??'—'}</strong></div><div><span>Nom</span><strong>{selected?.name??'—'}</strong></div><div><span>Préfixe</span><strong>{selected?.prefix??'—'}</strong></div><div><span>Description</span><strong>{selected?.description||'—'}</strong></div><div><span>Statut</span><strong>{statusOf(selected)==='ACTIVE'?'Active':'Suspendue'}</strong></div><div><span>Date de création</span><strong>{dateOf(selected?.createdAt??selected?.created_at)}</strong></div></div><div className="cat-modal-actions"><button className="cat-btn muted" onClick={()=>setModal(null)}>Fermer</button></div></Modal>}
    {modal?.type==='confirm'&&<Modal title={modal.action==='delete'?'Supprimer la catégorie ?':modal.action==='suspend'?'Suspendre la catégorie ?':'Réactiver la catégorie ?'} subtitle="Confirmez cette opération avant de continuer." onClose={()=>setModal(null)}><div className="cat-confirm"><AlertTriangle size={25}/><p>{modal.action==='delete'?<>Voulez-vous supprimer <b>{selected?.name}</b> ? Le Backend peut refuser cette opération si des produits y sont associés.</>:<>Voulez-vous {modal.action==='suspend'?'suspendre':'réactiver'} <b>{selected?.name}</b> ?</>}</p></div><div className="cat-modal-actions"><button className="cat-btn muted" onClick={()=>setModal(null)}>Annuler</button><button className={`cat-btn ${modal.action==='delete'?'danger':'primary'}`} disabled={busy} onClick={runAction}>{busy?'Traitement…':'Confirmer'}</button></div></Modal>}
  </AppLayout>;
}
