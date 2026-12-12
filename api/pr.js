export default async function handler(req,res){
 res.setHeader('Access-Control-Allow-Origin','*');
 res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
 res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
 if(req.method==='OPTIONS') return res.status(200).end();
 try{
  const body = typeof req.body==='string' ? JSON.parse(req.body||'{}') : (req.body||{});
  const api_token = String(body.api_token||'').trim();
  const action = String(body.action||'services');
  if(!api_token.startsWith('prsa_')) return res.status(400).json({error:'api_token_format_invalid'});
  let path = '/api/v1/services';
  let method='GET';
  let payload=null;
  let query = new URLSearchParams({api_token});
  if(action==='services'){ path='/api/v1/services'; }
  if(action==='accounts'){ path='/api/v1/accounts'; if(body.platform) query.set('platform',body.platform); query.set('page','1'); query.set('limit','100'); }
  if(action==='getOrder'){ path='/api/v1/getOrder'; query.set('service_id',String(body.service_id)); query.set('account_identity',String(body.account_identity)); }
  if(action==='check'){ path='/api/v1/check'; query.set('order_id',String(body.order_id)); query.set('account_identity',String(body.account_identity)); }
  if(action==='ignore'){ path='/api/v1/ignore'; query.set('order_id',String(body.order_id)); query.set('account_identity',String(body.account_identity)); }
  if(action==='cancel'){ path='/api/v1/cancel'; query.set('order_id',String(body.order_id)); query.set('account_identity',String(body.account_identity)); }
  if(action==='getOrders'){ path='/api/v1/getOrders'; method='POST'; payload={service_id:Number(body.service_id),count:Number(body.count||5)}; }
  if(action==='report'){ path='/api/v1/report'; method='POST'; payload={reports:body.reports||[]}; }
  if(action==='link'){ path='/api/v1/accounts/add'; method='POST'; payload={platform:body.platform||'instagram',usernames:[body.account_identity]}; }
  if(action==='confirm'){ path='/api/v1/accounts/confirm'; if(body.account_identity) query.set('usernames',String(body.account_identity)); if(body.post) query.set('post','1'); }
  const url='https://api.pr.social'+path+'?'+query.toString();
  const r=await fetch(url,{method,headers:{'Accept':'application/json','Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined});
  const text=await r.text();
  res.setHeader('Content-Type','application/json');
  return res.status(r.status).send(text);
 }catch(e){ return res.status(502).json({error:'pr_social_connection_failed',message:String(e.message||e)}); }
}
