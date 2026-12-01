"use strict";
const json=(statusCode,payload)=>({statusCode,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"},body:JSON.stringify(payload)});
const base=()=>process.env.SUPABASE_URL.replace(/\/$/,"");
const headers=()=>({apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+process.env.SUPABASE_SERVICE_ROLE_KEY});
async function removeImage(path){if(!path)return;const url=base()+"/storage/v1/object/reseller-images/"+path.split("/").map(encodeURIComponent).join("/");const r=await fetch(url,{method:"DELETE",headers:headers()});if(!r.ok&&r.status!==404)throw new Error("Falha ao remover imagem do Storage: HTTP "+r.status);}
exports.handler=async(event)=>{
 if(event.httpMethod==="OPTIONS")return json(204,{});
 if(!["GET","DELETE"].includes(event.httpMethod))return json(405,{error:"Método não permitido."});
 const {SUPABASE_URL,SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,ADMIN_EMAIL}=process.env;
 if(!SUPABASE_URL||!SUPABASE_ANON_KEY||!SUPABASE_SERVICE_ROLE_KEY||!ADMIN_EMAIL)return json(503,{error:"Configure SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY e ADMIN_EMAIL nas variáveis do Netlify."});
 try{
  const auth=event.headers.authorization||event.headers.Authorization||"",token=auth.startsWith("Bearer ")?auth.slice(7):"";
  if(!token)return json(401,{error:"Sessão ausente. Entre novamente."});
  const who=await fetch(base()+"/auth/v1/user",{headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+token}});
  if(!who.ok)return json(401,{error:"Sessão inválida ou expirada."});
  const user=await who.json();
  if(!user.email||user.email.toLowerCase()!==ADMIN_EMAIL.toLowerCase())return json(403,{error:"Esta conta não tem permissão de administrador."});
  if(event.httpMethod==="GET"){
   const r=await fetch(base()+"/rest/v1/reseller_ads?select=id,owner_id,title,seller,price,currency,created_at,image_path&order=created_at.desc&limit=300",{headers:{...headers(),Accept:"application/json"}});
   const body=await r.json().catch(()=>[]);
   if(!r.ok)return json(502,{error:"Não foi possível carregar os anúncios.",detail:JSON.stringify(body).slice(0,400)});
   return json(200,{ok:true,ads:body});
  }
  let input;try{input=JSON.parse(event.body||"{}")}catch{return json(400,{error:"Pedido inválido."})}
  const id=String(input.id||"");
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return json(400,{error:"ID de anúncio inválido."});
  const query=base()+"/rest/v1/reseller_ads?select=id,image_path&id=eq."+encodeURIComponent(id);
  const found=await fetch(query,{headers:{...headers(),Accept:"application/json"}});
  const rows=await found.json().catch(()=>[]);
  if(!found.ok)return json(502,{error:"Não foi possível localizar o anúncio."});
  if(!rows.length)return json(404,{error:"Anúncio não encontrado."});
  await removeImage(rows[0].image_path);
  const del=await fetch(base()+"/rest/v1/reseller_ads?id=eq."+encodeURIComponent(id),{method:"DELETE",headers:{...headers(),Prefer:"return=minimal"}});
  if(!del.ok)return json(502,{error:"A imagem foi removida, mas o registro não pôde ser excluído. Tente novamente."});
  return json(200,{ok:true,id});
 }catch(e){return json(500,{error:e.message||"Erro interno ao gerenciar anúncios."})}
};
