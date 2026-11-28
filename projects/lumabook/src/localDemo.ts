import seed from "./seed.json";

type Data = Record<string, any>;
const DATA_KEY = "lumabook.static-demo.v1";
const SESSION_KEY = "lumabook.static-demo.session";
const copy = <T,>(value: T): T => structuredClone(value);
const uid = () => crypto.randomUUID();
const isoNow = () => new Date().toISOString();
const dayKey = (offset = 0, tz = "Asia/Jakarta") => {
  const date = new Date(Date.now() + offset * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();
const localToIso = (date: string, time: string, tz: string) => {
  const [y,m,d]=date.split("-").map(Number),[hh,mm]=time.split(":").map(Number); let guess=Date.UTC(y,m-1,d,hh,mm);
  for(let i=0;i<3;i++){const parts=new Intl.DateTimeFormat("en-GB",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(guess));const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));guess+=Date.UTC(y,m-1,d,hh,mm)-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)}
  return new Date(guess).toISOString();
};
const overlaps=(a:string,b:string,c:string,d:string)=>new Date(a)<new Date(d)&&new Date(b)>new Date(c);
function db():Data { try { const saved=localStorage.getItem(DATA_KEY); if(saved)return JSON.parse(saved); } catch {} const initial=copy(seed as Data); localStorage.setItem(DATA_KEY,JSON.stringify(initial)); return initial; }
function save(data:Data){localStorage.setItem(DATA_KEY,JSON.stringify(data));}
function currentUser(data:Data){const role=localStorage.getItem(SESSION_KEY)||"";return data.users.find((x:Data)=>x.role===role)||null;}
function available(data:Data,date:string,serviceId:string,requestedStaff="any",excludeId="") {
 const service=data.services.find((x:Data)=>x.id===serviceId&&x.active); if(!service)return [];
 const tz=data.settings.timezone,dow=weekday(date),business=data.settings.hours.find((x:Data)=>x.day===dow);if(!business?.open||!business.close)return [];
 const minStart=Date.now()+data.settings.minNoticeHours*3600000,maxStart=Date.now()+data.settings.maxAdvanceDays*86400000,results:Data[]=[];
 const candidates=data.staff.filter((s:Data)=>s.active&&s.serviceIds.includes(service.id)&&service.staffIds.includes(s.id)&&(requestedStaff==="any"||s.id===requestedStaff));
 for(const member of candidates){const hours=member.hours.find((x:Data)=>x.day===dow);if(!hours?.open||!hours.close)continue;const from=Math.max(+business.open.slice(0,2)*60+ +business.open.slice(3),+hours.open.slice(0,2)*60+ +hours.open.slice(3)),to=Math.min(+business.close.slice(0,2)*60+ +business.close.slice(3),+hours.close.slice(0,2)*60+ +hours.close.slice(3));
  for(let minute=Math.ceil(from/30)*30;minute+service.duration+service.buffer<=to;minute+=30){const hh=String(Math.floor(minute/60)).padStart(2,"0"),mm=String(minute%60).padStart(2,"0"),start=localToIso(date,`${hh}:${mm}`,tz),end=new Date(new Date(start).getTime()+service.duration*60000).toISOString();if(new Date(start).getTime()<minStart||new Date(start).getTime()>maxStart)continue;
   const breaks=[...(business.breaks||[]),...(hours.breaks||[])];if(breaks.some(([a,b]:string[])=>minute<+b.slice(0,2)*60+ +b.slice(3)&&minute+service.duration+service.buffer>+a.slice(0,2)*60+ +a.slice(3)))continue;
   if(data.holidays.some((h:Data)=>date>=(h.start||h.date)&&date<=(h.end||h.date))||member.timeOff.some((x:Data)=>date>=x.start&&date<=x.end))continue;
   const blockedEnd=new Date(new Date(end).getTime()+service.buffer*60000).toISOString();const conflict=data.bookings.some((b:Data)=>b.id!==excludeId&&b.staffId===member.id&&b.status!=="cancelled"&&overlaps(start,blockedEnd,b.start,new Date(new Date(b.end).getTime()+(data.services.find((s:Data)=>s.id===b.serviceId)?.buffer||0)*60000).toISOString()));if(!conflict)results.push({time:`${hh}:${mm}`,start,staffId:member.id,staffName:member.name});
  }
 }
 results.sort((a,b)=>a.start.localeCompare(b.start)||a.staffName.localeCompare(b.staffName));return requestedStaff==="any"?results.filter((slot,index)=>results.findIndex(x=>x.start===slot.start)===index):results;
}
const error=(message:string):never=>{throw new Error(message)};
function publicData(data:Data){return {settings:data.settings,services:data.settings.publicBooking?data.services.filter((x:Data)=>x.active):[],staff:data.staff.filter((x:Data)=>x.active).map(({id,name,role,serviceIds}:Data)=>({id,name,role,serviceIds}))};}
function reset(){localStorage.removeItem(DATA_KEY);return db();}
function mutate(data:Data,method:string,path:string,body:Data){
 const user=currentUser(data),owner=user?.role==="owner";
 if(path==="/api/admin/reset"&&method==="POST"){if(!owner)error("Owner access is required.");return reset();}
 if(path==="/api/admin/settings"&&method==="PATCH"){if(!owner)error("Owner access is required.");Object.assign(data.settings,body);save(data);return data.settings;}
 if(path==="/api/admin/bookings"&&method==="POST"){
  const service=data.services.find((x:Data)=>x.id===body.serviceId&&x.active),staff=data.staff.find((x:Data)=>x.id===body.staffId&&x.active),customer=data.customers.find((x:Data)=>x.id===body.customerId);if(!service||!staff||!customer||!staff.serviceIds.includes(service.id))error("Choose a valid customer, active service, and eligible staff member.");const date=body.date||dayKey(0,data.settings.timezone),slot=available(data,date,service.id,staff.id).find((x:Data)=>x.start===body.start);if(!slot)error("That time is unavailable. Choose another time.");const booking={id:`bk-${uid().slice(0,8)}`,reference:`LB-${uid().slice(-5).toUpperCase()}`,customerId:customer.id,serviceId:service.id,staffId:staff.id,start:slot!.start,end:new Date(new Date(slot!.start).getTime()+service.duration*60000).toISOString(),duration:service.duration,price:service.price,status:body.status==="pending"?"pending":"confirmed",notes:body.notes||"",history:[{status:body.status==="pending"?"pending":"confirmed",at:isoNow(),by:user?.name||"Demo operator"}]};data.bookings.push(booking);save(data);return booking;
 }
 const bookingMatch=path.match(/^\/api\/admin\/bookings\/([^/]+)$/);
 if(bookingMatch&&(method==="PATCH"||method==="DELETE")){const b=data.bookings.find((x:Data)=>x.id===bookingMatch[1]);if(!b)error("Booking not found.");if(method==="DELETE"){if(!["pending","confirmed"].includes(b.status))error(`A ${b.status} booking cannot be cancelled.`);body={status:"cancelled"};}
  if(body.status){const valid:Record<string,string[]>={pending:["confirmed","cancelled"],confirmed:["completed","cancelled","no-show"],completed:[],cancelled:[],"no-show":[]};if(!valid[b.status]?.includes(body.status))error(`Cannot move a ${b.status} booking to ${body.status}.`);b.status=body.status;b.history.push({status:body.status,at:isoNow(),by:user?.name||"Demo operator"});}
  if(body.start||body.serviceId||body.staffId){if(!["pending","confirmed"].includes(b.status))error(`A ${b.status} booking cannot be rescheduled.`);const service=data.services.find((x:Data)=>x.id===(body.serviceId||b.serviceId)&&x.active),staff=data.staff.find((x:Data)=>x.id===(body.staffId||b.staffId)&&x.active);if(!service||!staff)error("Choose an active service and practitioner.");const date=body.date||dayKey(0,data.settings.timezone);if(!available(data,date,service.id,staff.id,b.id).some((x:Data)=>x.start===body.start))error("That time is unavailable or conflicts with another booking.");b.serviceId=service.id;b.staffId=staff.id;b.start=body.start;b.end=new Date(new Date(body.start).getTime()+service.duration*60000).toISOString();b.duration=service.duration;b.price=service.price;b.notes=body.notes??b.notes;}
  save(data);return b;
 }
 const resource=path.match(/^\/api\/admin\/(services|staff|customers)(?:\/([^/]+))?$/);
 if(resource){if(!owner)error("Owner access is required.");const [,kind,rid]=resource,key=kind,records=data[key],index=records.findIndex((x:Data)=>x.id===rid);if(method==="DELETE"){if(index<0)error("Record not found.");if(key==="customers"&&data.bookings.some((x:Data)=>x.customerId===rid))error("Customers with booking history cannot be deleted.");records.splice(index,1);save(data);return {ok:true};}
  const item={...body};if(method==="POST"){item.id=`${key.slice(0,-1)}-${uid().slice(0,8)}`;records.push(item);}else if(index>=0)records[index]={...records[index],...item};else error("Record not found.");
  if(key==="services"){for(const staff of data.staff){staff.serviceIds=staff.serviceIds.filter((x:string)=>x!==item.id);if(item.staffIds?.includes(staff.id)&&!staff.serviceIds.includes(item.id))staff.serviceIds.push(item.id);}}
  if(key==="staff"&&item.serviceIds){for(const service of data.services){service.staffIds=service.staffIds.filter((x:string)=>x!==item.id);if(item.serviceIds.includes(service.id))service.staffIds.push(item.id);}}
  save(data);return item;
 }
 if(path==="/api/admin/timeoff"&&method==="POST"){if(!owner)error("Owner access is required.");const s=data.staff.find((x:Data)=>x.id===body.staffId);if(!s)error("Practitioner not found.");s.timeOff.push({id:uid(),start:body.start,end:body.end,note:body.note||""});save(data);return s.timeOff.at(-1);}
 const off=path.match(/^\/api\/admin\/timeoff\/([^/]+)\/([^/]+)$/);if(off&&method==="DELETE"){if(!owner)error("Owner access is required.");const s=data.staff.find((x:Data)=>x.id===off[1]);if(s)s.timeOff=s.timeOff.filter((x:Data)=>x.id!==off[2]);save(data);return {ok:true};}
 if(path==="/api/admin/closures"&&method==="POST"){if(!owner)error("Owner access is required.");data.holidays.push({id:uid(),start:body.start,end:body.end,note:body.note||""});save(data);return data.holidays.at(-1);}
 const closure=path.match(/^\/api\/admin\/closures\/([^/]+)$/);if(closure&&method==="DELETE"){if(!owner)error("Owner access is required.");data.holidays=data.holidays.filter((x:Data)=>x.id!==closure[1]);save(data);return {ok:true};}
 error("This action is not available in the static demo.");
}
export async function requestDemo<T=any>(path:string,options:RequestInit={}):Promise<T>{
 const method=(options.method||"GET").toUpperCase(),body=options.body?JSON.parse(String(options.body)) as Data:{},url=new URL(path,location.origin),route=url.pathname;let data=db(),result:any;
 try {
  if(route==="/api/session"&&method==="GET")result={user:currentUser(data)};
  else if(route==="/api/login"&&method==="POST"){const role=body.email==="owner@asterhouse.demo"&&body.password==="aster-owner-2026"?"owner":body.email==="staff@asterhouse.demo"&&body.password==="aster-frontdesk-2026"?"staff":null;if(!role)error("Use the demo credentials shown in the sign-in form.");localStorage.setItem(SESSION_KEY,role||"owner");result={user:data.users.find((x:Data)=>x.role===role)};}
  else if(route==="/api/logout"&&method==="POST"){localStorage.removeItem(SESSION_KEY);result={ok:true};}
  else if(route==="/api/public"&&method==="GET")result=publicData(data);
  else if(route==="/api/availability"&&method==="GET"){const date=url.searchParams.get("date")||"",serviceId=url.searchParams.get("serviceId")||"",staffId=url.searchParams.get("staffId")||"any";if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!serviceId)error("Choose a valid date and service.");result={slots:available(data,date,serviceId,staffId,url.searchParams.get("excludeBookingId")||"")};}
  else if(route==="/api/public/bookings"&&method==="POST"){
   if(!data.settings.publicBooking)error("Online booking is temporarily closed. Please contact the studio.");const service=data.services.find((x:Data)=>x.id===body.serviceId&&x.active);if(!service)error("This service is no longer available.");if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email||"")||String(body.name||"").trim().length<2||String(body.phone||"").trim().length<7)error("Enter your name, a valid email, and phone number.");const slot=available(data,body.date,body.serviceId,body.staffId||"any").find((x:Data)=>x.start===body.start);if(!slot)error("That time is no longer available. Choose another time.");let customer=data.customers.find((x:Data)=>x.email.toLowerCase()===body.email.trim().toLowerCase());if(customer){customer.name=body.name.trim();customer.phone=body.phone.trim();}else{customer={id:`cus-${uid().slice(0,8)}`,name:body.name.trim(),email:body.email.trim().toLowerCase(),phone:body.phone.trim(),notes:""};data.customers.push(customer);}const booking={id:`bk-${uid().slice(0,8)}`,reference:`LB-${uid().slice(-5).toUpperCase()}`,customerId:customer.id,serviceId:service.id,staffId:slot!.staffId,start:slot!.start,end:new Date(new Date(slot!.start).getTime()+service.duration*60000).toISOString(),duration:service.duration,price:service.price,status:"confirmed",notes:body.notes||"",history:[{status:"confirmed",at:isoNow(),by:"Customer booking · local demo"}]};data.bookings.push(booking);save(data);result={booking:{...booking,customer,service,staff:data.staff.find((x:Data)=>x.id===booking.staffId)}};
  }
  else if(route==="/api/admin/data"&&method==="GET"){if(!currentUser(data))error("Sign in to access the admin workspace.");result=data;}
  else if(route==="/api/admin/reset"||route==="/api/admin/settings"||route.startsWith("/api/admin/")){if(!currentUser(data))error("Sign in to access the admin workspace.");result=mutate(data,method,route,body);if(route==="/api/admin/reset")result=reset();}
  else error("This action is not available in the static demo.");
  return result as T;
 }catch(e:any){throw new Error(e.message||"The demo action could not be completed.");}
}
