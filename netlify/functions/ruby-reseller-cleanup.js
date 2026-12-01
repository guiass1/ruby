"use strict";
exports.config={schedule:"@hourly"};
exports.handler=async()=>{
 const {SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY}=process.env;
 if(!SUPABASE_URL||!SUPABASE_SERVICE_ROLE_KEY)throw new Error("Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no Netlify.");
 const base=SUPABASE_URL.replace(/\/$/,""),key=SUPABASE_SERVICE_ROLE_KEY;
 const h={apikey:key,Authorization:"Bearer "+key,Accept:"application/json"};
 const cutoff=new Date(Date.now()-48*60*60*1000).toISOString();
 const q=base+"/rest/v1/reseller_ads?select=id,image_path&created_at=lt."+encodeURIComponent(cutoff)+"&limit=500";
 const list=await fetch(q,{headers:h});
 if(!list.ok)throw new Error("Falha ao consultar anúncios expirados: HTTP "+list.status+" "+(await list.text()).slice(0,300));
 const rows=await list.json();let deleted=0,errors=[];
 for(const row of rows){
  try{
   if(row.image_path){
    const path=row.image_path.split("/").map(encodeURIComponent).join("/");
    const img=await fetch(base+"/storage/v1/object/reseller-images/"+path,{method:"DELETE",headers:h});
    if(!img.ok&&img.status!==404)throw new Error("Storage HTTP "+img.status);
   }
   const del=await fetch(base+"/rest/v1/reseller_ads?id=eq."+encodeURIComponent(row.id),{method:"DELETE",headers:{...h,Prefer:"return=minimal"}});
   if(!del.ok)throw new Error("Database HTTP "+del.status);
   deleted++;
  }catch(e){errors.push(String(row.id)+": "+e.message)}
 }
 return {ok:errors.length===0,expired_found:rows.length,deleted,errors};
};
