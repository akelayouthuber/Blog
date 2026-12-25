const INDIAN = {
  as:"asm_Beng", awa:"awa_Deva", bn:"ben_Beng", bho:"bho_Deva", brx:"brx_Deva",
  doi:"doi_Deva", gom:"gom_Gujr", gu:"guj_Gujr", gon:"gon_Deva", hi:"hin_Deva",
  hne:"hne_Deva", kn:"kan_Knda", "ks-ar":"kas_Arab", "ks-de":"kas_Deva",
  kha:"kha_Latn", lus:"lus_Latn", mag:"mag_Deva", mai:"mai_Deva", ml:"mal_Mlym",
  mr:"mar_Deva", "mni-bn":"mni_Beng", "mni-mt":"mni_Mtei", ne:"npi_Deva",
  or:"ory_Orya", pa:"pan_Guru", sa:"san_Deva", sat:"sat_Olck", "sd-ar":"snd_Arab",
  "sd-de":"snd_Deva", ta:"tam_Taml", te:"tel_Telu", ur:"urd_Arab", unr:"unr_Deva"
};
const GLOBAL = {
  ar:"arabic", zh:"chinese", fr:"french", de:"german", ja:"japanese",
  pt:"portuguese", ru:"russian", es:"spanish"
};
const MAX_ITEMS=12, MAX_TEXT=700, MAX_TOTAL=5000;
function cors(origin){
  const ok=/^https:\/\/(?:[a-z0-9-]+\.)?akela-daily\.pages\.dev$/i.test(origin);
  return {
    "Access-Control-Allow-Origin":ok?origin:"https://akela-daily.pages.dev",
    "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type",
    "Access-Control-Max-Age":"86400",
    "Vary":"Origin"
  };
}
function json(body,status,headers){
  return new Response(JSON.stringify(body),{status:status||200,headers:{
    "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers
  }});
}
export default {
  async fetch(request,env){
    const origin=request.headers.get("Origin")||"";
    const allowedOrigin=/^https:\/\/(?:[a-z0-9-]+\.)?akela-daily\.pages\.dev$/i.test(origin);
    const headers=cors(origin);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
    if(origin&&!allowedOrigin)return json({error:"Origin not allowed."},403,headers);
    if(request.method==="GET")return json({
      ok:true,service:"Akela Daily multilingual translation",
      indianLanguageOptions:Object.keys(INDIAN).length,
      internationalLanguageOptions:Object.keys(GLOBAL).length
    },200,headers);
    if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
    if(!allowedOrigin)return json({error:"A request from the Akela Daily website is required."},403,headers);
    let body;try{body=await request.json();}catch{return json({error:"Invalid JSON."},400,headers);}
    const target=String(body.targetLang||"").toLowerCase(),texts=body.texts;
    if(!Array.isArray(texts)||texts.length<1||texts.length>MAX_ITEMS)return json({error:"Send 1 to 12 text segments."},400,headers);
    const clean=texts.map(v=>String(v??"").trim());
    if(clean.some(v=>!v||v.length>MAX_TEXT)||clean.reduce((n,v)=>n+v.length,0)>MAX_TOTAL)return json({error:"Text limits exceeded."},413,headers);
    if(target==="en")return json({translations:clean},200,headers);
    if(!INDIAN[target]&&!GLOBAL[target])return json({error:"This language is not enabled."},400,headers);
    try{
      const translations=await Promise.all(clean.map(async text=>{
        if(INDIAN[target]){
          const out=await env.AI.run("@cf/ai4bharat/indictrans2-en-indic-1B",{text,target_language:INDIAN[target]});
          return String(out?.translations?.[0]||"").trim()||text;
        }
        const out=await env.AI.run("@cf/meta/m2m100-1.2b",{text,source_lang:"en",target_lang:GLOBAL[target]});
        return String(out?.translated_text||"").trim()||text;
      }));
      return json({translations},200,headers);
    }catch(error){return json({error:"Translation service is temporarily unavailable."},503,headers);}
  }
};