import { apiRequest } from './api';

// Routes indicatives : elles doivent être alignées avec les contrôleurs Spring Boot.
const ROOT='/api/v1';
const request=(path,token,options={})=>apiRequest(path,{...options,headers:{Authorization:'Bearer '+token,...options.headers}});
export const posService={
 products:(token)=>request(ROOT+'/products?status=ACTIVE&available=true',token),
 categories:(token)=>request(ROOT+'/categories',token),
 currentCashSession:(token)=>request(ROOT+'/cash-sessions/current',token),
 openCashSession:(token,body)=>request(ROOT+'/cash-sessions/open',token,{method:'POST',body:JSON.stringify(body)}),
 closeCashSession:(token,body)=>request(ROOT+'/cash-sessions/close',token,{method:'POST',body:JSON.stringify(body)}),
 createSale:(token,body)=>request(ROOT+'/sales',token,{method:'POST',body:JSON.stringify(body)}),
 sales:(token,params={})=>{const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null));return request(ROOT+'/sales'+(q.size?'?'+q.toString():''),token);},
 sale:(token,id)=>request(ROOT+'/sales/'+encodeURIComponent(id),token),
};
