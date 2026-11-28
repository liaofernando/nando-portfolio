import seed from './seed.json';

const key = 'orbit.static-demo.v1';
const id = () => crypto.randomUUID();
const clone = (value) => structuredClone(value);
const blank = () => ({ customers: [], workspaces: [], plans: [], subscriptions: [], invoices: [], usage_records: [], tickets: [], ticket_messages: [], operators: [], notifications: [], audit_events: [], settings: [] });
function store() {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch {}
  const initial = clone(seed);
  localStorage.setItem(key, JSON.stringify(initial));
  return initial;
}
function save(db) { localStorage.setItem(key, JSON.stringify(db)); }
const now = () => new Date().toISOString();
const roles={Owner:['*'],Admin:['*'],Billing:['overview','customers','workspaces','subscriptions','plans','invoices','usage','notifications','audit','reports','settings'],Support:['overview','customers','workspaces','usage','tickets','team','notifications','reports'],Viewer:['overview','customers','workspaces','subscriptions','plans','invoices','usage','tickets','team','notifications','audit','reports']};
function actor(db){const selected=localStorage.getItem('orbit.static-demo.operator')||'o-jordan';return db.operators.find(x=>x.id===selected&&x.active)||db.operators.find(x=>x.id==='o-jordan');}
function allow(role,domain,write=false){if(role==='Owner'||role==='Admin')return true;if(role==='Viewer')return !write&&roles.Viewer.includes(domain);return !!roles[role]?.includes(domain)&&(!write||['Billing','Support'].includes(role)&&(['customers','workspaces','subscriptions','plans','invoices'].includes(domain)?role==='Billing':['tickets','team'].includes(domain)?role==='Support':false));}
const log = (db, action, target, detail = '') => db.audit_events.unshift({ id: id(), actor: 'Jordan Davis', action, target, detail, created_at: now() });
const settings = (db) => Object.fromEntries(db.settings.map((x) => [x.key, x.value]));
const activeSub = (db, customerId) => db.subscriptions.find((x) => x.customer_id === customerId && ['Active','Trial','Past due','Paused'].includes(x.status));
function customerRow(db, c) { const sub = activeSub(db,c.id), plan = db.plans.find(x=>x.id===sub?.plan_id); return {...c, subscription_id:sub?.id,subscription_status:sub?.status,plan:plan?.name,mrr:plan?(sub.interval==='Annual'?plan.annual/12:plan.monthly):0}; }
function rowsFor(db, domain, query = '') {
 const q=query.toLowerCase(); const has=(...xs)=>xs.some(x=>String(x??'').toLowerCase().includes(q));
 const customers=db.customers.filter(x=>x.status!=='Archived').map(x=>customerRow(db,x));
 const map={
 customers:customers.filter(x=>has(x.name,x.contact,x.email)),
 workspaces:db.workspaces.map(w=>({...w,customer:db.customers.find(c=>c.id===w.customer_id)?.name})).filter(x=>has(x.name,x.customer)),
 subscriptions:db.subscriptions.map(s=>{const c=db.customers.find(x=>x.id===s.customer_id),p=db.plans.find(x=>x.id===s.plan_id);return {...s,customer:c?.name,plan:p?.name,monthly:p?.monthly,annual:p?.annual,plan_seats:p?.seats,api_limit:p?.api_limit,storage_limit:p?.storage_limit}}).filter(x=>has(x.customer,x.plan)),
 plans:db.plans.filter(x=>!x.archived&&has(x.name)),
 invoices:db.invoices.map(i=>({...i,customer:db.customers.find(c=>c.id===i.customer_id)?.name})).filter(x=>has(x.id,x.customer)),
 usage:db.usage_records.map(u=>{const c=db.customers.find(x=>x.id===u.customer_id),w=db.workspaces.find(x=>x.id===u.workspace_id),s=db.subscriptions.find(x=>x.customer_id===c?.id),p=db.plans.find(x=>x.id===s?.plan_id);return {...u,customer:c?.name,workspace:w?.name,plan:p?.name,api_limit:p?.api_limit,storage_limit:p?.storage_limit,plan_seats:p?.seats}}).filter(x=>has(x.customer,x.workspace)),
 tickets:db.tickets.map(t=>({...t,customer:db.customers.find(c=>c.id===t.customer_id)?.name})).filter(x=>has(x.subject,x.customer,x.id)),
 team:db.operators.slice().sort((a,b)=>Number(b.active)-Number(a.active)||a.name.localeCompare(b.name)),
 notifications:db.notifications.slice().sort((a,b)=>b.created_at.localeCompare(a.created_at)),
 audit:db.audit_events.slice(0,100),
 };
 return (map[domain]||[]);
}
function dataFor(db, domain, query, selected) {
 const mrr=db.subscriptions.filter(s=>['Active','Past due'].includes(s.status)).reduce((a,s)=>{const p=db.plans.find(x=>x.id===s.plan_id);return a+(p?(s.interval==='Annual'?p.annual/12:p.monthly):0)},0);
 const summary={mrr,active:db.subscriptions.filter(x=>x.status==='Active').length,trials:db.subscriptions.filter(x=>x.status==='Trial').length,customers:db.customers.filter(x=>x.status!=='Archived').length,usage:db.usage_records.reduce((a,x)=>a+x.api_requests,0)};
 const rows=rowsFor(db,domain,query);
 const extra={};
 if(domain==='overview') { extra.activity=db.audit_events.slice(0,5);extra.alerts=db.notifications.filter(x=>!x.read).sort((a,b)=>b.created_at.localeCompare(a.created_at));extra.renewals=db.subscriptions.filter(x=>['Active','Trial'].includes(x.status)).map(s=>{const c=db.customers.find(x=>x.id===s.customer_id),p=db.plans.find(x=>x.id===s.plan_id);return {customer:c?.name,next_renewal:s.next_renewal,plan:p?.name,amount:p?(s.interval==='Annual'?p.annual:p.monthly):0}}).sort((a,b)=>a.next_renewal.localeCompare(b.next_renewal)).slice(0,6);extra.trend=[.46,.5,.54,.58,.63,.67,.72,.78,.83,.91,1].map((v,i)=>({month:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'][i],mrr:Math.round(summary.mrr*v)})); }
 if(domain==='subscriptions') extra.plans=db.plans.filter(x=>!x.archived).map(({id,name,monthly,annual})=>({id,name,monthly,annual}));
 if(domain==='tickets'&&selected) extra.messages=db.ticket_messages.filter(x=>x.ticket_id===selected).sort((a,b)=>a.created_at.localeCompare(b.created_at));
 if(domain==='customers'&&selected) extra.detail={workspaces:db.workspaces.filter(x=>x.customer_id===selected),invoices:db.invoices.filter(x=>x.customer_id===selected).sort((a,b)=>b.issued_at.localeCompare(a.issued_at)),usage:db.usage_records.filter(x=>x.customer_id===selected).sort((a,b)=>b.period.localeCompare(a.period)),tickets:db.tickets.filter(x=>x.customer_id===selected)};
 if(domain==='settings') extra.settings=settings(db);
 return {rows,summary,extra};
}
function archivePlan(db,x){const refs=db.subscriptions.some(s=>s.plan_id===x.id&&['Active','Trial','Past due','Paused'].includes(s.status));if(refs)throw Error('This plan is referenced by a current subscription. Change those subscriptions first.');const p=db.plans.find(y=>y.id===x.id);if(p)p.archived=1;log(db,'Archived plan',x.id);}
function mutate(db,domain,x){const req=(v,n,max=150)=>{const s=String(v??'').trim();if(!s||s.length>max)throw Error(`${n} is required and must be under ${max} characters.`);return s};const idv=x.id||id();
 if(domain==='customers'){const name=req(x.name,'Organization'),email=String(x.email||'').trim();if(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Enter a valid email address.');if(x.id){Object.assign(db.customers.find(y=>y.id===x.id)||{}, {name,contact:x.contact||'',email,industry:x.industry||'',notes:x.notes||'',status:x.status||'Active'});log(db,'Updated customer',name,'Customer profile edited.')}else{db.customers.push({id:idv,name,contact:x.contact||'',email,industry:x.industry||'Technology',created_at:new Date().toISOString().slice(0,10),status:'Active',notes:x.notes||''});db.workspaces.push({id:id(),customer_id:idv,name:name+' workspace',region:'us-east-1',members:1,status:'Active'});log(db,'Created customer',name)}return {ok:true,id:idv}}
 if(domain==='workspaces'){const name=req(x.name,'Workspace');if(x.id)Object.assign(db.workspaces.find(y=>y.id===x.id)||{}, {name,region:x.region||'us-east-1',members:Number(x.members)||1,status:x.status||'Active'});else db.workspaces.push({id:idv,customer_id:req(x.customer_id,'Customer'),name,region:x.region||'us-east-1',members:Number(x.members)||1,status:'Active'});log(db,x.id?'Updated workspace':'Created workspace',name);return {ok:true,id:idv}}
 if(domain==='plans'){if(x.action==='archive'){archivePlan(db,x);return {ok:true}}const name=req(x.name,'Plan'),monthly=Number(x.monthly),annual=Number(x.annual);if(monthly<0||annual<0||!Number.isFinite(monthly+annual))throw Error('Prices must be valid non-negative amounts.');const value={name,monthly,annual,seats:Number(x.seats)||1,api_limit:Number(x.api_limit)||0,storage_limit:Number(x.storage_limit)||0,features:JSON.stringify((Array.isArray(x.features)?x.features:String(x.features||'').split(',')).map(v=>v.trim()).filter(Boolean)),archived:0};if(x.id)Object.assign(db.plans.find(y=>y.id===x.id)||{},value);else db.plans.push({id:idv,...value});log(db,x.id?'Updated plan':'Created plan',name);return {ok:true,id:idv}}
 if(domain==='subscriptions'){if(!x.action&&!x.id){const c=db.customers.find(y=>y.id===x.customer_id&&y.status!=='Archived'),p=db.plans.find(y=>y.id===x.plan_id&&!y.archived);if(!c)throw Error('Select an active customer.');if(!p)throw Error('Select an available plan.');if(db.subscriptions.some(y=>y.customer_id===c.id&&['Active','Trial','Past due'].includes(y.status)))throw Error('Customer already has an active subscription.');const status=x.status==='Trial'?'Trial':'Active';db.subscriptions.push({id:idv,customer_id:c.id,plan_id:p.id,interval:x.interval==='Annual'?'Annual':'Monthly',status,seats:Number(x.seats)||1,started_at:new Date().toISOString().slice(0,10),trial_end:status==='Trial'?x.trial_end||new Date(Date.now()+14*864e5).toISOString().slice(0,10):null,next_renewal:x.next_renewal||new Date(Date.now()+30*864e5).toISOString().slice(0,10)});log(db,'Created subscription',idv,`Plan ${p.name}; no payment processed.`);return {ok:true,id:idv}}const s=db.subscriptions.find(y=>y.id===x.id);if(!s)throw Error('Subscription not found.');if(x.action==='pause')s.status='Paused';if(x.action==='resume')s.status='Active';if(x.action==='cancel')s.status='Cancelled';if(x.action==='renew'){s.status='Active';s.next_renewal=new Date(new Date(s.next_renewal+'T00:00:00').getTime()+365*864e5).toISOString().slice(0,10)}if(x.action==='upgrade'){const p=db.plans.find(y=>y.id===x.plan_id&&!y.archived);if(!p)throw Error('Select an available plan.');s.plan_id=p.id;s.seats=Number(x.seats)||s.seats}log(db,x.action||'Updated subscription',s.id);return {ok:true}}
 if(domain==='invoices'){if(x.action){const i=db.invoices.find(y=>y.id===x.id);if(!i)throw Error('Invoice not found.');if(x.action==='paid'&&i.status==='Void')throw Error('Voided invoices cannot be marked paid.');i.status=x.action==='paid'?'Paid':'Void';log(db,x.action==='paid'?'Marked invoice paid (simulated)':'Voided invoice',x.id,'No external payment was processed.');return {ok:true}}const amount=Number(x.subtotal);if(amount<=0||!Number.isFinite(amount))throw Error('Invoice amount must be greater than zero.');const total=Number((amount+amount*Number(x.tax||0)/100).toFixed(2)),iid=`INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;db.invoices.push({id:iid,customer_id:req(x.customer_id,'Customer'),subscription_id:x.subscription_id||null,issued_at:new Date().toISOString().slice(0,10),due_at:x.due_at||new Date(Date.now()+30*864e5).toISOString().slice(0,10),subtotal:amount,tax:total-amount,total,status:'Open',line_items:JSON.stringify([{description:req(x.description||'Demo invoice','Line item'),amount}]),payment_method:'Simulated'});log(db,'Created demo invoice',iid,`Total $${total.toFixed(2)}; simulated payment method.`);return {ok:true,id:iid,total}}
 if(domain==='usage'){const amount=Number(x.api_requests),w=db.workspaces.find(y=>y.id===x.workspace_id);if(!Number.isInteger(amount)||amount<0)throw Error('API requests must be a non-negative whole number.');if(!w)throw Error('Choose a valid workspace.');db.usage_records.push({id:idv,customer_id:w.customer_id,workspace_id:w.id,period:x.period||new Date().toISOString().slice(0,7),api_requests:amount,storage_gb:Number(x.storage_gb)||0,active_seats:Number(x.active_seats)||0,feature_events:Number(x.feature_events)||0});log(db,'Recorded product usage',w.name,`${amount.toLocaleString()} API requests.`);const sub=db.subscriptions.find(y=>y.customer_id===w.customer_id),p=db.plans.find(y=>y.id===sub?.plan_id);if(p&&amount/p.api_limit>=.9)db.notifications.unshift({id:id(),kind:'Usage threshold',title:'Usage threshold · '+w.name,detail:`${Math.round(amount/p.api_limit*100)}% of monthly API allowance.`,created_at:now(),read:0});return {ok:true,id:idv}}
 if(domain==='tickets'){if(x.action==='message'){if(!db.tickets.some(y=>y.id===x.id))throw Error('Ticket not found.');db.ticket_messages.push({id:idv,ticket_id:x.id,author:'Jordan Davis',body:req(x.body,'Message',4000),internal:x.internal?1:0,created_at:now()});log(db,x.internal?'Added internal note':'Replied to ticket',x.id,'Stored locally; no email sent.');return {ok:true}}if(x.action){const t=db.tickets.find(y=>y.id===x.id);if(!t)throw Error('Ticket not found.');const valid={close:['Open','Pending'],reopen:['Resolved','Closed'],resolve:['Open','Pending']};if(!valid[x.action]?.includes(t.status))throw Error(`Cannot ${x.action} a ${t.status.toLowerCase()} ticket.`);t.status=x.action==='close'?'Closed':x.action==='resolve'?'Resolved':'Open';log(db,x.action+'d ticket',x.id);return {ok:true}}if(x.id){Object.assign(db.tickets.find(y=>y.id===x.id)||{}, {priority:x.priority||'Normal',assignee:x.assignee||'Jordan Davis',status:x.status||'Open'});log(db,'Updated ticket',x.id);return {ok:true}}db.tickets.push({id:idv,customer_id:req(x.customer_id,'Customer'),workspace_id:x.workspace_id||null,subject:req(x.subject,'Subject'),priority:x.priority||'Normal',status:'Open',assignee:'Jordan Davis',created_at:new Date().toISOString().slice(0,10)});log(db,'Created support ticket',idv);return {ok:true,id:idv}}
 if(domain==='team'){if(x.action==='role'){const t=db.operators.find(y=>y.id===x.id);if(!t||t.role==='Owner')throw Error('Owner role is protected in the demo.');if(!['Admin','Support','Billing','Viewer'].includes(x.role))throw Error('Select a valid role.');t.role=x.role;log(db,'Changed operator role',t.name,x.role);return {ok:true}}if(x.action==='deactivate'){const t=db.operators.find(y=>y.id===x.id);if(t&&t.role!=='Owner')t.active=0;log(db,'Deactivated operator',x.id);return {ok:true}}const name=req(x.name,'Name');if(db.operators.some(y=>y.email===x.email))throw Error('An operator with that email already exists.');db.operators.push({id:idv,name,email:req(x.email,'Email'),role:x.role||'Viewer',active:1});log(db,'Added demo operator',name,'Local demo identity only; no invitation email sent.');return {ok:true,id:idv}}
 if(domain==='notifications'){const n=db.notifications.find(y=>y.id===x.id);if(n)n.read=x.read?1:0;log(db,x.read?'Read notification':'Unread notification',x.id);return {ok:true}}
 if(domain==='settings'){for(const [k,v] of Object.entries(x)){if(['company','currency','timezone','date_format','locale'].includes(k)){const row=db.settings.find(y=>y.key===k);if(row)row.value=req(v,k,120);else db.settings.push({key:k,value:req(v,k,120)})}}log(db,'Updated settings','ORBIT workspace');return {ok:true}}
 throw Error('Unsupported operation.');
}
function csv(db,domain){const names={usage:'usage_records',team:'operators',audit:'audit_events'};const data=db[names[domain]||domain]||[];const cols=Object.keys(data[0]||{});return new Blob([[cols.join(','),...data.map(row=>cols.map(c=>'"'+String(row[c]??'').replaceAll('"','""')+'"').join(','))].join('\n')],{type:'text/csv;charset=utf-8'});}
export async function localApi(path, method = 'GET', body) {
  const db = store();
  const url = new URL(path, location.origin);
  const route = url.pathname;
  const user = actor(db);
  try {
    let result;
    if (route === '/api/me') {
      result = { ...user, permissions: roles[user.role] };
    } else if (route === '/api/data') {
      const domain = url.searchParams.get('domain') || 'overview';
      if (!allow(user.role, domain)) throw Error('Access denied for your role.');
      result = dataFor(db, domain, url.searchParams.get('q') || '', url.searchParams.get('id'));
    } else if (route === '/api/reset') {
      if (!allow(user.role, 'settings', true)) throw Error('Only owners and admins can reset the demo.');
      localStorage.removeItem(key);
      result = { ok: true };
    } else if (route === '/api/export') {
      const domain = url.searchParams.get('domain') || 'customers';
      if (!allow(user.role, domain)) throw Error('Access denied for your role.');
      result = csv(db, domain);
    } else if (route === '/api/notifications' && body?.id === 'all') {
      if (!allow(user.role, 'notifications', true)) throw Error('Your role cannot change notifications.');
      db.notifications.forEach((item) => { item.read = 1; });
      log(db, 'Read all notifications', 'Notifications');
      save(db);
      result = { ok: true };
    } else if (route.startsWith('/api/')) {
      const domain = route.split('/')[2];
      if (!allow(user.role, domain, true)) throw Error('Your demo role cannot change this record.');
      result = mutate(db, domain, body || {});
      save(db);
    } else {
      throw Error('Not found');
    }
    return {
      ok: true,
      status: 200,
      json: async () => result,
      blob: async () => result,
      headers: { get: () => result instanceof Blob ? 'text/csv' : '' },
    };
  } catch (error) {
    return {
      ok: false,
      status: 400,
      json: async () => ({ error: error.message }),
      blob: async () => null,
      headers: { get: () => '' },
    };
  }
}
