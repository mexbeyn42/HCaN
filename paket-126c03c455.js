var supabase=(function(u){function p(e,a){var r={};for(var i in e)Object.prototype.hasOwnProperty.call(e,i)&&a.indexOf(i)<0&&(r[i]=e[i]);if(e!=null&&typeof Object.getOwnPropertySymbols=="function")for(var n=0,i=Object.getOwnPropertySymbols(e);n<i.length;n++)a.indexOf(i[n])<0&&Object.prototype.propertyIsEnumerable.call(e,i[n])&&(r[i[n]]=e[i[n]]);return r}function v(e,a,r,i){function n(l){return l instanceof r?l:new r(function(t){t(l)})}return new(r||=Promise)(function(l,t){function s(m){try{d(i.next(m))}catch(h){t(h)}}function k(m){try{d(i.throw(m))}catch(h){t(h)}}function d(m){m.done?l(m.value):n(m.value).then(s,k)}d((i=i.apply(e,a||[])).next())})}let E=e=>e?(...a)=>e(...a):(...a)=>fetch(...a);var M=class extends Error{constructor(e,a="FunctionsError",r){super(e),this.name=a,this.context=r}toJSON(){return{name:this.name,message:this.message,context:this.context}}},A=class extends M{constructor(e){super("Failed to send a request to the Edge Function","FunctionsFetchError",e)}},_=class extends M{constructor(e){super("Relay Error invoking the Edge Function","FunctionsRelayError",e)}},o=class extends M{constructor(e){super("Edge Function returned a non-2xx status code","FunctionsHttpError",e)}},y;(function(e){e.Any="any",e.ApNortheast1="ap-northeast-1",e.ApNortheast2="ap-northeast-2",e.ApSouth1="ap-south-1",e.ApSoutheast1="ap-southeast-1",e.ApSoutheast2="ap-southeast-2",e.CaCentral1="ca-central-1",e.EuCentral1="eu-central-1",e.EuWest1="eu-west-1",e.EuWest2="eu-west-2",e.EuWest3="eu-west-3",e.SaEast1="sa-east-1",e.UsEast1="us-east-1",e.UsWest1="us-west-1",e.UsWest2="us-west-2"})(y||={});var g=class{constructor(e,{headers:a={},customFetch:r,region:i=y.Any}={}){this.url=e,this.headers=a,this.region=i,this.fetch=E(r)}setAuth(e){this.headers.Authorization=`Bearer ${e}`}invoke(e){return v(this,arguments,void 0,function*(a,r={}){var i;let n,l,t;try{let{headers:s,method:k,body:d,signal:m,timeout:h}=r,c={},{region:S}=r;S||=this.region;let B=new URL(`${this.url}/${a}`);S&&S!=="any"&&(c["x-region"]=S,B.searchParams.set("forceFunctionRegion",S));let w,D=!!s&&Object.keys(s).some(Oe=>Oe.toLowerCase()==="content-type");d&&!D?typeof Blob<"u"&&d instanceof Blob||d instanceof ArrayBuffer?(c["Content-Type"]=d.type||"application/octet-stream",w=d):typeof d=="string"?(c["Content-Type"]="text/plain",w=d):typeof FormData<"u"&&d instanceof FormData?w=d:(c["Content-Type"]="application/json",w=JSON.stringify(d)):w=d&&typeof d!="string"&&!(typeof Blob<"u"&&d instanceof Blob)&&!(d instanceof ArrayBuffer)&&!(typeof FormData<"u"&&d instanceof FormData)?JSON.stringify(d):d;let Ya=m;h&&(l=new AbortController,n=setTimeout(()=>l.abort(),h),m?(Ya=l.signal,t=()=>l.abort(),m.addEventListener("abort",t)):Ya=l.signal);let Y=yield this.fetch(B.toString(),{method:k||"POST",headers:Object.assign(Object.assign(Object.assign({},c),this.headers),s),body:w,signal:Ya}).catch(Oe=>{throw new A(Oe)}),La=Y.headers.get("x-relay-error");if(La&&La==="true")throw new _(Y);if(!Y.ok)throw new o(Y);let na=(Y.headers.get("Content-Type")??"text/plain").split(";")[0].trim().toLowerCase(),ei;return ei=na==="application/json"?yield Y.json():na==="application/octet-stream"||na==="application/pdf"?yield Y.blob():na==="text/event-stream"?Y:na==="multipart/form-data"?yield Y.formData():yield Y.text(),{data:ei,error:null,response:Y}}catch(s){return{data:null,error:s,response:s instanceof o||s instanceof _?s.context:void 0}}finally{n&&clearTimeout(n),t&&((i=r.signal)==null||i.removeEventListener("abort",t))}})}},z=class extends Error{constructor(e){super(e.message),this.name="PostgrestError",this.details=e.details,this.hint=e.hint,this.code=e.code}toJSON(){return{name:this.name,message:this.message,details:this.details,hint:this.hint,code:this.code}}};let K=e=>Math.min(1e3*2**e,3e4),H=[520,503],O=["GET","HEAD","OPTIONS"];function Z(e){"@babel/helpers - typeof";return Z=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(a){return typeof a}:function(a){return a&&typeof Symbol=="function"&&a.constructor===Symbol&&a!==Symbol.prototype?"symbol":typeof a},Z(e)}function ke(e,a){if(Z(e)!="object"||!e)return e;var r=e[Symbol.toPrimitive];if(r!==void 0){var i=r.call(e,a||"default");if(Z(i)!="object")return i;throw TypeError("@@toPrimitive must return a primitive value.")}return(a==="string"?String:Number)(e)}function de(e){var a=ke(e,"string");return Z(a)=="symbol"?a:a+""}function xa(e,a,r){return(a=de(a))in e?Object.defineProperty(e,a,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[a]=r,e}function Pe(e,a){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var i=Object.getOwnPropertySymbols(e);a&&(i=i.filter(function(n){return Object.getOwnPropertyDescriptor(e,n).enumerable})),r.push.apply(r,i)}return r}function ta(e){for(var a=1;a<arguments.length;a++){var r=arguments[a]==null?{}:arguments[a];a%2?Pe(Object(r),!0).forEach(function(i){xa(e,i,r[i])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):Pe(Object(r)).forEach(function(i){Object.defineProperty(e,i,Object.getOwnPropertyDescriptor(r,i))})}return e}function je(e,a){return new Promise(r=>{if(a?.aborted){r();return}let i=setTimeout(()=>{a?.removeEventListener("abort",n),r()},e);function n(){clearTimeout(i),r()}a?.addEventListener("abort",n)})}function ni(e,a,r,i){return!(!i||r>=3||!O.includes(e)||!H.includes(a))}async function Ge(e,a,r,i){let n=0;for(;;){let l=ta({},r.headers);n>0&&(l["X-Retry-Count"]=String(n));let t;try{t=await e(a,{method:r.method,headers:l,body:r.body,signal:r.signal})}catch(s){if(s?.name==="AbortError"||s?.code==="ABORT_ERR"||s?.name==="TimeoutError"&&r.signal?.aborted||!O.includes(r.method))throw s;if(i&&n<3){let k=K(n);n++,await je(k,r.signal);continue}throw s}if(ni(r.method,t.status,n,i)){let s=t.headers?.get("Retry-After")??null,k=s===null?K(n):Math.max(0,parseInt(s,10)||0)*1e3;await t.text(),n++,await je(k,r.signal);continue}return t}}var li=class{constructor(e){this.shouldThrowOnError=!1,this.retryEnabled=!0,this.method=e.method,this.url=e.url,this.headers=new Headers(e.headers),this.schema=e.schema,this.body=e.body,this.shouldThrowOnError=e.shouldThrowOnError??!1,this.signal=e.signal,this.isMaybeSingle=e.isMaybeSingle??!1,this.shouldStripNulls=e.shouldStripNulls??!1,this.urlLengthLimit=e.urlLengthLimit??8e3,this.retryEnabled=e.retry??!0,e.fetch?this.fetch=e.fetch:this.fetch=fetch}throwOnError(){return this.shouldThrowOnError=!0,this}stripNulls(){if(this.headers.get("Accept")==="text/csv")throw Error("stripNulls() cannot be used with csv()");return this.shouldStripNulls=!0,this}setHeader(e,a){return this.headers=new Headers(this.headers),this.headers.set(e,a),this}retry(e){return this.retryEnabled=e,this}then(e,a){var r=this;if(this.schema===void 0||(["GET","HEAD"].includes(this.method)?this.headers.set("Accept-Profile",this.schema):this.headers.set("Content-Profile",this.schema)),this.method!=="GET"&&this.method!=="HEAD"&&this.headers.set("Content-Type","application/json"),this.shouldStripNulls){let l=this.headers.get("Accept");l==="application/vnd.pgrst.object+json"?this.headers.set("Accept","application/vnd.pgrst.object+json;nulls=stripped"):(!l||l==="application/json")&&this.headers.set("Accept","application/vnd.pgrst.array+json;nulls=stripped")}let i=this.fetch,n=(async()=>{let l={};r.headers.forEach((s,k)=>{l[k]=s});let t=await Ge(i,r.url.toString(),{method:r.method,headers:l,body:JSON.stringify(r.body,(s,k)=>typeof k=="bigint"?k.toString():k),signal:r.signal},r.retryEnabled);return await r.processResponse(t)})();return this.shouldThrowOnError||(n=n.catch(l=>{let t="",s="",k="",d=l?.cause;if(d){let h=d?.message??"",c=d?.code??"";t=`${l?.name??"FetchError"}: ${l?.message}`,t+=`

Caused by: ${d?.name??"Error"}: ${h}`,c&&(t+=` (${c})`),d?.stack&&(t+=`
${d.stack}`)}else t=l?.stack??"";let m=this.url.toString().length;return l?.name==="AbortError"||l?.code==="ABORT_ERR"?(k="",s="Request was aborted (timeout or manual cancellation)",m>this.urlLengthLimit&&(s+=`. Note: Your request URL is ${m} characters, which may exceed server limits. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [many IDs])), consider using an RPC function to pass values server-side.`)):(d?.name==="HeadersOverflowError"||d?.code==="UND_ERR_HEADERS_OVERFLOW")&&(k="",s="HTTP headers exceeded server limits (typically 16KB)",m>this.urlLengthLimit&&(s+=`. Your request URL is ${m} characters. If selecting many fields, consider using views. If filtering with large arrays (e.g., .in('id', [200+ IDs])), consider using an RPC function instead.`)),{success:!1,error:{message:`${l?.name??"FetchError"}: ${l?.message}`,details:t,hint:s,code:k},data:null,count:null,status:0,statusText:""}})),n.then(e,a)}async processResponse(e){var a=this;let r=null,i=null,n=null,l=e.status,t=e.statusText;if(e.ok){if(a.method!=="HEAD"){let d=await e.text();if(d!=="")if(a.headers.get("Accept")==="text/csv")i=d;else if(a.headers.get("Accept")&&a.headers.get("Accept")?.includes("application/vnd.pgrst.plan+text"))i=d;else try{i=JSON.parse(d)}catch{if(r={message:d},i=null,a.shouldThrowOnError)throw new z({message:d,details:"",hint:"",code:""})}}let s=a.headers.get("Prefer")?.match(/count=(exact|planned|estimated)/),k=e.headers.get("content-range")?.split("/");if(s&&k&&k.length>1&&(n=parseInt(k[1])),a.isMaybeSingle&&Array.isArray(i))if(i.length>1){if(r={code:"PGRST116",details:`Results contain ${i.length} rows, application/vnd.pgrst.object+json requires 1 row`,hint:null,message:"JSON object requested, multiple (or no) rows returned"},i=null,n=null,l=406,t="Not Acceptable",a.shouldThrowOnError)throw new z(ta(ta({},r),{},{hint:r.hint??""}))}else i=i.length===1?i[0]:null}else{let s=await e.text();try{r=JSON.parse(s),Array.isArray(r)&&e.status===404&&(i=[],r=null,l=200,t="OK")}catch{e.status===404&&s===""?(l=204,t="No Content"):r={message:s}}if(r&&a.shouldThrowOnError)throw new z(r)}return{success:r===null,error:r,data:i,count:n,status:l,statusText:t}}returns(){return this}overrideTypes(){return this}};function Ne(e){let a=e.indexOf("=");return a===-1?null:e.slice(0,a)}function ti(e){return(e??"").split(",").map(a=>a.trim()).filter(a=>a!=="")}function oe(e,a){if(a.length===0)return;let r=new Set(a.map(Ne)),i=ti(e.get("Prefer")).filter(n=>!r.has(Ne(n)));e.set("Prefer",[...i,...a].join(", "))}var si=class extends li{throwOnError(){return super.throwOnError()}select(e){let a=!1,r=(e??"*").split("").map(i=>/\s/.test(i)&&!a?"":(i==='"'&&(a=!a),i)).join("");return this.url.searchParams.set("select",r),this.headers.append("Prefer","return=representation"),this}order(e,{ascending:a=!0,nullsFirst:r,foreignTable:i,referencedTable:n=i}={}){let l=n?`${n}.order`:"order",t=this.url.searchParams.get(l);return this.url.searchParams.set(l,`${t?`${t},`:""}${e}.${a?"asc":"desc"}${r===void 0?"":r?".nullsfirst":".nullslast"}`),this}limit(e,{foreignTable:a,referencedTable:r=a}={}){let i=r===void 0?"limit":`${r}.limit`;return this.url.searchParams.set(i,`${e}`),this}range(e,a,{foreignTable:r,referencedTable:i=r}={}){let n=i===void 0?"offset":`${i}.offset`,l=i===void 0?"limit":`${i}.limit`;return this.url.searchParams.set(n,`${e}`),this.url.searchParams.set(l,`${a-e+1}`),this}abortSignal(e){return this.signal=e,this}single(){return this.headers.set("Accept","application/vnd.pgrst.object+json"),this}maybeSingle(){return this.isMaybeSingle=!0,this}csv(){return this.headers.set("Accept","text/csv"),this}geojson(){return this.headers.set("Accept","application/geo+json"),this}explain({analyze:e=!1,verbose:a=!1,settings:r=!1,buffers:i=!1,wal:n=!1,format:l="text"}={}){let t=[e?"analyze":null,a?"verbose":null,r?"settings":null,i?"buffers":null,n?"wal":null].filter(Boolean).join("|"),s=this.headers.get("Accept")??"application/json";return this.headers.set("Accept",`application/vnd.pgrst.plan+${l}; for="${s}"; options=${t};`),this}rollback(){return oe(this.headers,["tx=rollback"]),this}returns(){return this}maxAffected(e){return oe(this.headers,["handling=strict",`max-affected=${e}`]),this}};let Ye=RegExp("[,()]");var ha=class extends si{throwOnError(){return super.throwOnError()}eq(e,a){return this.url.searchParams.append(e,`eq.${a}`),this}neq(e,a){return this.url.searchParams.append(e,`neq.${a}`),this}gt(e,a){return this.url.searchParams.append(e,`gt.${a}`),this}gte(e,a){return this.url.searchParams.append(e,`gte.${a}`),this}lt(e,a){return this.url.searchParams.append(e,`lt.${a}`),this}lte(e,a){return this.url.searchParams.append(e,`lte.${a}`),this}like(e,a){return this.url.searchParams.append(e,`like.${a}`),this}likeAllOf(e,a){return this.url.searchParams.append(e,`like(all).{${a.join(",")}}`),this}likeAnyOf(e,a){return this.url.searchParams.append(e,`like(any).{${a.join(",")}}`),this}ilike(e,a){return this.url.searchParams.append(e,`ilike.${a}`),this}ilikeAllOf(e,a){return this.url.searchParams.append(e,`ilike(all).{${a.join(",")}}`),this}ilikeAnyOf(e,a){return this.url.searchParams.append(e,`ilike(any).{${a.join(",")}}`),this}regexMatch(e,a){return this.url.searchParams.append(e,`match.${a}`),this}regexIMatch(e,a){return this.url.searchParams.append(e,`imatch.${a}`),this}is(e,a){return this.url.searchParams.append(e,`is.${a}`),this}isDistinct(e,a){return this.url.searchParams.append(e,`isdistinct.${a}`),this}in(e,a){let r=Array.from(new Set(a)).map(i=>typeof i=="string"&&Ye.test(i)?`"${i}"`:`${i}`).join(",");return this.url.searchParams.append(e,`in.(${r})`),this}notIn(e,a){let r=Array.from(new Set(a)).map(i=>typeof i=="string"&&Ye.test(i)?`"${i}"`:`${i}`).join(",");return this.url.searchParams.append(e,`not.in.(${r})`),this}contains(e,a){return typeof a=="string"?this.url.searchParams.append(e,`cs.${a}`):Array.isArray(a)?this.url.searchParams.append(e,`cs.{${a.join(",")}}`):this.url.searchParams.append(e,`cs.${JSON.stringify(a)}`),this}containedBy(e,a){return typeof a=="string"?this.url.searchParams.append(e,`cd.${a}`):Array.isArray(a)?this.url.searchParams.append(e,`cd.{${a.join(",")}}`):this.url.searchParams.append(e,`cd.${JSON.stringify(a)}`),this}rangeGt(e,a){return this.url.searchParams.append(e,`sr.${a}`),this}rangeGte(e,a){return this.url.searchParams.append(e,`nxl.${a}`),this}rangeLt(e,a){return this.url.searchParams.append(e,`sl.${a}`),this}rangeLte(e,a){return this.url.searchParams.append(e,`nxr.${a}`),this}rangeAdjacent(e,a){return this.url.searchParams.append(e,`adj.${a}`),this}overlaps(e,a){return typeof a=="string"?this.url.searchParams.append(e,`ov.${a}`):this.url.searchParams.append(e,`ov.{${a.join(",")}}`),this}textSearch(e,a,{config:r,type:i}={}){let n="";i==="plain"?n="pl":i==="phrase"?n="ph":i==="websearch"&&(n="w");let l=r===void 0?"":`(${r})`;return this.url.searchParams.append(e,`${n}fts${l}.${a}`),this}match(e){return Object.entries(e).filter(([a,r])=>r!==void 0).forEach(([a,r])=>{this.url.searchParams.append(a,`eq.${r}`)}),this}not(e,a,r){return this.url.searchParams.append(e,`not.${a}.${r}`),this}or(e,{foreignTable:a,referencedTable:r=a}={}){let i=r?`${r}.or`:"or";return this.url.searchParams.append(i,`(${e})`),this}filter(e,a,r){return this.url.searchParams.append(e,`${a}.${r}`),this}},ki=class{constructor(e,{headers:a={},schema:r,fetch:i,urlLengthLimit:n=8e3,retry:l}){this.url=e,this.headers=new Headers(a),this.schema=r,this.fetch=i,this.urlLengthLimit=n,this.retry=l}cloneRequestState(){return{url:new URL(this.url.toString()),headers:new Headers(this.headers)}}select(e,a){let{head:r=!1,count:i}=a??{},n=r?"HEAD":"GET",l=!1,t=(e??"*").split("").map(d=>/\s/.test(d)&&!l?"":(d==='"'&&(l=!l),d)).join(""),{url:s,headers:k}=this.cloneRequestState();return s.searchParams.set("select",t),i&&k.append("Prefer",`count=${i}`),new ha({method:n,url:s,headers:k,schema:this.schema,fetch:this.fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}insert(e,{count:a,defaultToNull:r=!0}={}){let{url:i,headers:n}=this.cloneRequestState();if(a&&n.append("Prefer",`count=${a}`),r||n.append("Prefer","missing=default"),Array.isArray(e)){let l=e.reduce((t,s)=>t.concat(Object.keys(s)),[]);if(l.length>0){let t=[...new Set(l)].map(s=>`"${s}"`);i.searchParams.set("columns",t.join(","))}}return new ha({method:"POST",url:i,headers:n,schema:this.schema,body:e,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}upsert(e,{onConflict:a,ignoreDuplicates:r=!1,count:i,defaultToNull:n=!0}={}){let{url:l,headers:t}=this.cloneRequestState();if(t.append("Prefer",`resolution=${r?"ignore":"merge"}-duplicates`),a!==void 0&&l.searchParams.set("on_conflict",a),i&&t.append("Prefer",`count=${i}`),n||t.append("Prefer","missing=default"),Array.isArray(e)){let s=e.reduce((k,d)=>k.concat(Object.keys(d)),[]);if(s.length>0){let k=[...new Set(s)].map(d=>`"${d}"`);l.searchParams.set("columns",k.join(","))}}return new ha({method:"POST",url:l,headers:t,schema:this.schema,body:e,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}update(e,{count:a}={}){let{url:r,headers:i}=this.cloneRequestState();return a&&i.append("Prefer",`count=${a}`),new ha({method:"PATCH",url:r,headers:i,schema:this.schema,body:e,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}delete({count:e}={}){let{url:a,headers:r}=this.cloneRequestState();return e&&r.append("Prefer",`count=${e}`),new ha({method:"DELETE",url:a,headers:r,schema:this.schema,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}};function di(e,a){try{let r=JSON.parse(e);if(r&&typeof r=="object"&&!Array.isArray(r))return new z({message:String(r.message??e),details:r.details??"",hint:r.hint??"",code:r.code??""})}catch{}return new z({message:e||a,details:"",hint:"",code:""})}function Le(e,a,r){let i=e;return{success:!1,error:new z({message:`${i?.name??"FetchError"}: ${i?.message}`,details:"",hint:"",code:""}),data:null,count:null,status:a,statusText:r}}function oi(e,a){return a===void 0||a<=0?e:(r,i)=>{let n=new AbortController,l=setTimeout(()=>n.abort(),a),t=i?.signal;if(t){if(t.aborted)return clearTimeout(l),e(r,i);let s=()=>{clearTimeout(l),n.abort()};return t.addEventListener("abort",s,{once:!0}),e(r,ta(ta({},i),{},{signal:n.signal})).finally(()=>{clearTimeout(l),t.removeEventListener("abort",s)})}return e(r,ta(ta({},i),{},{signal:n.signal})).finally(()=>clearTimeout(l))}}var ui=class ri{constructor(a,{headers:r={},schema:i,fetch:n,timeout:l,urlLengthLimit:t=8e3,retry:s,wrapFetch:k}={}){this.url=a,this.headers=new Headers(r),this.schemaName=i,this.urlLengthLimit=t,this.timeout=l,this.wrapFetch=k,this.baseFetch=n??globalThis.fetch,this.fetch=this.baseFetch?this.decorateFetch(this.baseFetch):void 0,this.retry=s}decorateFetch(a){return oi(this.wrapFetch?this.wrapFetch(a):a,this.timeout)}from(a,r){if(!a||typeof a!="string"||a.trim()==="")throw Error("Invalid relation name: relation must be a non-empty string.");return new ki(new URL(`${this.url}/${a}`),{headers:new Headers(this.headers),schema:this.schemaName,fetch:r?.fetch?this.decorateFetch(r.fetch):this.fetch,urlLengthLimit:r?.urlLengthLimit??this.urlLengthLimit,retry:r?.retry??this.retry})}schema(a){return new ri(this.url,{headers:this.headers,schema:a,fetch:this.baseFetch,timeout:this.timeout,wrapFetch:this.wrapFetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}async getOpenApiSpec(){var a=this;let r=new Headers(a.headers);r.set("Accept","application/openapi+json"),a.schemaName&&r.set("Accept-Profile",a.schemaName);let i={};r.forEach((s,k)=>{i[k]=s});let n=a.fetch??globalThis.fetch,l;try{l=await Ge(n,`${a.url}/`,{method:"GET",headers:i},a.retry??!0)}catch(s){return Le(s,0,"")}let t;try{t=await l.text()}catch(s){return Le(s,l.status,l.statusText)}if(l.ok)try{return{success:!0,error:null,data:JSON.parse(t),count:null,status:l.status,statusText:l.statusText}}catch{}return{success:!1,error:di(t,l.statusText),data:null,count:null,status:l.status,statusText:l.statusText}}rpc(a,r={},{head:i=!1,get:n=!1,count:l}={}){let t,s=new URL(`${this.url}/rpc/${a}`),k,d=S=>typeof S=="object"&&!!S&&(!Array.isArray(S)||S.some(d)),m=i&&Object.values(r).some(d);m?(t="POST",k=r):i||n?(t=i?"HEAD":"GET",Object.entries(r).filter(([S,B])=>B!==void 0).map(([S,B])=>[S,Array.isArray(B)?`{${B.join(",")}}`:`${B}`]).forEach(([S,B])=>{s.searchParams.append(S,B)})):(t="POST",k=r);let h=new Headers(this.headers),c=[];return l&&c.push(`count=${l}`),m&&c.push("return=minimal"),oe(h,c),new ha({method:t,url:s,headers:h,schema:this.schemaName,body:k,fetch:this.fetch??fetch,urlLengthLimit:this.urlLengthLimit,retry:this.retry})}},$e=class{constructor(){}static detectEnvironment(){if(typeof WebSocket<"u")return{type:"native",wsConstructor:WebSocket};let e=globalThis;if(typeof globalThis<"u"&&e.WebSocket!==void 0)return{type:"native",wsConstructor:e.WebSocket};let a=typeof global<"u"?global:void 0;if(a&&a.WebSocket!==void 0)return{type:"native",wsConstructor:a.WebSocket};if(typeof globalThis<"u"&&e.WebSocketPair!==void 0&&globalThis.WebSocket===void 0)return{type:"cloudflare",error:"Cloudflare Workers detected. WebSocket clients are not supported in Cloudflare Workers.",workaround:"Use Cloudflare Workers WebSocket API for server-side WebSocket handling, or deploy to a different runtime."};if(typeof globalThis<"u"&&e.EdgeRuntime||typeof navigator<"u"&&navigator.userAgent?.includes("Vercel-Edge"))return{type:"unsupported",error:"Edge runtime detected (Vercel Edge/Netlify Edge). WebSockets are not supported in edge functions.",workaround:"Use serverless functions or a different deployment target for WebSocket functionality."};let r=globalThis.process;if(r){let i=r.versions;if(i&&i.node)return{type:"unsupported",error:"Node.js detected but native WebSocket not found.",workaround:"Ensure you are running Node.js 22+ or provide a WebSocket implementation via the transport option."}}return{type:"unsupported",error:"Unknown JavaScript runtime without WebSocket support.",workaround:"Ensure you're running in a supported environment (browser, Node.js, Deno) or provide a custom WebSocket implementation."}}static getWebSocketConstructor(){let e=this.detectEnvironment();if(e.wsConstructor)return e.wsConstructor;let a=e.error||"WebSocket not supported in this environment.";throw e.workaround&&(a+=`

Suggested solution: ${e.workaround}`),Error(a)}static isWebSocketSupported(){try{return this.detectEnvironment().type==="native"}catch{return!1}}};let xe="1.0.0",X={closed:"closed",errored:"errored",joined:"joined",joining:"joining",leaving:"leaving"},Ue={close:"phx_close",error:"phx_error",join:"phx_join",reply:"phx_reply",leave:"phx_leave",access_token:"access_token"},ue={connecting:"connecting",open:"open",closing:"closing",closed:"closed"};var Fe=class Re{constructor(a){this.HEADER_LENGTH=1,this.USER_BROADCAST_PUSH_META_LENGTH=6,this.KINDS={userBroadcastPush:3,userBroadcast:4},this.BINARY_ENCODING=0,this.JSON_ENCODING=1,this.BROADCAST_EVENT="broadcast",this.allowedMetadataKeys=Re.DEFAULT_METADATA_KEYS,this.allowedMetadataKeys=a??Re.DEFAULT_METADATA_KEYS}encode(a,r){if(a.event===this.BROADCAST_EVENT&&!(a.payload instanceof ArrayBuffer)&&typeof a.payload.event=="string")return r(this._binaryEncodeUserBroadcastPush(a));let i=[a.join_ref,a.ref,a.topic,a.event,a.payload];return r(JSON.stringify(i))}_binaryEncodeUserBroadcastPush(a){return this._isArrayBuffer(a.payload?.payload)?this._encodeBinaryUserBroadcastPush(a):this._encodeJsonUserBroadcastPush(a)}_encodeBinaryUserBroadcastPush(a){let r=a.payload?.payload??new ArrayBuffer(0);return this._encodeUserBroadcastPush(a,this.BINARY_ENCODING,r)}_encodeJsonUserBroadcastPush(a){let r=a.payload?.payload??{},i=new TextEncoder().encode(JSON.stringify(r)).buffer;return this._encodeUserBroadcastPush(a,this.JSON_ENCODING,i)}_encodeUserBroadcastPush(a,r,i){let n=new TextEncoder,l=n.encode(a.topic),t=n.encode(a.ref??""),s=n.encode(a.join_ref??""),k=n.encode(a.payload.event),d=this.allowedMetadataKeys?this._pick(a.payload,this.allowedMetadataKeys):{},m=n.encode(Object.keys(d).length===0?"":JSON.stringify(d));if(s.length>255)throw Error(`joinRef length ${s.length} exceeds maximum of 255`);if(t.length>255)throw Error(`ref length ${t.length} exceeds maximum of 255`);if(l.length>255)throw Error(`topic length ${l.length} exceeds maximum of 255`);if(k.length>255)throw Error(`userEvent length ${k.length} exceeds maximum of 255`);if(m.length>255)throw Error(`metadata length ${m.length} exceeds maximum of 255`);let h=this.USER_BROADCAST_PUSH_META_LENGTH+s.length+t.length+l.length+k.length+m.length,c=new ArrayBuffer(this.HEADER_LENGTH+h),S=new DataView(c),B=new Uint8Array(c),w=0;S.setUint8(w++,this.KINDS.userBroadcastPush),S.setUint8(w++,s.length),S.setUint8(w++,t.length),S.setUint8(w++,l.length),S.setUint8(w++,k.length),S.setUint8(w++,m.length),S.setUint8(w++,r),B.set(s,w),w+=s.length,B.set(t,w),w+=t.length,B.set(l,w),w+=l.length,B.set(k,w),w+=k.length,B.set(m,w),w+=m.length;var D=new Uint8Array(c.byteLength+i.byteLength);return D.set(new Uint8Array(c),0),D.set(new Uint8Array(i),c.byteLength),D.buffer}decode(a,r){if(this._isArrayBuffer(a))return r(this._binaryDecode(a));if(typeof a=="string"){let[i,n,l,t,s]=JSON.parse(a);return r({join_ref:i,ref:n,topic:l,event:t,payload:s})}return r({})}_binaryDecode(a){let r=new DataView(a),i=r.getUint8(0),n=new TextDecoder;switch(i){case this.KINDS.userBroadcast:return this._decodeUserBroadcast(a,r,n)}}_decodeUserBroadcast(a,r,i){let n=r.getUint8(1),l=r.getUint8(2),t=r.getUint8(3),s=r.getUint8(4),k=this.HEADER_LENGTH+4,d=i.decode(a.slice(k,k+n));k+=n;let m=i.decode(a.slice(k,k+l));k+=l;let h=i.decode(a.slice(k,k+t));k+=t;let c=a.slice(k,a.byteLength),S=s===this.JSON_ENCODING?JSON.parse(i.decode(c)):c,B={type:this.BROADCAST_EVENT,event:m,payload:S};return t>0&&(B.meta=JSON.parse(h)),{join_ref:null,ref:null,topic:d,event:this.BROADCAST_EVENT,payload:B}}_isArrayBuffer(a){return a instanceof ArrayBuffer||a?.constructor?.name==="ArrayBuffer"}_pick(a,r){return!a||typeof a!="object"?{}:Object.fromEntries(Object.entries(a).filter(([i])=>r.includes(i)))}};Fe.DEFAULT_METADATA_KEYS=["persist"];var mi=Fe,I;(function(e){e.abstime="abstime",e.bool="bool",e.date="date",e.daterange="daterange",e.float4="float4",e.float8="float8",e.int2="int2",e.int4="int4",e.int4range="int4range",e.int8="int8",e.int8range="int8range",e.json="json",e.jsonb="jsonb",e.money="money",e.numeric="numeric",e.oid="oid",e.reltime="reltime",e.text="text",e.time="time",e.timestamp="timestamp",e.timestamptz="timestamptz",e.timetz="timetz",e.tsrange="tsrange",e.tstzrange="tstzrange"})(I||={});let We=(e,a,r={})=>{let i=r.skipTypes??[];return a?Object.keys(a).reduce((n,l)=>(n[l]=yi(l,e,a,i),n),{}):{}},yi=(e,a,r,i)=>{let n=a.find(t=>t.name===e)?.type,l=r[e];return n&&!i.includes(n)?qe(n,l):me(l)},qe=(e,a)=>{if(e.charAt(0)==="_")return gi(a,e.slice(1,e.length));switch(e){case I.bool:return hi(a);case I.float4:case I.float8:case I.int2:case I.int4:case I.int8:case I.numeric:case I.oid:return ci(a);case I.json:case I.jsonb:return bi(a);case I.timestamp:return zi(a);case I.abstime:case I.date:case I.daterange:case I.int4range:case I.int8range:case I.money:case I.reltime:case I.text:case I.time:case I.timestamptz:case I.timetz:case I.tsrange:case I.tstzrange:return me(a);default:return me(a)}},me=e=>e,hi=e=>{switch(e){case"t":return!0;case"f":return!1;default:return e}},ci=e=>{if(typeof e=="string"){let a=parseFloat(e);if(!Number.isNaN(a))return a}return e},bi=e=>{if(typeof e=="string")try{return JSON.parse(e)}catch{return e}return e},gi=(e,a)=>{if(typeof e!="string")return e;let r=e.length-1,i=e[r];if(e[0]==="{"&&i==="}"){let n,l=e.slice(1,r);try{n=JSON.parse("["+l+"]")}catch{n=l?l.split(","):[]}return n.map(t=>qe(a,t))}return e},zi=e=>typeof e=="string"?e.replace(" ","T"):e,Ve=e=>{let a=new URL(e);return a.protocol=a.protocol.replace(/^ws/i,"http"),a.pathname=a.pathname.replace(/\/+$/,"").replace(/\/socket\/websocket$/i,"").replace(/\/socket$/i,"").replace(/\/websocket$/i,""),a.pathname===""||a.pathname==="/"?a.pathname="/api/broadcast":a.pathname+="/api/broadcast",a.href};var ca=e=>typeof e=="function"?e:function(){return e},pi=typeof self<"u"?self:null,ba=typeof window<"u"?window:null,V=pi||ba||globalThis,vi="2.0.0",fi=1e4,_i=1e3,wi=100,J={connecting:0,open:1,closing:2,closed:3},G={closed:"closed",errored:"errored",joined:"joined",joining:"joining",leaving:"leaving"},Q={close:"phx_close",error:"phx_error",join:"phx_join",reply:"phx_reply",leave:"phx_leave"},ye={longpoll:"longpoll",websocket:"websocket"},Si={complete:4},he="base64url.bearer.phx.",Ua=class{constructor(e,a,r,i){this.channel=e,this.event=a,this.payload=r||function(){return{}},this.receivedResp=null,this.timeout=i,this.timeoutTimer=null,this.recHooks=[],this.sent=!1,this.ref=void 0}resend(e){this.timeout=e,this.reset(),this.send()}send(){this.hasReceived("timeout")||(this.startTimeout(),this.sent=!0,this.channel.socket.push({topic:this.channel.topic,event:this.event,payload:this.payload(),ref:this.ref,join_ref:this.channel.joinRef()}))}receive(e,a){return this.hasReceived(e)&&a(this.receivedResp.response),this.recHooks.push({status:e,callback:a}),this}reset(){this.cancelRefEvent(),this.ref=null,this.refEvent=null,this.receivedResp=null,this.sent=!1}destroy(){this.cancelRefEvent(),this.cancelTimeout()}matchReceive({status:e,response:a,_ref:r}){this.recHooks.filter(i=>i.status===e).forEach(i=>i.callback(a))}cancelRefEvent(){this.refEvent&&this.channel.off(this.refEvent)}cancelTimeout(){clearTimeout(this.timeoutTimer),this.timeoutTimer=null}startTimeout(){this.timeoutTimer&&this.cancelTimeout(),this.ref=this.channel.socket.makeRef(),this.refEvent=this.channel.replyEventName(this.ref),this.channel.on(this.refEvent,e=>{this.cancelRefEvent(),this.cancelTimeout(),this.receivedResp=e,this.matchReceive(e)}),this.timeoutTimer=setTimeout(()=>{this.trigger("timeout",{})},this.timeout)}hasReceived(e){return this.receivedResp&&this.receivedResp.status===e}trigger(e,a){this.channel.trigger(this.refEvent,{status:e,response:a})}},Je=class{constructor(e,a){this.callback=e,this.timerCalc=a,this.timer=void 0,this.tries=0}reset(){this.tries=0,clearTimeout(this.timer)}scheduleTimeout(){clearTimeout(this.timer),this.timer=setTimeout(()=>{this.tries+=1,this.callback()},this.timerCalc(this.tries+1))}},Ai=class{constructor(e,a,r){this.state=G.closed,this.topic=e,this.params=ca(a||{}),this.socket=r,this.bindings=[],this.bindingRef=0,this.timeout=this.socket.timeout,this.joinedOnce=!1,this.joinPush=new Ua(this,Q.join,this.params,this.timeout),this.pushBuffer=[],this.stateChangeRefs=[],this.rejoinTimer=new Je(()=>{this.socket.isConnected()&&this.rejoin()},this.socket.rejoinAfterMs),this.stateChangeRefs.push(this.socket.onError(()=>this.rejoinTimer.reset())),this.stateChangeRefs.push(this.socket.onOpen(()=>{this.rejoinTimer.reset(),this.isErrored()&&this.rejoin()})),this.joinPush.receive("ok",()=>{this.state=G.joined,this.rejoinTimer.reset(),this.pushBuffer.forEach(i=>i.send()),this.pushBuffer=[]}),this.joinPush.receive("error",i=>{this.state=G.errored,this.socket.hasLogger()&&this.socket.log("channel",`error ${this.topic}`,i),this.socket.isConnected()&&this.rejoinTimer.scheduleTimeout()}),this.onClose(()=>{this.rejoinTimer.reset(),this.socket.hasLogger()&&this.socket.log("channel",`close ${this.topic}`),this.state=G.closed,this.socket.remove(this)}),this.onError(i=>{this.socket.hasLogger()&&this.socket.log("channel",`error ${this.topic}`,i),this.isJoining()&&this.joinPush.reset(),this.state=G.errored,this.socket.isConnected()&&this.rejoinTimer.scheduleTimeout()}),this.joinPush.receive("timeout",()=>{this.socket.hasLogger()&&this.socket.log("channel",`timeout ${this.topic}`,this.joinPush.timeout),new Ua(this,Q.leave,ca({}),this.timeout).send(),this.state=G.errored,this.joinPush.reset(),this.socket.isConnected()&&this.rejoinTimer.scheduleTimeout()}),this.on(Q.reply,(i,n)=>{this.trigger(this.replyEventName(n),i)})}join(e=this.timeout){if(this.joinedOnce)throw Error("tried to join multiple times. 'join' can only be called a single time per channel instance");return this.timeout=e,this.joinedOnce=!0,this.rejoin(),this.joinPush}teardown(){this.pushBuffer.forEach(e=>e.destroy()),this.pushBuffer=[],this.rejoinTimer.reset(),this.joinPush.destroy(),this.state=G.closed,this.bindings=[]}onClose(e){this.on(Q.close,e)}onError(e){return this.on(Q.error,a=>e(a))}on(e,a){let r=this.bindingRef++;return this.bindings.push({event:e,ref:r,callback:a}),r}off(e,a){this.bindings=this.bindings.filter(r=>!(r.event===e&&(a===void 0||a===r.ref)))}canPush(){return this.socket.isConnected()&&this.isJoined()}push(e,a,r=this.timeout){if(a||={},!this.joinedOnce)throw Error(`tried to push '${e}' to '${this.topic}' before joining. Use channel.join() before pushing events`);let i=new Ua(this,e,function(){return a},r);return this.canPush()?i.send():(i.startTimeout(),this.pushBuffer.push(i)),i}leave(e=this.timeout){this.rejoinTimer.reset(),this.joinPush.cancelTimeout(),this.state=G.leaving;let a=()=>{this.socket.hasLogger()&&this.socket.log("channel",`leave ${this.topic}`),this.trigger(Q.close,"leave")},r=new Ua(this,Q.leave,ca({}),e);return r.receive("ok",()=>a()).receive("timeout",()=>a()),r.send(),this.canPush()||r.trigger("ok",{}),r}onMessage(e,a,r){return a}filterBindings(e,a,r){return!0}isMember(e,a,r,i){return this.topic===e?i&&i!==this.joinRef()?(this.socket.hasLogger()&&this.socket.log("channel","dropping outdated message",{topic:e,event:a,payload:r,joinRef:i}),!1):!0:!1}joinRef(){return this.joinPush.ref}rejoin(e=this.timeout){this.isLeaving()||(this.socket.leaveOpenTopic(this.topic),this.state=G.joining,this.joinPush.resend(e))}trigger(e,a,r,i){let n=this.onMessage(e,a,r,i);if(a&&!n)throw Error("channel onMessage callbacks must return the payload, modified or unmodified");let l=this.bindings.filter(t=>t.event===e&&this.filterBindings(t,a,r));for(let t=0;t<l.length;t++)l[t].callback(n,r,i||this.joinRef())}replyEventName(e){return`chan_reply_${e}`}isClosed(){return this.state===G.closed}isErrored(){return this.state===G.errored}isJoined(){return this.state===G.joined}isJoining(){return this.state===G.joining}isLeaving(){return this.state===G.leaving}},Fa=class{static request(e,a,r,i,n,l,t){if(V.XDomainRequest){let s=new V.XDomainRequest;return this.xdomainRequest(s,e,a,i,n,l,t)}else if(V.XMLHttpRequest){let s=new V.XMLHttpRequest;return this.xhrRequest(s,e,a,r,i,n,l,t)}else{if(V.fetch&&V.AbortController)return this.fetchRequest(e,a,r,i,n,l,t);throw Error("No suitable XMLHttpRequest implementation found")}}static fetchRequest(e,a,r,i,n,l,t){let s={method:e,headers:r,body:i},k=null;return n&&(k=new AbortController,setTimeout(()=>k.abort(),n),s.signal=k.signal),V.fetch(a,s).then(d=>d.text()).then(d=>this.parseJSON(d)).then(d=>t&&t(d)).catch(d=>{d.name==="AbortError"&&l?l():t&&t(null)}),k}static xdomainRequest(e,a,r,i,n,l,t){return e.timeout=n,e.open(a,r),e.onload=()=>{let s=this.parseJSON(e.responseText);t&&t(s)},l&&(e.ontimeout=l),e.onprogress=()=>{},e.send(i),e}static xhrRequest(e,a,r,i,n,l,t,s){e.open(a,r,!0),e.timeout=l;for(let[k,d]of Object.entries(i))e.setRequestHeader(k,d);return e.onerror=()=>s&&s(null),e.onreadystatechange=()=>{e.readyState===Si.complete&&s&&s(this.parseJSON(e.responseText))},t&&(e.ontimeout=t),e.send(n),e}static parseJSON(e){if(!e||e==="")return null;try{return JSON.parse(e)}catch{return console&&console.log("failed to parse JSON response",e),null}}static serialize(e,a){let r=[];for(var i in e){if(!Object.prototype.hasOwnProperty.call(e,i))continue;let n=a?`${a}[${i}]`:i,l=e[i];typeof l=="object"?r.push(this.serialize(l,n)):r.push(encodeURIComponent(n)+"="+encodeURIComponent(l))}return r.join("&")}static appendParams(e,a){return Object.keys(a).length===0?e:`${e}${e.match(/\?/)?"&":"?"}${this.serialize(a)}`}},Ti=e=>{let a="",r=new Uint8Array(e),i=r.byteLength;for(let n=0;n<i;n++)a+=String.fromCharCode(r[n]);return btoa(a)},ga=class{constructor(e,a){a&&a.length===2&&a[1].startsWith(he)&&(this.authToken=atob(a[1].slice(he.length))),this.endPoint=null,this.token=null,this.skipHeartbeat=!0,this.reqs=new Set,this.awaitingBatchAck=!1,this.currentBatch=null,this.currentBatchTimer=null,this.batchBuffer=[],this.onopen=function(){},this.onerror=function(){},this.onmessage=function(){},this.onclose=function(){},this.pollEndpoint=this.normalizeEndpoint(e),this.readyState=J.connecting,setTimeout(()=>this.poll(),0)}normalizeEndpoint(e){return e.replace("ws://","http://").replace("wss://","https://").replace(RegExp("(.*)/"+ye.websocket),"$1/"+ye.longpoll)}endpointURL(){return Fa.appendParams(this.pollEndpoint,{token:this.token})}closeAndRetry(e,a,r){this.close(e,a,r),this.readyState=J.connecting}ontimeout(){this.onerror("timeout"),this.closeAndRetry(1005,"timeout",!1)}isActive(){return this.readyState===J.open||this.readyState===J.connecting}poll(){let e={Accept:"application/json"};this.authToken&&(e["X-Phoenix-AuthToken"]=this.authToken),this.ajax("GET",e,null,()=>this.ontimeout(),a=>{if(a){var{status:r,token:i,messages:n}=a;if(r===410&&this.token!==null){this.onerror(410),this.closeAndRetry(3410,"session_gone",!1);return}this.token=i}else r=0;switch(r){case 200:n.forEach(l=>{setTimeout(()=>this.onmessage({data:l}),0)}),this.poll();break;case 204:this.poll();break;case 410:this.readyState=J.open,this.onopen({}),this.poll();break;case 403:this.onerror(403),this.close(1008,"forbidden",!1);break;case 0:case 500:this.onerror(500),this.closeAndRetry(1011,"internal server error",500);break;default:throw Error(`unhandled poll status ${r}`)}})}send(e){typeof e!="string"&&(e=Ti(e)),this.currentBatch?this.currentBatch.push(e):this.awaitingBatchAck?this.batchBuffer.push(e):(this.currentBatch=[e],this.currentBatchTimer=setTimeout(()=>{this.batchSend(this.currentBatch),this.currentBatch=null},0))}batchSend(e,a=0){this.awaitingBatchAck=!0;let r=a+wi,i=e.slice(a,r);this.ajax("POST",{"Content-Type":"application/x-ndjson"},i.join(`
`),()=>this.onerror("timeout"),n=>{!n||n.status!==200?(this.awaitingBatchAck=!1,this.onerror(n&&n.status),this.closeAndRetry(1011,"internal server error",!1)):r<e.length?this.batchSend(e,r):this.batchBuffer.length>0?(this.batchSend(this.batchBuffer),this.batchBuffer=[]):this.awaitingBatchAck=!1})}close(e,a,r){for(let n of this.reqs)n.abort();this.readyState=J.closed;let i=Object.assign({code:1e3,reason:void 0,wasClean:!0},{code:e,reason:a,wasClean:r});this.batchBuffer=[],clearTimeout(this.currentBatchTimer),this.currentBatchTimer=null,typeof CloseEvent<"u"?this.onclose(new CloseEvent("close",i)):this.onclose(i)}ajax(e,a,r,i,n){let l;l=Fa.request(e,this.endpointURL(),a,r,this.timeout,()=>{this.reqs.delete(l),i()},t=>{this.reqs.delete(l),this.isActive()&&n(t)}),this.reqs.add(l)}},Bi=class $a{constructor(a,r={}){let i=r.events||{state:"presence_state",diff:"presence_diff"};this.state=Object.create(null),this.pendingDiffs=[],this.channel=a,this.joinRef=null,this.caller={onJoin:function(){},onLeave:function(){},onSync:function(){}},this.channel.on(i.state,n=>{let{onJoin:l,onLeave:t,onSync:s}=this.caller;this.joinRef=this.channel.joinRef(),this.state=$a.syncState(this.state,n,l,t),this.pendingDiffs.forEach(k=>{this.state=$a.syncDiff(this.state,k,l,t)}),this.pendingDiffs=[],s()}),this.channel.on(i.diff,n=>{let{onJoin:l,onLeave:t,onSync:s}=this.caller;this.inPendingSyncState()?this.pendingDiffs.push(n):(this.state=$a.syncDiff(this.state,n,l,t),s())})}onJoin(a){this.caller.onJoin=a}onLeave(a){this.caller.onLeave=a}onSync(a){this.caller.onSync=a}list(a){return $a.list(this.state,a)}inPendingSyncState(){return!this.joinRef||this.joinRef!==this.channel.joinRef()}static syncState(a,r,i,n){let l=this.toNullProtoObj(this.clone(a));r=this.toNullProtoObj(r);let t=Object.create(null),s=Object.create(null);return this.map(l,(k,d)=>{r[k]||(s[k]=d)}),this.map(r,(k,d)=>{let m=l[k];if(m){let h=d.metas.map(w=>w.phx_ref),c=m.metas.map(w=>w.phx_ref),S=d.metas.filter(w=>c.indexOf(w.phx_ref)<0),B=m.metas.filter(w=>h.indexOf(w.phx_ref)<0);S.length>0&&(t[k]=d,t[k].metas=S),B.length>0&&(s[k]=this.clone(m),s[k].metas=B)}else t[k]=d}),this.syncDiff(l,{joins:t,leaves:s},i,n)}static syncDiff(a,r,i,n){a=this.toNullProtoObj(a);let{joins:l,leaves:t}=this.clone(r);return i||=function(){},n||=function(){},this.map(l,(s,k)=>{let d=a[s];if(a[s]=this.clone(k),d){let m=a[s].metas.map(c=>c.phx_ref),h=d.metas.filter(c=>m.indexOf(c.phx_ref)<0);a[s].metas.unshift(...h)}i(s,d,k)}),this.map(t,(s,k)=>{let d=a[s];if(!d)return;let m=k.metas.map(h=>h.phx_ref);d.metas=d.metas.filter(h=>m.indexOf(h.phx_ref)<0),n(s,d,k),d.metas.length===0&&delete a[s]}),a}static list(a,r){return r||=function(i,n){return n},this.map(a,(i,n)=>r(i,n))}static map(a,r){return Object.getOwnPropertyNames(a).map(i=>r(i,a[i]))}static toNullProtoObj(a){if(Object.getPrototypeOf(a)===null)return a;let r=Object.create(null);return Object.getOwnPropertyNames(a).forEach(i=>{r[i]=a[i]}),r}static clone(a){return JSON.parse(JSON.stringify(a))}},Wa={HEADER_LENGTH:1,META_LENGTH:4,KINDS:{push:0,reply:1,broadcast:2},encode(e,a){if(e.payload.constructor===ArrayBuffer)return a(this.binaryEncode(e));{let r=[e.join_ref,e.ref,e.topic,e.event,e.payload];return a(JSON.stringify(r))}},decode(e,a){if(e.constructor===ArrayBuffer)return a(this.binaryDecode(e));{let[r,i,n,l,t]=JSON.parse(e);return a({join_ref:r,ref:i,topic:n,event:l,payload:t})}},binaryEncode(e){let{join_ref:a,ref:r,event:i,topic:n,payload:l}=e,t=new TextEncoder,s=t.encode(a),k=t.encode(r),d=t.encode(n),m=t.encode(i);this.assertFieldSize(s.byteLength,"join_ref"),this.assertFieldSize(k.byteLength,"ref"),this.assertFieldSize(d.byteLength,"topic"),this.assertFieldSize(m.byteLength,"event");let h=this.META_LENGTH+s.byteLength+k.byteLength+d.byteLength+m.byteLength,c=new ArrayBuffer(this.HEADER_LENGTH+h),S=new Uint8Array(c),B=new DataView(c),w=0;B.setUint8(w++,this.KINDS.push),B.setUint8(w++,s.byteLength),B.setUint8(w++,k.byteLength),B.setUint8(w++,d.byteLength),B.setUint8(w++,m.byteLength),S.set(s,w),w+=s.byteLength,S.set(k,w),w+=k.byteLength,S.set(d,w),w+=d.byteLength,S.set(m,w),w+=m.byteLength;var D=new Uint8Array(c.byteLength+l.byteLength);return D.set(S,0),D.set(new Uint8Array(l),c.byteLength),D.buffer},assertFieldSize(e,a){if(e>255)throw Error(`unable to convert ${a} to binary: must be less than or equal to 255 bytes, but is ${e} bytes`)},binaryDecode(e){let a=new DataView(e),r=a.getUint8(0),i=new TextDecoder;switch(r){case this.KINDS.push:return this.decodePush(e,a,i);case this.KINDS.reply:return this.decodeReply(e,a,i);case this.KINDS.broadcast:return this.decodeBroadcast(e,a,i)}},decodePush(e,a,r){let i=a.getUint8(1),n=a.getUint8(2),l=a.getUint8(3),t=this.HEADER_LENGTH+this.META_LENGTH-1,s=r.decode(e.slice(t,t+i));t+=i;let k=r.decode(e.slice(t,t+n));t+=n;let d=r.decode(e.slice(t,t+l));return t+=l,{join_ref:s,ref:null,topic:k,event:d,payload:e.slice(t,e.byteLength)}},decodeReply(e,a,r){let i=a.getUint8(1),n=a.getUint8(2),l=a.getUint8(3),t=a.getUint8(4),s=this.HEADER_LENGTH+this.META_LENGTH,k=r.decode(e.slice(s,s+i));s+=i;let d=r.decode(e.slice(s,s+n));s+=n;let m=r.decode(e.slice(s,s+l));s+=l;let h=r.decode(e.slice(s,s+t));s+=t;let c={status:h,response:e.slice(s,e.byteLength)};return{join_ref:k,ref:d,topic:m,event:Q.reply,payload:c}},decodeBroadcast(e,a,r){let i=a.getUint8(1),n=a.getUint8(2),l=this.HEADER_LENGTH+2,t=r.decode(e.slice(l,l+i));l+=i;let s=r.decode(e.slice(l,l+n));return l+=n,{join_ref:null,ref:null,topic:t,event:s,payload:e.slice(l,e.byteLength)}}},Ki=class{constructor(e,a={}){this.stateChangeCallbacks={open:[],close:[],error:[],message:[]},this.channels=[],this.sendBuffer=[],this.ref=0,this.fallbackRef=null,this.timeout=a.timeout||fi,this.transport=a.transport||V.WebSocket||ga,this.conn=void 0,this.primaryPassedHealthCheck=!1,this.longPollFallbackMs=a.longPollFallbackMs,this.fallbackTimer=null;let r=null;try{r=V&&V.sessionStorage}catch{}this.sessionStore=a.sessionStorage||r,this.establishedConnections=0,this.defaultEncoder=Wa.encode.bind(Wa),this.defaultDecoder=Wa.decode.bind(Wa),this.closeWasClean=!0,this.disconnecting=!1,this.binaryType=a.binaryType||"arraybuffer",this.connectClock=1,this.pageHidden=!1,this.encode=void 0,this.decode=void 0,this.transport===ga?(this.encode=this.defaultEncoder,this.decode=this.defaultDecoder):(this.encode=a.encode||this.defaultEncoder,this.decode=a.decode||this.defaultDecoder);let i=null;ba&&ba.addEventListener&&(ba.addEventListener("pagehide",n=>{this.conn&&(this.disconnect(),i=this.connectClock)}),ba.addEventListener("pageshow",n=>{i===this.connectClock&&(i=null,this.connect())}),ba.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"?this.pageHidden=!0:(this.pageHidden=!1,!this.isConnected()&&!this.closeWasClean&&this.teardown(()=>this.connect()))})),this.heartbeatIntervalMs=a.heartbeatIntervalMs||3e4,this.autoSendHeartbeat=a.autoSendHeartbeat??!0,this.heartbeatCallback=a.heartbeatCallback??(()=>{}),this.rejoinAfterMs=n=>a.rejoinAfterMs?a.rejoinAfterMs(n):[1e3,2e3,5e3][n-1]||1e4,this.reconnectAfterMs=n=>a.reconnectAfterMs?a.reconnectAfterMs(n):[10,50,100,150,200,250,500,1e3,2e3][n-1]||5e3,this.logger=a.logger||null,!this.logger&&a.debug&&(this.logger=(n,l,t)=>{console.log(`${n}: ${l}`,t)}),this.longpollerTimeout=a.longpollerTimeout||2e4,this.params=ca(a.params||{}),this.endPoint=`${e}/${ye.websocket}`,this.vsn=a.vsn||vi,this.heartbeatTimeoutTimer=null,this.heartbeatTimer=null,this.heartbeatSentAt=null,this.pendingHeartbeatRef=null,this.reconnectTimer=new Je(()=>{if(this.pageHidden){this.log("Not reconnecting as page is hidden!"),this.teardown();return}this.teardown(async()=>{a.beforeReconnect&&await a.beforeReconnect(),this.connect()})},this.reconnectAfterMs),this.authToken=a.authToken&&ca(a.authToken)}getLongPollTransport(){return ga}replaceTransport(e){this.connectClock++,this.closeWasClean=!0,clearTimeout(this.fallbackTimer),this.reconnectTimer.reset(),this.conn&&=(this.conn.close(),null),this.transport=e}protocol(){return location.protocol.match(/^https/)?"wss":"ws"}endPointURL(){let e=Fa.appendParams(Fa.appendParams(this.endPoint,this.params()),{vsn:this.vsn});return e.charAt(0)==="/"?e.charAt(1)==="/"?`${this.protocol()}:${e}`:`${this.protocol()}://${location.host}${e}`:e}disconnect(e,a,r){this.connectClock++,this.disconnecting=!0,this.closeWasClean=!0,clearTimeout(this.fallbackTimer),this.reconnectTimer.reset(),this.teardown(()=>{this.disconnecting=!1,e&&e()},a,r)}connect(e){e&&(console&&console.log("passing params to connect is deprecated. Instead pass :params to the Socket constructor"),this.params=ca(e)),!(this.conn&&!this.disconnecting)&&(this.longPollFallbackMs&&this.transport!==ga?this.connectWithFallback(ga,this.longPollFallbackMs):this.transportConnect())}log(e,a,r){this.logger&&this.logger(e,a,r)}hasLogger(){return this.logger!==null}onOpen(e){let a=this.makeRef();return this.stateChangeCallbacks.open.push([a,e]),a}onClose(e){let a=this.makeRef();return this.stateChangeCallbacks.close.push([a,e]),a}onError(e){let a=this.makeRef();return this.stateChangeCallbacks.error.push([a,e]),a}onMessage(e){let a=this.makeRef();return this.stateChangeCallbacks.message.push([a,e]),a}onHeartbeat(e){this.heartbeatCallback=e}ping(e){if(!this.isConnected())return!1;let a=this.makeRef(),r=Date.now();this.push({topic:"phoenix",event:"heartbeat",payload:{},ref:a});let i=this.onMessage(n=>{n.ref===a&&(this.off([i]),e(Date.now()-r))});return!0}transportName(e){switch(e){case ga:return"LongPoll";default:return e.name}}transportConnect(){this.connectClock++,this.closeWasClean=!1;let e;this.authToken&&(e=["phoenix",`${he}${btoa(this.authToken()).replace(/=/g,"")}`]),this.conn=new this.transport(this.endPointURL(),e),this.conn.binaryType=this.binaryType,this.conn.timeout=this.longpollerTimeout,this.conn.onopen=()=>this.onConnOpen(),this.conn.onerror=a=>this.onConnError(a),this.conn.onmessage=a=>this.onConnMessage(a),this.conn.onclose=a=>this.onConnClose(a)}getSession(e){return this.sessionStore&&this.sessionStore.getItem(e)}storeSession(e,a){this.sessionStore&&this.sessionStore.setItem(e,a)}connectWithFallback(e,a=2500){clearTimeout(this.fallbackTimer);let r=!1,i=!0,n,l=this.transportName(e),t=s=>{this.log("transport",`falling back to ${l}...`,s),this.off([void 0,n]),i=!1,this.replaceTransport(e),this.transportConnect()};if(this.getSession(`phx:fallback:${l}`))return t("memorized");this.fallbackTimer=setTimeout(t,a),n=this.onError(s=>{this.log("transport","error",s),i&&!r&&(clearTimeout(this.fallbackTimer),t(s))}),this.fallbackRef&&this.off([this.fallbackRef]),this.fallbackRef=this.onOpen(()=>{if(r=!0,!i){let s=this.transportName(e);return this.primaryPassedHealthCheck||this.storeSession(`phx:fallback:${s}`,"true"),this.log("transport",`established ${s} fallback`)}clearTimeout(this.fallbackTimer),this.fallbackTimer=setTimeout(t,a),this.ping(s=>{this.log("transport","connected to primary after",s),this.primaryPassedHealthCheck=!0,clearTimeout(this.fallbackTimer)})}),this.transportConnect()}clearHeartbeats(){clearTimeout(this.heartbeatTimer),clearTimeout(this.heartbeatTimeoutTimer)}onConnOpen(){this.hasLogger()&&this.log("transport",`connected to ${this.endPointURL()}`),this.closeWasClean=!1,this.disconnecting=!1,this.establishedConnections++,this.flushSendBuffer(),this.reconnectTimer.reset(),this.autoSendHeartbeat&&this.resetHeartbeat(),this.triggerStateCallbacks("open")}heartbeatTimeout(){if(this.pendingHeartbeatRef){this.pendingHeartbeatRef=null,this.heartbeatSentAt=null,this.hasLogger()&&this.log("transport","heartbeat timeout. Attempting to re-establish connection");try{this.heartbeatCallback("timeout")}catch(e){this.log("error","error in heartbeat callback",e)}this.triggerChanError(Error("heartbeat timeout")),this.closeWasClean=!1,this.teardown(()=>this.reconnectTimer.scheduleTimeout(),_i,"heartbeat timeout")}}resetHeartbeat(){this.conn&&this.conn.skipHeartbeat||(this.pendingHeartbeatRef=null,this.clearHeartbeats(),this.heartbeatTimer=setTimeout(()=>this.sendHeartbeat(),this.heartbeatIntervalMs))}teardown(e,a,r){if(!this.conn)return e&&e();let i=this.conn;this.waitForBufferDone(i,()=>{a?i.close(a,r||""):i.close(),this.waitForSocketClosed(i,()=>{this.conn===i&&(this.conn.onopen=function(){},this.conn.onerror=function(){},this.conn.onmessage=function(){},this.conn.onclose=function(){},this.conn=null),e&&e()})})}waitForBufferDone(e,a,r=1){if(r===5||!e.bufferedAmount){a();return}setTimeout(()=>{this.waitForBufferDone(e,a,r+1)},150*r)}waitForSocketClosed(e,a,r=1){if(r===5||e.readyState===J.closed){a();return}setTimeout(()=>{this.waitForSocketClosed(e,a,r+1)},150*r)}onConnClose(e){this.conn&&(this.conn.onclose=()=>{}),this.hasLogger()&&this.log("transport","close",e),this.triggerChanError(e),this.clearHeartbeats(),this.closeWasClean||this.reconnectTimer.scheduleTimeout(),this.triggerStateCallbacks("close",e)}onConnError(e){this.hasLogger()&&this.log("transport","error",e);let a=this.transport,r=this.establishedConnections;this.triggerStateCallbacks("error",e,a,r),(a===this.transport||r>0)&&this.triggerChanError(e)}triggerChanError(e){this.channels.forEach(a=>{a.isErrored()||a.isLeaving()||a.isClosed()||a.trigger(Q.error,e)})}connectionState(){switch(this.conn&&this.conn.readyState){case J.connecting:return"connecting";case J.open:return"open";case J.closing:return"closing";default:return"closed"}}isConnected(){return this.connectionState()==="open"}remove(e){this.off(e.stateChangeRefs),this.channels=this.channels.filter(a=>a!==e)}off(e){for(let a in this.stateChangeCallbacks)this.stateChangeCallbacks[a]=this.stateChangeCallbacks[a].filter(([r])=>e.indexOf(r)===-1)}channel(e,a={}){let r=new Ai(e,a,this);return this.channels.push(r),r}push(e){if(this.hasLogger()){let{topic:a,event:r,payload:i,ref:n,join_ref:l}=e;this.log("push",`${a} ${r} (${l}, ${n})`,i)}this.isConnected()?this.encode(e,a=>this.conn.send(a)):this.sendBuffer.push(()=>this.encode(e,a=>this.conn.send(a)))}makeRef(){let e=this.ref+1;return e===this.ref?this.ref=0:this.ref=e,this.ref.toString()}sendHeartbeat(){if(!this.isConnected()){try{this.heartbeatCallback("disconnected")}catch(e){this.log("error","error in heartbeat callback",e)}return}if(this.pendingHeartbeatRef){this.heartbeatTimeout();return}this.pendingHeartbeatRef=this.makeRef(),this.heartbeatSentAt=Date.now(),this.push({topic:"phoenix",event:"heartbeat",payload:{},ref:this.pendingHeartbeatRef});try{this.heartbeatCallback("sent")}catch(e){this.log("error","error in heartbeat callback",e)}this.heartbeatTimeoutTimer=setTimeout(()=>this.heartbeatTimeout(),this.heartbeatIntervalMs)}flushSendBuffer(){this.isConnected()&&this.sendBuffer.length>0&&(this.sendBuffer.forEach(e=>e()),this.sendBuffer=[])}onConnMessage(e){this.decode(e.data,a=>{let{topic:r,event:i,payload:n,ref:l,join_ref:t}=a;if(l&&l===this.pendingHeartbeatRef){let s=this.heartbeatSentAt?Date.now()-this.heartbeatSentAt:void 0;this.clearHeartbeats();try{this.heartbeatCallback(n.status==="ok"?"ok":"error",s)}catch(k){this.log("error","error in heartbeat callback",k)}this.pendingHeartbeatRef=null,this.heartbeatSentAt=null,this.autoSendHeartbeat&&(this.heartbeatTimer=setTimeout(()=>this.sendHeartbeat(),this.heartbeatIntervalMs))}this.hasLogger()&&this.log("receive",`${n.status||""} ${r} ${i} ${l&&"("+l+")"||""}`.trim(),n);for(let s=0;s<this.channels.length;s++){let k=this.channels[s];k.isMember(r,i,n,t)&&k.trigger(i,n,l,t)}this.triggerStateCallbacks("message",a)})}triggerStateCallbacks(e,...a){try{this.stateChangeCallbacks[e].forEach(([r,i])=>{try{i(...a)}catch(n){this.log("error",`error in ${e} callback`,n)}})}catch(r){this.log("error",`error triggering ${e} callbacks`,r)}}leaveOpenTopic(e){let a=this.channels.find(r=>r.topic===e&&(r.isJoined()||r.isJoining()));a&&(this.hasLogger()&&this.log("transport",`leaving duplicate topic "${e}"`),a.leave())}},Ei=class se{constructor(a,r){let i=Hi(r);this.presence=new Bi(a.getChannel(),i),this.presence.onJoin((n,l,t)=>{let s=se.onJoinPayload(n,l,t);a.getChannel().trigger("presence",s)}),this.presence.onLeave((n,l,t)=>{let s=se.onLeavePayload(n,l,t);a.getChannel().trigger("presence",s)}),this.presence.onSync(()=>{a.getChannel().trigger("presence",{event:"sync"})})}get state(){return se.transformState(this.presence.state)}static transformState(a){return a=Di(a),Object.getOwnPropertyNames(a).reduce((r,i)=>{let n=a[i];return r[i]=qa(n),r},{})}static onJoinPayload(a,r,i){return{event:"join",key:a,currentPresences:Ze(r),newPresences:qa(i)}}static onLeavePayload(a,r,i){return{event:"leave",key:a,currentPresences:Ze(r),leftPresences:qa(i)}}};function qa(e){return e.metas.map(a=>{let r=Object.getOwnPropertyDescriptors(a),i=Object.defineProperties({},r);return i.presence_ref=i.phx_ref,delete i.phx_ref,delete i.phx_ref_prev,i})}function Di(e){return JSON.parse(JSON.stringify(e))}function Hi(e){return e?.events&&{events:e.events}}function Ze(e){return e?.metas?qa(e):[]}var Xe;(function(e){e.SYNC="sync",e.JOIN="join",e.LEAVE="leave"})(Xe||={});var Qe=class{get state(){return this.presenceAdapter.state}constructor(e,a){this.channel=e,this.presenceAdapter=new Ei(this.channel.channelAdapter,a)}};function Mi(e){if(e instanceof Error)return e;if(typeof e=="string")return Error(e);if(e&&typeof e=="object"){let a=e;if(typeof a.code=="number"){let r=typeof a.reason=="string"&&a.reason?` (${a.reason})`:"";return Error(`socket closed: ${a.code}${r}`,{cause:e})}return Error("channel error: transport failure",{cause:e})}return Error("channel error: connection lost")}var Ii=class{constructor(e,a,r){let i=Oi(r);this.channel=e.getSocket().channel(a,i),this.socket=e}get state(){return this.channel.state}set state(e){this.channel.state=e}get joinedOnce(){return this.channel.joinedOnce}get joinPush(){return this.channel.joinPush}get rejoinTimer(){return this.channel.rejoinTimer}on(e,a){return this.channel.on(e,a)}off(e,a){this.channel.off(e,a)}subscribe(e){return this.channel.join(e)}unsubscribe(e){return this.channel.leave(e)}teardown(){this.channel.teardown()}onClose(e){this.channel.onClose(e)}onError(e){return this.channel.onError(e)}push(e,a,r){let i;try{i=this.channel.push(e,a,r)}catch{throw Error(`tried to push '${e}' to '${this.channel.topic}' before joining. Use channel.subscribe() before pushing events`)}if(this.channel.pushBuffer.length>100){let n=this.channel.pushBuffer.shift();n.cancelTimeout(),this.socket.log("channel",`discarded push due to buffer overflow: ${n.event}`,n.payload())}return i}updateJoinPayload(e){let a=this.channel.joinPush.payload();this.channel.joinPush.payload=()=>Object.assign(Object.assign({},a),e)}canPush(){return this.socket.isConnected()&&this.state===X.joined}isJoined(){return this.state===X.joined}isJoining(){return this.state===X.joining}isClosed(){return this.state===X.closed}isLeaving(){return this.state===X.leaving}updateFilterBindings(e){this.channel.filterBindings=e}updatePayloadTransform(e){this.channel.onMessage=e}getChannel(){return this.channel}};function Oi(e){return{config:Object.assign({broadcast:{ack:!1,self:!1},presence:{key:"",enabled:!1},private:!1},e.config)}}let Ri=/[,()"\\]/,Ci=e=>Ri.test(e)||e!==e.trim(),Pi=e=>`"${e.replace(/\\/g,"\\\\").replace(/"/g,'\\"')}"`,ar=e=>{let a=e===null?"null":String(e);return Ci(a)?Pi(a):a},ji=e=>e===null?"null":String(e),Gi=(e,a)=>{if(e==="in"){let r=Array.isArray(a)?a:[a];if(r.length===0)throw Error("Realtime `in` filter requires at least one value.");return`in.(${Array.from(new Set(r)).map(i=>ar(i)).join(",")})`}return e==="is"?`is.${ji(a)}`:`${e}.${ar(a)}`};var ce=class{constructor(){this.filters=[]}add(e,a,r,i=!1){let n=i?"not.":"";return this.filters.push(`${e}=${n}${Gi(a,r)}`),this}eq(e,a){return this.add(e,"eq",a)}neq(e,a){return this.add(e,"neq",a)}gt(e,a){return this.add(e,"gt",a)}gte(e,a){return this.add(e,"gte",a)}lt(e,a){return this.add(e,"lt",a)}lte(e,a){return this.add(e,"lte",a)}in(e,a){return this.add(e,"in",a)}like(e,a){return this.add(e,"like",a)}ilike(e,a){return this.add(e,"ilike",a)}match(e,a){return this.add(e,"match",a)}imatch(e,a){return this.add(e,"imatch",a)}is(e,a){return this.add(e,"is",a)}isDistinct(e,a){return this.add(e,"isdistinct",a)}not(e,a,r){return this.add(e,a,r,!0)}build(){return this.filters.join(",")}toString(){return this.build()}};let Ni=()=>new ce;var er;(function(e){e.ALL="*",e.INSERT="INSERT",e.UPDATE="UPDATE",e.DELETE="DELETE"})(er||={});var sa;(function(e){e.BROADCAST="broadcast",e.PRESENCE="presence",e.POSTGRES_CHANGES="postgres_changes",e.SYSTEM="system"})(sa||={});var aa;(function(e){e.SUBSCRIBED="SUBSCRIBED",e.TIMED_OUT="TIMED_OUT",e.CLOSED="CLOSED",e.CHANNEL_ERROR="CHANNEL_ERROR"})(aa||={});let Yi=X;var rr=class la{get state(){return this.channelAdapter.state}set state(a){this.channelAdapter.state=a}get joinedOnce(){return this.channelAdapter.joinedOnce}get timeout(){return this.socket.timeout}get joinPush(){return this.channelAdapter.joinPush}get rejoinTimer(){return this.channelAdapter.rejoinTimer}constructor(a,r={config:{}},i){if(this.topic=a,this.params=r,this.socket=i,this.bindings={},this.subTopic=a.replace(/^realtime:/i,""),this.params.config=Object.assign({broadcast:{ack:!1,self:!1},presence:{key:"",enabled:!1},private:!1},r.config),this.channelAdapter=new Ii(this.socket.socketAdapter,a,this.params),this.presence=new Qe(this),this._onClose(()=>{this.socket._remove(this)}),this._updateFilterTransform(),this.broadcastEndpointURL=Ve(this.socket.socketAdapter.endPointURL()),this.private=this.params.config.private||!1,!this.private&&this.params.config?.broadcast?.replay)throw Error(`tried to use replay on public channel '${this.topic}'. It must be a private channel.`)}subscribe(a,r=this.timeout){if(this.socket.isConnected()||this.socket.connect(),this.channelAdapter.isClosed()){let{config:{broadcast:i,presence:n,private:l,postgres_changes_options:t}}=this.params,s=this.bindings.postgres_changes?.map(c=>c.filter)??[],k=!!this.bindings[sa.PRESENCE]&&this.bindings[sa.PRESENCE].length>0||this.params.config.presence?.enabled===!0,d={},m=Object.assign({broadcast:i,presence:Object.assign(Object.assign({},n),{enabled:k}),postgres_changes:s,private:l},t?{postgres_changes_options:t}:{});this.socket.accessTokenValue&&(d.access_token=this.socket.accessTokenValue),this._onError(c=>{a?.(aa.CHANNEL_ERROR,Mi(c))}),this._onClose(()=>a?.(aa.CLOSED)),this.updateJoinPayload(Object.assign({config:m},d)),this._updateFilterMessage();let h=t?.wait&&s.length>0?Math.max(r,(t.timeout??15e3)+1e4):r;this.channelAdapter.subscribe(h).receive("ok",async({postgres_changes:c})=>{if(this.socket._isManualToken()||this.socket.setAuth(),c===void 0){a?.(aa.SUBSCRIBED);return}this._updatePostgresBindings(c,a)}).receive("error",c=>{this.state=X.errored;let S=Object.values(c).join(", ")||"error";a?.(aa.CHANNEL_ERROR,Error(S,{cause:c}))}).receive("timeout",()=>{a?.(aa.TIMED_OUT)})}return this}_updatePostgresBindings(a,r){let i=this.bindings.postgres_changes,n=i?.length??0,l=[];for(let t=0;t<n;t++){let s=i[t],{filter:{event:k,schema:d,table:m,filter:h}}=s,c=a&&a[t];if(c&&c.event===k&&la.isFilterValueEqual(c.schema,d)&&la.isFilterValueEqual(c.table,m)&&la.isFilterValueEqual(c.filter,h))l.push(Object.assign(Object.assign({},s),{id:c.id}));else{this.unsubscribe(),this.state=X.errored,r?.(aa.CHANNEL_ERROR,Error("mismatch between server and client bindings for postgres changes"));return}}this.bindings.postgres_changes=l,this.state!=X.errored&&r&&r(aa.SUBSCRIBED)}presenceState(){return this.presence.state}async track(a,r={}){return await this.send({type:"presence",event:"track",payload:a},r)}async untrack(a={}){return await this.send({type:"presence",event:"untrack"},a)}on(a,r,i){let n=this.channelAdapter.isJoined()||this.channelAdapter.isJoining(),l=a===sa.PRESENCE||a===sa.POSTGRES_CHANGES;if(n&&l)throw this.socket.log("channel",`cannot add \`${a}\` callbacks for ${this.topic} after \`subscribe()\`.`),Error(`cannot add \`${a}\` callbacks for ${this.topic} after \`subscribe()\`.`);return this._on(a,r,i)}async httpSend(a,r,i={}){if(r==null)return Promise.reject(Error("Payload is required for httpSend()"));let n=r instanceof ArrayBuffer||ArrayBuffer.isView(r),l={apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":n?"application/octet-stream":"application/json"};this.socket.accessTokenValue&&(l.Authorization=`Bearer ${this.socket.accessTokenValue}`);let t=new URL(this.broadcastEndpointURL);if(t.pathname+=`/${encodeURIComponent(this.subTopic)}/events/${encodeURIComponent(a)}`,this.private&&t.searchParams.set("private","true"),i.persist){if(!this.private)return Promise.reject(Error("Realtime httpSend() cannot store a message on a public channel."));let m=typeof i.persist=="object"?i.persist.ttl:void 0;m===void 0?t.searchParams.set("persist","true"):t.searchParams.set("persist[ttl]",String(m))}let s={method:"POST",headers:l,body:n?r:JSON.stringify(r)},k=await this._fetchWithTimeout(t.toString(),s,i.timeout??this.timeout);if(k.status===202)return{success:!0};if(k.status===404)return Promise.reject(Error("httpSend() requires Realtime server v2.97.0 or newer; the endpoint returned 404. Update your Supabase CLI to a recent version, or upgrade the Realtime server in your self-hosted setup. See https://github.com/supabase/supabase-js/blob/master/packages/core/realtime-js/migrations/httpsend-server-version.md"));let d=k.statusText;try{let m=await k.json();d=m.error||m.message||d}catch{}return Promise.reject(Error(d))}async send(a,r={}){if(a.type==="broadcast"&&a.persist&&(!this.private||this.socket.vsn===xe)){let i=this.private?"Realtime send() cannot store a message with protocol 1.0.0. Use httpSend() or connect with vsn 2.0.0.":"Realtime send() cannot store a message on a public channel.";return this.socket.hasLogger()?this.socket.log("channel",i):console.error(i),"error"}if(!this.channelAdapter.canPush()&&a.type==="broadcast"){let i="Realtime send() is automatically falling back to REST API. This behavior will be deprecated in the future. Please use httpSend() explicitly for REST delivery.";this.socket.hasLogger()?this.socket.log("channel",i):console.warn(i);let{event:n,payload:l}=a;if(a.persist){let k="Realtime send() fell back to REST and cannot store this message. The batch endpoint does not support persistence. Use httpSend() or send after the channel is connected and subscribed.";return this.socket.hasLogger()?this.socket.log("channel",k):console.error(k),"error"}let t={apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":"application/json"};this.socket.accessTokenValue&&(t.Authorization=`Bearer ${this.socket.accessTokenValue}`);let s={method:"POST",headers:t,body:JSON.stringify({messages:[{topic:this.subTopic,event:n,payload:l,private:this.private}]})};try{let k=await this._fetchWithTimeout(this.broadcastEndpointURL,s,r.timeout??this.timeout);return await k.body?.cancel(),k.ok?"ok":"error"}catch(k){return k instanceof Error&&k.name==="AbortError"?"timed out":"error"}}else return new Promise(i=>{let n=this.channelAdapter.push(a.type,a,r.timeout??this.timeout);a.type==="broadcast"&&!this.params?.config?.broadcast?.ack&&i("ok"),n.receive("ok",()=>i("ok")),n.receive("error",l=>i(a.persist&&typeof l?.error=="string"?l.error:"error")),n.receive("timeout",()=>i("timed out"))})}updateJoinPayload(a){this.channelAdapter.updateJoinPayload(a)}async unsubscribe(a=this.timeout){return new Promise(r=>{this.channelAdapter.unsubscribe(a).receive("ok",()=>r("ok")).receive("timeout",()=>r("timed out")).receive("error",()=>r("error"))})}teardown(){this.channelAdapter.teardown()}async _fetchWithTimeout(a,r,i){let n=new AbortController,l=setTimeout(()=>n.abort(),i),t=await this.socket.fetch(a,Object.assign(Object.assign({},r),{signal:n.signal}));return clearTimeout(l),t}_on(a,r,i){let n=a.toLocaleLowerCase(),l=r?.filter;if((l instanceof ce||typeof l=="object"&&l&&typeof l.build=="function")&&(r=Object.assign(Object.assign({},r),{filter:l.build()})),n===sa.POSTGRES_CHANGES&&this.bindings[n]?.find(k=>la.isSamePostgresFilter(k.filter,r)))return this.socket.log("error",`duplicate \`postgres_changes\` binding for ${this.topic} ignored`,r),this;let t=this.channelAdapter.on(a,i),s={type:n,filter:r,callback:i,ref:t};return this.bindings[n]?this.bindings[n].push(s):this.bindings[n]=[s],this._updateFilterMessage(),this}_onClose(a){this.channelAdapter.onClose(a)}_onError(a){this.channelAdapter.onError(a)}_updateFilterMessage(){this.channelAdapter.updateFilterBindings((a,r,i)=>{let n=a.event.toLocaleLowerCase();if(this._notThisChannelEvent(n,i))return!1;let l=this.bindings[n]?.find(t=>t.ref===a.ref);if(!l)return!0;if(["broadcast","presence","postgres_changes"].includes(n))if("id"in l){let t=l.id,s=l.filter?.event;return t&&r.ids?.includes(t)&&(s==="*"||s?.toLocaleLowerCase()===r.data?.type.toLocaleLowerCase())}else{let t=l?.filter?.event?.toLocaleLowerCase();return t==="*"||t===r?.event?.toLocaleLowerCase()}else return l.type.toLocaleLowerCase()===n})}_notThisChannelEvent(a,r){let{close:i,error:n,leave:l,join:t}=Ue;return r&&[i,n,l,t].includes(a)&&r!==this.joinPush.ref}_updateFilterTransform(){this.channelAdapter.updatePayloadTransform((a,r,i)=>{if(typeof r=="object"&&"ids"in r){let n=r.data,{schema:l,table:t,commit_timestamp:s,type:k,errors:d}=n;return Object.assign(Object.assign({},{schema:l,table:t,commit_timestamp:s,eventType:k,new:{},old:{},errors:d}),this._getPayloadRecords(n))}return r})}copyBindings(a){if(this.joinedOnce)throw Error("cannot copy bindings into joined channel");for(let r in a.bindings)for(let i of a.bindings[r])this._on(i.type,i.filter,i.callback)}static isFilterValueEqual(a,r){return(a??void 0)===(r??void 0)}static isSamePostgresFilter(a,r){let i=a?.select?.join()??void 0,n=r?.select?.join()??void 0;return a?.event===r?.event&&la.isFilterValueEqual(a?.schema,r?.schema)&&la.isFilterValueEqual(a?.table,r?.table)&&la.isFilterValueEqual(a?.filter,r?.filter)&&i===n}_getPayloadRecords(a){let r={new:{},old:{}};return(a.type==="INSERT"||a.type==="UPDATE")&&(r.new=We(a.columns,a.record)),(a.type==="UPDATE"||a.type==="DELETE")&&(r.old=We(a.columns,a.old_record)),r}},Li=class{constructor(e,a){this.socket=new Ki(e,a)}get timeout(){return this.socket.timeout}get endPoint(){return this.socket.endPoint}get transport(){return this.socket.transport}get heartbeatIntervalMs(){return this.socket.heartbeatIntervalMs}get heartbeatCallback(){return this.socket.heartbeatCallback}set heartbeatCallback(e){this.socket.heartbeatCallback=e}get heartbeatTimer(){return this.socket.heartbeatTimer}get pendingHeartbeatRef(){return this.socket.pendingHeartbeatRef}get reconnectTimer(){return this.socket.reconnectTimer}get vsn(){return this.socket.vsn}get encode(){return this.socket.encode}get decode(){return this.socket.decode}get reconnectAfterMs(){return this.socket.reconnectAfterMs}get sendBuffer(){return this.socket.sendBuffer}get stateChangeCallbacks(){return this.socket.stateChangeCallbacks}connect(){this.socket.connect()}disconnect(e,a,r,i=1e4){return new Promise(n=>{setTimeout(()=>n("timeout"),i),this.socket.disconnect(()=>{e(),n("ok")},a,r)})}push(e){this.socket.push(e)}log(e,a,r){this.socket.log(e,a,r)}hasLogger(){return this.socket.hasLogger()}makeRef(){return this.socket.makeRef()}onOpen(e){this.socket.onOpen(e)}onClose(e){this.socket.onClose(e)}onError(e){this.socket.onError(e)}onMessage(e){this.socket.onMessage(e)}isConnected(){return this.socket.isConnected()}isConnecting(){return this.socket.connectionState()==ue.connecting}isDisconnecting(){return this.socket.connectionState()==ue.closing}connectionState(){return this.socket.connectionState()}endPointURL(){return this.socket.endPointURL()}sendHeartbeat(){this.socket.sendHeartbeat()}getSocket(){return this.socket}};let ir={HEARTBEAT_INTERVAL:25e3,RECONNECT_DELAY:10,HEARTBEAT_TIMEOUT_FALLBACK:100},$i=[1e3,2e3,5e3,1e4];function xi(){let e=new Map;return{get length(){return e.size},clear(){e.clear()},getItem(a){return e.has(a)?e.get(a):null},key(a){return Array.from(e.keys())[a]??null},removeItem(a){e.delete(a)},setItem(a,r){e.set(a,String(r))}}}function Ui(){try{if(typeof globalThis<"u"&&globalThis.sessionStorage)return globalThis.sessionStorage}catch{}return xi()}var nr=class{get endPoint(){return this.socketAdapter.endPoint}get timeout(){return this.socketAdapter.timeout}get transport(){return this.socketAdapter.transport}get heartbeatCallback(){return this.socketAdapter.heartbeatCallback}get heartbeatIntervalMs(){return this.socketAdapter.heartbeatIntervalMs}get heartbeatTimer(){return this.worker?this._workerHeartbeatTimer:this.socketAdapter.heartbeatTimer}get pendingHeartbeatRef(){return this.worker?this._pendingWorkerHeartbeatRef:this.socketAdapter.pendingHeartbeatRef}get reconnectTimer(){return this.socketAdapter.reconnectTimer}get vsn(){return this.socketAdapter.vsn}get encode(){return this.socketAdapter.encode}get decode(){return this.socketAdapter.decode}get reconnectAfterMs(){return this.socketAdapter.reconnectAfterMs}get sendBuffer(){return this.socketAdapter.sendBuffer}get stateChangeCallbacks(){return this.socketAdapter.stateChangeCallbacks}constructor(e,a){if(this.channels=[],this.accessTokenValue=null,this.accessToken=null,this.apiKey=null,this.httpEndpoint="",this.headers={},this.params={},this.ref=0,this.serializer=new mi,this._manuallySetToken=!1,this._authPromise=null,this._authGeneration=0,this._workerHeartbeatTimer=void 0,this._pendingWorkerHeartbeatRef=null,this._pendingDisconnectTimer=null,this._disconnectOnEmptyChannelsAfterMs=0,this._resolveFetch=r=>r?(...i)=>r(...i):(...i)=>fetch(...i),!a?.params?.apikey)throw Error("API key is required to connect to Realtime");this.apiKey=a.params.apikey,this.socketAdapter=new Li(e,this._initializeOptions(a)),this.httpEndpoint=Ve(e),this.fetch=this._resolveFetch(a?.fetch)}connect(){if(!(this.isConnecting()||this.isDisconnecting()||this.isConnected())){this.accessToken&&!this._authPromise&&this._setAuthSafely("connect"),this._setupConnectionHandlers();try{this.socketAdapter.connect()}catch(e){let a=e.message;throw Error(`WebSocket not available: ${a}`)}this._handleNodeJsRaceCondition()}}endpointURL(){return this.socketAdapter.endPointURL()}async disconnect(e,a){return this._cancelPendingDisconnect(),this.isDisconnecting()?"ok":await this.socketAdapter.disconnect(()=>{clearInterval(this._workerHeartbeatTimer),this._terminateWorker()},e,a)}getChannels(){return this.channels}async removeChannel(e){let a=await e.unsubscribe();return a==="ok"&&e.teardown(),a}async removeAllChannels(){let e=this.channels.map(async r=>{let i=await r.unsubscribe();return r.teardown(),i}),a=await Promise.all(e);return await this.disconnect(),a}log(e,a,r){this.socketAdapter.log(e,a,r)}hasLogger(){return this.socketAdapter.hasLogger()}connectionState(){return this.socketAdapter.connectionState()||ue.closed}isConnected(){return this.socketAdapter.isConnected()}isConnecting(){return this.socketAdapter.isConnecting()}isDisconnecting(){return this.socketAdapter.isDisconnecting()}channel(e,a={config:{}}){let r=`realtime:${e}`,i=this.getChannels().find(n=>n.topic===r);if(i)return i;{let n=new rr(`realtime:${e}`,a,this);return this._cancelPendingDisconnect(),this.channels.push(n),n}}push(e){this.socketAdapter.push(e)}async setAuth(e=null){let a=++this._authGeneration,r=this._performAuth(e,a);a===this._authGeneration&&(this._authPromise=r);try{await r}finally{this._authPromise===r&&(this._authPromise=null)}}_isManualToken(){return this._manuallySetToken}async sendHeartbeat(){this.socketAdapter.sendHeartbeat()}onHeartbeat(e){this.socketAdapter.heartbeatCallback=this._wrapHeartbeatCallback(e)}_makeRef(){return this.socketAdapter.makeRef()}_remove(e){this.channels=this.channels.filter(a=>a.topic!==e.topic),this.channels.length===0&&(this.log("transport","no channels remaining, scheduling disconnect"),this._schedulePendingDisconnect())}_schedulePendingDisconnect(){if(this._cancelPendingDisconnect(),this._disconnectOnEmptyChannelsAfterMs===0){this.log("transport","disconnecting immediately - no channels"),this.disconnect();return}this._pendingDisconnectTimer=setTimeout(()=>{this._pendingDisconnectTimer=null,this.channels.length===0&&(this.log("transport","deferred disconnect fired - no channels, disconnecting"),this.disconnect())},this._disconnectOnEmptyChannelsAfterMs),this.log("transport",`deferred disconnect scheduled in ${this._disconnectOnEmptyChannelsAfterMs}ms`)}_cancelPendingDisconnect(){this._pendingDisconnectTimer!==null&&(this.log("transport","pending disconnect cancelled - channel activity detected"),clearTimeout(this._pendingDisconnectTimer),this._pendingDisconnectTimer=null)}async _performAuth(e,a){let r,i=!1;if(e)r=e,i=!0;else if(this.accessToken)try{r=await this.accessToken()}catch(n){this.log("error","Error fetching access token from callback",n),r=this.accessTokenValue}else r=this.accessTokenValue;a===this._authGeneration&&(this.accessToken?this._manuallySetToken=!1:i&&(this._manuallySetToken=!0),this.accessTokenValue!=r&&(this.accessTokenValue=r,this.channels.forEach(n=>{let l={access_token:r,version:"realtime-js/2.121.0"};n.updateJoinPayload(l),n.joinedOnce&&n.channelAdapter.isJoined()&&n.channelAdapter.push(Ue.access_token,{access_token:r})})))}async _waitForAuthIfNeeded(){this._authPromise&&await this._authPromise}_setAuthSafely(e="general"){this._isManualToken()||this.setAuth().catch(a=>{this.log("error",`Error setting auth in ${e}`,a)})}_setupConnectionHandlers(){this.socketAdapter.onOpen(()=>{(this._authPromise||(this.accessToken&&!this.accessTokenValue?this.setAuth():Promise.resolve())).catch(e=>{this.log("error","error waiting for auth on connect",e)}),this.worker&&!this.workerRef&&this._startWorkerHeartbeat()}),this.socketAdapter.onClose(()=>{this.worker&&this.workerRef&&this._terminateWorker()}),this.socketAdapter.onMessage(e=>{e.ref&&e.ref===this._pendingWorkerHeartbeatRef&&(this._pendingWorkerHeartbeatRef=null)})}_handleNodeJsRaceCondition(){this.socketAdapter.isConnected()&&this.socketAdapter.getSocket().onConnOpen()}_wrapHeartbeatCallback(e){return(a,r)=>{a!=="disconnected"&&(a=="sent"&&this._setAuthSafely(),e&&e(a,r))}}_startWorkerHeartbeat(){this.workerUrl?this.log("worker",`starting worker for from ${this.workerUrl}`):this.log("worker","starting default worker");let e=this._workerObjectUrl(this.workerUrl);this.workerRef=new Worker(e),this.workerRef.onerror=a=>{this.log("worker","worker error",a.message),this._terminateWorker(),this.disconnect()},this.workerRef.onmessage=a=>{a.data.event==="keepAlive"&&this.sendHeartbeat()},this.workerRef.postMessage({event:"start",interval:this.heartbeatIntervalMs})}_terminateWorker(){this.workerRef&&=(this.log("worker","terminating worker"),this.workerRef.terminate(),void 0)}_workerObjectUrl(e){let a;if(e)a=e;else{let r=new Blob([`
  addEventListener("message", (e) => {
    if (e.data.event === "start") {
      setInterval(() => postMessage({ event: "keepAlive" }), e.data.interval);
    }
  });`],{type:"application/javascript"});a=URL.createObjectURL(r)}return a}_initializeOptions(e){this.worker=e?.worker??!1,this.accessToken=e?.accessToken??null;let a={};a.timeout=e?.timeout??1e4,a.heartbeatIntervalMs=e?.heartbeatIntervalMs??ir.HEARTBEAT_INTERVAL,this._disconnectOnEmptyChannelsAfterMs=e?.disconnectOnEmptyChannelsAfterMs??2*(e?.heartbeatIntervalMs??ir.HEARTBEAT_INTERVAL),a.transport=e?.transport??$e.getWebSocketConstructor(),a.params=e?.params,a.logger=e?.logger,a.heartbeatCallback=this._wrapHeartbeatCallback(e?.heartbeatCallback),a.sessionStorage=e?.sessionStorage??Ui(),a.reconnectAfterMs=e?.reconnectAfterMs??(l=>$i[l-1]||1e4);let r,i,n=e?.vsn??"2.0.0";switch(n){case xe:r=(l,t)=>t(JSON.stringify(l)),i=(l,t)=>t(JSON.parse(l));break;case"2.0.0":r=this.serializer.encode.bind(this.serializer),i=this.serializer.decode.bind(this.serializer);break;default:throw Error(`Unsupported serializer version: ${n}`)}if(a.vsn=n,a.encode=e?.encode??r,a.decode=e?.decode??i,a.beforeReconnect=this._reconnectAuth.bind(this),(e?.logLevel||e?.log_level)&&(this.logLevel=e.logLevel||e.log_level,a.params=Object.assign(Object.assign({},a.params),{log_level:this.logLevel})),this.worker){if(typeof window<"u"&&!window.Worker)throw Error("Web Worker is not supported");this.workerUrl=e?.workerUrl,a.autoSendHeartbeat=!this.worker}return a}async _reconnectAuth(){await this._waitForAuthIfNeeded(),this.isConnected()||this.connect()}},Ea=class extends Error{constructor(e,a){super(e),this.name="IcebergError",this.status=a.status,this.icebergType=a.icebergType,this.icebergCode=a.icebergCode,this.details=a.details,this.isCommitStateUnknown=a.icebergType==="CommitStateUnknownException"||[500,502,504].includes(a.status)&&a.icebergType?.includes("CommitState")===!0}isNotFound(){return this.status===404}isConflict(){return this.status===409}isAuthenticationTimeout(){return this.status===419}};function Fi(e,a,r){let i=new URL(a,e);if(r)for(let[n,l]of Object.entries(r))l!==void 0&&i.searchParams.set(n,l);return i.toString()}async function Wi(e){return!e||e.type==="none"?{}:e.type==="bearer"?{Authorization:`Bearer ${e.token}`}:e.type==="header"?{[e.name]:e.value}:e.type==="custom"?await e.getHeaders():{}}function qi(e){let a=e.fetchImpl??globalThis.fetch;return{async request({method:r,path:i,query:n,body:l,headers:t}){let s=Fi(e.baseUrl,i,n),k=await Wi(e.auth),d=await a(s,{method:r,headers:{...l?{"Content-Type":"application/json"}:{},...k,...t},body:l?JSON.stringify(l):void 0}),m=await d.text(),h=(d.headers.get("content-type")||"").includes("application/json"),c=h&&m?JSON.parse(m):m;if(!d.ok){let S=h?c:void 0,B=S?.error;throw new Ea(B?.message??`Request failed with status ${d.status}`,{status:d.status,icebergType:B?.type,icebergCode:B?.code,details:S})}return{status:d.status,headers:d.headers,data:c}}}}function Va(e){return e.join("")}var Vi=class{constructor(e,a=""){this.client=e,this.prefix=a}async listNamespaces(e){let a=e?{parent:Va(e.namespace)}:void 0;return(await this.client.request({method:"GET",path:`${this.prefix}/namespaces`,query:a})).data.namespaces.map(r=>({namespace:r}))}async createNamespace(e,a){let r={namespace:e.namespace,properties:a?.properties};return(await this.client.request({method:"POST",path:`${this.prefix}/namespaces`,body:r})).data}async dropNamespace(e){await this.client.request({method:"DELETE",path:`${this.prefix}/namespaces/${Va(e.namespace)}`})}async loadNamespaceMetadata(e){return{properties:(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${Va(e.namespace)}`})).data.properties}}async namespaceExists(e){try{return await this.client.request({method:"HEAD",path:`${this.prefix}/namespaces/${Va(e.namespace)}`}),!0}catch(a){if(a instanceof Ea&&a.status===404)return!1;throw a}}async createNamespaceIfNotExists(e,a){try{return await this.createNamespace(e,a)}catch(r){if(r instanceof Ea&&r.status===409)return;throw r}}};function za(e){return e.join("")}var Ji=class{constructor(e,a="",r){this.client=e,this.prefix=a,this.accessDelegation=r}async listTables(e){return(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${za(e.namespace)}/tables`})).data.identifiers}async createTable(e,a){let r={};return this.accessDelegation&&(r["X-Iceberg-Access-Delegation"]=this.accessDelegation),(await this.client.request({method:"POST",path:`${this.prefix}/namespaces/${za(e.namespace)}/tables`,body:a,headers:r})).data.metadata}async updateTable(e,a){let r=await this.client.request({method:"POST",path:`${this.prefix}/namespaces/${za(e.namespace)}/tables/${e.name}`,body:a});return{"metadata-location":r.data["metadata-location"],metadata:r.data.metadata}}async dropTable(e,a){await this.client.request({method:"DELETE",path:`${this.prefix}/namespaces/${za(e.namespace)}/tables/${e.name}`,query:{purgeRequested:String(a?.purge??!1)}})}async loadTable(e){let a={};return this.accessDelegation&&(a["X-Iceberg-Access-Delegation"]=this.accessDelegation),(await this.client.request({method:"GET",path:`${this.prefix}/namespaces/${za(e.namespace)}/tables/${e.name}`,headers:a})).data.metadata}async tableExists(e){let a={};this.accessDelegation&&(a["X-Iceberg-Access-Delegation"]=this.accessDelegation);try{return await this.client.request({method:"HEAD",path:`${this.prefix}/namespaces/${za(e.namespace)}/tables/${e.name}`,headers:a}),!0}catch(r){if(r instanceof Ea&&r.status===404)return!1;throw r}}async createTableIfNotExists(e,a){try{return await this.createTable(e,a)}catch(r){if(r instanceof Ea&&r.status===409)return await this.loadTable({namespace:e.namespace,name:a.name});throw r}}},Zi=class{constructor(e){let a="v1";e.catalogName&&(a+=`/${e.catalogName}`),this.client=qi({baseUrl:e.baseUrl.endsWith("/")?e.baseUrl:`${e.baseUrl}/`,auth:e.auth,fetchImpl:e.fetch}),this.accessDelegation=e.accessDelegation?.join(","),this.namespaceOps=new Vi(this.client,a),this.tableOps=new Ji(this.client,a,this.accessDelegation)}async listNamespaces(e){return this.namespaceOps.listNamespaces(e)}async createNamespace(e,a){return this.namespaceOps.createNamespace(e,a)}async dropNamespace(e){await this.namespaceOps.dropNamespace(e)}async loadNamespaceMetadata(e){return this.namespaceOps.loadNamespaceMetadata(e)}async listTables(e){return this.tableOps.listTables(e)}async createTable(e,a){return this.tableOps.createTable(e,a)}async updateTable(e,a){return this.tableOps.updateTable(e,a)}async dropTable(e,a){await this.tableOps.dropTable(e,a)}async loadTable(e){return this.tableOps.loadTable(e)}async namespaceExists(e){return this.namespaceOps.namespaceExists(e)}async tableExists(e){return this.tableOps.tableExists(e)}async createNamespaceIfNotExists(e,a){return this.namespaceOps.createNamespaceIfNotExists(e,a)}async createTableIfNotExists(e,a){return this.tableOps.createTableIfNotExists(e,a)}};function Da(e){"@babel/helpers - typeof";return Da=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(a){return typeof a}:function(a){return a&&typeof Symbol=="function"&&a.constructor===Symbol&&a!==Symbol.prototype?"symbol":typeof a},Da(e)}function Xi(e,a){if(Da(e)!="object"||!e)return e;var r=e[Symbol.toPrimitive];if(r!==void 0){var i=r.call(e,a||"default");if(Da(i)!="object")return i;throw TypeError("@@toPrimitive must return a primitive value.")}return(a==="string"?String:Number)(e)}function Qi(e){var a=Xi(e,"string");return Da(a)=="symbol"?a:a+""}function an(e,a,r){return(a=Qi(a))in e?Object.defineProperty(e,a,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[a]=r,e}function lr(e,a){var r=Object.keys(e);if(Object.getOwnPropertySymbols){var i=Object.getOwnPropertySymbols(e);a&&(i=i.filter(function(n){return Object.getOwnPropertyDescriptor(e,n).enumerable})),r.push.apply(r,i)}return r}function T(e){for(var a=1;a<arguments.length;a++){var r=arguments[a]==null?{}:arguments[a];a%2?lr(Object(r),!0).forEach(function(i){an(e,i,r[i])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(r)):lr(Object(r)).forEach(function(i){Object.defineProperty(e,i,Object.getOwnPropertyDescriptor(r,i))})}return e}var Ha=class extends Error{constructor(e,a="storage",r,i){super(e),this.__isStorageError=!0,this.namespace=a,this.name=a==="vectors"?"StorageVectorsError":"StorageError",this.status=r,this.statusCode=i}toJSON(){return{name:this.name,message:this.message,status:this.status,statusCode:this.statusCode}}};function be(e){return typeof e=="object"&&!!e&&"__isStorageError"in e}var Ja=class extends Ha{constructor(e,a,r,i="storage",n){super(e,i,a,r),this.name=i==="vectors"?"StorageVectorsApiError":"StorageApiError",this.status=a,this.statusCode=r,this.code=n}toJSON(){return T(T({},super.toJSON()),{},{code:this.code})}},en=class extends Ha{constructor(e,a,r="storage"){super(e,r),this.name=r==="vectors"?"StorageVectorsUnknownError":"StorageUnknownError",this.originalError=a}};function Za(e,a,r){let i=T({},e),n=a.toLowerCase();for(let l of Object.keys(i))l.toLowerCase()===n&&delete i[l];return i[n]=r,i}function rn(e){let a={};for(let[r,i]of Object.entries(e))a[r.toLowerCase()]=i;return a}let nn=e=>e?(...a)=>e(...a):(...a)=>fetch(...a),ln=e=>{if(typeof e!="object"||!e)return!1;let a=Object.getPrototypeOf(e);return(a===null||a===Object.prototype||Object.getPrototypeOf(a)===null)&&!(Symbol.toStringTag in e)&&!(Symbol.iterator in e)},ge=e=>{if(Array.isArray(e))return e.map(r=>ge(r));if(typeof e=="function"||e!==Object(e))return e;let a={};return Object.entries(e).forEach(([r,i])=>{let n=r.replace(/([-_][a-z])/gi,l=>l.toUpperCase().replace(/[-_]/g,""));a[n]=ge(i)}),a},tn=e=>!e||typeof e!="string"||e.length===0||e.length>100||e.trim()!==e||e.includes("/")||e.includes("\\")?!1:/^[\w!.\*'() &$@=;:+,?-]+$/.test(e),Xa=e=>e.split("/").map(encodeURIComponent).join("/"),tr=e=>{if(typeof e=="object"&&e){let a=e;if(typeof a.msg=="string")return a.msg;if(typeof a.message=="string")return a.message;if(typeof a.error_description=="string")return a.error_description;if(typeof a.error=="string")return a.error;if(typeof a.error=="object"&&a.error!==null){let r=a.error;if(typeof r.message=="string")return r.message}}return JSON.stringify(e)},sn=async(e,a,r,i)=>{if(typeof e=="object"&&e&&"json"in e&&typeof e.json=="function"){let n=e,l=parseInt(String(n.status),10);Number.isFinite(l)||(l=500),n.json().then(t=>{let s=t?.statusCode||t?.code||l+"";a(new Ja(tr(t),l,s,i,t?.code))}).catch(()=>{let t=l+"";a(new Ja(n.statusText||`HTTP ${l} error`,l,t,i))})}else a(new en(tr(e),e,i))},kn=(e,a,r,i)=>{let n={method:e,headers:a?.headers||{}};if(e==="GET"||e==="HEAD"||!i)return T(T({},n),r);if(ln(i)){let l=a?.headers||{},t;for(let[s,k]of Object.entries(l))s.toLowerCase()==="content-type"&&(t=k);n.headers=Za(l,"Content-Type",t??"application/json"),n.body=JSON.stringify(i)}else n.body=i;return a?.duplex&&(n.duplex=a.duplex),T(T({},n),r)};async function Ma(e,a,r,i,n,l,t){return new Promise((s,k)=>{e(r,kn(a,i,n,l)).then(d=>{if(!d.ok)throw d;if(i?.noResolveJson)return d;if(t==="vectors"){let m=d.headers.get("content-type");if(d.headers.get("content-length")==="0"||d.status===204||!m||!m.includes("application/json"))return{}}return d.json()}).then(d=>s(d)).catch(d=>sn(d,k,i,t))})}function sr(e="storage"){return{get:async(a,r,i,n)=>Ma(a,"GET",r,i,n,void 0,e),post:async(a,r,i,n,l)=>Ma(a,"POST",r,n,l,i,e),put:async(a,r,i,n,l)=>Ma(a,"PUT",r,n,l,i,e),head:async(a,r,i,n)=>Ma(a,"HEAD",r,T(T({},i),{},{noResolveJson:!0}),n,void 0,e),remove:async(a,r,i,n,l)=>Ma(a,"DELETE",r,n,l,i,e)}}let{get:pa,post:U,put:Qa,head:Wl,remove:va}=sr("storage"),L=sr("vectors");var fa=class{constructor(e,a={},r,i="storage"){this.shouldThrowOnError=!1,this.url=e,this.headers=rn(a),this.fetch=nn(r),this.namespace=i}throwOnError(){return this.shouldThrowOnError=!0,this}setHeader(e,a){return this.headers=Za(this.headers,e,a),this}async handleOperation(e){var a=this;try{return{data:await e(),error:null}}catch(r){if(a.shouldThrowOnError)throw r;if(be(r))return{data:null,error:r};throw r}}};let kr;kr=Symbol.toStringTag;var dn=class{constructor(e,a){this.downloadFn=e,this.shouldThrowOnError=a,this[kr]="StreamDownloadBuilder",this.promise=null}then(e,a){return this.getPromise().then(e,a)}catch(e){return this.getPromise().catch(e)}finally(e){return this.getPromise().finally(e)}getPromise(){return this.promise||=this.execute(),this.promise}async execute(){var e=this;try{return{data:(await e.downloadFn()).body,error:null}}catch(a){if(e.shouldThrowOnError)throw a;if(be(a))return{data:null,error:a};throw a}}};let dr;dr=Symbol.toStringTag;var on=class{constructor(e,a){this.downloadFn=e,this.shouldThrowOnError=a,this[dr]="BlobDownloadBuilder",this.promise=null}asStream(){return new dn(this.downloadFn,this.shouldThrowOnError)}then(e,a){return this.getPromise().then(e,a)}catch(e){return this.getPromise().catch(e)}finally(e){return this.getPromise().finally(e)}getPromise(){return this.promise||=this.execute(),this.promise}async execute(){var e=this;try{return{data:await(await e.downloadFn()).blob(),error:null}}catch(a){if(e.shouldThrowOnError)throw a;if(be(a))return{data:null,error:a};throw a}}};function or(e,a){let r=new URL(e),i=a.pathname.endsWith("/")?a.pathname:`${a.pathname}/`;if(r.origin!==a.origin||!r.pathname.startsWith(i))throw new Ha("Object path escapes the intended bucket endpoint");return r.href}let ze={limit:100,offset:0,sortBy:{column:"name",order:"asc"}},un={cacheControl:"3600",contentType:"text/plain;charset=UTF-8",upsert:!1};function ur(e){let a=Object.fromEntries(Object.entries(e??{}).filter(([,r])=>r!==void 0));return T(T({},un),a)}var mn=class extends fa{constructor(e,a={},r,i){super(e,a,i,"storage"),this.bucketId=r}async uploadOrUpdate(e,a,r,i){var n=this;return n.handleOperation(async()=>{let l,t=ur(i),s=T(T({},n.headers),e==="POST"&&{"x-upsert":String(t.upsert)}),k=t.metadata;if(typeof Blob<"u"&&r instanceof Blob||typeof FormData<"u"&&r instanceof FormData?l=n.prepareUploadFormData(r,t):(l=r,s["cache-control"]=`max-age=${t.cacheControl}`,s["content-type"]=t.contentType,t.contentEncoding&&(s["content-encoding"]=t.contentEncoding),k&&(s["x-metadata"]=n.toBase64(n.encodeMetadata(k))),(typeof ReadableStream<"u"&&l instanceof ReadableStream||l&&typeof l=="object"&&"pipe"in l&&typeof l.pipe=="function")&&!t.duplex&&(t.duplex="half")),i?.headers)for(let[h,c]of Object.entries(i.headers))s=Za(s,h,c);let d=n._removeEmptyFolders(a),m=await(e=="PUT"?Qa:U)(n.fetch,n._getRequestUrl("object",d),l,T({headers:s},t?.duplex?{duplex:t.duplex}:{}));return{path:d,id:m.Id,fullPath:m.Key}})}async upload(e,a,r){return this.uploadOrUpdate("POST",e,a,r)}async uploadToSignedUrl(e,a,r,i){var n=this;let l=n._removeEmptyFolders(e);return n.handleOperation(async()=>{let t=new URL(n._getRequestUrl("object/upload/sign",l));t.searchParams.set("token",a);let s,k=ur(i),d=T(T({},n.headers),{"x-upsert":String(k.upsert)}),m=k.metadata;if(typeof Blob<"u"&&r instanceof Blob||typeof FormData<"u"&&r instanceof FormData?s=n.prepareUploadFormData(r,k):(s=r,d["cache-control"]=`max-age=${k.cacheControl}`,d["content-type"]=k.contentType,k.contentEncoding&&(d["content-encoding"]=k.contentEncoding),m&&(d["x-metadata"]=n.toBase64(n.encodeMetadata(m))),(typeof ReadableStream<"u"&&s instanceof ReadableStream||s&&typeof s=="object"&&"pipe"in s&&typeof s.pipe=="function")&&!k.duplex&&(k.duplex="half")),i?.headers)for(let[h,c]of Object.entries(i.headers))d=Za(d,h,c);return{path:l,fullPath:(await Qa(n.fetch,t.toString(),s,T({headers:d},k?.duplex?{duplex:k.duplex}:{}))).Key}})}async createSignedUploadUrl(e,a){var r=this;return r.handleOperation(async()=>{let i=T({},r.headers);a?.upsert&&(i["x-upsert"]="true");let n=await U(r.fetch,r._getRequestUrl("object/upload/sign",e),{},{headers:i}),l=new URL(r.url+n.url),t=l.searchParams.get("token");if(!t)throw new Ha("No token returned by API");return{signedUrl:l.toString(),path:e,token:t}})}async update(e,a,r){return this.uploadOrUpdate("PUT",e,a,r)}async move(e,a,r){var i=this;return i.handleOperation(async()=>await U(i.fetch,`${i.url}/object/move`,{bucketId:i.bucketId,sourceKey:e,destinationKey:a,destinationBucket:r?.destinationBucket,sourceVersionId:r?.sourceVersionId},{headers:i.headers}))}async copy(e,a,r){var i=this;return i.handleOperation(async()=>{let n=r;return{path:(await U(i.fetch,`${i.url}/object/copy`,{bucketId:i.bucketId,sourceKey:e,destinationKey:a,destinationBucket:r?.destinationBucket,sourceVersionId:r?.sourceVersionId,copyMetadata:typeof n?.copyMetadata=="boolean"?n.copyMetadata:void 0,metadata:n?.copyMetadata===!1?n.metadata:void 0},{headers:i.headers})).Key}})}async createSignedUrl(e,a,r){var i=this;return i.handleOperation(async()=>{let n=typeof r?.transform=="object"&&r.transform!==null&&Object.keys(r.transform).length>0,l=await U(i.fetch,i._getRequestUrl("object/sign",e),T(T({expiresIn:a},n?{transform:r.transform}:{}),r?.versionId==null?{}:{versionId:r.versionId}),{headers:i.headers});return{signedUrl:i._toSignedUrl(l.signedURL,r)}})}async createSignedUrls(e,a,r){var i=this;return i.handleOperation(async()=>(await U(i.fetch,`${i.url}/object/sign/${i.bucketId}`,{expiresIn:a,paths:e},{headers:i.headers})).map(n=>T(T({},n),{},{signedUrl:n.signedURL?i._toSignedUrl(n.signedURL,r):null})))}download(e,a,r){let i=typeof a?.transform=="object"&&a.transform!==null&&Object.keys(a.transform).length>0?"render/image/authenticated":"object",n=new URLSearchParams;a?.transform&&this.applyTransformOptsToQuery(n,a.transform),a?.cacheNonce!=null&&n.set("cacheNonce",String(a.cacheNonce)),a?.versionId!=null&&n.set("versionId",String(a.versionId));let l=n.toString();return new on(()=>pa(this.fetch,this._getRequestUrl(i,e,{queryString:l}),{headers:this.headers,noResolveJson:!0},r),this.shouldThrowOnError)}async info(e,a){var r=this;let i=new URLSearchParams;a?.versionId!=null&&i.set("versionId",String(a.versionId));let n=i.toString();return r.handleOperation(async()=>ge(await pa(r.fetch,r._getRequestUrl("object/info",e,{queryString:n}),{headers:r.headers})))}async exists(e){let{error:a}=await this.info(e);if(!a)return{data:!0,error:null};if(a instanceof Ja&&(a.code==="NoSuchKey"||a.status===404&&a.code===void 0))return{data:!1,error:a};throw a}getPublicUrl(e,a){let r=this._getFinalPath(e),i=new URLSearchParams;a?.download&&i.set("download",a.download===!0?"":a.download),a?.transform&&this.applyTransformOptsToQuery(i,a.transform),a?.cacheNonce!=null&&i.set("cacheNonce",String(a.cacheNonce)),a?.versionId!=null&&i.set("versionId",String(a.versionId));let n=i.toString(),l=typeof a?.transform=="object"&&a.transform!==null&&Object.keys(a.transform).length>0?"render/image":"object";return{data:{publicUrl:encodeURI(`${this.url}/${l}/public/${r}`)+(n?`?${n}`:"")}}}async remove(e){var a=this;return a.handleOperation(async()=>await va(a.fetch,`${a.url}/object/${a.bucketId}`,{prefixes:e},{headers:a.headers}))}async purgeCache(e,a,r){var i=this;return i.handleOperation(async()=>{let n=new URLSearchParams;a?.transformations&&n.set("transformations","true");let l=n.toString();return await va(i.fetch,i._getRequestUrl("cdn",e,{encodePath:!0,queryString:l}),{},{headers:i.headers},r)})}async list(e,a,r){var i=this;return i.handleOperation(async()=>{let n=a?.sortBy?T(T({},ze.sortBy),a.sortBy):ze.sortBy,l=T(T(T({},ze),a),{},{sortBy:n,prefix:e||""});return await U(i.fetch,`${i.url}/object/list/${i.bucketId}`,l,{headers:i.headers},r)})}async listV2(e,a){var r=this;return r.handleOperation(async()=>{let i=T({},e);return await U(r.fetch,`${r.url}/object/list-v2/${r.bucketId}`,i,{headers:r.headers},a)})}prepareUploadFormData(e,a){let r=new FormData,i=[];e instanceof FormData?e.forEach((n,l)=>{typeof n=="string"?r.append(l,n):i.push([l,n])}):i.push(["",e]),r.has("cacheControl")||r.append("cacheControl",a.cacheControl),a.metadata&&!r.has("metadata")&&r.append("metadata",this.encodeMetadata(a.metadata)),a.contentEncoding&&!r.has("contentEncoding")&&r.append("contentEncoding",a.contentEncoding);for(let[n,l]of i)r.append(n,l);return r}encodeMetadata(e){return JSON.stringify(e)}toBase64(e){return typeof Buffer<"u"?Buffer.from(e).toString("base64"):btoa(e)}_getRequestUrl(e,a,{encodePath:r=!1,queryString:i=""}={}){let n=this._getFinalPath(a),l=r?Xa(String(this.bucketId)):this.bucketId,t=`${this.url}/${e}/${r?Xa(n):n}${i?`?${i}`:""}`,s=new URL(`${this.url}/${e}/`),k=or(t,s),d=new URL(`${this.url}/${e}/${l}/`);if(d.pathname.startsWith(s.pathname)){let m=d.pathname.slice(s.pathname.length).split("/")[0];m&&(d.pathname=`${s.pathname}${m}/`)}return or(k,d)}_toSignedUrl(e,a){let r=e.indexOf("?"),i=r===-1?e:e.slice(0,r),n=r===-1?"":e.slice(r+1),l=new URLSearchParams;a?.download&&l.set("download",a.download===!0?"":a.download),a?.cacheNonce!=null&&l.set("cacheNonce",String(a.cacheNonce));let t=[n,l.toString()].filter(Boolean).join("&"),s=encodeURI(`${this.url}${i}`).replace(/%25([0-9A-Fa-f]{2})/g,"%$1");return t?`${s}?${t}`:s}_getFinalPath(e){return`${this.bucketId}/${e.replace(/^\/+/,"")}`}_removeEmptyFolders(e){return e.replace(/^\/|\/$/g,"").replace(/\/+/g,"/")}applyTransformOptsToQuery(e,a){return a.width&&e.set("width",a.width.toString()),a.height&&e.set("height",a.height.toString()),a.resize&&e.set("resize",a.resize),a.format&&e.set("format",a.format),a.quality&&e.set("quality",a.quality.toString()),e}};let Ia={"X-Client-Info":"storage-js/2.121.0"};var yn=class extends fa{constructor(e,a={},r,i){let n=new URL(e);i?.useNewHostname&&/supabase\.(co|in|red)$/.test(n.hostname)&&!n.hostname.includes("storage.supabase.")&&(n.hostname=n.hostname.replace("supabase.","storage.supabase."));let l=n.href.replace(/\/$/,""),t=T(T({},Ia),a);super(l,t,r,"storage")}async listBuckets(e){var a=this;return a.handleOperation(async()=>{let r=a.listBucketOptionsToQueryString(e);return await pa(a.fetch,`${a.url}/bucket${r}`,{headers:a.headers})})}async getBucket(e){var a=this;return a.handleOperation(async()=>await pa(a.fetch,`${a.url}/bucket/${e}`,{headers:a.headers}))}async createBucket(e,a={public:!1}){var r=this;return r.handleOperation(async()=>await U(r.fetch,`${r.url}/bucket`,{id:e,name:e,type:a.type,public:a.public,file_size_limit:a.fileSizeLimit,allowed_mime_types:a.allowedMimeTypes,versioning_status:a.versioningStatus},{headers:r.headers}))}async updateBucket(e,a){var r=this;return r.handleOperation(async()=>await Qa(r.fetch,`${r.url}/bucket/${e}`,{id:e,name:e,public:a.public,file_size_limit:a.fileSizeLimit,allowed_mime_types:a.allowedMimeTypes,versioning_status:a.versioningStatus},{headers:r.headers}))}async emptyBucket(e){var a=this;return a.handleOperation(async()=>await U(a.fetch,`${a.url}/bucket/${e}/empty`,{},{headers:a.headers}))}async deleteBucket(e){var a=this;return a.handleOperation(async()=>await va(a.fetch,`${a.url}/bucket/${e}`,{},{headers:a.headers}))}async getBucketLifecycle(e){var a=this;return a.handleOperation(async()=>await pa(a.fetch,a.bucketLifecycleUrl(e),{headers:a.headers}))}async updateBucketLifecycle(e,a){var r=this;return r.handleOperation(async()=>await Qa(r.fetch,r.bucketLifecycleUrl(e),a,{headers:r.headers}))}async deleteBucketLifecycle(e){var a=this;return a.handleOperation(async()=>await va(a.fetch,a.bucketLifecycleUrl(e),{},{headers:a.headers}))}async purgeBucketCache(e,a,r){var i=this;return i.handleOperation(async()=>{let n=new URLSearchParams;a?.transformations&&n.set("transformations","true");let l=n.toString();return await va(i.fetch,`${i.url}/cdn/${Xa(e)}${l?`?${l}`:""}`,{},{headers:i.headers},r)})}bucketLifecycleUrl(e){return`${this.url}/bucket/${Xa(e)}/lifecycle`}listBucketOptionsToQueryString(e){let a={};return e&&("limit"in e&&(a.limit=String(e.limit)),"offset"in e&&(a.offset=String(e.offset)),e.search&&(a.search=e.search),e.sortColumn&&(a.sortColumn=e.sortColumn),e.sortOrder&&(a.sortOrder=e.sortOrder)),Object.keys(a).length>0?"?"+new URLSearchParams(a).toString():""}},hn=class extends fa{constructor(e,a={},r){let i=e.replace(/\/$/,""),n=T(T({},Ia),a);super(i,n,r,"storage")}async createBucket(e){var a=this;return a.handleOperation(async()=>await U(a.fetch,`${a.url}/bucket`,{name:e},{headers:a.headers}))}async listBuckets(e){var a=this;return a.handleOperation(async()=>{let r=new URLSearchParams;e?.limit!==void 0&&r.set("limit",e.limit.toString()),e?.offset!==void 0&&r.set("offset",e.offset.toString()),e?.sortColumn&&r.set("sortColumn",e.sortColumn),e?.sortOrder&&r.set("sortOrder",e.sortOrder),e?.search&&r.set("search",e.search);let i=r.toString(),n=i?`${a.url}/bucket?${i}`:`${a.url}/bucket`;return await pa(a.fetch,n,{headers:a.headers})})}async deleteBucket(e){var a=this;return a.handleOperation(async()=>await va(a.fetch,`${a.url}/bucket/${e}`,{},{headers:a.headers}))}from(e){var a=this;if(!tn(e))throw new Ha("Invalid bucket name: File, folder, and bucket names must follow AWS object key naming guidelines and should avoid the use of any other characters.");let r=new Zi({baseUrl:this.url,catalogName:e,auth:{type:"custom",getHeaders:async()=>a.headers},fetch:this.fetch}),i=this.shouldThrowOnError;return new Proxy(r,{get(n,l){let t=n[l];return typeof t=="function"?async(...s)=>{try{return{data:await t.apply(n,s),error:null}}catch(k){if(i)throw k;return{data:null,error:k}}}:t}})}},cn=class extends fa{constructor(e,a={},r){let i=e.replace(/\/$/,""),n=T(T({},Ia),{},{"Content-Type":"application/json"},a);super(i,n,r,"vectors")}async createIndex(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/CreateIndex`,e,{headers:a.headers})||{})}async getIndex(e,a){var r=this;return r.handleOperation(async()=>await L.post(r.fetch,`${r.url}/GetIndex`,{vectorBucketName:e,indexName:a},{headers:r.headers}))}async listIndexes(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/ListIndexes`,e,{headers:a.headers}))}async deleteIndex(e,a){var r=this;return r.handleOperation(async()=>await L.post(r.fetch,`${r.url}/DeleteIndex`,{vectorBucketName:e,indexName:a},{headers:r.headers})||{})}},bn=class extends fa{constructor(e,a={},r){let i=e.replace(/\/$/,""),n=T(T({},Ia),{},{"Content-Type":"application/json"},a);super(i,n,r,"vectors")}async putVectors(e){var a=this;if(e.vectors.length<1||e.vectors.length>500)throw Error("Vector batch size must be between 1 and 500 items");return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/PutVectors`,e,{headers:a.headers})||{})}async getVectors(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/GetVectors`,e,{headers:a.headers}))}async listVectors(e){var a=this;if(e.segmentCount!==void 0){if(e.segmentCount<1||e.segmentCount>16)throw Error("segmentCount must be between 1 and 16");if(e.segmentIndex!==void 0&&(e.segmentIndex<0||e.segmentIndex>=e.segmentCount))throw Error(`segmentIndex must be between 0 and ${e.segmentCount-1}`)}return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/ListVectors`,e,{headers:a.headers}))}async queryVectors(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/QueryVectors`,e,{headers:a.headers}))}async deleteVectors(e){var a=this;if(e.keys.length<1||e.keys.length>500)throw Error("Keys batch size must be between 1 and 500 items");return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/DeleteVectors`,e,{headers:a.headers})||{})}},gn=class extends fa{constructor(e,a={},r){let i=e.replace(/\/$/,""),n=T(T({},Ia),{},{"Content-Type":"application/json"},a);super(i,n,r,"vectors")}async createBucket(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/CreateVectorBucket`,{vectorBucketName:e},{headers:a.headers})||{})}async getBucket(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/GetVectorBucket`,{vectorBucketName:e},{headers:a.headers}))}async listBuckets(e={}){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/ListVectorBuckets`,e,{headers:a.headers}))}async deleteBucket(e){var a=this;return a.handleOperation(async()=>await L.post(a.fetch,`${a.url}/DeleteVectorBucket`,{vectorBucketName:e},{headers:a.headers})||{})}},zn=class extends gn{constructor(e,a={}){super(e,a.headers||{},a.fetch)}from(e){return new pn(this.url,this.headers,e,this.fetch)}async createBucket(e){var a=()=>super.createBucket,r=this;return a().call(r,e)}async getBucket(e){var a=()=>super.getBucket,r=this;return a().call(r,e)}async listBuckets(e={}){var a=()=>super.listBuckets,r=this;return a().call(r,e)}async deleteBucket(e){var a=()=>super.deleteBucket,r=this;return a().call(r,e)}},pn=class extends cn{constructor(e,a,r,i){super(e,a,i),this.vectorBucketName=r}async createIndex(e){var a=()=>super.createIndex,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName}))}async listIndexes(e={}){var a=()=>super.listIndexes,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName}))}async getIndex(e){var a=()=>super.getIndex,r=this;return a().call(r,r.vectorBucketName,e)}async deleteIndex(e){var a=()=>super.deleteIndex,r=this;return a().call(r,r.vectorBucketName,e)}index(e){return new vn(this.url,this.headers,this.vectorBucketName,e,this.fetch)}},vn=class extends bn{constructor(e,a,r,i,n){super(e,a,n),this.vectorBucketName=r,this.indexName=i}async putVectors(e){var a=()=>super.putVectors,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async getVectors(e){var a=()=>super.getVectors,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async listVectors(e={}){var a=()=>super.listVectors,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async queryVectors(e){var a=()=>super.queryVectors,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}async deleteVectors(e){var a=()=>super.deleteVectors,r=this;return a().call(r,T(T({},e),{},{vectorBucketName:r.vectorBucketName,indexName:r.indexName}))}},fn=class extends yn{constructor(e,a={},r,i){super(e,a,r,i)}from(e){return new mn(this.url,this.headers,e,this.fetch)}get vectors(){return new zn(this.url+"/vector",{headers:this.headers,fetch:this.fetch})}get analytics(){return new hn(this.url+"/iceberg",this.headers,this.fetch)}};function _a(e){return typeof e=="string"&&e.length>0?e:void 0}function _n(e){return typeof e.EdgeRuntime=="object"&&e.EdgeRuntime!==null?{platform:"edge-runtime",platformVersion:_a(e.SUPABASE_VERSION)}:e.Netlify===void 0?{}:{platform:"netlify-edge"}}function wn(e){let a=e?.match(/\bElectron\/([\w.-]+)/)?.[1];return a?{framework:"electron",frameworkVersion:a}:{}}function mr(e=globalThis){return e.navigator?.userAgent==="Cloudflare-Workers"}function Sn(e=globalThis){let a=_a(e.navigator?.userAgent);if(mr(e))return{platform:"cloudflare-workers"};if(e.Deno!==void 0)return{..._n(e),runtime:"deno",runtimeVersion:_a(e.Deno.version?.deno)};if(e.Bun!==void 0)return{runtime:"bun",runtimeVersion:_a(e.Bun.version)};if(typeof e.EdgeRuntime=="string")return{platform:"vercel-edge-runtime"};if(e.navigator?.product==="ReactNative")return{framework:"react-native"};if(e.document!==void 0||e.WorkerGlobalScope!==void 0)return{platform:"browser",...wn(a)};let r=e.process?.versions,i=_a(r?.electron);return{runtime:"node",runtimeVersion:_a(e.process?.version)?.replace(/^v/,""),...i?{framework:"electron",frameworkVersion:i}:{}}}function An(e){return[["platform",e.platform],["platform-version",e.platformVersion],["runtime",e.runtime],["runtime-version",e.runtimeVersion],["framework",e.framework],["framework-version",e.frameworkVersion]].filter(([,a])=>a).map(([a,r])=>`${a}=${r}`)}let yr="X-Client-Info",Tn={headers:{[yr]:["supabase-js/2.121.0",...An(Sn())].join("; ")}},Bn={schema:"public"},Kn={autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,flowType:"implicit"},En={},Dn={enabled:!1,respectSamplingDecision:!0};function Hn(e){if(!e||typeof e!="string")return null;let a=e.split("-");if(a.length!==4)return null;let[r,i,n,l]=a;if(r.length!==2||i.length!==32||n.length!==16||l.length!==2)return null;let t=/^[0-9a-f]+$/i;return!t.test(r)||!t.test(i)||!t.test(n)||!t.test(l)||i==="00000000000000000000000000000000"||n==="0000000000000000"?null:{version:r,traceId:i,parentId:n,traceFlags:l,isSampled:(parseInt(l,16)&1)==1}}function Mn(e,a){if(!e||!a||a.length===0)return!1;let r;if(e instanceof URL)r=e;else try{r=new URL(e)}catch{return!1}for(let i of a)try{if(typeof i=="string"){if(In(r.hostname,i))return!0}else if(i instanceof RegExp){if(i.test(r.hostname))return!0}else if(typeof i=="function"&&i(r))return!0}catch{continue}return!1}function In(e,a){if(a===e)return!0;if(a.startsWith("*.")){let r=a.slice(2);if(e.endsWith(r)&&(e===r||e.endsWith("."+r)))return!0}return!1}function On(e){let a=[];try{let r=new URL(e);a.push(r.hostname)}catch{}return a.push("*.supabase.co","*.supabase.in"),a.push("localhost","127.0.0.1","[::1]"),a}let Rn=Symbol.for("@supabase/supabase-js.traceContextExtractor");function Cn(){return globalThis[Rn]}let pe=e=>{let a=e??((...r)=>fetch(...r));return mr()?(r,i)=>{let n=new Headers(i?.headers??(r instanceof Request?r.headers:void 0));return n.has("Accept-Encoding")||n.set("Accept-Encoding","gzip"),a(r,{...i,headers:n})}:(...r)=>a(...r)},Pn=()=>Headers,hr=e=>e.startsWith("sb_publishable_")||e.startsWith("sb_secret_"),cr=new Set,jn=e=>{if(!e.startsWith("sb_")||hr(e)||e.startsWith("sb_temp_"))return;let a=e.match(/^sb_[a-zA-Z0-9]+_/)?.[0]??"unknown";cr.has(a)||(cr.add(a),console.warn("@supabase/supabase-js: Unrecognized Supabase API key format. The client will proceed and send this key as-is; if you see authentication errors you may need to upgrade @supabase/supabase-js to a version that recognizes this key type."))},ve=(e,a,r,i,n,l)=>{let t=pe(i),s=Pn(),k=n?.enabled===!0,d=n?.respectSamplingDecision!==!1,m=k?On(a):null,h=!(l?.omitApiKeyAsBearer&&hr(e));return async(c,S)=>{let B=await r(),w=new s(S?.headers);if(w.has("apikey")||w.set("apikey",e),!w.has("Authorization")){let D=B??(h?e:null);D&&w.set("Authorization",`Bearer ${D}`)}if(m){let D=Gn(c,m,d);D&&(D.traceparent&&!w.has("traceparent")&&w.set("traceparent",D.traceparent),D.tracestate&&!w.has("tracestate")&&w.set("tracestate",D.tracestate),D.baggage&&!w.has("baggage")&&w.set("baggage",D.baggage))}return t(c,{...S,headers:w})}},br=!1,gr=!1;function Gn(e,a,r){let i=Cn();if(!i)return br||(br=!0,console.warn("@supabase/supabase-js: tracePropagation is enabled but the tracing runtime is not loaded, so trace headers will not be attached. Add `import '@supabase/supabase-js/tracing'` at your application entry point (requires the OpenTelemetry API package to be installed). The CDN/UMD build does not support trace propagation.")),null;if(!Mn(typeof e=="string"||e instanceof URL?e:e.url,a))return null;let n=i();if(!n||!n.traceparent){if(n?.carrierKeys?.length&&!gr){gr=!0;let l=n.carrierKeys.includes("sentry-trace")?" Sentry detected: set `propagateTraceparent: true` in Sentry.init() to emit it.":" Configure your tracing SDK to emit W3C trace context on outgoing requests.";console.warn(`@supabase/supabase-js: tracePropagation is enabled and a tracing SDK is active, but its propagator wrote [${n.carrierKeys.join(", ")}] and no W3C traceparent header, so trace headers will not be attached.`+l)}return null}if(r){let l=Hn(n.traceparent);if(l&&!l.isSampled)return{traceparent:n.traceparent}}return n}function zr(e){return typeof e=="boolean"?{enabled:e}:e}function Nn(e){return e.endsWith("/")?e:e+"/"}let pr=!1;function Yn(e){pr||typeof e!="object"||!e||!("schema"in e)||e.schema===void 0||(pr=!0,console.warn(`@supabase/supabase-js: The "schema" option must be nested under "db", e.g. createClient(url, key, { db: { schema: 'myschema' } }). A top-level "schema" is ignored and queries go to the default schema.`))}let fe=e=>e.toLowerCase()==="x-client-info",Ln=new Set(["platform","platform-version","platform-architecture","runtime","runtime-version","framework","framework-version","features"]);function $n(e){return e.replace(/[^\x20-\x7e]|[;%]/gu,a=>Array.from(new TextEncoder().encode(a),r=>"%"+r.toString(16).toUpperCase().padStart(2,"0")).join(""))}function xn(e){let a=new Set;for(let r of e.split(";").slice(1)){let i=r.split("=")[0].trim().toLowerCase();i&&a.add(i)}return a}function Un(e,a,r){let i=Object.entries(r);if(i.length===0)return e;let n=Object.keys(a??{}).reverse().find(fe),l=Object.keys(e).reverse().find(fe),t=String((n===void 0?void 0:a?.[n])??(l===void 0?void 0:e[l])??""),s=xn(t);for(let[d,m]of i){if(!/^[A-Za-z0-9_-]+$/.test(d))throw Error(`Invalid global.clientInfo key "${d}": expected only letters, numbers, underscores or hyphens.`);if(Ln.has(d.toLowerCase()))throw Error(`Invalid global.clientInfo key "${d}": this parameter is reserved by the SDK.`);if(s.has(d.toLowerCase()))throw Error(`Invalid global.clientInfo key "${d}": the X-Client-Info header already has this parameter.`);if(typeof m!="string"||m.trim()==="")throw Error(`Invalid global.clientInfo value for "${d}": must be a non-empty string.`);s.add(d.toLowerCase()),t+=`; ${d}=${$n(m.trim())}`}let k={};for(let[d,m]of Object.entries(e))fe(d)||(k[d]=m);return k[yr]=t,k}function Fn(e,a){let{db:r,auth:i,realtime:n,global:l}=e,{db:t,auth:s,realtime:k,global:d}=a,m=zr(e.tracePropagation),h=zr(a.tracePropagation),c={db:{...t,...r},auth:{...s,...i},realtime:{...k,...n},storage:{},global:{...d,...l,headers:Un({...d?.headers??{},...l?.headers??{}},l?.headers,l?.clientInfo??{})},tracePropagation:{enabled:m?.enabled??h?.enabled??!1,respectSamplingDecision:m?.respectSamplingDecision??h?.respectSamplingDecision??!0},accessToken:async()=>""};return e.accessToken?c.accessToken=e.accessToken:delete c.accessToken,c}function Wn(e){let a=e?.trim();if(!a)throw Error("supabaseUrl is required.");if(!a.match(/^https?:\/\//i))throw Error("Invalid supabaseUrl: Must be a valid HTTP or HTTPS URL.");try{return new URL(Nn(a))}catch{throw Error("Invalid supabaseUrl: Provided URL is malformed.")}}let vr="2.121.0",ea=30*1e3,_e=3*ea;2*ea;let qn={"X-Client-Info":`gotrue-js/${vr}`},we="X-Supabase-Api-Version",fr={"2024-01-01":{timestamp:Date.parse("2024-01-01T00:00:00.0Z"),name:"2024-01-01"}},Vn=/^([a-z0-9_-]{4})*($|[a-z0-9_-]{3}$|[a-z0-9_-]{2}$)$/i,ka="sb_flow_id";var wa=class extends Error{constructor(e,a,r){super(e),this.__isAuthError=!0,this.name="AuthError",this.status=a,this.code=r}toJSON(){return{name:this.name,message:this.message,status:this.status,code:this.code}}};function b(e){return typeof e=="object"&&!!e&&"__isAuthError"in e}var _r=class extends wa{constructor(e,a,r){super(e,a,r),this.name="AuthApiError",this.status=a,this.code=r}};function Se(e){return b(e)&&e.name==="AuthApiError"}var $=class extends wa{constructor(e,a){super(e),this.name="AuthUnknownError",this.originalError=a}},F=class extends wa{constructor(e,a,r,i){super(e,r,i),this.name=a,this.status=r}},C=class extends F{constructor(){super("Auth session missing!","AuthSessionMissingError",400,void 0)}};function Oa(e){return b(e)&&e.name==="AuthSessionMissingError"}var da=class extends F{constructor(){super("Auth session or user missing","AuthInvalidTokenResponseError",500,void 0)}},Ra=class extends F{constructor(e){super(e,"AuthInvalidCredentialsError",400,void 0)}},Ca=class extends F{constructor(e,a=null){super(e,"AuthImplicitGrantRedirectError",500,void 0),this.details=null,this.details=a}toJSON(){return Object.assign(Object.assign({},super.toJSON()),{details:this.details})}};function wr(e){return b(e)&&e.name==="AuthImplicitGrantRedirectError"}var Ae=class extends F{constructor(e,a=null){super(e,"AuthPKCEGrantCodeExchangeError",500,void 0),this.details=null,this.details=a}toJSON(){return Object.assign(Object.assign({},super.toJSON()),{details:this.details})}},Sr=class extends F{constructor(){super("PKCE code verifier not found in storage. This can happen if the auth flow was initiated in a different browser or device, or if the storage was cleared. For SSR frameworks (Next.js, SvelteKit, etc.), use @supabase/ssr on both the server and client to store the code verifier in cookies.","AuthPKCECodeVerifierMissingError",400,"pkce_code_verifier_not_found")}};function Jn(e){return b(e)&&e.name==="AuthPKCECodeVerifierMissingError"}var Pa=class extends F{constructor(e,a){super(e,"AuthRetryableFetchError",a,void 0)}};function Sa(e){return b(e)&&e.name==="AuthRetryableFetchError"}var Te=class extends F{constructor(e="Refresh result discarded: session state changed mid-flight (e.g., concurrent signOut)"){super(e,"AuthRefreshDiscardedError",409,void 0)}};function Be(e){return b(e)&&e.name==="AuthRefreshDiscardedError"}var Ke=class extends F{constructor(e,a,r){super(e,"AuthWeakPasswordError",a,"weak_password"),this.reasons=r}toJSON(){return Object.assign(Object.assign({},super.toJSON()),{reasons:this.reasons})}};function Zn(e){return b(e)&&e.name==="AuthWeakPasswordError"}var Aa=class extends F{constructor(e){super(e,"AuthInvalidJwtError",400,"invalid_jwt")}};let ae="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_".split(""),Ar=` 	
\r=`.split(""),Xn=(()=>{let e=Array(128);for(let a=0;a<e.length;a+=1)e[a]=-1;for(let a=0;a<Ar.length;a+=1)e[Ar[a].charCodeAt(0)]=-2;for(let a=0;a<ae.length;a+=1)e[ae[a].charCodeAt(0)]=a;return e})();function Tr(e,a,r){if(e!==null)for(a.queue=a.queue<<8|e,a.queuedBits+=8;a.queuedBits>=6;)r(ae[a.queue>>a.queuedBits-6&63]),a.queuedBits-=6;else if(a.queuedBits>0)for(a.queue<<=6-a.queuedBits,a.queuedBits=6;a.queuedBits>=6;)r(ae[a.queue>>a.queuedBits-6&63]),a.queuedBits-=6}function Br(e,a,r){let i=Xn[e];if(i>-1)for(a.queue=a.queue<<6|i,a.queuedBits+=6;a.queuedBits>=8;)r(a.queue>>a.queuedBits-8&255),a.queuedBits-=8;else{if(i===-2)return;throw Error(`Invalid Base64-URL character "${String.fromCharCode(e)}"`)}}function Kr(e){let a=[],r=t=>{a.push(String.fromCodePoint(t))},i={utf8seq:0,codepoint:0},n={queue:0,queuedBits:0},l=t=>{el(t,i,r)};for(let t=0;t<e.length;t+=1)Br(e.charCodeAt(t),n,l);return a.join("")}function Qn(e,a){if(e<=127){a(e);return}else if(e<=2047){a(192|e>>6),a(128|e&63);return}else if(e<=65535){a(224|e>>12),a(128|e>>6&63),a(128|e&63);return}else if(e<=1114111){a(240|e>>18),a(128|e>>12&63),a(128|e>>6&63),a(128|e&63);return}throw Error(`Unrecognized Unicode codepoint: ${e.toString(16)}`)}function al(e,a){for(let r=0;r<e.length;r+=1){let i=e.charCodeAt(r);if(i>55295&&i<=56319){let n=(i-55296)*1024&65535;i=(e.charCodeAt(r+1)-56320&65535|n)+65536,r+=1}Qn(i,a)}}function el(e,a,r){if(a.utf8seq===0){if(e<=127){r(e);return}for(let i=1;i<6;i+=1)if(!(e>>7-i&1)){a.utf8seq=i;break}if(a.utf8seq===2)a.codepoint=e&31;else if(a.utf8seq===3)a.codepoint=e&15;else if(a.utf8seq===4)a.codepoint=e&7;else throw Error("Invalid UTF-8 sequence");--a.utf8seq}else if(a.utf8seq>0){if(e<=127)throw Error("Invalid UTF-8 sequence");a.codepoint=a.codepoint<<6|e&63,--a.utf8seq,a.utf8seq===0&&r(a.codepoint)}}function Ta(e){let a=[],r={queue:0,queuedBits:0},i=n=>{a.push(n)};for(let n=0;n<e.length;n+=1)Br(e.charCodeAt(n),r,i);return new Uint8Array(a)}function rl(e){let a=[];return al(e,r=>a.push(r)),new Uint8Array(a)}function oa(e){let a=[],r={queue:0,queuedBits:0},i=n=>{a.push(n)};return e.forEach(n=>Tr(n,r,i)),Tr(null,r,i),a.join("")}function Er(e){return Math.round(Date.now()/1e3)+e}function il(){return Symbol("auth-callback")}let P=()=>typeof window<"u"&&typeof document<"u",ua={tested:!1,writable:!1},Dr=()=>{if(!P())return!1;try{if(typeof globalThis.localStorage!="object")return!1}catch{return!1}if(ua.tested)return ua.writable;let e=`lswt-${Math.random()}${Math.random()}`;try{globalThis.localStorage.setItem(e,e),globalThis.localStorage.removeItem(e),ua.tested=!0,ua.writable=!0}catch{ua.tested=!0,ua.writable=!1}return ua.writable};function Hr(e){let a={},r=new URL(e);if(r.hash&&r.hash[0]==="#")try{new URLSearchParams(r.hash.substring(1)).forEach((i,n)=>{a[n]=i})}catch{}return r.searchParams.forEach((i,n)=>{a[n]=i}),a}let Mr=e=>e?(...a)=>e(...a):(...a)=>fetch(...a),nl=e=>typeof e=="object"&&!!e&&"status"in e&&"ok"in e&&"json"in e&&typeof e.json=="function",ra=async(e,a,r)=>{await e.setItem(a,JSON.stringify(r))},j=async(e,a)=>{let r=await e.getItem(a);if(!r)return null;try{return JSON.parse(r)}catch{return null}},N=async(e,a)=>{await e.removeItem(a)};var Ir=class ii{constructor(){this.promise=new ii.promiseConstructor((a,r)=>{this.resolve=a,this.reject=r})}};Ir.promiseConstructor=Promise;function ee(e){let a=e.split(".");if(a.length!==3)throw new Aa("Invalid JWT structure");for(let n=0;n<a.length;n++)if(!Vn.test(a[n]))throw new Aa("JWT not in base64url format");let r,i;try{r=JSON.parse(Kr(a[0])),i=JSON.parse(Kr(a[1]))}catch{throw new Aa("JWT header or payload is not valid JSON")}return{header:r,payload:i,signature:Ta(a[2]),raw:{header:a[0],payload:a[1]}}}async function ll(e){return await new Promise(a=>{setTimeout(()=>a(null),e)})}function tl(e,a){return new Promise((r,i)=>{(async()=>{for(let n=0;n<1/0;n++)try{let l=await e(n);if(!a(n,null,l)){r(l);return}}catch(l){if(!a(n,l)){i(l);return}}})()})}function Or(e){return("0"+e.toString(16)).substr(-2)}function sl(){let e=new Uint32Array(56);if(typeof crypto>"u"){let a="";for(let r=0;r<56;r++)a+="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~".charAt(Math.floor(Math.random()*66));return a}return crypto.getRandomValues(e),Array.from(e,Or).join("")}async function kl(e){let a=new TextEncoder().encode(e),r=await crypto.subtle.digest("SHA-256",a),i=new Uint8Array(r);return Array.from(i).map(n=>String.fromCharCode(n)).join("")}async function dl(e){if(!(typeof crypto<"u"&&crypto.subtle!==void 0&&typeof TextEncoder<"u"))return console.warn("WebCrypto API is not supported. Code challenge method will default to use plain instead of sha256."),e;let a=await kl(e);return btoa(a).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}let ol=/^[a-zA-Z0-9_-]{8,64}$/;function re(e){return typeof e=="string"&&ol.test(e)?e:null}function ul(){if(typeof crypto<"u"&&typeof crypto.getRandomValues=="function"){let a=new Uint8Array(16);return crypto.getRandomValues(a),Array.from(a,Or).join("")}let e="";for(let a=0;a<32;a++)e+=Math.floor(Math.random()*16).toString(16);return e}let Ba=(e,a)=>`${e}-flow-${a}-code-verifier`,ja=e=>`${e}-flows-code-verifier`;async function Ee(e,a){let r=await j(e,ja(a));return Array.isArray(r)?r.filter(i=>re(i)!==null):[]}async function ml(e,a,r,i,n){await ra(e,Ba(a,r),i);let l=(await Ee(e,a)).filter(t=>t!==r);for(l.push(r);l.length>5;){let t=l.shift();await N(e,Ba(a,t)),n?.(t)}await ra(e,ja(a),l),await ra(e,`${a}-code-verifier`,i)}async function yl(e,a,r){if(r){let n=await j(e,Ba(a,r));return{verifier:typeof n=="string"?n:null,flowId:r}}let i=await j(e,`${a}-code-verifier`);return{verifier:typeof i=="string"?i:null,flowId:null}}async function W(e,a,r){let i=`${a}-code-verifier`;if(!r){await N(e,i);return}let n=Ba(a,r),l=await j(e,n);await N(e,n);let t=await Ee(e,a),s=t.filter(k=>k!==r);s.length!==t.length&&(s.length>0?await ra(e,ja(a),s):await N(e,ja(a))),l!=null&&l===await j(e,i)&&await N(e,i)}async function hl(e,a){let r=await Ee(e,a);for(let i of r)await N(e,Ba(a,i));await N(e,ja(a)),await N(e,`${a}-code-verifier`)}function cl(e,a){let r=e.indexOf("#"),i=r===-1?e:e.slice(0,r),n=r===-1?"":e.slice(r),l=i.indexOf("?");if(l!==-1){let s=i.slice(0,l),k=i.slice(l+1).split("&").filter(d=>d!==""&&d!==ka&&!d.startsWith(`${ka}=`));i=k.length>0?`${s}?${k.join("&")}`:s}let t=i.includes("?")?"&":"?";return`${i}${t}${ka}=${encodeURIComponent(a)}${n}`}async function bl(e,a,r=!1,i){let n=sl(),l=n;r&&(l+="/recovery");let t=ul();await ml(e,a,t,l,i);let s=await dl(n);return[s,n===s?"plain":"s256",t]}let gl=/^2[0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|1[0-9]|2[0-9]|3[0-1])$/i;function zl(e){let a=e.headers.get(we);if(!a||!a.match(gl))return null;try{return new Date(`${a}T00:00:00.0Z`)}catch{return null}}function pl(e){if(!e)throw Error("Missing exp claim");if(e<=Math.floor(Date.now()/1e3))throw Error("JWT has expired")}function vl(e){switch(e){case"RS256":return{name:"RSASSA-PKCS1-v1_5",hash:{name:"SHA-256"}};case"ES256":return{name:"ECDSA",namedCurve:"P-256",hash:{name:"SHA-256"}};case"ES384":return{name:"ECDSA",namedCurve:"P-384",hash:{name:"SHA-384"}};case"ES512":return{name:"ECDSA",namedCurve:"P-521",hash:{name:"SHA-512"}};default:throw Error("Invalid alg claim")}}let fl=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;function ia(e){if(!fl.test(e))throw Error("@supabase/auth-js: Expected parameter to be UUID but is not")}function Ga(e){if(!e.recoveryCodes)throw Error("@supabase/auth-js: the MFA recovery codes API is experimental and disabled by default. Enable it by passing `auth: { experimental: { recoveryCodes: true } }` to createClient (or to the GoTrueClient constructor).")}function De(){return new Proxy({},{get:(e,a)=>{if(a==="__isUserNotAvailableProxy")return!0;if(typeof a=="symbol"){let r=a.toString();if(r==="Symbol(Symbol.toPrimitive)"||r==="Symbol(Symbol.toStringTag)"||r==="Symbol(util.inspect.custom)")return}throw Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Accessing the "${a}" property of the session object is not supported. Please use getUser() instead.`)},set:(e,a)=>{throw Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Setting the "${a}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`)},deleteProperty:(e,a)=>{throw Error(`@supabase/auth-js: client was created with userStorage option and there was no user stored in the user storage. Deleting the "${a}" property of the session object is not supported. Please use getUser() to fetch a user object you can manipulate.`)}})}function _l(e,a){return new Proxy(e,{get:(r,i,n)=>{if(i==="__isInsecureUserWarningProxy")return!0;if(typeof i=="symbol"){let l=i.toString();if(l==="Symbol(Symbol.toPrimitive)"||l==="Symbol(Symbol.toStringTag)"||l==="Symbol(util.inspect.custom)"||l==="Symbol(nodejs.util.inspect.custom)")return Reflect.get(r,i,n)}return!a.value&&typeof i=="string"&&(console.warn("Using the user object as returned from supabase.auth.getSession() or from some supabase.auth.onAuthStateChange() events could be insecure! This value comes directly from the storage medium (usually cookies on the server) and may not be authentic. Use supabase.auth.getUser() instead which authenticates the data by contacting the Supabase Auth server."),a.value=!0),Reflect.get(r,i,n)}})}function Rr(e){return JSON.parse(JSON.stringify(e))}let ma=e=>{if(typeof e=="object"&&e){let a=e;if(typeof a.msg=="string")return a.msg;if(typeof a.message=="string")return a.message;if(typeof a.error_description=="string")return a.error_description;if(typeof a.error=="string")return a.error}return JSON.stringify(e)},Cr=[500,501,502,503,504,520,521,522,523,524,525,526,527,528,529,530];async function Pr(e){if(!nl(e))throw new Pa(ma(e),0);let a;try{a=await e.json()}catch(n){throw Cr.includes(e.status)?new Pa(e.statusText||`HTTP ${e.status}`,e.status):new $(ma(n),n)}if(Cr.includes(e.status))throw new Pa(ma(a),e.status);let r,i=zl(e);if(i&&i.getTime()>=fr["2024-01-01"].timestamp&&typeof a=="object"&&a&&typeof a.code=="string"?r=a.code:typeof a=="object"&&a&&typeof a.error_code=="string"&&(r=a.error_code),r){if(r==="weak_password")throw new Ke(ma(a),e.status,a.weak_password?.reasons||[]);if(r==="session_not_found")throw new C}else if(typeof a=="object"&&a&&typeof a.weak_password=="object"&&a.weak_password&&Array.isArray(a.weak_password.reasons)&&a.weak_password.reasons.length&&a.weak_password.reasons.reduce((n,l)=>n&&typeof l=="string",!0))throw new Ke(ma(a),e.status,a.weak_password.reasons);throw new _r(ma(a),e.status||500,r)}let wl=(e,a,r,i)=>{let n={method:e,headers:a?.headers||{}};return e==="GET"?n:(n.headers=Object.assign({"Content-Type":"application/json;charset=UTF-8"},a?.headers),n.body=JSON.stringify(i),Object.assign(Object.assign({},n),r))};async function f(e,a,r,i){let n=Object.assign({},i?.headers);n[we]||(n[we]=fr["2024-01-01"].name),i?.jwt&&(n.Authorization=`Bearer ${i.jwt}`);let l=i?.query??{};i?.redirectTo&&(l.redirect_to=i.redirectTo);let t=await Sl(e,a,r+(Object.keys(l).length?"?"+new URLSearchParams(l).toString():""),{headers:n,noResolveJson:i?.noResolveJson},{},i?.body);return i?.xform?i?.xform(t):{data:Object.assign({},t),error:null}}async function Sl(e,a,r,i,n,l){let t=wl(a,i,n,l),s;try{s=await e(r,Object.assign({},t))}catch(k){throw new Pa(ma(k),0)}if(s.ok||await Pr(s),i?.noResolveJson)return s;try{return await s.json()}catch(k){await Pr(k)}}function x(e){let a=null;Bl(e)&&(a=Object.assign({},e),e.expires_at||(a.expires_at=Er(e.expires_in)));let r=e.user??(typeof e?.id=="string"?e:null);return{data:{session:a,user:r},error:null}}function jr(e){let a=x(e);return!a.error&&e.weak_password&&typeof e.weak_password=="object"&&Array.isArray(e.weak_password.reasons)&&e.weak_password.reasons.length&&e.weak_password.message&&typeof e.weak_password.message=="string"&&e.weak_password.reasons.reduce((r,i)=>r&&typeof i=="string",!0)&&(a.data.weak_password=e.weak_password),a}function ya(e){return{data:{user:e.user??e},error:null}}function Al(e){return{data:e,error:null}}function Tl(e){let{action_link:a,email_otp:r,hashed_token:i,redirect_to:n,verification_type:l}=e,t=p(e,["action_link","email_otp","hashed_token","redirect_to","verification_type"]);return{data:{properties:{action_link:a,email_otp:r,hashed_token:i,redirect_to:n,verification_type:l},user:Object.assign({},t)},error:null}}function Gr(e){return e}function Bl(e){return!!e.access_token&&!!e.refresh_token&&!!e.expires_in}let ie=["global","local","others"];var He=class{constructor({url:e="",headers:a={},fetch:r,experimental:i}){this.url=e,this.headers=a,this.fetch=Mr(r),this.experimental=i??{},this.mfa={listFactors:this._listFactors.bind(this),deleteFactor:this._deleteFactor.bind(this)},this.oauth={listClients:this._listOAuthClients.bind(this),createClient:this._createOAuthClient.bind(this),getClient:this._getOAuthClient.bind(this),updateClient:this._updateOAuthClient.bind(this),deleteClient:this._deleteOAuthClient.bind(this),regenerateClientSecret:this._regenerateOAuthClientSecret.bind(this)},this.customProviders={listProviders:this._listCustomProviders.bind(this),createProvider:this._createCustomProvider.bind(this),getProvider:this._getCustomProvider.bind(this),updateProvider:this._updateCustomProvider.bind(this),deleteProvider:this._deleteCustomProvider.bind(this)},this.passkey={listPasskeys:this._adminListPasskeys.bind(this),deletePasskey:this._adminDeletePasskey.bind(this)}}async signOut(e,a=ie[0]){if(ie.indexOf(a)<0)throw Error(`@supabase/auth-js: Parameter scope must be one of ${ie.join(", ")}`);try{return await f(this.fetch,"POST",`${this.url}/logout?scope=${a}`,{headers:this.headers,jwt:e,noResolveJson:!0}),{data:null,error:null}}catch(r){if(b(r))return{data:null,error:r};throw r}}async inviteUserByEmail(e,a={}){try{return await f(this.fetch,"POST",`${this.url}/invite`,{body:{email:e,data:a.data},headers:this.headers,redirectTo:a.redirectTo,xform:ya})}catch(r){if(b(r))return{data:{user:null},error:r};throw r}}async generateLink(e){try{let{options:a}=e,r=p(e,["options"]),i=Object.assign(Object.assign({},r),a);return"newEmail"in r&&(i.new_email=r?.newEmail,delete i.newEmail),await f(this.fetch,"POST",`${this.url}/admin/generate_link`,{body:i,headers:this.headers,xform:Tl,redirectTo:a?.redirectTo})}catch(a){if(b(a))return{data:{properties:null,user:null},error:a};throw a}}async createUser(e){try{return await f(this.fetch,"POST",`${this.url}/admin/users`,{body:e,headers:this.headers,xform:ya})}catch(a){if(b(a))return{data:{user:null},error:a};throw a}}async listUsers(e){try{let a={nextPage:null,lastPage:0,total:0},r=await f(this.fetch,"GET",`${this.url}/admin/users`,{headers:this.headers,noResolveJson:!0,query:{page:e?.page?.toString()??"",per_page:e?.perPage?.toString()??""},xform:Gr});if(r.error)throw r.error;let i=await r.json(),n=r.headers.get("x-total-count")??0,l=r.headers.get("link")?.split(",")??[];return l.length>0&&(l.forEach(t=>{let s=parseInt(t.split(";")[0].split("=")[1].substring(0,1)),k=JSON.parse(t.split(";")[1].split("=")[1]);a[`${k}Page`]=s}),a.total=parseInt(n)),{data:Object.assign(Object.assign({},i),a),error:null}}catch(a){if(b(a))return{data:{users:[]},error:a};throw a}}async getUserById(e){ia(e);try{return await f(this.fetch,"GET",`${this.url}/admin/users/${e}`,{headers:this.headers,xform:ya})}catch(a){if(b(a))return{data:{user:null},error:a};throw a}}async updateUserById(e,a){ia(e);try{return await f(this.fetch,"PUT",`${this.url}/admin/users/${e}`,{body:a,headers:this.headers,xform:ya})}catch(r){if(b(r))return{data:{user:null},error:r};throw r}}async deleteUser(e,a=!1){ia(e);try{let{data:r,error:i}=await this.getUserById(e);return i?{data:{user:null},error:i}:(await f(this.fetch,"DELETE",`${this.url}/admin/users/${e}`,{headers:this.headers,body:{should_soft_delete:a},noResolveJson:!0}),{data:r,error:null})}catch(r){if(b(r))return{data:{user:null},error:r};throw r}}async _listFactors(e){ia(e.userId);try{let{data:a,error:r}=await f(this.fetch,"GET",`${this.url}/admin/users/${e.userId}/factors`,{headers:this.headers,xform:i=>({data:{factors:i},error:null})});return{data:a,error:r}}catch(a){if(b(a))return{data:null,error:a};throw a}}async _deleteFactor(e){ia(e.userId),ia(e.id);try{return{data:await f(this.fetch,"DELETE",`${this.url}/admin/users/${e.userId}/factors/${e.id}`,{headers:this.headers}),error:null}}catch(a){if(b(a))return{data:null,error:a};throw a}}async _listOAuthClients(e){try{let a={nextPage:null,lastPage:0,total:0},r=await f(this.fetch,"GET",`${this.url}/admin/oauth/clients`,{headers:this.headers,noResolveJson:!0,query:{page:e?.page?.toString()??"",per_page:e?.perPage?.toString()??""},xform:Gr});if(r.error)throw r.error;let i=await r.json(),n=r.headers.get("x-total-count")??0,l=r.headers.get("link")?.split(",")??[];return l.length>0&&(l.forEach(t=>{let s=parseInt(t.split(";")[0].split("=")[1].substring(0,1)),k=JSON.parse(t.split(";")[1].split("=")[1]);a[`${k}Page`]=s}),a.total=parseInt(n)),{data:Object.assign(Object.assign({},i),a),error:null}}catch(a){if(b(a))return{data:{clients:[]},error:a};throw a}}async _createOAuthClient(e){try{return await f(this.fetch,"POST",`${this.url}/admin/oauth/clients`,{body:e,headers:this.headers,xform:a=>({data:a,error:null})})}catch(a){if(b(a))return{data:null,error:a};throw a}}async _getOAuthClient(e){try{return await f(this.fetch,"GET",`${this.url}/admin/oauth/clients/${e}`,{headers:this.headers,xform:a=>({data:a,error:null})})}catch(a){if(b(a))return{data:null,error:a};throw a}}async _updateOAuthClient(e,a){try{return await f(this.fetch,"PUT",`${this.url}/admin/oauth/clients/${e}`,{body:a,headers:this.headers,xform:r=>({data:r,error:null})})}catch(r){if(b(r))return{data:null,error:r};throw r}}async _deleteOAuthClient(e){try{return await f(this.fetch,"DELETE",`${this.url}/admin/oauth/clients/${e}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(a){if(b(a))return{data:null,error:a};throw a}}async _regenerateOAuthClientSecret(e){try{return await f(this.fetch,"POST",`${this.url}/admin/oauth/clients/${e}/regenerate_secret`,{headers:this.headers,xform:a=>({data:a,error:null})})}catch(a){if(b(a))return{data:null,error:a};throw a}}async _listCustomProviders(e){try{let a={};return e?.type&&(a.type=e.type),await f(this.fetch,"GET",`${this.url}/admin/custom-providers`,{headers:this.headers,query:a,xform:r=>({data:{providers:r?.providers??[]},error:null})})}catch(a){if(b(a))return{data:{providers:[]},error:a};throw a}}async _createCustomProvider(e){try{return await f(this.fetch,"POST",`${this.url}/admin/custom-providers`,{body:e,headers:this.headers,xform:a=>({data:a,error:null})})}catch(a){if(b(a))return{data:null,error:a};throw a}}async _getCustomProvider(e){try{return await f(this.fetch,"GET",`${this.url}/admin/custom-providers/${e}`,{headers:this.headers,xform:a=>({data:a,error:null})})}catch(a){if(b(a))return{data:null,error:a};throw a}}async _updateCustomProvider(e,a){try{return await f(this.fetch,"PUT",`${this.url}/admin/custom-providers/${e}`,{body:a,headers:this.headers,xform:r=>({data:r,error:null})})}catch(r){if(b(r))return{data:null,error:r};throw r}}async _deleteCustomProvider(e){try{return await f(this.fetch,"DELETE",`${this.url}/admin/custom-providers/${e}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(a){if(b(a))return{data:null,error:a};throw a}}async _adminListPasskeys(e){ia(e.userId);try{return await f(this.fetch,"GET",`${this.url}/admin/users/${e.userId}/passkeys`,{headers:this.headers,xform:a=>({data:a,error:null})})}catch(a){if(b(a))return{data:null,error:a};throw a}}async _adminDeletePasskey(e){ia(e.userId),ia(e.passkeyId);try{return await f(this.fetch,"DELETE",`${this.url}/admin/users/${e.userId}/passkeys/${e.passkeyId}`,{headers:this.headers,noResolveJson:!0}),{data:null,error:null}}catch(a){if(b(a))return{data:null,error:a};throw a}}};function Nr(e={}){return{getItem:a=>e[a]||null,setItem:(a,r)=>{e[a]=r},removeItem:a=>{delete e[a]}}}let q={debug:!!(globalThis&&Dr()&&globalThis.localStorage&&globalThis.localStorage.getItem("supabase.gotrue-js.locks.debug")==="true")};var Na=class extends Error{constructor(e){super(e),this.isAcquireTimeout=!0}},Me=class extends Na{},Kl=class extends Na{};async function El(e,a,r){q.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire lock",e,a);let i=new globalThis.AbortController,n;a>0&&(n=setTimeout(()=>{i.abort(),q.debug&&console.log("@supabase/gotrue-js: navigatorLock acquire timed out",e)},a)),await Promise.resolve();try{return await globalThis.navigator.locks.request(e,a===0?{mode:"exclusive",ifAvailable:!0}:{mode:"exclusive",signal:i.signal},async l=>{if(l){clearTimeout(n),q.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquired",e,l.name);try{return await r()}finally{q.debug&&console.log("@supabase/gotrue-js: navigatorLock: released",e,l.name)}}else{if(a===0)throw q.debug&&console.log("@supabase/gotrue-js: navigatorLock: not immediately available",e),new Me(`Acquiring an exclusive Navigator LockManager lock "${e}" immediately failed`);if(q.debug)try{let t=await globalThis.navigator.locks.query();console.log("@supabase/gotrue-js: Navigator LockManager state",JSON.stringify(t,null,"  "))}catch(t){console.warn("@supabase/gotrue-js: Error when querying Navigator LockManager state",t)}return console.warn("@supabase/gotrue-js: Navigator LockManager returned a null lock when using #request without ifAvailable set to true, it appears this browser is not following the LockManager spec https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request"),clearTimeout(n),await r()}})}catch(l){if(clearTimeout(n),typeof l=="object"&&l&&"name"in l&&l.name==="AbortError"){if(i.signal.aborted)return q.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire timeout, recovering by stealing lock",e),console.warn(`@supabase/gotrue-js: Lock "${e}" was not released within ${a}ms. This may indicate an orphaned lock from a component unmount (e.g., React Strict Mode). Forcefully acquiring the lock to recover.`),await Promise.resolve().then(()=>globalThis.navigator.locks.request(e,{mode:"exclusive",steal:!0},async t=>{if(t){q.debug&&console.log("@supabase/gotrue-js: navigatorLock: recovered (stolen)",e,t.name);try{return await r()}finally{q.debug&&console.log("@supabase/gotrue-js: navigatorLock: released (stolen)",e,t.name)}}else return console.warn("@supabase/gotrue-js: Navigator LockManager returned null lock even with steal: true"),await r()}));throw q.debug&&console.log("@supabase/gotrue-js: navigatorLock: lock was stolen by another request",e),new Me(`Lock "${e}" was released because another request stole it`)}throw l}}let Yr={};async function Dl(e,a,r){let i=Yr[e]??Promise.resolve(),n=(async()=>{try{return await i,null}catch{return null}})(),l=(async()=>{let t=null;try{let s=a>=0?new Promise((k,d)=>{t=setTimeout(()=>{console.warn(`@supabase/gotrue-js: Lock "${e}" acquisition timed out after ${a}ms. This may be caused by another operation holding the lock. Consider increasing lockAcquireTimeout or checking for stuck operations.`),d(new Kl(`Acquiring process lock with name "${e}" timed out`))},a)}):null;await Promise.race([n,s].filter(k=>k)),t!==null&&clearTimeout(t)}catch(s){if(t!==null&&clearTimeout(t),s instanceof Na)throw s}return await r()})();return Yr[e]=(async()=>{try{return await l}catch(t){if(t instanceof Na){try{await i}catch{}return null}throw t}})(),await l}function Hl(){if(typeof globalThis!="object")try{Object.defineProperty(Object.prototype,"__magic__",{get:function(){return this},configurable:!0}),__magic__.globalThis=__magic__,delete Object.prototype.__magic__}catch{typeof self<"u"&&(self.globalThis=self)}}function Lr(e){if(!/^0x[a-fA-F0-9]{40}$/.test(e))throw Error(`@supabase/auth-js: Address "${e}" is invalid.`);return e.toLowerCase()}function Ml(e){return parseInt(e,16)}function Il(e){let a=new TextEncoder().encode(e);return"0x"+Array.from(a,r=>r.toString(16).padStart(2,"0")).join("")}function Ol(e){let{chainId:a,domain:r,expirationTime:i,issuedAt:n=new Date,nonce:l,notBefore:t,requestId:s,resources:k,scheme:d,uri:m,version:h}=e;if(!Number.isInteger(a))throw Error(`@supabase/auth-js: Invalid SIWE message field "chainId". Chain ID must be a EIP-155 chain ID. Provided value: ${a}`);if(!r)throw Error('@supabase/auth-js: Invalid SIWE message field "domain". Domain must be provided.');if(l&&l.length<8)throw Error(`@supabase/auth-js: Invalid SIWE message field "nonce". Nonce must be at least 8 characters. Provided value: ${l}`);if(!m)throw Error('@supabase/auth-js: Invalid SIWE message field "uri". URI must be provided.');if(h!=="1")throw Error(`@supabase/auth-js: Invalid SIWE message field "version". Version must be '1'. Provided value: ${h}`);if(e.statement?.includes(`
`))throw Error(`@supabase/auth-js: Invalid SIWE message field "statement". Statement must not include '\\n'. Provided value: ${e.statement}`);let c=Lr(e.address),S=`${d?`${d}://${r}`:r} wants you to sign in with your Ethereum account:
${c}

${e.statement?`${e.statement}
`:""}`,B=`URI: ${m}
Version: ${h}
Chain ID: ${a}${l?`
Nonce: ${l}`:""}
Issued At: ${n.toISOString()}`;if(i&&(B+=`
Expiration Time: ${i.toISOString()}`),t&&(B+=`
Not Before: ${t.toISOString()}`),s&&(B+=`
Request ID: ${s}`),k){let w=`
Resources:`;for(let D of k){if(!D||typeof D!="string")throw Error(`@supabase/auth-js: Invalid SIWE message field "resources". Every resource must be a valid string. Provided value: ${D}`);w+=`
- ${D}`}B+=w}return`${S}
${B}`}var R=class extends Error{constructor({message:e,code:a,cause:r,name:i}){super(e,{cause:r}),this.__isWebAuthnError=!0,this.name=i??(r instanceof Error?r.name:void 0)??"Unknown Error",this.code=a}toJSON(){return{name:this.name,message:this.message,code:this.code}}},ne=class extends R{constructor(e,a){super({code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:a,message:e}),this.name="WebAuthnUnknownError",this.originalError=a}};function Rl({error:e,options:a}){let{publicKey:r}=a;if(!r)throw Error("options was missing required publicKey property");if(e.name==="AbortError"){if(a.signal instanceof AbortSignal)return new R({message:"Registration ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:e})}else if(e.name==="ConstraintError"){if(r.authenticatorSelection?.requireResidentKey===!0)return new R({message:"Discoverable credentials were required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_DISCOVERABLE_CREDENTIAL_SUPPORT",cause:e});if(a.mediation==="conditional"&&r.authenticatorSelection?.userVerification==="required")return new R({message:"User verification was required during automatic registration but it could not be performed",code:"ERROR_AUTO_REGISTER_USER_VERIFICATION_FAILURE",cause:e});if(r.authenticatorSelection?.userVerification==="required")return new R({message:"User verification was required but no available authenticator supported it",code:"ERROR_AUTHENTICATOR_MISSING_USER_VERIFICATION_SUPPORT",cause:e})}else{if(e.name==="InvalidStateError")return new R({message:"The authenticator was previously registered",code:"ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED",cause:e});if(e.name==="NotAllowedError")return new R({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e});if(e.name==="NotSupportedError")return r.pubKeyCredParams.filter(i=>i.type==="public-key").length===0?new R({message:'No entry in pubKeyCredParams was of type "public-key"',code:"ERROR_MALFORMED_PUBKEYCREDPARAMS",cause:e}):new R({message:"No available authenticator supported any of the specified pubKeyCredParams algorithms",code:"ERROR_AUTHENTICATOR_NO_SUPPORTED_PUBKEYCREDPARAMS_ALG",cause:e});if(e.name==="SecurityError"){let i=window.location.hostname;if(Wr(i)){if(r.rp.id!==i)return new R({message:`The RP ID "${r.rp.id}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:e})}else return new R({message:`${window.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e})}else if(e.name==="TypeError"){if(r.user.id.byteLength<1||r.user.id.byteLength>64)return new R({message:"User ID was not between 1 and 64 characters",code:"ERROR_INVALID_USER_ID_LENGTH",cause:e})}else if(e.name==="UnknownError")return new R({message:"The authenticator was unable to process the specified options, or could not create a new credential",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:e})}return new R({message:"a Non-Webauthn related error has occurred",code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e})}function Cl({error:e,options:a}){let{publicKey:r}=a;if(!r)throw Error("options was missing required publicKey property");if(e.name==="AbortError"){if(a.signal instanceof AbortSignal)return new R({message:"Authentication ceremony was sent an abort signal",code:"ERROR_CEREMONY_ABORTED",cause:e})}else{if(e.name==="NotAllowedError")return new R({message:e.message,code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e});if(e.name==="SecurityError"){let i=window.location.hostname;if(Wr(i)){if(r.rpId!==i)return new R({message:`The RP ID "${r.rpId}" is invalid for this domain`,code:"ERROR_INVALID_RP_ID",cause:e})}else return new R({message:`${window.location.hostname} is an invalid domain`,code:"ERROR_INVALID_DOMAIN",cause:e})}else if(e.name==="UnknownError")return new R({message:"The authenticator was unable to process the specified options, or could not create a new assertion signature",code:"ERROR_AUTHENTICATOR_GENERAL_ERROR",cause:e})}return new R({message:"a Non-Webauthn related error has occurred",code:"ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",cause:e})}let Ie=new class{createNewAbortSignal(){if(this.controller){let a=Error("Cancelling existing WebAuthn API call for new one");a.name="AbortError",this.controller.abort(a)}let e=new AbortController;return this.controller=e,e.signal}cancelCeremony(){if(this.controller){let e=Error("Manually cancelling existing WebAuthn API call");e.name="AbortError",this.controller.abort(e),this.controller=void 0}}};function $r(e){if(!e)throw Error("Credential creation options are required");if(typeof PublicKeyCredential<"u"&&"parseCreationOptionsFromJSON"in PublicKeyCredential&&typeof PublicKeyCredential.parseCreationOptionsFromJSON=="function")return PublicKeyCredential.parseCreationOptionsFromJSON(e);let{challenge:a,user:r,excludeCredentials:i}=e,n=p(e,["challenge","user","excludeCredentials"]),l=Ta(a).buffer,t=Object.assign(Object.assign({},r),{id:Ta(r.id).buffer}),s=Object.assign(Object.assign({},n),{challenge:l,user:t});if(i&&i.length>0){s.excludeCredentials=Array(i.length);for(let k=0;k<i.length;k++){let d=i[k];s.excludeCredentials[k]=Object.assign(Object.assign({},d),{id:Ta(d.id).buffer,type:d.type||"public-key",transports:d.transports})}}return s}function xr(e){if(!e)throw Error("Credential request options are required");if(typeof PublicKeyCredential<"u"&&"parseRequestOptionsFromJSON"in PublicKeyCredential&&typeof PublicKeyCredential.parseRequestOptionsFromJSON=="function")return PublicKeyCredential.parseRequestOptionsFromJSON(e);let{challenge:a,allowCredentials:r}=e,i=p(e,["challenge","allowCredentials"]),n=Ta(a).buffer,l=Object.assign(Object.assign({},i),{challenge:n});if(r&&r.length>0){l.allowCredentials=Array(r.length);for(let t=0;t<r.length;t++){let s=r[t];l.allowCredentials[t]=Object.assign(Object.assign({},s),{id:Ta(s.id).buffer,type:s.type||"public-key",transports:s.transports})}}return l}function Ur(e){if("toJSON"in e&&typeof e.toJSON=="function")return e.toJSON();let a=e;return{id:e.id,rawId:e.id,response:{attestationObject:oa(new Uint8Array(e.response.attestationObject)),clientDataJSON:oa(new Uint8Array(e.response.clientDataJSON))},type:"public-key",clientExtensionResults:e.getClientExtensionResults(),authenticatorAttachment:a.authenticatorAttachment??void 0}}function Fr(e){if("toJSON"in e&&typeof e.toJSON=="function")return e.toJSON();let a=e,r=e.getClientExtensionResults(),i=e.response;return{id:e.id,rawId:e.id,response:{authenticatorData:oa(new Uint8Array(i.authenticatorData)),clientDataJSON:oa(new Uint8Array(i.clientDataJSON)),signature:oa(new Uint8Array(i.signature)),userHandle:i.userHandle?oa(new Uint8Array(i.userHandle)):void 0},type:"public-key",clientExtensionResults:r,authenticatorAttachment:a.authenticatorAttachment??void 0}}function Wr(e){return e==="localhost"||/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i.test(e)}function le(){return!!(P()&&"PublicKeyCredential"in window&&window.PublicKeyCredential&&"credentials"in navigator&&typeof navigator?.credentials?.create=="function"&&typeof navigator?.credentials?.get=="function")}async function qr(e){try{let a=await navigator.credentials.create(e);return a?a instanceof PublicKeyCredential?{data:a,error:null}:{data:null,error:new ne("Browser returned unexpected credential type",a)}:{data:null,error:new ne("Empty credential response",a)}}catch(a){return{data:null,error:Rl({error:a,options:e})}}}async function Vr(e){try{let a=await navigator.credentials.get(e);return a?a instanceof PublicKeyCredential?{data:a,error:null}:{data:null,error:new ne("Browser returned unexpected credential type",a)}:{data:null,error:new ne("Empty credential response",a)}}catch(a){return{data:null,error:Cl({error:a,options:e})}}}let Pl={hints:["security-key"],authenticatorSelection:{authenticatorAttachment:"cross-platform",requireResidentKey:!1,userVerification:"preferred",residentKey:"discouraged"},attestation:"direct"},jl={userVerification:"preferred",hints:["security-key"],attestation:"direct"};function te(...e){let a=n=>typeof n=="object"&&!!n&&!Array.isArray(n),r=n=>n instanceof ArrayBuffer||ArrayBuffer.isView(n),i={};for(let n of e)if(n)for(let l in n){let t=n[l];if(t!==void 0)if(Array.isArray(t))i[l]=t;else if(r(t))i[l]=t;else if(a(t)){let s=i[l];a(s)?i[l]=te(s,t):i[l]=te(t)}else i[l]=t}return i}function Gl(e,a){return te(Pl,e,a||{})}function Nl(e,a){return te(jl,e,a||{})}var Yl=class{constructor(e){this.client=e,this.enroll=this._enroll.bind(this),this.challenge=this._challenge.bind(this),this.verify=this._verify.bind(this),this.authenticate=this._authenticate.bind(this),this.register=this._register.bind(this)}async _enroll(e){return this.client.mfa.enroll(Object.assign(Object.assign({},e),{factorType:"webauthn"}))}async _challenge({factorId:e,webauthn:a,friendlyName:r,signal:i},n){try{let{data:l,error:t}=await this.client.mfa.challenge({factorId:e,webauthn:a});if(!l)return{data:null,error:t};let s=i??Ie.createNewAbortSignal();if(l.webauthn.type==="create"){let{user:k}=l.webauthn.credential_options.publicKey;if(!k.name){let d=r;if(d)k.name=`${k.id}:${d}`;else{let m=(await this.client.getUser()).data.user,h=m?.user_metadata?.name||m?.email||m?.id||"User";k.name=`${k.id}:${h}`}}k.displayName||=k.name}switch(l.webauthn.type){case"create":{let{data:k,error:d}=await qr({publicKey:Gl(l.webauthn.credential_options.publicKey,n?.create),signal:s});return k?{data:{factorId:e,challengeId:l.id,webauthn:{type:l.webauthn.type,credential_response:k}},error:null}:{data:null,error:d}}case"request":{let k=Nl(l.webauthn.credential_options.publicKey,n?.request),{data:d,error:m}=await Vr(Object.assign(Object.assign({},l.webauthn.credential_options),{publicKey:k,signal:s}));return d?{data:{factorId:e,challengeId:l.id,webauthn:{type:l.webauthn.type,credential_response:d}},error:null}:{data:null,error:m}}}}catch(l){return b(l)?{data:null,error:l}:{data:null,error:new $("Unexpected error in challenge",l)}}}async _verify({challengeId:e,factorId:a,webauthn:r}){return this.client.mfa.verify({factorId:a,challengeId:e,webauthn:r})}async _authenticate({factorId:e,webauthn:{rpId:a=typeof window<"u"?window.location.hostname:void 0,rpOrigins:r=typeof window<"u"?[window.location.origin]:void 0,signal:i}={}},n){if(!a)return{data:null,error:new wa("rpId is required for WebAuthn authentication")};try{if(!le())return{data:null,error:new $("Browser does not support WebAuthn",null)};let{data:l,error:t}=await this.challenge({factorId:e,webauthn:{rpId:a,rpOrigins:r},signal:i},{request:n});if(!l)return{data:null,error:t};let{webauthn:s}=l;return this._verify({factorId:e,challengeId:l.challengeId,webauthn:{type:s.type,rpId:a,rpOrigins:r,credential_response:s.credential_response}})}catch(l){return b(l)?{data:null,error:l}:{data:null,error:new $("Unexpected error in authenticate",l)}}}async _register({friendlyName:e,webauthn:{rpId:a=typeof window<"u"?window.location.hostname:void 0,rpOrigins:r=typeof window<"u"?[window.location.origin]:void 0,signal:i}={}},n){if(!a)return{data:null,error:new wa("rpId is required for WebAuthn registration")};try{if(!le())return{data:null,error:new $("Browser does not support WebAuthn",null)};let{data:l,error:t}=await this._enroll({friendlyName:e});if(!l)return await this.client.mfa.listFactors().then(d=>d.data?.all.find(m=>m.factor_type==="webauthn"&&m.friendly_name===e&&m.status==="unverified")).then(d=>d?this.client.mfa.unenroll({factorId:d?.id}):void 0),{data:null,error:t};let{data:s,error:k}=await this._challenge({factorId:l.id,friendlyName:l.friendly_name,webauthn:{rpId:a,rpOrigins:r},signal:i},{create:n});return s?this._verify({factorId:l.id,challengeId:s.challengeId,webauthn:{rpId:a,rpOrigins:r,type:s.webauthn.type,credential_response:s.webauthn.credential_response}}):{data:null,error:k}}catch(l){return b(l)?{data:null,error:l}:{data:null,error:new $("Unexpected error in register",l)}}}};Hl();let Ll={url:"http://localhost:9999",storageKey:"supabase.auth.token",autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,headers:qn,flowType:"implicit",debug:!1,hasCustomAuthorizationHeader:!1,throwOnError:!1,lockAcquireTimeout:5e3,skipAutoInitialize:!1,experimental:{}},Ka={},Jr=!1;var Zr=class Ce{get jwks(){return Ka[this.storageKey]?.jwks??{keys:[]}}set jwks(a){Ka[this.storageKey]=Object.assign(Object.assign({},Ka[this.storageKey]),{jwks:a})}get jwks_cached_at(){return Ka[this.storageKey]?.cachedAt??-(2**53-1)}set jwks_cached_at(a){Ka[this.storageKey]=Object.assign(Object.assign({},Ka[this.storageKey]),{cachedAt:a})}constructor(a){var r;this.userStorage=null,this.memoryStorage=null,this.stateChangeEmitters=new Map,this.autoRefreshTicker=null,this.autoRefreshTickTimeout=null,this.visibilityChangedCallback=null,this.refreshingDeferred=null,this.lastRefreshFailure=null,this._sessionRemovalEpoch=0,this.initializePromise=null,this._pendingInitNotifications=null,this.detectSessionInUrl=!0,this.hasCustomAuthorizationHeader=!1,this.suppressGetSessionWarning=!1,this.lock=null,this.lockAcquired=!1,this.pendingInLock=[],this.broadcastChannel=null,this.logger=console.log;let i=Object.assign(Object.assign({},Ll),a);if(this.storageKey=i.storageKey,this.instanceID=Ce.nextInstanceID[this.storageKey]??0,Ce.nextInstanceID[this.storageKey]=this.instanceID+1,this.logDebugMessages=!!i.debug,typeof i.debug=="function"&&(this.logger=i.debug),this.instanceID>0&&P()){let n=`${this._logPrefix()} Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.`;console.warn(n),this.logDebugMessages&&console.trace(n)}if(this.persistSession=i.persistSession,this.autoRefreshToken=i.autoRefreshToken,this.experimental=i.experimental??{},this.admin=new He({url:i.url,headers:i.headers,fetch:i.fetch,experimental:this.experimental}),this.url=i.url,this.headers=i.headers,this.fetch=Mr(i.fetch),this.detectSessionInUrl=i.detectSessionInUrl,this.flowType=i.flowType,this.hasCustomAuthorizationHeader=i.hasCustomAuthorizationHeader,this.throwOnError=i.throwOnError,this.lockAcquireTimeout=i.lockAcquireTimeout,i.lock!=null&&(this.lock=i.lock,Jr||(Jr=!0,console.warn(`${this._logPrefix()} The "lock" option is deprecated and will be removed in v3. The client now coordinates session refreshes without a lock, so most apps can drop the option. See https://github.com/supabase/supabase-js/blob/master/packages/core/auth-js/migrations/lockless-coordination.md`))),this.jwks||(this.jwks={keys:[]},this.jwks_cached_at=-(2**53-1)),this.mfa={verify:this._verify.bind(this),enroll:this._enroll.bind(this),unenroll:this._unenroll.bind(this),challenge:this._challenge.bind(this),listFactors:this._listFactors.bind(this),challengeAndVerify:this._challengeAndVerify.bind(this),getAuthenticatorAssuranceLevel:this._getAuthenticatorAssuranceLevel.bind(this),webauthn:new Yl(this),recoveryCodes:{getStatus:this._getRecoveryCodesStatus.bind(this),generate:this._generateRecoveryCodes.bind(this),verify:this._verifyRecoveryCode.bind(this),regenerate:this._regenerateRecoveryCodes.bind(this),unenroll:this._unenrollRecoveryCodes.bind(this)}},this.oauth={getAuthorizationDetails:this._getAuthorizationDetails.bind(this),approveAuthorization:this._approveAuthorization.bind(this),denyAuthorization:this._denyAuthorization.bind(this),listGrants:this._listOAuthGrants.bind(this),revokeGrant:this._revokeOAuthGrant.bind(this)},this.passkey={startRegistration:this._startPasskeyRegistration.bind(this),verifyRegistration:this._verifyPasskeyRegistration.bind(this),startAuthentication:this._startPasskeyAuthentication.bind(this),verifyAuthentication:this._verifyPasskeyAuthentication.bind(this),list:this._listPasskeys.bind(this),update:this._updatePasskey.bind(this),delete:this._deletePasskey.bind(this)},this.persistSession?(i.storage?this.storage=i.storage:Dr()?this.storage=globalThis.localStorage:(this.memoryStorage={},this.storage=Nr(this.memoryStorage)),i.userStorage&&(this.userStorage=i.userStorage)):(this.memoryStorage={},this.storage=Nr(this.memoryStorage)),P()&&globalThis.BroadcastChannel&&this.persistSession&&this.storageKey){try{this.broadcastChannel=new globalThis.BroadcastChannel(this.storageKey)}catch(n){console.error("Failed to create a new BroadcastChannel, multi-tab state changes will not be available",n)}(r=this.broadcastChannel)==null||r.addEventListener("message",async n=>{this._debug("received broadcast notification from other tab or client",n),(n.data.event==="TOKEN_REFRESHED"||n.data.event==="SIGNED_IN")&&(this.lastRefreshFailure=null);try{await this._notifyAllSubscribers(n.data.event,n.data.session,!1)}catch(l){this._debug("#broadcastChannel","error",l)}})}i.skipAutoInitialize||this.initialize().catch(n=>{this._debug("#initialize()","error",n)})}isThrowOnErrorEnabled(){return this.throwOnError}_returnResult(a){if(this.throwOnError&&a&&a.error)throw a.error;return a}_logPrefix(){return`GoTrueClient@${this.storageKey}:${this.instanceID} (${vr}) ${new Date().toISOString()}`}_debug(...a){return this.logDebugMessages&&this.logger(this._logPrefix(),...a),this}async initialize(){if(this.initializePromise)return await this.initializePromise;this._pendingInitNotifications=[],this.initializePromise=(async()=>this.lock==null?await this._initialize():await this._acquireLock(this.lockAcquireTimeout,async()=>await this._initialize()))();let a=await this.initializePromise,r=this._pendingInitNotifications??[];this._pendingInitNotifications=null;for(let i of r)await this._notifyAllSubscribers(i.event,i.session,i.broadcast);return a}async _initialize(){try{let a={},r="none";if(P()&&(a=Hr(window.location.href),this._isImplicitGrantCallback(a)?r="implicit":await this._isPKCECallback(a)&&(r="pkce")),P()&&this.detectSessionInUrl&&r!=="none"){let{data:i,error:n}=await this._getSessionFromURL(a,r);if(n){if(this._debug("#_initialize()","error detecting session from URL",n),wr(n)){let s=n.details?.code;if(s==="identity_already_exists"||s==="identity_not_found"||s==="single_identity_not_deletable")return{error:n}}return{error:n}}let{session:l,redirectType:t}=i;return this._debug("#_initialize()","detected session in URL",l,"redirect type",t),await this._saveSession(l),setTimeout(async()=>{t==="recovery"?await this._notifyAllSubscribers("PASSWORD_RECOVERY",l):await this._notifyAllSubscribers("SIGNED_IN",l)},0),{error:null}}return await this._recoverAndRefresh(),{error:null}}catch(a){return b(a)?this._returnResult({error:a}):this._returnResult({error:new $("Unexpected error during initialization",a)})}finally{await this._handleVisibilityChange(),this._debug("#_initialize()","end")}}async signInAnonymously(a){try{let{data:r,error:i}=await f(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{data:a?.options?.data??{},gotrue_meta_security:{captcha_token:a?.options?.captchaToken}},xform:x});if(i||!r)return this._returnResult({data:{user:null,session:null},error:i});let n=r.session,l=r.user;return r.session&&(await this._saveSession(r.session),await this._notifyAllSubscribers("SIGNED_IN",n)),this._returnResult({data:{user:l,session:n},error:null})}catch(r){if(b(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signUp(a){let r=null;try{let i;if("email"in a){let{email:k,password:d,options:m}=a,h=null,c=null;this.flowType==="pkce"&&([h,c,r]=await this._getCodeChallengeAndMethod()),i=await f(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,redirectTo:this._maybeAppendFlowIdToRedirect(m?.emailRedirectTo,r),body:{email:k,password:d,data:m?.data??{},gotrue_meta_security:{captcha_token:m?.captchaToken},code_challenge:h,code_challenge_method:c},xform:x})}else if("phone"in a){let{phone:k,password:d,options:m}=a;i=await f(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{phone:k,password:d,data:m?.data??{},channel:m?.channel??"sms",gotrue_meta_security:{captcha_token:m?.captchaToken}},xform:x})}else throw new Ra("You must provide either an email or phone number and a password");let{data:n,error:l}=i;if(l||!n)return await W(this.storage,this.storageKey,r),this._returnResult({data:{user:null,session:null},error:l});let t=n.session,s=n.user;return n.session&&(await this._saveSession(n.session),await this._notifyAllSubscribers("SIGNED_IN",t)),this._returnResult({data:{user:s,session:t},error:null})}catch(i){if(await W(this.storage,this.storageKey,r),b(i))return this._returnResult({data:{user:null,session:null},error:i});throw i}}async signInWithPassword(a){try{let r;if("email"in a){let{email:l,password:t,options:s}=a;r=await f(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{email:l,password:t,gotrue_meta_security:{captcha_token:s?.captchaToken}},xform:jr})}else if("phone"in a){let{phone:l,password:t,options:s}=a;r=await f(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{phone:l,password:t,gotrue_meta_security:{captcha_token:s?.captchaToken}},xform:jr})}else throw new Ra("You must provide either an email or phone number and a password");let{data:i,error:n}=r;if(n)return this._returnResult({data:{user:null,session:null},error:n});if(!i||!i.session||!i.user){let l=new da;return this._returnResult({data:{user:null,session:null},error:l})}return i.session&&(await this._saveSession(i.session),await this._notifyAllSubscribers("SIGNED_IN",i.session)),this._returnResult({data:Object.assign({user:i.user,session:i.session},i.weak_password?{weakPassword:i.weak_password}:null),error:n})}catch(r){if(b(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithOAuth(a){return await this._handleProviderSignIn(a.provider,{redirectTo:a.options?.redirectTo,scopes:a.options?.scopes,queryParams:a.options?.queryParams,skipBrowserRedirect:a.options?.skipBrowserRedirect})}async exchangeCodeForSession(a,r){return await this.initializePromise,this.lock==null?this._exchangeCodeForSession(a,r):this._acquireLock(this.lockAcquireTimeout,async()=>this._exchangeCodeForSession(a,r))}async signInWithWeb3(a){let{chain:r}=a;switch(r){case"ethereum":return await this.signInWithEthereum(a);case"solana":return await this.signInWithSolana(a);default:throw Error(`@supabase/auth-js: Unsupported chain "${r}"`)}}async signInWithEthereum(a){let r,i;if("message"in a)r=a.message,i=a.signature;else{let{chain:n,wallet:l,statement:t,options:s}=a,k;if(P())if(typeof l=="object")k=l;else{let S=window;if("ethereum"in S&&typeof S.ethereum=="object"&&"request"in S.ethereum&&typeof S.ethereum.request=="function")k=S.ethereum;else throw Error("@supabase/auth-js: No compatible Ethereum wallet interface on the window object (window.ethereum) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'ethereum', wallet: resolvedUserWallet }) instead.")}else{if(typeof l!="object"||!s?.url)throw Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");k=l}let d=new URL(s?.url??window.location.href),m=await k.request({method:"eth_requestAccounts"}).then(S=>S).catch(()=>{throw Error("@supabase/auth-js: Wallet method eth_requestAccounts is missing or invalid")});if(!m||m.length===0)throw Error("@supabase/auth-js: No accounts available. Please ensure the wallet is connected.");let h=Lr(m[0]),c=s?.signInWithEthereum?.chainId;c||=Ml(await k.request({method:"eth_chainId"})),r=Ol({domain:d.host,address:h,statement:t,uri:d.href,version:"1",chainId:c,nonce:s?.signInWithEthereum?.nonce,issuedAt:s?.signInWithEthereum?.issuedAt??new Date,expirationTime:s?.signInWithEthereum?.expirationTime,notBefore:s?.signInWithEthereum?.notBefore,requestId:s?.signInWithEthereum?.requestId,resources:s?.signInWithEthereum?.resources}),i=await k.request({method:"personal_sign",params:[Il(r),h]})}try{let{data:n,error:l}=await f(this.fetch,"POST",`${this.url}/token?grant_type=web3`,{headers:this.headers,body:Object.assign({chain:"ethereum",message:r,signature:i},a.options?.captchaToken?{gotrue_meta_security:{captcha_token:a.options?.captchaToken}}:null),xform:x});if(l)throw l;if(!n||!n.session||!n.user){let t=new da;return this._returnResult({data:{user:null,session:null},error:t})}return n.session&&(await this._saveSession(n.session),await this._notifyAllSubscribers("SIGNED_IN",n.session)),this._returnResult({data:Object.assign({},n),error:l})}catch(n){if(b(n))return this._returnResult({data:{user:null,session:null},error:n});throw n}}async signInWithSolana(a){let r,i;if("message"in a)r=a.message,i=a.signature;else{let{chain:n,wallet:l,statement:t,options:s}=a,k;if(P())if(typeof l=="object")k=l;else{let m=window;if("solana"in m&&typeof m.solana=="object"&&("signIn"in m.solana&&typeof m.solana.signIn=="function"||"signMessage"in m.solana&&typeof m.solana.signMessage=="function"))k=m.solana;else throw Error("@supabase/auth-js: No compatible Solana wallet interface on the window object (window.solana) detected. Make sure the user already has a wallet installed and connected for this app. Prefer passing the wallet interface object directly to signInWithWeb3({ chain: 'solana', wallet: resolvedUserWallet }) instead.")}else{if(typeof l!="object"||!s?.url)throw Error("@supabase/auth-js: Both wallet and url must be specified in non-browser environments.");k=l}let d=new URL(s?.url??window.location.href);if("signIn"in k&&k.signIn){let m=await k.signIn(Object.assign(Object.assign(Object.assign({issuedAt:new Date().toISOString()},s?.signInWithSolana),{version:"1",domain:d.host,uri:d.href}),t?{statement:t}:null)),h;if(Array.isArray(m)&&m[0]&&typeof m[0]=="object")h=m[0];else if(m&&typeof m=="object"&&"signedMessage"in m&&"signature"in m)h=m;else throw Error("@supabase/auth-js: Wallet method signIn() returned unrecognized value");if("signedMessage"in h&&"signature"in h&&(typeof h.signedMessage=="string"||h.signedMessage instanceof Uint8Array)&&h.signature instanceof Uint8Array)r=typeof h.signedMessage=="string"?h.signedMessage:new TextDecoder().decode(h.signedMessage),i=h.signature;else throw Error("@supabase/auth-js: Wallet method signIn() API returned object without signedMessage and signature fields")}else{if(!("signMessage"in k)||typeof k.signMessage!="function"||!("publicKey"in k)||typeof k!="object"||!k.publicKey||!("toBase58"in k.publicKey)||typeof k.publicKey.toBase58!="function")throw Error("@supabase/auth-js: Wallet does not have a compatible signMessage() and publicKey.toBase58() API");r=[`${d.host} wants you to sign in with your Solana account:`,k.publicKey.toBase58(),...t?["",t,""]:[""],"Version: 1",`URI: ${d.href}`,`Issued At: ${s?.signInWithSolana?.issuedAt??new Date().toISOString()}`,...s?.signInWithSolana?.notBefore?[`Not Before: ${s.signInWithSolana.notBefore}`]:[],...s?.signInWithSolana?.expirationTime?[`Expiration Time: ${s.signInWithSolana.expirationTime}`]:[],...s?.signInWithSolana?.chainId?[`Chain ID: ${s.signInWithSolana.chainId}`]:[],...s?.signInWithSolana?.nonce?[`Nonce: ${s.signInWithSolana.nonce}`]:[],...s?.signInWithSolana?.requestId?[`Request ID: ${s.signInWithSolana.requestId}`]:[],...s?.signInWithSolana?.resources?.length?["Resources:",...s.signInWithSolana.resources.map(h=>`- ${h}`)]:[]].join(`
`);let m=await k.signMessage(new TextEncoder().encode(r),"utf8");if(!m||!(m instanceof Uint8Array))throw Error("@supabase/auth-js: Wallet signMessage() API returned an recognized value");i=m}}try{let{data:n,error:l}=await f(this.fetch,"POST",`${this.url}/token?grant_type=web3`,{headers:this.headers,body:Object.assign({chain:"solana",message:r,signature:oa(i)},a.options?.captchaToken?{gotrue_meta_security:{captcha_token:a.options?.captchaToken}}:null),xform:x});if(l)throw l;if(!n||!n.session||!n.user){let t=new da;return this._returnResult({data:{user:null,session:null},error:t})}return n.session&&(await this._saveSession(n.session),await this._notifyAllSubscribers("SIGNED_IN",n.session)),this._returnResult({data:Object.assign({},n),error:l})}catch(n){if(b(n))return this._returnResult({data:{user:null,session:null},error:n});throw n}}async _exchangeCodeForSession(a,r){let i=r?.flowId!=null,n=i?re(r?.flowId):P()?re(Hr(window.location.href)[ka]):null;i&&!n&&this._debug("#_exchangeCodeForSession()","provided flowId is not a valid flow id",r?.flowId);let{verifier:l,flowId:t}=i&&!n?{verifier:null,flowId:null}:await yl(this.storage,this.storageKey,n),[s,k]=(l??"").split("/");try{if(!s&&this.flowType==="pkce")throw new Sr;let{data:d,error:m}=await f(this.fetch,"POST",`${this.url}/token?grant_type=pkce`,{headers:this.headers,body:{auth_code:a,code_verifier:s},xform:x});if(await W(this.storage,this.storageKey,t),m)throw m;if(!d||!d.session||!d.user){let h=new da;return this._returnResult({data:{user:null,session:null,redirectType:null},error:h})}return d.session&&(await this._saveSession(d.session),await this._notifyAllSubscribers(k==="recovery"?"PASSWORD_RECOVERY":"SIGNED_IN",d.session)),this._returnResult({data:Object.assign(Object.assign({},d),{redirectType:k??null}),error:m})}catch(d){if(await W(this.storage,this.storageKey,t),b(d))return this._returnResult({data:{user:null,session:null,redirectType:null},error:d});throw d}}async signInWithIdToken(a){try{let{options:r,provider:i,token:n,access_token:l,nonce:t}=a,{data:s,error:k}=await f(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,body:{provider:i,id_token:n,access_token:l,nonce:t,gotrue_meta_security:{captcha_token:r?.captchaToken}},xform:x});if(k)return this._returnResult({data:{user:null,session:null},error:k});if(!s||!s.session||!s.user){let d=new da;return this._returnResult({data:{user:null,session:null},error:d})}return s.session&&(await this._saveSession(s.session),await this._notifyAllSubscribers("SIGNED_IN",s.session)),this._returnResult({data:s,error:k})}catch(r){if(b(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithOtp(a){let r=null;try{if("email"in a){let{email:i,options:n}=a,l=null,t=null;this.flowType==="pkce"&&([l,t,r]=await this._getCodeChallengeAndMethod());let{error:s}=await f(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{email:i,data:n?.data??{},create_user:n?.shouldCreateUser??!0,gotrue_meta_security:{captcha_token:n?.captchaToken},code_challenge:l,code_challenge_method:t},redirectTo:this._maybeAppendFlowIdToRedirect(n?.emailRedirectTo,r)});return this._returnResult({data:{user:null,session:null},error:s})}if("phone"in a){let{phone:i,options:n}=a,{data:l,error:t}=await f(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{phone:i,data:n?.data??{},create_user:n?.shouldCreateUser??!0,gotrue_meta_security:{captcha_token:n?.captchaToken},channel:n?.channel??"sms"}});return this._returnResult({data:{user:null,session:null,messageId:l?.message_id},error:t})}throw new Ra("You must provide either an email or phone number.")}catch(i){if(await W(this.storage,this.storageKey,r),b(i))return this._returnResult({data:{user:null,session:null},error:i});throw i}}async verifyOtp(a){try{let r,i;"options"in a&&(r=a.options?.redirectTo,i=a.options?.captchaToken);let{data:n,error:l}=await f(this.fetch,"POST",`${this.url}/verify`,{headers:this.headers,body:Object.assign(Object.assign({},a),{gotrue_meta_security:{captcha_token:i}}),redirectTo:r,xform:x});if(l)throw l;if(!n)throw Error("An error occurred on token verification.");let t=n.session,s=n.user;return t?.access_token&&(await this._saveSession(t),await this._notifyAllSubscribers(a.type=="recovery"?"PASSWORD_RECOVERY":"SIGNED_IN",t)),this._returnResult({data:{user:s,session:t},error:null})}catch(r){if(b(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async signInWithSSO(a){let r=null;try{let i=null,n=null;this.flowType==="pkce"&&([i,n,r]=await this._getCodeChallengeAndMethod());let l=await f(this.fetch,"POST",`${this.url}/sso`,{body:Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({},"providerId"in a?{provider_id:a.providerId}:null),"domain"in a?{domain:a.domain}:null),{redirect_to:this._maybeAppendFlowIdToRedirect(a.options?.redirectTo,r)}),a?.options?.captchaToken?{gotrue_meta_security:{captcha_token:a.options.captchaToken}}:null),{skip_http_redirect:!0,code_challenge:i,code_challenge_method:n}),headers:this.headers,xform:Al});return l.data?.url&&P()&&!a.options?.skipBrowserRedirect&&window.location.assign(l.data.url),this._returnResult(l)}catch(i){if(await W(this.storage,this.storageKey,r),b(i))return this._returnResult({data:null,error:i});throw i}}async reauthenticate(){return await this.initializePromise,this.lock==null?await this._reauthenticate():await this._acquireLock(this.lockAcquireTimeout,async()=>await this._reauthenticate())}async _reauthenticate(){try{return await this._useSession(async a=>{let{data:{session:r},error:i}=a;if(i)throw i;if(!r)throw new C;let{error:n}=await f(this.fetch,"GET",`${this.url}/reauthenticate`,{headers:this.headers,jwt:r.access_token});return this._returnResult({data:{user:null,session:null},error:n})})}catch(a){if(b(a))return this._returnResult({data:{user:null,session:null},error:a});throw a}}async resend(a){let r=null;try{let i=`${this.url}/resend`;if("email"in a){let{email:n,type:l,options:t}=a,s=null,k=null;this.flowType==="pkce"&&([s,k,r]=await this._getCodeChallengeAndMethod());let{error:d}=await f(this.fetch,"POST",i,{headers:this.headers,body:{email:n,type:l,gotrue_meta_security:{captcha_token:t?.captchaToken},code_challenge:s,code_challenge_method:k},redirectTo:this._maybeAppendFlowIdToRedirect(t?.emailRedirectTo,r)});return d&&await W(this.storage,this.storageKey,r),this._returnResult({data:{user:null,session:null},error:d})}else if("phone"in a){let{phone:n,type:l,options:t}=a,{data:s,error:k}=await f(this.fetch,"POST",i,{headers:this.headers,body:{phone:n,type:l,gotrue_meta_security:{captcha_token:t?.captchaToken}}});return this._returnResult({data:{user:null,session:null,messageId:s?.message_id},error:k})}throw new Ra("You must provide either an email or phone number and a type")}catch(i){if(await W(this.storage,this.storageKey,r),b(i))return this._returnResult({data:{user:null,session:null},error:i});throw i}}async getSession(){return await this.initializePromise,this.lock==null?await this._useSession(async a=>a):await this._acquireLock(this.lockAcquireTimeout,async()=>this._useSession(async a=>a))}async _acquireLock(a,r){this._debug("#_acquireLock","begin",a);try{if(this.lockAcquired){let i=this.pendingInLock.length?this.pendingInLock[this.pendingInLock.length-1]:Promise.resolve(),n=(async()=>(await i,await r()))();return this.pendingInLock.push((async()=>{try{await n}catch{}})()),n}return await this.lock(`lock:${this.storageKey}`,a,async()=>{this._debug("#_acquireLock","lock acquired for storage key",this.storageKey);try{this.lockAcquired=!0;let i=r();for(this.pendingInLock.push((async()=>{try{await i}catch{}})()),await i;this.pendingInLock.length;){let n=[...this.pendingInLock];await Promise.all(n),this.pendingInLock.splice(0,n.length)}return await i}finally{this._debug("#_acquireLock","lock released for storage key",this.storageKey),this.lockAcquired=!1}})}finally{this._debug("#_acquireLock","end")}}async _useSession(a){this._debug("#_useSession","begin");try{return await a(await this.__loadSession())}finally{this._debug("#_useSession","end")}}async __loadSession(){this._debug("#__loadSession()","begin"),this.lock!=null&&!this.lockAcquired&&this._debug("#__loadSession()","used outside of an acquired lock!",Error().stack);try{let a=null,r=await j(this.storage,this.storageKey);if(this._debug("#getSession()","session from storage",r),r!==null&&(this._isValidSession(r)?a=r:(this._debug("#getSession()","session from storage is not valid"),await this._removeSession())),!a)return{data:{session:null},error:null};let i=a.expires_at?a.expires_at*1e3-Date.now()<_e:!1;if(this._debug("#__loadSession()",`session has${i?"":" not"} expired`,"expires_at",a.expires_at),!i)return{data:{session:await this._hydrateSessionUser(a)},error:null};let{data:n,error:l}=await this._callRefreshToken(a.refresh_token);if(l){let t=await j(this.storage,this.storageKey);return t&&this._isValidSession(t)&&t.expires_at&&t.expires_at*1e3>Date.now()?this._returnResult({data:{session:await this._hydrateSessionUser(t)},error:null}):this._returnResult({data:{session:null},error:l})}return this._returnResult({data:{session:n},error:null})}finally{this._debug("#__loadSession()","end")}}async _hydrateSessionUser(a){if(this.userStorage){let r=await j(this.userStorage,this.storageKey+"-user");a.user=r?.user?r.user:De()}if(this.storage.isServer&&a.user&&!a.user.__isUserNotAvailableProxy){let r={value:this.suppressGetSessionWarning};a.user=_l(a.user,r),r.value&&(this.suppressGetSessionWarning=!0)}return a}async getUser(a){if(a)return await this._getUser(a);await this.initializePromise;let r;return r=this.lock==null?await this._getUser():await this._acquireLock(this.lockAcquireTimeout,async()=>await this._getUser()),r.data.user&&(this.suppressGetSessionWarning=!0),r}async _getUser(a){try{return a?await f(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:a,xform:ya}):await this._useSession(async r=>{let{data:i,error:n}=r;if(n)throw n;return!i.session?.access_token&&!this.hasCustomAuthorizationHeader?{data:{user:null},error:new C}:await f(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:i.session?.access_token??void 0,xform:ya})})}catch(r){if(b(r))return Oa(r)&&await this._removeSession(),this._returnResult({data:{user:null},error:r});throw r}}async updateUser(a,r={}){return await this.initializePromise,this.lock==null?await this._updateUser(a,r):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._updateUser(a,r))}async _updateUser(a,r={}){let i=null;try{return await this._useSession(async n=>{let{data:l,error:t}=n;if(t)throw t;if(!l.session)throw new C;let s=l.session,k=null,d=null;this.flowType==="pkce"&&a.email!=null&&([k,d,i]=await this._getCodeChallengeAndMethod());let{data:m,error:h}=await f(this.fetch,"PUT",`${this.url}/user`,{headers:this.headers,redirectTo:this._maybeAppendFlowIdToRedirect(r?.emailRedirectTo,i),body:Object.assign(Object.assign({},a),{code_challenge:k,code_challenge_method:d}),jwt:s.access_token,xform:ya});if(h)throw h;return s.user=m.user,await this._saveSession(s),await this._notifyAllSubscribers("USER_UPDATED",s),this._returnResult({data:{user:s.user},error:null})})}catch(n){if(await W(this.storage,this.storageKey,i),b(n))return this._returnResult({data:{user:null},error:n});throw n}}async setSession(a){return await this.initializePromise,this.lock==null?await this._setSession(a):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._setSession(a))}async _setSession(a){try{if(!a.access_token||!a.refresh_token)throw new C;let r=Date.now()/1e3,i=r,n=!0,l=null,{payload:t}=ee(a.access_token);if(t.exp&&(i=t.exp,n=i<=r),n){let{data:s,error:k}=await this._callRefreshToken(a.refresh_token);if(k)return this._returnResult({data:{user:null,session:null},error:k});if(!s)return{data:{user:null,session:null},error:null};l=s}else{let{data:s,error:k}=await this._getUser(a.access_token);if(k)return this._returnResult({data:{user:null,session:null},error:k});l={access_token:a.access_token,refresh_token:a.refresh_token,user:s.user,token_type:"bearer",expires_in:i-r,expires_at:i},await this._saveSession(l),await this._notifyAllSubscribers("SIGNED_IN",l)}return this._returnResult({data:{user:l.user,session:l},error:null})}catch(r){if(b(r))return this._returnResult({data:{session:null,user:null},error:r});throw r}}async refreshSession(a){return await this.initializePromise,this.lock==null?await this._refreshSession(a):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._refreshSession(a))}async _refreshSession(a){try{return await this._useSession(async r=>{if(!a){let{data:l,error:t}=r;if(t)throw t;a=l.session??void 0}if(!a?.refresh_token)throw new C;let{data:i,error:n}=await this._callRefreshToken(a.refresh_token);return n?this._returnResult({data:{user:null,session:null},error:n}):i?this._returnResult({data:{user:i.user,session:i},error:null}):this._returnResult({data:{user:null,session:null},error:null})})}catch(r){if(b(r))return this._returnResult({data:{user:null,session:null},error:r});throw r}}async _getSessionFromURL(a,r){try{if(!P())throw new Ca("No browser detected.");if(a.error||a.error_description||a.error_code)throw new Ca(a.error_description||"Error in URL with unspecified error_description",{error:a.error||"unspecified_error",code:a.error_code||"unspecified_code"});switch(r){case"implicit":if(this.flowType==="pkce")throw new Ae("Not a valid PKCE flow url.");break;case"pkce":if(this.flowType==="implicit")throw new Ca("Not a valid implicit grant flow url.");break;default:}if(r==="pkce"){if(this._debug("#_initialize()","begin","is PKCE flow",!0),!a.code)throw new Ae("No code detected.");let{data:Y,error:La}=await this._exchangeCodeForSession(a.code,{flowId:a[ka]});if(La)throw La;let na=new URL(window.location.href);return na.searchParams.delete("code"),na.searchParams.delete(ka),window.history.replaceState(window.history.state,"",na.toString()),{data:{session:Y.session,redirectType:Y.redirectType??null},error:null}}let{provider_token:i,provider_refresh_token:n,access_token:l,refresh_token:t,expires_in:s,expires_at:k,token_type:d}=a;if(!l||!s||!t||!d)throw new Ca("No session defined in URL");let m=Math.round(Date.now()/1e3),h=parseInt(s),c=m+h;k&&(c=parseInt(k));let S=c-m;S*1e3<=ea&&console.warn(`@supabase/gotrue-js: Session as retrieved from URL expires in ${S}s, should have been closer to ${h}s`);let B=c-h;m-B>=120?console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued over 120s ago, URL could be stale",B,c,m):m-B<0&&console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued in the future? Check the device clock for skew",B,c,m);let{data:w,error:D}=await this._getUser(l);if(D)throw D;let Ya={provider_token:i,provider_refresh_token:n,access_token:l,expires_in:h,expires_at:c,refresh_token:t,token_type:d,user:w.user};return window.location.hash="",this._debug("#_getSessionFromURL()","clearing window.location.hash"),this._returnResult({data:{session:Ya,redirectType:a.type},error:null})}catch(i){if(b(i))return this._returnResult({data:{session:null,redirectType:null},error:i});throw i}}_isImplicitGrantCallback(a){return typeof this.detectSessionInUrl=="function"?this.detectSessionInUrl(new URL(window.location.href),a):!!(a.access_token||a.error||a.error_description||a.error_code)}async _isPKCECallback(a){if(!a.code)return!1;let r=re(a[ka]);return r&&await j(this.storage,Ba(this.storageKey,r))?!0:!!await j(this.storage,`${this.storageKey}-code-verifier`)}async signOut(a={scope:"global"}){return await this.initializePromise,this.lock==null?await this._signOut(a):await this._acquireLock(this.lockAcquireTimeout,async()=>await this._signOut(a))}async _signOut({scope:a="global"}={}){return await this._useSession(async r=>{let i=async()=>{await this._removeSession()},{data:n,error:l}=r;if(l&&!Oa(l))return a==="local"&&Sa(l)&&await i(),this._returnResult({error:l});let t=n.session?.access_token,s=null,k=d=>{if(s)throw s.thrown;return d};if(a==="local")try{await i()}catch(d){s={thrown:d}}if(t){let{error:d}=await this.admin.signOut(t,a);if(d&&!(Se(d)&&(d.status===404||d.status===401||d.status===403)||Oa(d)))return k(this._returnResult({error:d}))}return a==="global"&&await i(),k(this._returnResult({error:null}))})}onAuthStateChange(a){let r=il(),i={id:r,callback:a,unsubscribe:()=>{this._debug("#unsubscribe()","state change callback with id removed",r),this.stateChangeEmitters.delete(r)}};return this._debug("#onAuthStateChange()","registered callback with id",r),this.stateChangeEmitters.set(r,i),(async()=>(await this.initializePromise,this.lock==null?await this._emitInitialSession(r):await this._acquireLock(this.lockAcquireTimeout,async()=>{this._emitInitialSession(r)})))(),{data:{subscription:i}}}async _emitInitialSession(a){return await this._useSession(async r=>{try{let{data:{session:i},error:n}=r;if(n)throw n;await this.stateChangeEmitters.get(a)?.callback("INITIAL_SESSION",i),this._debug("INITIAL_SESSION","callback id",a,"session",i)}catch(i){if(await this.stateChangeEmitters.get(a)?.callback("INITIAL_SESSION",null),this._debug("INITIAL_SESSION","callback id",a,"error",i),Be(i))return;Oa(i)||Sa(i)||Se(i)&&(i.code==="refresh_token_not_found"||i.code==="refresh_token_already_used"||i.code==="session_expired")?console.warn(i):console.error(i)}})}async resetPasswordForEmail(a,r={}){let i=null,n=null,l=null;this.flowType==="pkce"&&([i,n,l]=await this._getCodeChallengeAndMethod(!0));try{return await f(this.fetch,"POST",`${this.url}/recover`,{body:{email:a,code_challenge:i,code_challenge_method:n,gotrue_meta_security:{captcha_token:r.captchaToken}},headers:this.headers,redirectTo:this._maybeAppendFlowIdToRedirect(r.redirectTo,l)})}catch(t){if(await W(this.storage,this.storageKey,l),b(t))return this._returnResult({data:null,error:t});throw t}}async getUserIdentities(){try{let{data:a,error:r}=await this.getUser();if(r)throw r;return this._returnResult({data:{identities:a.user.identities??[]},error:null})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async linkIdentity(a){return"token"in a?this.linkIdentityIdToken(a):this.linkIdentityOAuth(a)}async linkIdentityOAuth(a){let r=null;try{let{data:i,error:n}=await this._useSession(async l=>{let{data:t,error:s}=l;if(s)throw s;let{url:k,flowId:d}=await this._getUrlForProvider(`${this.url}/user/identities/authorize`,a.provider,{redirectTo:a.options?.redirectTo,scopes:a.options?.scopes,queryParams:a.options?.queryParams,skipBrowserRedirect:!0});return r=d,await f(this.fetch,"GET",k,{headers:this.headers,jwt:t.session?.access_token??void 0})});if(n)throw n;return P()&&!a.options?.skipBrowserRedirect&&window.location.assign(i?.url),this._returnResult({data:{provider:a.provider,url:i?.url,flowId:r},error:null})}catch(i){if(b(i))return this._returnResult({data:{provider:a.provider,url:null,flowId:r},error:i});throw i}}async linkIdentityIdToken(a){return await this._useSession(async r=>{try{let{error:i,data:{session:n}}=r;if(i)throw i;let{options:l,provider:t,token:s,access_token:k,nonce:d}=a,{data:m,error:h}=await f(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,jwt:n?.access_token??void 0,body:{provider:t,id_token:s,access_token:k,nonce:d,link_identity:!0,gotrue_meta_security:{captcha_token:l?.captchaToken}},xform:x});return h?this._returnResult({data:{user:null,session:null},error:h}):!m||!m.session||!m.user?this._returnResult({data:{user:null,session:null},error:new da}):(m.session&&(await this._saveSession(m.session),await this._notifyAllSubscribers("USER_UPDATED",m.session)),this._returnResult({data:m,error:h}))}catch(i){if(await W(this.storage,this.storageKey,null),b(i))return this._returnResult({data:{user:null,session:null},error:i});throw i}})}async unlinkIdentity(a){try{return await this._useSession(async r=>{let{data:i,error:n}=r;if(n)throw n;return await f(this.fetch,"DELETE",`${this.url}/user/identities/${a.identity_id}`,{headers:this.headers,jwt:i.session?.access_token??void 0})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _refreshAccessToken(a){let r="#_refreshAccessToken()";this._debug(r,"begin");try{let i=Date.now();return await tl(async n=>(n>0&&await ll(200*2**(n-1)),this._debug(r,"refreshing attempt",n),await f(this.fetch,"POST",`${this.url}/token?grant_type=refresh_token`,{body:{refresh_token:a},headers:this.headers,xform:x})),(n,l)=>{let t=200*2**n;return l&&Sa(l)&&Date.now()+t-i<ea})}catch(i){if(this._debug(r,"error",i),b(i))return this._returnResult({data:{session:null,user:null},error:i});throw i}finally{this._debug(r,"end")}}_isValidSession(a){return typeof a=="object"&&!!a&&"access_token"in a&&"refresh_token"in a&&"expires_at"in a}async _handleProviderSignIn(a,r){let{url:i,flowId:n}=await this._getUrlForProvider(`${this.url}/authorize`,a,{redirectTo:r.redirectTo,scopes:r.scopes,queryParams:r.queryParams});return this._debug("#_handleProviderSignIn()","provider",a,"options",r,"url",i),P()&&!r.skipBrowserRedirect&&window.location.assign(i),{data:{provider:a,url:i,flowId:n},error:null}}async _recoverAndRefresh(){let a="#_recoverAndRefresh()";this._debug(a,"begin");try{let r=await j(this.storage,this.storageKey);if(r&&this.userStorage){let n=await j(this.userStorage,this.storageKey+"-user");!this.storage.isServer&&Object.is(this.storage,this.userStorage)&&!n&&(n={user:r.user},await ra(this.userStorage,this.storageKey+"-user",n)),r.user=n?.user??De()}else if(r&&!r.user&&!r.user){let n=await j(this.storage,this.storageKey+"-user");n&&n?.user?(r.user=n.user,await N(this.storage,this.storageKey+"-user"),await ra(this.storage,this.storageKey,r)):r.user=De()}if(this._debug(a,"session from storage",r),!this._isValidSession(r)){this._debug(a,"session is not valid"),r!==null&&await this._removeSession();return}let i=(r.expires_at??1/0)*1e3-Date.now()<_e;if(this._debug(a,`session has${i?"":" not"} expired with margin of ${_e}s`),i){if(this.autoRefreshToken&&r.refresh_token){let{error:n}=await this._callRefreshToken(r.refresh_token);n&&(Be(n)?this._debug(a,"refresh discarded by commit guard",n):this._debug(a,"refresh failed",n))}}else if(r.user&&r.user.__isUserNotAvailableProxy===!0)try{let{data:n,error:l}=await this._getUser(r.access_token);!l&&n?.user?(r.user=n.user,await this._saveSession(r),await this._notifyAllSubscribers("SIGNED_IN",r)):this._debug(a,"could not get user data, skipping SIGNED_IN notification")}catch(n){console.error("Error getting user data:",n),this._debug(a,"error getting user data, skipping SIGNED_IN notification",n)}else await this._notifyAllSubscribers("SIGNED_IN",r)}catch(r){this._debug(a,"error",r),Sa(r)?console.warn(r):console.error(r);return}finally{this._debug(a,"end")}}async _callRefreshToken(a){var r,i;if(!a)throw new C;if(this.refreshingDeferred)return this.refreshingDeferred.promise;if(this.lastRefreshFailure&&this.lastRefreshFailure.refreshToken===a&&Date.now()<this.lastRefreshFailure.expiresAt)return this._debug("#_callRefreshToken()","returning cached failure (cooldown active)"),this.lastRefreshFailure.result;let n="#_callRefreshToken()";this._debug(n,"begin");try{this.refreshingDeferred=new Ir,this.refreshingDeferred.promise.then(void 0,()=>{});let l=await j(this.storage,this.storageKey),{data:t,error:s}=await this._refreshAccessToken(a);if(s)throw s;if(!t.session)throw new C;let k=await j(this.storage,this.storageKey);if(l!==null&&(k===null||k.refresh_token!==l.refresh_token)){this._debug(n,"commit guard: storage changed since refresh started, discarding rotated tokens",{startedWith:"present",nowHolds:k?"replaced":"cleared"});let h={data:null,error:new Te};return this.refreshingDeferred.resolve(h),h}let d=this._sessionRemovalEpoch;if(await this._saveSession(t.session),this._sessionRemovalEpoch!==d){this._debug(n,"commit guard (post-save): _removeSession ran during _saveSession, undoing write"),await N(this.storage,this.storageKey),this.userStorage&&await N(this.userStorage,this.storageKey+"-user");let h={data:null,error:new Te};return this.refreshingDeferred.resolve(h),h}await this._notifyAllSubscribers("TOKEN_REFRESHED",t.session);let m={data:t.session,error:null};return this.lastRefreshFailure=null,this.refreshingDeferred.resolve(m),m}catch(l){if(this._debug(n,"error",l),b(l)){let t={data:null,error:l};if(!Sa(l)){let s=await j(this.storage,this.storageKey);s?.expires_at&&s.expires_at*1e3>Date.now()?this._debug(n,"proactive refresh failed, access token still valid — preserving session"):await this._removeSession()}return this.lastRefreshFailure={refreshToken:a,result:t,expiresAt:Date.now()+6e4},(r=this.refreshingDeferred)==null||r.resolve(t),t}throw(i=this.refreshingDeferred)==null||i.reject(l),l}finally{this.refreshingDeferred=null,this._debug(n,"end")}}async _notifyAllSubscribers(a,r,i=!0){if(this._pendingInitNotifications!==null&&i){this._pendingInitNotifications.push({event:a,session:r,broadcast:i});return}let n=`#_notifyAllSubscribers(${a})`;this._debug(n,"begin",r,`broadcast = ${i}`);try{this.broadcastChannel&&i&&this.broadcastChannel.postMessage({event:a,session:r});let l=[],t=Array.from(this.stateChangeEmitters.values()).map(async s=>{try{await s.callback(a,r)}catch(k){l.push(k)}});if(await Promise.all(t),l.length>0){for(let s=0;s<l.length;s+=1)console.error(l[s]);throw l[0]}}finally{this._debug(n,"end")}}async _saveSession(a){this._debug("#_saveSession()",a),this.suppressGetSessionWarning=!0;let r=Object.assign({},a),i=r.user&&r.user.__isUserNotAvailableProxy===!0;if(this.userStorage){!i&&r.user&&await ra(this.userStorage,this.storageKey+"-user",{user:r.user});let n=Object.assign({},r);delete n.user;let l=Rr(n);await ra(this.storage,this.storageKey,l)}else{let n=Rr(r);await ra(this.storage,this.storageKey,n)}}async _removeSession(){this._sessionRemovalEpoch+=1,this._debug("#_removeSession()"),this.lastRefreshFailure=null,this.suppressGetSessionWarning=!1,await N(this.storage,this.storageKey),await hl(this.storage,this.storageKey),await N(this.storage,this.storageKey+"-user"),this.userStorage&&await N(this.userStorage,this.storageKey+"-user"),await this._notifyAllSubscribers("SIGNED_OUT",null)}_removeVisibilityChangedCallback(){this._debug("#_removeVisibilityChangedCallback()");let a=this.visibilityChangedCallback;this.visibilityChangedCallback=null;try{a&&P()&&window!=null&&window.removeEventListener&&window.removeEventListener("visibilitychange",a)}catch(r){console.error("removing visibilitychange callback failed",r)}}async _startAutoRefresh(){await this._stopAutoRefresh(),this._debug("#_startAutoRefresh()");let a=setInterval(()=>this._autoRefreshTokenTick(),ea);this.autoRefreshTicker=a,a&&typeof a=="object"&&typeof a.unref=="function"?a.unref():typeof Deno<"u"&&typeof Deno.unrefTimer=="function"&&Deno.unrefTimer(a);let r=setTimeout(async()=>{await this.initializePromise,await this._autoRefreshTokenTick()},0);this.autoRefreshTickTimeout=r,r&&typeof r=="object"&&typeof r.unref=="function"?r.unref():typeof Deno<"u"&&typeof Deno.unrefTimer=="function"&&Deno.unrefTimer(r)}async _stopAutoRefresh(){this._debug("#_stopAutoRefresh()");let a=this.autoRefreshTicker;this.autoRefreshTicker=null,a&&clearInterval(a);let r=this.autoRefreshTickTimeout;this.autoRefreshTickTimeout=null,r&&clearTimeout(r)}async startAutoRefresh(){this._removeVisibilityChangedCallback(),await this._startAutoRefresh()}async stopAutoRefresh(){this._removeVisibilityChangedCallback(),await this._stopAutoRefresh()}async dispose(){var a;this._removeVisibilityChangedCallback(),await this._stopAutoRefresh(),(a=this.broadcastChannel)==null||a.close(),this.broadcastChannel=null,this.stateChangeEmitters.clear()}async _autoRefreshTokenTick(){if(this._debug("#_autoRefreshTokenTick()","begin"),this.lock!=null){try{await this._acquireLock(0,async()=>{try{let a=Date.now();try{return await this._useSession(async r=>{let{data:{session:i}}=r;if(!i||!i.refresh_token||!i.expires_at){this._debug("#_autoRefreshTokenTick()","no session");return}let n=Math.floor((i.expires_at*1e3-a)/ea);this._debug("#_autoRefreshTokenTick()",`access token expires in ${n} ticks, a tick lasts ${ea}ms, refresh threshold is 3 ticks`),n<=3&&await this._callRefreshToken(i.refresh_token)})}catch(r){console.error("Auto refresh tick failed with error. This is likely a transient error.",r)}}finally{this._debug("#_autoRefreshTokenTick()","end")}})}catch(a){if(a instanceof Na)this._debug("auto refresh token tick lock not available");else throw a}return}if(this.refreshingDeferred!==null){this._debug("#_autoRefreshTokenTick()","refresh already in flight, skipping");return}try{let a=Date.now();try{await this._useSession(async r=>{let{data:{session:i}}=r;if(!i||!i.refresh_token||!i.expires_at){this._debug("#_autoRefreshTokenTick()","no session");return}let n=Math.floor((i.expires_at*1e3-a)/ea);this._debug("#_autoRefreshTokenTick()",`access token expires in ${n} ticks, a tick lasts ${ea}ms, refresh threshold is 3 ticks`),n<=3&&await this._callRefreshToken(i.refresh_token)})}catch(r){console.error("Auto refresh tick failed with error. This is likely a transient error.",r)}}finally{this._debug("#_autoRefreshTokenTick()","end")}}async _handleVisibilityChange(){if(this._debug("#_handleVisibilityChange()"),!P()||!(window!=null&&window.addEventListener))return this.autoRefreshToken&&this.startAutoRefresh(),!1;try{this.visibilityChangedCallback=async()=>{try{await this._onVisibilityChanged(!1)}catch(a){this._debug("#visibilityChangedCallback","error",a)}},window?.addEventListener("visibilitychange",this.visibilityChangedCallback),await this._onVisibilityChanged(!0)}catch(a){console.error("_handleVisibilityChange",a)}}async _onVisibilityChanged(a){let r=`#_onVisibilityChanged(${a})`;if(this._debug(r,"visibilityState",document.visibilityState),document.visibilityState==="visible"){if(this.autoRefreshToken&&this._startAutoRefresh(),!a)if(await this.initializePromise,this.lock!=null)await this._acquireLock(this.lockAcquireTimeout,async()=>{if(document.visibilityState!=="visible"){this._debug(r,"acquired the lock to recover the session, but the browser visibilityState is no longer visible, aborting");return}await this._recoverAndRefresh()});else{if(document.visibilityState!=="visible"){this._debug(r,"visibilityState is no longer visible, skipping recovery");return}await this._recoverAndRefresh()}}else document.visibilityState==="hidden"&&this.autoRefreshToken&&this._stopAutoRefresh()}async _getUrlForProvider(a,r,i){let n=i?.redirectTo,l=null,t=null,s=null;this.flowType==="pkce"&&([l,t,s]=await this._getCodeChallengeAndMethod(),n=this._maybeAppendFlowIdToRedirect(n,s));let k=[`provider=${encodeURIComponent(r)}`];if(n&&k.push(`redirect_to=${encodeURIComponent(n)}`),i?.scopes&&k.push(`scopes=${encodeURIComponent(i.scopes)}`),l!=null&&t!=null){let d=new URLSearchParams({code_challenge:`${encodeURIComponent(l)}`,code_challenge_method:`${encodeURIComponent(t)}`});k.push(d.toString())}if(i?.queryParams){let d=new URLSearchParams(i.queryParams);k.push(d.toString())}return i?.skipBrowserRedirect&&k.push(`skip_http_redirect=${i.skipBrowserRedirect}`),{url:`${a}?${k.join("&")}`,flowId:s}}_maybeAppendFlowIdToRedirect(a,r){return!a||!r||!this.experimental.appendPkceFlowIdToRedirects?a??void 0:cl(a,r)}async _getCodeChallengeAndMethod(a=!1){return bl(this.storage,this.storageKey,a,r=>this._debug("#_getCodeChallengeAndMethod()","evicted oldest pending PKCE verifier slot",r))}async _unenroll(a){try{return await this._useSession(async r=>{let{data:i,error:n}=r;return n?this._returnResult({data:null,error:n}):await f(this.fetch,"DELETE",`${this.url}/factors/${a.factorId}`,{headers:this.headers,jwt:i?.session?.access_token})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _enroll(a){try{return await this._useSession(async r=>{let{data:i,error:n}=r;if(n)return this._returnResult({data:null,error:n});let l=Object.assign({friendly_name:a.friendlyName,factor_type:a.factorType},a.factorType==="phone"?{phone:a.phone}:a.factorType==="totp"?{issuer:a.issuer}:{}),{data:t,error:s}=await f(this.fetch,"POST",`${this.url}/factors`,{body:l,headers:this.headers,jwt:i?.session?.access_token});return s?this._returnResult({data:null,error:s}):(a.factorType==="totp"&&t.type==="totp"&&t?.totp?.qr_code&&(t.totp.qr_code=`data:image/svg+xml;utf-8,${t.totp.qr_code}`),this._returnResult({data:t,error:null}))})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _verify(a){let r=async()=>{try{return await this._useSession(async i=>{let{data:n,error:l}=i;if(l)return this._returnResult({data:null,error:l});let t=Object.assign({challenge_id:a.challengeId},"webauthn"in a?{webauthn:Object.assign(Object.assign({},a.webauthn),{credential_response:a.webauthn.type==="create"?Ur(a.webauthn.credential_response):Fr(a.webauthn.credential_response)})}:{code:a.code}),{data:s,error:k}=await f(this.fetch,"POST",`${this.url}/factors/${a.factorId}/verify`,{body:t,headers:this.headers,jwt:n?.session?.access_token});return k?this._returnResult({data:null,error:k}):(await this._saveSession(Object.assign({expires_at:Math.round(Date.now()/1e3)+s.expires_in},s)),await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED",s),this._returnResult({data:s,error:k}))})}catch(i){if(b(i))return this._returnResult({data:null,error:i});throw i}};return this.lock==null?r():this._acquireLock(this.lockAcquireTimeout,r)}async _challenge(a){let r=async()=>{try{return await this._useSession(async i=>{let{data:n,error:l}=i;if(l)return this._returnResult({data:null,error:l});let t=await f(this.fetch,"POST",`${this.url}/factors/${a.factorId}/challenge`,{body:a,headers:this.headers,jwt:n?.session?.access_token});if(t.error)return t;let{data:s}=t;if(s.type!=="webauthn")return{data:s,error:null};switch(s.webauthn.type){case"create":return{data:Object.assign(Object.assign({},s),{webauthn:Object.assign(Object.assign({},s.webauthn),{credential_options:Object.assign(Object.assign({},s.webauthn.credential_options),{publicKey:$r(s.webauthn.credential_options.publicKey)})})}),error:null};case"request":return{data:Object.assign(Object.assign({},s),{webauthn:Object.assign(Object.assign({},s.webauthn),{credential_options:Object.assign(Object.assign({},s.webauthn.credential_options),{publicKey:xr(s.webauthn.credential_options.publicKey)})})}),error:null}}})}catch(i){if(b(i))return this._returnResult({data:null,error:i});throw i}};return this.lock==null?r():this._acquireLock(this.lockAcquireTimeout,r)}async _challengeAndVerify(a){let{data:r,error:i}=await this._challenge({factorId:a.factorId});return i?this._returnResult({data:null,error:i}):await this._verify({factorId:a.factorId,challengeId:r.id,code:a.code})}async _listFactors(){let{data:{user:a},error:r}=await this.getUser();if(r)return{data:null,error:r};let i={all:[],phone:[],totp:[],webauthn:[],recovery_code:[]};for(let n of a?.factors??[])i.all.push(n),n.status==="verified"&&n.factor_type in i&&Array.isArray(i[n.factor_type])&&i[n.factor_type].push(n);return{data:i,error:null}}async _getAuthenticatorAssuranceLevel(a){if(a)try{let{payload:k}=ee(a),d=null;k.aal&&(d=k.aal);let m=d,{data:{user:h},error:c}=await this.getUser(a);if(c)return this._returnResult({data:null,error:c});(h?.factors?.filter(B=>B.status==="verified")??[]).length>0&&(m="aal2");let S=k.amr||[];return{data:{currentLevel:d,nextLevel:m,currentAuthenticationMethods:S},error:null}}catch(k){if(b(k))return this._returnResult({data:null,error:k});throw k}let{data:{session:r},error:i}=await this.getSession();if(i)return this._returnResult({data:null,error:i});if(!r)return{data:{currentLevel:null,nextLevel:null,currentAuthenticationMethods:[]},error:null};let{payload:n}=ee(r.access_token),l=null;n.aal&&(l=n.aal);let t=l;(r.user.factors?.filter(k=>k.status==="verified")??[]).length>0&&(t="aal2");let s=n.amr||[];return{data:{currentLevel:l,nextLevel:t,currentAuthenticationMethods:s},error:null}}async _getRecoveryCodesStatus(){Ga(this.experimental);try{return await this._useSession(async a=>{let{data:r,error:i}=a;if(i)return this._returnResult({data:null,error:i});let{data:n,error:l}=await f(this.fetch,"GET",`${this.url}/factors/recovery-codes`,{headers:this.headers,jwt:r?.session?.access_token});return l?this._returnResult({data:null,error:l}):this._returnResult({data:n,error:null})})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async _generateRecoveryCodes(a){Ga(this.experimental);try{return await this._useSession(async r=>{let{data:i,error:n}=r;if(n)return this._returnResult({data:null,error:n});let{data:l,error:t}=await f(this.fetch,"POST",`${this.url}/factors/recovery-codes`,{body:a?.friendlyName?{friendly_name:a.friendlyName}:void 0,headers:this.headers,jwt:i?.session?.access_token});return t?this._returnResult({data:null,error:t}):this._returnResult({data:l,error:null})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _verifyRecoveryCode(a){Ga(this.experimental);let r=async()=>{try{return await this._useSession(async i=>{let{data:n,error:l}=i;if(l)return this._returnResult({data:null,error:l});let{data:t,error:s}=await f(this.fetch,"POST",`${this.url}/factors/recovery-codes/verify`,{body:{code:a.code},headers:this.headers,jwt:n?.session?.access_token});if(s)return this._returnResult({data:null,error:s});let k=Object.assign({expires_at:Er(t.expires_in)},t);return await this._saveSession(k),await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED",k),this._returnResult({data:t,error:null})})}catch(i){if(b(i))return this._returnResult({data:null,error:i});throw i}};return this.lock==null?r():this._acquireLock(this.lockAcquireTimeout,r)}async _regenerateRecoveryCodes(){Ga(this.experimental);try{return await this._useSession(async a=>{let{data:r,error:i}=a;if(i)return this._returnResult({data:null,error:i});let{data:n,error:l}=await f(this.fetch,"POST",`${this.url}/factors/recovery-codes/regenerate`,{headers:this.headers,jwt:r?.session?.access_token});return l?this._returnResult({data:null,error:l}):this._returnResult({data:n,error:null})})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async _unenrollRecoveryCodes(){Ga(this.experimental);try{return await this._useSession(async a=>{let{data:r,error:i}=a;if(i)return this._returnResult({data:null,error:i});let{data:n,error:l}=await f(this.fetch,"DELETE",`${this.url}/factors/recovery-codes`,{headers:this.headers,jwt:r?.session?.access_token});return l?this._returnResult({data:null,error:l}):this._returnResult({data:n,error:null})})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async _getAuthorizationDetails(a){try{return await this._useSession(async r=>{let{data:{session:i},error:n}=r;return n?this._returnResult({data:null,error:n}):i?await f(this.fetch,"GET",`${this.url}/oauth/authorizations/${a}`,{headers:this.headers,jwt:i.access_token,xform:l=>({data:l,error:null})}):this._returnResult({data:null,error:new C})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _approveAuthorization(a,r){try{return await this._useSession(async i=>{let{data:{session:n},error:l}=i;if(l)return this._returnResult({data:null,error:l});if(!n)return this._returnResult({data:null,error:new C});let t=await f(this.fetch,"POST",`${this.url}/oauth/authorizations/${a}/consent`,{headers:this.headers,jwt:n.access_token,body:{action:"approve"},xform:s=>({data:s,error:null})});return t.data&&t.data.redirect_url&&P()&&!r?.skipBrowserRedirect&&window.location.assign(t.data.redirect_url),t})}catch(i){if(b(i))return this._returnResult({data:null,error:i});throw i}}async _denyAuthorization(a,r){try{return await this._useSession(async i=>{let{data:{session:n},error:l}=i;if(l)return this._returnResult({data:null,error:l});if(!n)return this._returnResult({data:null,error:new C});let t=await f(this.fetch,"POST",`${this.url}/oauth/authorizations/${a}/consent`,{headers:this.headers,jwt:n.access_token,body:{action:"deny"},xform:s=>({data:s,error:null})});return t.data&&t.data.redirect_url&&P()&&!r?.skipBrowserRedirect&&window.location.assign(t.data.redirect_url),t})}catch(i){if(b(i))return this._returnResult({data:null,error:i});throw i}}async _listOAuthGrants(){try{return await this._useSession(async a=>{let{data:{session:r},error:i}=a;return i?this._returnResult({data:null,error:i}):r?await f(this.fetch,"GET",`${this.url}/user/oauth/grants`,{headers:this.headers,jwt:r.access_token,xform:n=>({data:n,error:null})}):this._returnResult({data:null,error:new C})})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async _revokeOAuthGrant(a){try{return await this._useSession(async r=>{let{data:{session:i},error:n}=r;return n?this._returnResult({data:null,error:n}):i?(await f(this.fetch,"DELETE",`${this.url}/user/oauth/grants`,{headers:this.headers,jwt:i.access_token,query:{client_id:a.clientId},noResolveJson:!0}),{data:{},error:null}):this._returnResult({data:null,error:new C})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async fetchJwk(a,r={keys:[]}){let i=r.keys.find(s=>s.kid===a);if(i)return i;let n=Date.now();if(i=this.jwks.keys.find(s=>s.kid===a),i&&this.jwks_cached_at+6e5>n)return i;let{data:l,error:t}=await f(this.fetch,"GET",`${this.url}/.well-known/jwks.json`,{headers:this.headers});if(t)throw t;return!l.keys||l.keys.length===0||(this.jwks=l,this.jwks_cached_at=n,i=l.keys.find(s=>s.kid===a),!i)?null:i}async getClaims(a,r={}){try{let i=a;if(!i){let{data:c,error:S}=await this.getSession();if(S||!c.session)return this._returnResult({data:null,error:S});i=c.session.access_token}let{header:n,payload:l,signature:t,raw:{header:s,payload:k}}=ee(i);if(!r?.allowExpired)try{pl(l.exp)}catch(c){throw new Aa(c instanceof Error?c.message:"JWT validation failed")}let d=!n.alg||n.alg.startsWith("HS")||!n.kid||!("crypto"in globalThis&&"subtle"in globalThis.crypto)?null:await this.fetchJwk(n.kid,r?.keys?{keys:r.keys}:r?.jwks);if(!d){let{error:c}=await this.getUser(i);if(c)throw c;return{data:{claims:l,header:n,signature:t},error:null}}let m=vl(n.alg),h=await crypto.subtle.importKey("jwk",d,m,!0,["verify"]);if(!await crypto.subtle.verify(m,h,t,rl(`${s}.${k}`)))throw new Aa("Invalid JWT signature");return{data:{claims:l,header:n,signature:t},error:null}}catch(i){if(b(i))return this._returnResult({data:null,error:i});throw i}}async signInWithPasskey(a){try{if(!le())return this._returnResult({data:null,error:new $("Browser does not support WebAuthn",null)});let{data:r,error:i}=await this._startPasskeyAuthentication({options:{captchaToken:a?.options?.captchaToken}});if(i||!r)return this._returnResult({data:null,error:i});let{data:n,error:l}=await Vr({publicKey:xr(r.options),signal:a?.options?.signal??Ie.createNewAbortSignal(),mediation:a?.options?.mediation});if(l||!n)return this._returnResult({data:null,error:l??new $("WebAuthn ceremony failed",null)});let t=Fr(n);return this._verifyPasskeyAuthentication({challengeId:r.challenge_id,credential:t})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async registerPasskey(a){try{if(!le())return this._returnResult({data:null,error:new $("Browser does not support WebAuthn",null)});let{data:r,error:i}=await this._startPasskeyRegistration();if(i||!r)return this._returnResult({data:null,error:i});let{data:n,error:l}=await qr({publicKey:$r(r.options),signal:a?.options?.signal??Ie.createNewAbortSignal()});if(l||!n)return this._returnResult({data:null,error:l??new $("WebAuthn ceremony failed",null)});let t=Ur(n);return this._verifyPasskeyRegistration({challengeId:r.challenge_id,credential:t})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _startPasskeyRegistration(){try{return await this._useSession(async a=>{let{data:{session:r},error:i}=a;if(i)return this._returnResult({data:null,error:i});if(!r)return this._returnResult({data:null,error:new C});let{data:n,error:l}=await f(this.fetch,"POST",`${this.url}/passkeys/registration/options`,{headers:this.headers,jwt:r.access_token,body:{}});return l?this._returnResult({data:null,error:l}):this._returnResult({data:n,error:null})})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async _verifyPasskeyRegistration(a){try{return await this._useSession(async r=>{let{data:{session:i},error:n}=r;if(n)return this._returnResult({data:null,error:n});if(!i)return this._returnResult({data:null,error:new C});let{data:l,error:t}=await f(this.fetch,"POST",`${this.url}/passkeys/registration/verify`,{headers:this.headers,jwt:i.access_token,body:{challenge_id:a.challengeId,credential:a.credential}});return t?this._returnResult({data:null,error:t}):this._returnResult({data:l,error:null})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _startPasskeyAuthentication(a){try{let{data:r,error:i}=await f(this.fetch,"POST",`${this.url}/passkeys/authentication/options`,{headers:this.headers,body:{gotrue_meta_security:{captcha_token:a?.options?.captchaToken}}});return i?this._returnResult({data:null,error:i}):this._returnResult({data:r,error:null})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _verifyPasskeyAuthentication(a){try{let{data:r,error:i}=await f(this.fetch,"POST",`${this.url}/passkeys/authentication/verify`,{headers:this.headers,body:{challenge_id:a.challengeId,credential:a.credential},xform:x});return i?this._returnResult({data:null,error:i}):(r.session&&(await this._saveSession(r.session),await this._notifyAllSubscribers("SIGNED_IN",r.session)),this._returnResult({data:r,error:null}))}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _listPasskeys(){try{return await this._useSession(async a=>{let{data:{session:r},error:i}=a;if(i)return this._returnResult({data:null,error:i});if(!r)return this._returnResult({data:null,error:new C});let{data:n,error:l}=await f(this.fetch,"GET",`${this.url}/passkeys`,{headers:this.headers,jwt:r.access_token,xform:t=>({data:t,error:null})});return l?this._returnResult({data:null,error:l}):this._returnResult({data:n,error:null})})}catch(a){if(b(a))return this._returnResult({data:null,error:a});throw a}}async _updatePasskey(a){try{return await this._useSession(async r=>{let{data:{session:i},error:n}=r;if(n)return this._returnResult({data:null,error:n});if(!i)return this._returnResult({data:null,error:new C});let{data:l,error:t}=await f(this.fetch,"PATCH",`${this.url}/passkeys/${a.passkeyId}`,{headers:this.headers,jwt:i.access_token,body:{friendly_name:a.friendlyName}});return t?this._returnResult({data:null,error:t}):this._returnResult({data:l,error:null})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}async _deletePasskey(a){try{return await this._useSession(async r=>{let{data:{session:i},error:n}=r;if(n)return this._returnResult({data:null,error:n});if(!i)return this._returnResult({data:null,error:new C});let{error:l}=await f(this.fetch,"DELETE",`${this.url}/passkeys/${a.passkeyId}`,{headers:this.headers,jwt:i.access_token,noResolveJson:!0});return l?this._returnResult({data:null,error:l}):this._returnResult({data:null,error:null})})}catch(r){if(b(r))return this._returnResult({data:null,error:r});throw r}}};Zr.nextInstanceID={};var Xr=Zr,$l=He,Qr=Xr,xl=class extends Qr{constructor(e){super(e)}},ai=class{constructor(e,a,r){this.supabaseUrl=e,this.supabaseKey=a;let i=Wn(e);if(!a)throw Error("supabaseKey is required.");jn(a),Yn(r),this.realtimeUrl=new URL("realtime/v1",i),this.realtimeUrl.protocol=this.realtimeUrl.protocol.replace("http","ws"),this.authUrl=new URL("auth/v1",i),this.storageUrl=new URL("storage/v1",i),this.functionsUrl=new URL("functions/v1",i);let n=`sb-${i.hostname.split(".")[0]}-auth-token`,l={db:Bn,realtime:En,auth:{...Kn,storageKey:n},global:Tn,tracePropagation:Dn},t=Fn(r??{},l);this.settings=t,this.storageKey=t.auth.storageKey??"",this.headers=t.global.headers??{},t.accessToken?(this.accessToken=t.accessToken,this.auth=new Proxy({},{get:(s,k)=>{throw Error(`@supabase/supabase-js: Supabase Client is configured with the accessToken option, accessing supabase.auth.${String(k)} is not possible`)}})):this.auth=this._initSupabaseAuthClient(t.auth??{},this.headers,pe(t.global.fetch)),this.fetch=ve(a,e,this._getSessionToken.bind(this),t.global.fetch,t.tracePropagation),this.functionsFetch=ve(a,e,this._getSessionToken.bind(this),t.global.fetch,t.tracePropagation,{omitApiKeyAsBearer:!0}),this.realtime=this._initRealtimeClient({headers:this.headers,accessToken:this._getAccessToken.bind(this),fetch:this.fetch,...t.realtime}),this.accessToken&&Promise.resolve(this.accessToken()).then(s=>this.realtime.setAuth(s)).catch(s=>console.warn("Failed to set initial Realtime auth token:",s)),this.rest=new ui(new URL("rest/v1",i).href,{headers:this.headers,schema:t.db.schema,fetch:pe(t.global.fetch),wrapFetch:s=>ve(a,e,this._getSessionToken.bind(this),s,t.tracePropagation),timeout:t.db.timeout,urlLengthLimit:t.db.urlLengthLimit,retry:t.db.retry}),this.storage=new fn(this.storageUrl.href,this.headers,this.fetch,r?.storage),t.accessToken||this._listenForAuthEvents()}get functions(){return new g(this.functionsUrl.href,{headers:this.headers,customFetch:this.functionsFetch})}from(e,a){return this.rest.from(e,a)}schema(e){return this.rest.schema(e)}getOpenApiSpec(){return this.rest.getOpenApiSpec()}rpc(e,a={},r={head:!1,get:!1,count:void 0}){return this.rest.rpc(e,a,r)}channel(e,a={config:{}}){return this.realtime.channel(e,a)}getChannels(){return this.realtime.getChannels()}removeChannel(e){return this.realtime.removeChannel(e)}removeAllChannels(){return this.realtime.removeAllChannels()}async _getSessionToken(){if(this.accessToken)return await this.accessToken();let{data:e}=await this.auth.getSession();return e.session?.access_token??null}async _getAccessToken(){return await this._getSessionToken()??this.supabaseKey}_initSupabaseAuthClient({autoRefreshToken:e,persistSession:a,detectSessionInUrl:r,storage:i,userStorage:n,storageKey:l,flowType:t,lock:s,debug:k,throwOnError:d,experimental:m,lockAcquireTimeout:h,skipAutoInitialize:c},S,B){let w={Authorization:`Bearer ${this.supabaseKey}`,apikey:`${this.supabaseKey}`};return new xl({url:this.authUrl.href,headers:{...w,...S},storageKey:l,autoRefreshToken:e,persistSession:a,detectSessionInUrl:r,storage:i,userStorage:n,flowType:t,lock:s,debug:k,throwOnError:d,experimental:m,fetch:B,lockAcquireTimeout:h,skipAutoInitialize:c,hasCustomAuthorizationHeader:Object.keys(this.headers).some(D=>D.toLowerCase()==="authorization")})}_initRealtimeClient(e){return new nr(this.realtimeUrl.href,{...e,params:{apikey:this.supabaseKey,...e?.params}})}_listenForAuthEvents(){return this.auth.onAuthStateChange((e,a)=>{this._handleTokenChanged(e,"CLIENT",a?.access_token)})}_handleTokenChanged(e,a,r){(e==="TOKEN_REFRESHED"||e==="SIGNED_IN"||e==="INITIAL_SESSION")&&this.changedAccessToken!==r?(this.changedAccessToken=r,this.realtime.setAuth(r)):e==="SIGNED_OUT"&&(this.realtime.setAuth(),a=="STORAGE"&&this.auth.signOut(),this.changedAccessToken=void 0)}};let Ul=(e,a,r)=>new ai(e,a,r);function Fl(){if(typeof window<"u"||globalThis.Deno!==void 0)return!1;let e=globalThis.process;if(!e)return!1;let a=e.version;if(a==null)return!1;let r=a.match(/^v(\d+)\./);return r?parseInt(r[1],10)<=20:!1}return Fl()&&console.warn("⚠️  Node.js 20 and below are deprecated and will no longer be supported in future versions of @supabase/supabase-js. Please upgrade to Node.js 22 or later. For more information, visit: https://github.com/orgs/supabase/discussions/45715"),u.AuthAdminApi=$l,u.AuthApiError=_r,u.AuthClient=Qr,u.AuthError=wa,u.AuthImplicitGrantRedirectError=Ca,u.AuthInvalidCredentialsError=Ra,u.AuthInvalidJwtError=Aa,u.AuthInvalidTokenResponseError=da,u.AuthPKCECodeVerifierMissingError=Sr,u.AuthPKCEGrantCodeExchangeError=Ae,u.AuthRefreshDiscardedError=Te,u.AuthRetryableFetchError=Pa,u.AuthSessionMissingError=C,u.AuthUnknownError=$,u.AuthWeakPasswordError=Ke,u.CustomAuthError=F,Object.defineProperty(u,"FunctionRegion",{enumerable:!0,get:function(){return y}}),u.FunctionsError=M,u.FunctionsFetchError=A,u.FunctionsHttpError=o,u.FunctionsRelayError=_,u.GoTrueAdminApi=He,u.GoTrueClient=Xr,u.NavigatorLockAcquireTimeoutError=Me,u.PostgrestError=z,u.REALTIME_CHANNEL_STATES=Yi,Object.defineProperty(u,"REALTIME_LISTEN_TYPES",{enumerable:!0,get:function(){return sa}}),Object.defineProperty(u,"REALTIME_POSTGRES_CHANGES_LISTEN_EVENT",{enumerable:!0,get:function(){return er}}),Object.defineProperty(u,"REALTIME_PRESENCE_LISTEN_EVENTS",{enumerable:!0,get:function(){return Xe}}),Object.defineProperty(u,"REALTIME_SUBSCRIBE_STATES",{enumerable:!0,get:function(){return aa}}),u.RealtimeChannel=rr,u.RealtimeClient=nr,u.RealtimePostgresFilterBuilder=ce,u.RealtimePresence=Qe,u.SIGN_OUT_SCOPES=ie,u.StorageApiError=Ja,u.SupabaseClient=ai,u.WebSocketFactory=$e,u.createClient=Ul,u.isAuthApiError=Se,u.isAuthError=b,u.isAuthImplicitGrantRedirectError=wr,u.isAuthPKCECodeVerifierMissingError=Jn,u.isAuthRefreshDiscardedError=Be,u.isAuthRetryableFetchError=Sa,u.isAuthSessionMissingError=Oa,u.isAuthWeakPasswordError=Zn,u.lockInternals=q,u.navigatorLock=El,u.postgresChangesFilter=Ni,u.processLock=Dl,u})({});if(Object.hasOwn||(Object.hasOwn=(u,p)=>Object.prototype.hasOwnProperty.call(u,p)),window.AbortSignal&&!AbortSignal.timeout&&(AbortSignal.timeout=u=>{const p=new AbortController;return setTimeout(()=>p.abort(),u),p.signal}),self!==top){document.documentElement.hidden=!0;try{top.location.href=location.href}catch{}}const DERS=[],KONU={},URET={};function ders(u,p,v,E,M){const A={id:u,ad:p,renk:v,saat:E,u:[]};DERS.push(A),oku(A,M)}function ek(u){oku(null,u)}const YENI=[];function yeniKonu(u,p){const v=Object.keys(KONU).length;oku(DERS.find(E=>E.id===u),p),YENI.push(...Object.keys(KONU).slice(v))}function oku(u,p){let v,E;for(const M of p.split(`
`)){const A=M.trim();if(!A)continue;if(!/^(#|##|[-!*?ebdr]) /.test(A)&&v?.ip.length){v.ip[v.ip.length-1]+=`
`+A;continue}if(A.startsWith("[[")){v.r.push({c:A});continue}if(A.startsWith("## ")&&!u){if(v=KONU[A.slice(3).trim()],!v)throw Error("Konu yok: "+A);continue}if(A.startsWith("## ")){const[y,g]=A.slice(3).split("|").map(z=>z.trim());v={id:y,ad:g,ders:u,r:[],a:[],ip:[],ev:[],s:[],e:[],b:[],d:[]},E.k.push(v),KONU[y]=v;continue}const _=A[0],o=A.slice(2).trim();if(_==="#")E=u.u.find(y=>y.ad===o),E||u.u.push(E={ad:o,k:[]});else if(_==="-")v.a.push(o);else if(_==="!")v.ip.push(o);else if(_==="*")v.ev.push(o);else if(_==="r"){const[y,g,z]=o.split(" | ");v.r.push({tur:y,b:g,l:z.split("; ").map(K=>{const H=K.indexOf(":",2);return[K.slice(0,H),K.slice(H+1)]})})}else if(_==="e")v.e=o.split(";").map(y=>y.split("=").map(g=>g.trim()));else if(_==="b"){const[y,g]=o.split("|");v.b.push([y.trim(),g.trim().split("/")])}else if(_==="d"){const[y,g]=o.split("|");v.d.push([y.trim(),g.trim()==="D"])}else if(_==="?"){const y=o.indexOf(" = ",o.lastIndexOf("|")),g=y>0?o.slice(y+3):"",z=(y>0?o.slice(0,y):o).split("|").map(H=>H.trim());let K=i32(v.id+z[0]);v.s.some(H=>H.k===K)&&(K=i32(v.id+z[0]+z[1])),v.s.push({k:K,t:v.id,q:z[0],o:z.slice(1),y:g})}else throw Error("Bilinmeyen satır: "+A)}}function i32(u){let p=5381;for(const v of u)p=(p*33^v.codePointAt(0))>>>0;return p.toString(36)}const SIMGE={akarsu:'<path d="M6 3c4 4-3 6 0 10s-3 5 0 8M12 3c4 4-3 6 0 10s-3 5 0 8M18 3c4 4-3 6 0 10s-3 5 0 8"/>',palet:'<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2 0-1.200-.8-1.500-.8-2.500 0-.9.7-1.500 1.800-1.500h2a4 4 0 0 0 4-4C21 6.500 17 3 12 3z"/><path d="M7.500 12h.01M9.500 8h.01M14.500 7.500h.01M17.500 11h.01"/>',asagi:'<path d="m6 9 6 6 6-6"/>',canli:'<circle cx="12" cy="12" r="2"/><path d="M8 16a5.700 5.700 0 0 1 0-8M16 8a5.700 5.700 0 0 1 0 8M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14"/>',duyurular:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7 2.500 8h-17C3.500 16 6 15 6 9zM10 20.500a2.200 2.200 0 0 0 4 0"/>',kilavuz:'<path d="M4 5c3-1 6-.5 8 1.500C14 4.500 17 4 20 5v14c-3-1-6-.5-8 1.500C10 18.500 7 18 4 19zM12 6.500v14"/>',yenilikler:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500 18 18M18 6l-2.500 2.500M8.500 15.500 6 18"/>',gizlilik:'<rect x="5" y="11" width="14" height="10" rx="1.500"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>',temizlik:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',nabiz:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',kalkan:'<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/><path class="k" d="m9 12 2 2 4-4"/>',sunucu:'<rect x="3" y="4" width="18" height="7" rx="1.500"/><rect x="3" y="13" width="18" height="7" rx="1.500"/><path d="M7 7.500h.01M7 16.500h.01M11 7.500h6M11 16.500h6"/>',ayarla:'<path d="M3 6h8M15 6h6M3 12h3M10 12h11M3 18h11M18 18h3"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',cikis:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',gunluk:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',bayrak:'<path d="M5 22V3M5 4h13l-3 4.500 3 4.500H5"/>',katman:'<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>',pusula:'<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',zil:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7 2.500 8h-17C3.500 16 6 15 6 9z"/><path class="k" d="M10 20.500a2.200 2.200 0 0 0 4 0"/>',zarf:'<path d="M3 5.500h18v13H3z"/><path class="k" d="M3.500 6l8.500 7 8.500-7"/>',yenik:'<path d="M5 3h10l4 4v14H5zM14.500 3v4.500H19"/><path class="k" d="M8.500 12h7M8.500 16h5"/>',kitaplar:'<path d="M4 4h4v16H4zM8 6h4v14H8zM13 6.500l3.800-1 3.700 13.700-3.800 1z"/>',oyunlar:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.4-1.4A2 2 0 0 1 9.8 16h4.4a2 2 0 0 1 1.4.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.5-.6-6.6-.7-7.4A4 4 0 0 0 17.3 5z"/>',istek:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>',sohbet:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />',rehber:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" />',dag:'<path d="m8 3 4 8 5-5 5 15H2z" />',gol:'<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /> <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /> <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />',ova:'<path d="M2 20h20" /> <path d="M4 20c3-6 5-6 8 0" /> <path d="M13 20c2-4 4-4 7 0" /> <circle cx="17" cy="7" r="3" />',ara:'<circle cx="11" cy="11" r="8" /> <path d="m21 21-4.3-4.3" />',yildiz:'<path d="M11.5 2.3a.53.53 0 0 1 .95 0l2.3 4.68a2.1 2.1 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.1 2.1 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.1 2.1 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.1 2.1 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.9l5.16-.76a2.1 2.1 0 0 0 1.6-1.16z" />',harita:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /> <path d="M9 3v15" /> <path d="M15 6v15" />',ana:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',menu:'<path d="M4 6h16" /> <path d="M4 12h16" /> <path d="M4 18h16" />',tarih:'<rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M16 2v4" /> <path d="M8 2v4" /> <path d="M3 10h18" /> <path d="M12 14v3l2 1" />',profil:'<rect width="18" height="18" x="3" y="3" rx="2" /> <circle cx="12" cy="10" r="3" /> <path d="M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />',panel:'<rect width="7" height="9" x="3" y="3" rx="1" /> <rect width="7" height="5" x="14" y="3" rx="1" /> <rect width="7" height="9" x="14" y="12" rx="1" /> <rect width="7" height="5" x="3" y="16" rx="1" />',sozluk:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" /> <path d="m8 13 4-7 4 7" /> <path d="M9.1 11h5.7" />',sor:'<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />',iletisim:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />',onay:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <polyline points="16 11 18 13 22 9" />',gorunum:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /> <circle cx="12" cy="12" r="3" />',turkce:'<path d="M12 7v14" /> <path d="M16 12h2" /> <path d="M16 8h2" /> <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" /> <path d="M6 12h2" /> <path d="M6 8h2" />',matematik:'<rect width="16" height="20" x="4" y="2" rx="2" /> <line x1="8" x2="16" y1="6" y2="6" /> <line x1="16" x2="16" y1="14" y2="18" /> <path d="M16 10h.01" /> <path d="M12 10h.01" /> <path d="M8 10h.01" /> <path d="M12 14h.01" /> <path d="M8 14h.01" /> <path d="M12 18h.01" /> <path d="M8 18h.01" />',fen:'<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" /> <path d="M8.5 2h7" /> <path d="M7 16h10" />',sosyal:'<circle cx="12" cy="12" r="10" /> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /> <path d="M2 12h20" />',ingilizce:'<path d="m5 8 6 6" /> <path d="m4 14 6-6 2-3" /> <path d="M2 5h12" /> <path d="M7 2h1" /> <path d="m22 22-5-10-5 10" /> <path d="M14 18h6" />',din:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9" /> <path d="M20 3v4" /> <path d="M22 5h-4" />',insan:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /> <path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66" /> <path d="m18 15-2-2" /> <path d="m15 18-2-2" />',trafik:'<path d="M9.3 6.2a4.55 4.55 0 0 0 5.4 0" /> <path d="M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3" /> <path d="M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5Z" /> <path d="m7.5 12.2-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8" />',sanat:'<circle cx="13.5" cy="6.5" r=".5" fill="currentColor" /> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" /> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" /> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" /> <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />',deneme:'<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /> <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /> <path d="m9 14 2 2 4-4" />',yanlislar:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /> <path d="M3 3v5h5" />',ilerleme:'<path d="M3 3v16a2 2 0 0 0 2 2h16" /> <path d="M18 17V9" /> <path d="M13 17V5" /> <path d="M8 17v-3" />',uyeler:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" />',cevrim:'<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" /> <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" /> <circle cx="12" cy="12" r="2" /> <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" /> <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />',hesap:'<path d="M18 20a6 6 0 0 0-12 0" /> <circle cx="12" cy="10" r="4" /> <circle cx="12" cy="12" r="10" />',mail:'<rect width="20" height="16" x="2" y="4" rx="2" /> <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />',kilit:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2" /> <path d="M7 11V7a5 5 0 0 1 10 0v4" />',kisi:'<circle cx="12" cy="8" r="5" /> <path d="M20 21a8 8 0 0 0-16 0" />'};function simge(u){return SIMGE[u]?`<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[u]}</svg>`:""}const rozet=u=>`<span class="rz" style="--c:${u.renk}">${simge(u.id)}</span>`,KSIM={"tr-es-zit":"↔️","tr-es-sesli":"👂","tr-gercek-mecaz":"🎭","tr-deyim":"🗣️","tr-neden-sonuc":"🔗","tr-gercek-hayal":"🦄","tr-ana-fikir":"💡","tr-hikaye":"📖","tr-metin-turleri":"📊","tr-hece-ek":"🧩","tr-ad-sifat":"🏷️","tr-buyuk-harf":"🔠","tr-yazim":"✏️","tr-noktalama":"❗","tr-yazma":"✉️","tr-at-gercek":"🧚","tr-at-baslik":"📰","tr-at-sirala":"🔢","tr-db-hece":"✂️","tr-db-tur":"🏃","tr-oa-siir":"🪶","tr-oa-ozet":"📝","tr-dd-neden":"💬","tr-dd-sozcuk":"🔤","tr2-kok":"🌱","tr2-esanlam2":"🔁","tr2-terim":"📐","tr2-somut":"☁️","tr2-soru-cumle":"❓","tr2-kosul":"🎯","tr2-abarti":"🎈","tr2-paragraf":"📄","tr2-kisaltma":"🔡","tr2-kesme":"🖋️","tr2-sik-hata":"🚫","tr2-buyukunlu":"🅰️","tr2-fabl":"🦊","tr2-masal2":"🏰","tr2-gunluk":"📔","tr2-dilekce":"📨","tr2-siir2":"🌹","tr2-medya":"📺","tr2-dinleme":"🎧","tr2-kutuphane":"📚","tr2-okuma-kirlangic":"🐦","tr2-sunum":"🎤","mat-okuma":"🔢","mat-siralama":"📶","mat-toplama":"➕","mat-cikarma":"➖","mat-carpma":"✖️","mat-bolme":"➗","mat-problem":"🧠","mat-kesir":"🍕","mat-kesir-islem":"🍰","mat-zaman":"⏰","mat-uzunluk":"📏","mat-cevre":"🔲","mat-alan":"🟦","mat-tartma":"⚖️","mat-sivi":"🧪","mat-sekil":"🧊","mat-aci":"📐","mat-simetri":"🦋","mat-veri":"📊","mt-at-adim":"👣","mt-at-oruntu":"🔁","mt-gh-para":"💰","mt-gh-takvim":"📅","mt-zu-zihin":"⚡","mt-zu-mantik":"♟️","mt-ab-carpim":"🧮","mt-ab-toplama":"🏦","mt-ab-bolme":"🍫","mt-ab-cevre":"🏡","mt2-basamak":"🪜","mt2-tek-cift":"👫","mt2-romen":"🏛️","mt2-tahmin":"🎯","mt2-toplama-ozellik":"🔄","mt2-carpma-ozellik":"💯","mt2-kalanli":"🍬","mt2-bilinmeyen":"❓","mt2-islem-sirasi":"🗺️","mt2-birim-kesir":"🥧","mt2-coklugun-kesri":"🍇","mt2-km":"🛣️","mt2-saat":"⏱️","mt2-ay-yil":"🗓️","mt2-kg":"🏋️","mt2-litre":"🥛","mt2-aci-olcme":"📡","mt2-ucgen":"🔺","mt2-kare-dikdortgen":"⬛","mt2-cisim":"🎲","mt2-tablo":"🧾","mt2-oruntu-sekil":"🔶","mt2-olasilik":"🎰","mt2-alisveris":"🛒","mt2-sivi-problem":"🫗","mt2-konum":"📍","fen-kayac":"🪨","fen-dunya":"🌍","fen-besin":"🍎","fen-beslenme":"🥗","fen-kuvvet":"💪","fen-miknatis":"🧲","fen-madde-ozellik":"🧽","fen-kutle":"⚖️","fen-hal":"🧊","fen-karisim":"🥣","fen-isik":"💡","fen-ses":"📢","fen-cevre":"🛍️","fen-elektrik":"🔌","fn-at-bilim":"🔬","fn-at-geridon":"♻️","fn-mk-uzay":"🌙","fn-mk-bitki":"🐾","fn-sd-duyu":"👁️","fn-sd-vucut":"🦴","fn-bk-su":"💧","fn-bk-enerji":"🔋","fn-bk-canli":"🐛","fn2-katman":"🌋","fn2-gece-gunduz":"🌗","fn2-mevsim":"🍂","fn2-toprak":"🏞️","fn2-vitamin":"🍊","fn2-su-onemi":"🚰","fn2-besin-zinciri":"🦅","fn2-yasam-alani":"🐫","fn2-mikrop":"🦠","fn2-surtunme":"🛞","fn2-yercekimi":"🍏","fn2-basit-makine":"⚙️","fn2-karisim-ayirma":"🧫","fn2-hal-degisimi":"♨️","fn2-isi-sicaklik":"🌡️","fn2-isik-kaynak":"🔦","fn2-ses-yayilma":"🔊","fn2-elektrik-guvenlik":"⚡","fn2-bulus":"🛠️","fn2-kirlilik":"🏭","fn2-enerji-tasarruf":"🌬️","fn2-deney":"⚗️","fn2-gezegen":"🪐","sos-kimlik":"🪪","sos-farklilik":"🌟","sos-kultur":"👨‍👩‍👧","sos-milli-mucadele":"🎖️","sos-yon":"🧭","sos-cevre":"⛰️","sos-afet":"🌪️","sos-teknoloji":"💻","sos-ekonomi":"👛","sos-meslek":"👩‍🍳","sos-vatandas":"🧒","sos-dunya":"🌐","sb-at-butce":"💵","sb-at-teknoloji":"📱","sb-ut-bolge":"🗺️","sb-ut-bayram":"🎉","sb-gb-ataturk":"🇹🇷","sb-cg-iklim":"🌦️","sb-cg-bitki":"🌲","sb-cg-komsu":"🤝","sb-cg-kita":"🌎","sb-ab-il":"🏙️","sb2-anadolu":"🏺","sb2-selcuklu-osmanli":"🕌","sb2-cumhuriyet":"🏛️","sb2-zaman-seridi":"⏳","sb2-gelenek":"🫖","sb2-oyunlar":"🪁","sb2-kultur-miras":"🗿","sb2-iletisim-hak":"📻","sb2-harita-oku":"🗾","sb2-yon-bulma":"⭐","sb2-yer-sekli":"🏔️","sb2-hava-iklim":"⛈️","sb2-deprem":"🎒","sb2-tarim":"🌾","sb2-tuketici":"🧾","sb2-butce":"🐷","sb2-hak-sorumluluk":"⚖️","sb2-yonetim":"🏢","sb2-dunya-ulke":"🗼","sb2-dayanisma":"🫶","sb2-muze":"🖼️","ing-rules":"🏫","ing-nation":"🚩","ing-can":"🤸","ing-free":"🎨","ing-day":"⏰","ing-science":"🧪","ing-jobs":"👷","ing-clothes":"👕","ing-friends":"🧑‍🤝‍🧑","ing-food":"🍔","en-at-hava":"☀️","en-at-gunluk":"🪥","en-ar-yer":"🏥","en-ar-can":"🚴","en-mw-aile":"👪","en-mw-hayvan":"🦁","en2-greet":"👋","en2-numbers":"🔟","en2-colors":"🌈","en2-body":"🖐️","en2-school":"🎒","en2-animals2":"🐄","en2-house":"🏠","en2-food2":"😋","en2-time":"🕒","en2-days":"📆","en2-sports":"⚽","en2-clothes2":"🛍️","en2-city":"🚏","en2-feelings":"😊","en2-classroom2":"🙋","en2-story":"📘","en2-wh":"❔","en2-dialog":"🪞","din-ifade":"🤲","din-islam":"🕋","din-kuran":"📖","din-ahlak":"💚","din-peygamber":"🌹","din-temizlik":"🧼","dk-at-nezaket":"👋","dk-at-paylas":"🍞","dk-gd-emanet":"🔐","dn2-sukur":"🙏","dn2-sabir":"⏳","dn2-komsuluk":"🏘️","dn2-bayram":"🍬","dn2-cami":"🕌","dn2-dua":"📿","dn2-yardim":"🎁","dn2-emanet2":"🤝","dn2-doga":"🐈","dn2-adab":"🎩","ih-insan":"🧑","ih-hak":"🕊️","ih-adalet":"⚖️","ih-uzlasi":"🤝","ih-kural":"🗳️","ih-birlik":"🧑‍🤝‍🧑","ih2-empati":"💞","ih2-zorbalik":"🛡️","ih2-ozel-hayat":"🔒","ih2-katilim":"✋","ih2-engel":"♿","ih2-barinma":"🏠","ih2-cevre-hak":"🌳","tf-yaya":"🚸","tf-yolcu":"🚗","tf-ilkyardim":"🚑","tf-cevre":"🚌","tg2-isaret":"🛑","tg2-servis":"🚐","tg2-gorunur":"🦺","tg2-kask":"⛑️","tg2-ilkyardim":"☎️","sn-gorsel":"🖌️","sn-muzik":"🎵","sn-beden":"🤾","sn2-geleneksel":"🏺","sn2-calgi":"🎻","sn2-isinma":"🏃","sn2-renk":"🎨","tr3-cok-anlam":"🎭","tr3-tekerleme":"🎶","mt3-dogru-isin":"📏","mt3-sayi-dogrusu":"🔢","fn3-iklim":"🌡️","fn3-uzay-arac":"🚀","sb3-turk-dunyasi":"🌍","sb3-ulasim":"🚂","en3-party":"🎂","en3-nature":"🌳","dn3-peygamberler":"📖","ih3-duygu":"😊","ih3-baris":"🕊️","tg3-isik":"🚦","tg3-okul-yolu":"🎒","sn3-geridonusum":"♻️","sn3-tiyatro":"🎭","sn3-halk-oyun":"💃","sn3-spor-dal":"🏅","sn3-ritim":"🥁"};ders("turkce","Türkçe","#c4231a","Haftada 8 saat.",`
# Sözcükte anlam
## tr-es-zit | Eş ve zıt anlamlı sözcükler
- Yazılışları farklı, anlamları aynı olan sözcüklere eş anlamlı denir: öğrenci ile talebe, siyah ile kara.
- Anlamca birbirinin karşıtı olan sözcüklere zıt anlamlı denir: uzun ile kısa, erken ile geç.
- Bir sözcüğün olumsuzu, zıt anlamlısı değildir. "Gelmek" sözünün zıttı "gelmemek" değil, "gitmek"tir.
! Kontrol yolu: Eş anlamlısını cümledeki sözcüğün yerine koy. Anlam değişmiyorsa doğru sözcüğü buldun.
* Evdeki bir kitaptan 5 sözcük seç. Her birinin eş veya zıt anlamlısını yaz, ikisini de cümlede kullan.
e doktor=hekim; yanıt=cevap; misafir=konuk; cömert=eli açık; anı=hatıra
b "Kalabalık" sözcüğünün zıt anlamlısı ___ sözcüğüdür. | tenha/ıssız
b "Okul" sözcüğünün eş anlamlısı ___ sözcüğüdür. | mektep
d "Gülmek" sözcüğünün zıt anlamlısı "gülmemek"tir. | Y
? Hangi sözcük çifti eş anlamlıdır? | yıl - sene | iç - dış | dar - geniş | ucuz - pahalı = Yıl ve sene aynı anlama gelir, birbirinin yerine kullanılabilir.
? "Sınavdaki güç soruyu Elif çözdü." cümlesindeki "güç" yerine hangisi gelebilir? | zor | kolay | kuvvet | uzun = Burada "güç", zor anlamındadır.
? Hangi sözcük çifti zıt anlamlıdır? | cesur - korkak | ak - beyaz | uzak - ırak | kelime - sözcük = Cesur korkmayan, korkak ise korkan demektir; anlamları karşıttır.
? "Yaşlı adam yavaş yürüyordu." cümlesindeki "yavaş" sözcüğünün zıt anlamlısı hangisidir? | hızlı | ağır | sessiz | yorgun = Yavaş ile hızlı, süratin iki karşıt ucunu anlatır.
? "Taze" sözcüğü hangi cümlede "bayat" sözcüğünün zıttıdır? | Fırından taze ekmek aldık. | Haber henüz çok taze. | Taze bir gelin gördük. | Anılarım hâlâ taze. = Bayat yiyecek beklemiştir, taze olan ise yeni yapılmıştır.
## tr-es-sesli | Eş sesli sözcükler
- Yazılışı ve okunuşu aynı, anlamları farklı olan sözcüklere eş sesli (sesteş) denir.
- "Yüz" sözcüğü: sayı olan yüz, insanın yüzü, suda yüzmek. Üçü arasında anlam ilgisi yoktur.
- Hangi anlamda kullanıldığını cümleden anlarız.
! "Kar" (yağan) ile "kâr" (kazanç) eş sesli değildir; yazılışları ve okunuşları farklıdır.
* "Çay, dal, ben, kır" sözcüklerinin her birini iki farklı anlamda kullanarak 8 cümle yaz.
e gül=çiçek veya gülmek; at=hayvan veya fırlatmak; yaz=mevsim veya yazmak; dil=organ veya lisan
d "Ekmek" sözcüğü eş seslidir: yediğimiz ekmek ve tohum ekmek. | D
d "Kalem" sözcüğü eş seslidir. | Y
? Hangi sözcük eş seslidir? | diz | masa | defter | bulut = "Dizimiz" ve "kitapları diz" örneklerindeki gibi iki ayrı anlamı var.
? "Dolu" sözcüğü hangi cümlede bir hava olayıdır? | Dün akşam ceviz büyüklüğünde dolu yağdı. | Bardak ağzına kadar dolu. | Otobüs çok doluydu. | Dolu kutuyu masaya koy. = Gökten buz taneleri hâlinde yağan yağışa dolu denir.
? "Bahçedeki gülü kokladı." cümlesindeki "gül" hangi cümlede aynı anlamdadır? | Anneme bir demet gül aldım. | Lütfen biraz gül. | Fıkraya çok güldük. | Hep güler yüzlüdür. = İki cümlede de gül, çiçek anlamındadır; "gülmek" eylemi değildir.
? "Kız" sözcüğü hangi cümlede "öfkelenmek" anlamındadır? | Bana sakın kızma. | Kız kardeşim okula başladı. | O kız çok çalışkan. | Kızlar ip atlıyor. = "Kızmak" öfkelenmek demektir; öteki cümlelerde kız çocuğu anlatılır.
? "Kırda koştuk." ve "Dalı kırdı." cümlelerindeki "kır" sözcükleri nasıldır? | eş sesli | eş anlamlı | zıt anlamlı | özel ad = Yazılışları aynı, anlamları farklıdır: biri açık alan, öteki parçalamak.
## tr-gercek-mecaz | Gerçek ve mecaz anlam
- Bir sözcüğün akla gelen ilk anlamına gerçek anlam denir: "Çorba sıcak."
- Sözcük bu anlamından uzaklaşıp yeni bir anlam kazanırsa mecaz anlamda kullanılmıştır: "Bizi sıcak karşıladı."
! Düşün: Söylenen şey gerçekten ölçülebilir, görülebilir veya dokunulabilir mi? "Kalbim kırıldı" sözünde kalp gerçekten kırılmaz, bu mecazdır.
* "Ağır, tatlı, soğuk" sözcüklerini bir gerçek, bir mecaz anlamda kullan.
d "Bana ağır sözler söyledi." cümlesinde "ağır" mecaz anlamlıdır. | D
d "Bavul çok ağırdı." cümlesinde "ağır" mecaz anlamlıdır. | Y
d "Tatlı dilli bir çocuktu." cümlesinde "tatlı" gerçek anlamlıdır. | Y
? Hangi cümlede mecaz anlamlı sözcük vardır? | Onun parlak fikirleri var. | Lamba parlak yanıyor. | Ayakkabısını parlattı. | Güneş bugün çok parlak. = Fikir gerçekten ışık saçmaz; "parlak" burada çok iyi demektir.
? "Soğuk" hangi cümlede gerçek anlamda kullanılmıştır? | Soğuk su içince boğazı ağrıdı. | Bize soğuk davrandı. | Soğuk bir gülümsemesi vardı. | Aralarına soğukluk girdi. = Suyun soğukluğu ölçülebilir, bu yüzden sözcük gerçek anlamındadır.
? "İnce" sözcüğü hangi cümlede "kibar" anlamındadır? | Ne kadar ince bir insansınız! | İnce bir dal kırdı. | Peyniri ince kesti. | Üzerinde ince bir ceket vardı. = Buradaki "ince" zayıf değil, nazik ve düşünceli demektir.
? "Bu haber hepimizi yıktı." cümlesinde "yıkmak" hangi anlamdadır? | çok üzmek | devirmek | bozmak | taşımak = Haber bir binayı yıkmaz; burada insanları çok üzdüğü anlatılır.
? Hangisinde bütün sözcükler gerçek anlamlıdır? | Çocuk camı kırdı. | Kalbimi kırdın. | Derdini içine attı. | Gözleriyle etrafı taradı. = Camın kırılması gerçekten olur, hiçbir sözcük başka anlama kaymamıştır.
## tr-deyim | Deyimler ve atasözleri
- Deyimler bir durumu anlatan kalıplaşmış söz gruplarıdır, çoğu mecaz anlamlıdır: "kulak misafiri olmak".
- Atasözleri öğüt verir, tam bir cümledir: "Damlaya damlaya göl olur."
- İkisi de kalıplaşmıştır; sözcükleri değiştirilmez.
! Ayırma yolu: Öğüt veriyorsa atasözü, yalnızca bir durumu anlatıyorsa deyimdir.
* Büyüklerinden üç atasözü öğren. Anlamlarını kendi cümlelerinle yaz ve birini resimle.
e göz atmak=kısaca bakmak; etekleri zil çalmak=çok sevinmek; kulak asmamak=önem vermemek; burnu havada olmak=kibirli olmak; dört gözle beklemek=sabırsızlıkla beklemek
b Damlaya damlaya ___ olur. | göl
b Sakla samanı, gelir ___. | zamanı
b Ağaç ___ eğilir. | yaşken
? Hangisi atasözüdür? | Bugünün işini yarına bırakma. | Göze girmek | Kulak kesilmek | Dili tutulmak = Tam bir cümledir ve öğüt verir; deyimler ise öğüt vermez.
? "Küplere binmek" deyiminin anlamı nedir? | çok öfkelenmek | çok sevinmek | yüksek bir yere çıkmak | çok yorulmak = Deyim, birinin çok sinirlendiğini anlatır; gerçek bir küple ilgisi yoktur.
? "Bir elin nesi var, iki elin sesi var." atasözü neyi anlatır? | iş birliğinin önemini | tutumlu olmayı | sessiz olmayı | erken kalkmayı = Tek elle alkış olmaz; birlikte yapılan iş daha kolay başarılır.
? Sırrını kimseye söylemeyen kişi için hangi deyim uygundur? | ağzı sıkı | eli açık | gözü pek | kulağı delik = "Ağzı sıkı", duyduğunu kimseye anlatmayan kişi için söylenir.
? "Ayağını yorganına göre uzat." atasözü ne öğütler? | gelirine göre harcamayı | erken uyumayı | temiz olmayı | çok konuşmamayı = Yorgan geliri, ayak harcamayı anlatır: Kazandığından fazlasını harcama.
# Cümlede anlam
## tr-neden-sonuc | Neden-sonuç ve karşılaştırma
- Neden-sonuç cümlesinde bir olay ve o olayın sebebi birlikte verilir: "Yağmur yağdığı için maç ertelendi."
- "Niçin?" sorusunun cevabı nedendir.
- Karşılaştırmada iki varlık veya durum kıyaslanır: "Ayşe, Can'dan daha hızlı koşar." Daha, en, kadar, gibi sözcükleri sık kullanılır.
- Koşul cümlesinde bir olayın olması başka bir şarta bağlıdır: "Ödevini bitirirsen parka gideriz."
! "Hasta olduğu için okula gelmedi."
Neden: hasta olması. Sonuç: okula gelmemesi.
* Bugün yaşadığın iki olayı "çünkü" kullanarak neden-sonuç cümlesi olarak yaz.
e Kar yağdığından yollar kapandı.=neden-sonuç; Kedim seninkinden küçük.=karşılaştırma; Erken yatarsan dinlenirsin.=koşul
b "Çok çalıştı, bu yüzden başardı." cümlesinde sonuç, ___ olmasıdır. | başarılı
d "Bu, sınıfın en büyük penceresi." cümlesinde karşılaştırma vardır. | D
? Hangi cümlede neden-sonuç ilişkisi vardır? | Uykusuz kaldığı için esniyordu. | Yarın sinemaya gideceğiz. | Kitap masanın üstünde. | Annem kek yaptı. = Esnemenin nedeni uykusuz kalmaktır; "için" sözcüğü nedeni gösterir.
? "Elektrik kesilince asansör durdu." cümlesinde asansörün durma nedeni nedir? | elektriğin kesilmesi | asansörün eski olması | kapının açılması | binanın yüksek olması = "Asansör niçin durdu?" diye sorunca cevap "elektrik kesildi" olur.
? Hangi cümlede karşılaştırma yapılmıştır? | Tren, otobüsten daha hızlıdır. | Tren sabah kalktı. | Otobüse bindik. | Trende uyudum. = Trenin ve otobüsün hızı "daha" sözcüğüyle kıyaslanmıştır.
? Hangi cümlede koşul vardır? | Yağmur dinerse dışarı çıkarız. | Yağmur dindi, çıktık. | Yağmur çok güzeldi. | Yağmurdan ıslandım. = Dışarı çıkmak yağmurun dinmesine bağlıdır; "-se" eki koşul bildirir.
? "Okula geç kaldım çünkü ..." cümlesi hangisiyle tamamlanır? | servisi kaçırdım | okulum büyük | dersi severim | yarın tatil = "Çünkü"den sonra neden gelir; geç kalmanın nedeni servisi kaçırmaktır.
## tr-gercek-hayal | Gerçek ve hayal ürünü, öznel ve nesnel
- Yaşanabilecek olaylar gerçek, yaşanamayacak olanlar hayal ürünüdür: "Bulut bana göz kırptı."
- Nesnel cümle herkesçe aynıdır, kanıtlanabilir: "Ankara başkenttir."
- Öznel cümle kişisel duygu ve düşünce içerir: "En güzel mevsim bahardır."
! Güzel, sevimli, lezzetli, sıkıcı gibi sözcükler kişiden kişiye değişir. Bu sözcükler öznel cümlenin ipucudur.
* Bir hayvan hakkında 3 nesnel, 3 öznel cümle yaz.
d "Karınca, aslana ders verdi." cümlesi hayal ürünüdür. | D
d "Kitap 120 sayfadır." cümlesi özneldir. | Y
d "Bu film çok sıkıcı." cümlesi özneldir. | D
? Hangisi hayal ürünüdür? | Ağaç, kuşlara masal anlattı. | Ağaç, yapraklarını döktü. | Kuş, ağaca kondu. | Bahçıvan ağacı suladı. = Ağaçlar konuşamaz, bu yüzden masal anlatması gerçekte olmaz.
? Hangi cümle nesneldir? | Bir hafta yedi gündür. | Pazar en güzel gündür. | Kış çok sevimsizdir. | Bu resim harika. = Bir haftada yedi gün olduğu herkes için aynıdır ve kanıtlanabilir.
? Hangi cümle özneldir? | Mavi en hoş renktir. | Üçgenin üç kenarı vardır. | Türkiye'nin başkenti Ankara'dır. | Su sıvıdır. = "En hoş" kişisel beğenidir, başkası başka rengi sevebilir.
? Hangisi gerçek hayatta yaşanabilir? | Ali, dedesine mektup yazdı. | Halı, Ali'yi uçurdu. | Masa yürümeye başladı. | Balık şarkı söyledi. = İnsanlar mektup yazabilir; bu, günlük hayatta olabilecek bir iştir.
? Gazete haberinde en çok hangi tür cümle olmalıdır? | nesnel | öznel | hayalî | abartılı = Haber herkese doğru bilgi vermelidir, kişisel görüş içermemelidir.
# Okuduğunu anlama
## tr-ana-fikir | Konu, başlık ve ana fikir
- Konu, metinde neyin anlatıldığıdır. "Ne anlatılıyor?" sorusuyla bulunur.
- Ana fikir, yazarın asıl vermek istediği düşüncedir. "Bana ne öğretmek istiyor?" diye sor.
- Şiirde ana fikrin yerini ana duygu alır.
- Başlık, konuyu ve ana fikri kısaca yansıtır.
! Metin: "Mert her gün on sayfa okudu. Önce zorlandı ama bırakmadı. Yıl sonunda sınıfın en çok kitap okuyan öğrencisi oldu."
Konu: Mert'in kitap okuması. Ana fikir: Düzenli çalışan başarır.
* Sevdiğin bir hikâyenin konusunu ve ana fikrini birer cümleyle yaz. Hikâyeye yeni bir başlık bul.
b Metinde neyin anlatıldığına ___ denir. | konu
b Şiirde ana fikir yerine ana ___ aranır. | duygu
d Ana fikir metnin mutlaka ilk cümlesidir. | Y
? "Arılar çiçekten çiçeğe konar, polen taşır. Onlar olmasa birçok meyve yetişmez. Arıları korumalıyız." Metnin ana fikri nedir? | Arılar doğa için önemlidir, korunmalıdır. | Arılar bal yapar. | Çiçekler renklidir. | Meyve yemek yararlıdır. = Metin arıların yararını anlatıp son cümlede onları korumamızı istiyor.
? "Arılar polen taşır. Onlar olmasa birçok meyve yetişmez." Metnin konusu nedir? | arıların doğadaki yararı | meyvelerin tadı | bahar mevsimi | bal çeşitleri = Konu, metinde neyin anlatıldığıdır; burada arıların doğaya katkısı anlatılıyor.
? "Ece düşen arkadaşını kaldırdı, dizini temizledi, sınıfa kadar koluna girdi." Bu metne hangi başlık uygundur? | İyi Bir Arkadaş | Kayıp Çanta | Okul Gezisi | Yağmurlu Gün = Ece'nin yaptıkları, zor anda yardım eden iyi bir arkadaşı gösterir.
? Ana fikri bulmak için hangi soru sorulur? | Yazar bana ne anlatmak istiyor? | Olay ne zaman geçiyor? | Metin kaç satır? | Kahraman kaç yaşında? = Ana fikir, yazarın okura vermek istediği asıl düşüncedir.
? "Vatan sevgisi" bir şiir için ne olabilir? | ana duygu | kahraman | zaman | kafiye = Şiirde ana fikrin yerini, okura hissettirilen ana duygu alır.
## tr-hikaye | Hikâye unsurları ve 5N1K
- Hikâyenin unsurları: olay, yer (mekân), zaman ve kahramanlar (varlık kadrosu).
- Hikâyenin bölümleri: serim (giriş), düğüm (gelişme), çözüm (sonuç).
- 5N1K soruları: Ne, Nerede, Ne zaman, Nasıl, Niçin, Kim?
! Metin: "Cumartesi sabahı Zeynep, dedesiyle göl kıyısına gitti. Yaralı bir leylek gördüler. Onu dikkatle bir kutuya koyup veterinere götürdüler. Leylek iki hafta sonra yeniden uçtu."
Aşağıdaki çalışmayı bu metne göre yap.
* Bu metni sen devam ettir: Zeynep leyleği bir yıl sonra yeniden görürse ne olur? En az 8 cümle yaz.
e Kim?=Zeynep ve dedesi; Nerede?=göl kıyısında; Ne zaman?=cumartesi sabahı; Ne gördüler?=yaralı bir leylek; Nasıl taşıdılar?=dikkatle, kutuda
b Hikâyenin geçtiği yere ___ de denir. | mekân/mekan
? Hangisi hikâyenin unsurlarından değildir? | kafiye | olay | zaman | kahraman = Kafiye şiirde bulunur.
? "Akşamüstü Can, bisikletini tamirciye götürdü çünkü lastiği patlamıştı." Olay ne zaman geçiyor? | akşamüstü | sabah | gece yarısı | öğlen = Cümlenin başındaki "akşamüstü" sözcüğü zamanı bildirir.
? "Can, bisikletini tamirciye götürdü çünkü lastiği patlamıştı." cümlesinde "Niçin?" sorusunun cevabı nedir? | lastiğin patlaması | akşam olması | tamircinin gelmesi | Can'ın yorulması = "Çünkü" sözcüğünden sonra gelen bölüm nedeni açıklar.
? Kahramanların ve yerin tanıtıldığı bölüm hangisidir? | giriş (serim) | düğüm | çözüm | başlık = Hikâyenin başında kişiler, yer ve zaman tanıtılır.
? Olayın sonuca bağlandığı bölüm hangisidir? | çözüm | serim | düğüm | başlık = Düğümdeki sorun çözüm bölümünde sonuca ulaşır.
## tr-metin-turleri | Metin türleri, tablo ve görsel okuma
- Hikâye edici metin bir olay anlatır: masal, hikâye, fabl, anı.
- Bilgilendirici metin bilgi verir: ansiklopedi maddesi, haber, kullanma kılavuzu.
- Şiir dizelerden (mısra) oluşur. Dört dizelik bölüme dörtlük denir.
- Fablda kahramanlar çoğunlukla hayvandır ve sonunda ders verilir.
- Tablo ve grafik okurken önce başlığa, sonra satır ve sütun adlarına bakılır.
! Kitap sayıları. Ada: 6, Bora: 9, Cem: 4.
En çok okuyan Bora'dır. Üçü toplam 19 kitap okumuştur.
* Ailendeki herkesin en sevdiği yemeği sor ve bir tablo yap. Altına iki cümlelik yorum yaz.
e masal=olağanüstü olaylar; fabl=konuşan hayvanlar; haber=güncel bilgi; şiir=dize ve kafiye; kılavuz=kullanım adımları
? "Tilki, kargayı övdü. Karga şarkı söyleyince ağzındaki peynir düştü." Bu metnin türü nedir? | fabl | haber | kılavuz | anı = Hayvanlar insan gibi konuşur ve sonunda ders çıkar; bu fabldır.
? Şiirin her bir satırına ne ad verilir? | dize | paragraf | bölüm | başlık = Şiirin satırına dize ya da mısra denir.
? Bir cihazın nasıl kurulacağını öğrenmek için ne okuruz? | kullanma kılavuzu | masal | şiir | günlük = Kılavuz, bir cihazın kurulumunu adım adım anlatır.
? "Evvel zaman içinde, kalbur saman içinde" diye başlayan metin türü hangisidir? | masal | haber | mektup | ansiklopedi = Bu sözler masalın başındaki tekerlemedir.
? Haftalık sıcaklıklar: Pazartesi 12, Salı 15, Çarşamba 9 derece. En soğuk gün hangisidir? | Çarşamba | Pazartesi | Salı | Pazar = 9, 12 ve 15'ten küçüktür; en soğuk gün Çarşamba'dır.
# Dil bilgisi
## tr-hece-ek | Hece, kök ve ek
- Her hecede bir ünlü (sesli) harf vardır. Kaç ünlü varsa o kadar hece vardır.
- Satır sonuna sığmayan sözcük hecelerinden bölünür. Satır sonunda tek harf bırakılmaz.
- Sözcüğün anlamlı en küçük parçası köktür. Köke gelen parçalara ek denir: kitap-lık-lar.
- Bazı ekler yeni sözcük türetir: göz, gözlük, gözlükçü.
! Kökü bulurken anlam bağını koru. "Balık" sözcüğünün kökü "bal" değildir; balıkla balın ilgisi yoktur.
* "Tuz, ev, sev" köklerinden türeyen üçer sözcük yaz.
e gözlükçü=göz; kitaplık=kitap; sevgi=sev; yolcu=yol; tuzluk=tuz
b "Kelebek" sözcüğünde ___ hece vardır. | 3/üç
d "Balık" sözcüğünün kökü "bal"dır. | Y
? "Arkadaşlık" sözcüğü kaç hecelidir? | 4 | 3 | 5 | 6 = Ar-ka-daş-lık.
? "Çiçekçi" sözcüğünün kökü hangisidir? | çiçek | çi | çiçekç | ekçi = "-çi" ekini çıkarınca geriye anlamlı kök olan "çiçek" kalır.
? Hangi sözcük ek almamıştır? | deniz | simitçi | evler | sulu = "Deniz" daha küçük anlamlı bir parçaya ayrılmaz, köktür.
? Hangi heceleme doğrudur? | o-ku-la | ok-ul-a | oku-la | o-kul-a = Her hecede bir ünlü bulunur: o, u, a. Bu yüzden üç hece vardır.
? "-lık" eki hangi sözcüğe eklenince eşya adı yapar? | tuz | koş | gel | ver = Tuzluk (ünlü uyumuyla -luk olur).
## tr-ad-sifat | Ad, ön ad, adıl ve eylem
- Ad (isim): Varlıkları karşılar. Özel adlar tek varlığa verilir: Ankara, Pamuk. Tür adları aynı türdeki varlıkların ortak adıdır: şehir, kedi.
- Tekil ad bir varlığı, çoğul ad (-lar, -ler) birden çok varlığı anlatır.
- Ön ad (sıfat): Adın önünde onu niteler veya belirtir: mavi top, üç elma.
- Adıl (zamir): Adın yerini tutar: ben, sen, o, biz, siz, onlar.
- Eylem (fiil): İş, oluş, hareket bildirir: koştu, okuyor, gelecek.
! "Çalışkan Elif iki kitap okudu."
Çalışkan: ön ad. Elif: özel ad. İki: ön ad. Kitap: tür adı. Okudu: eylem.
* Okuduğun bir paragrafta adları mavi, ön adları kırmızı, eylemleri yeşil kalemle işaretle.
e İstanbul=özel ad; kalemler=çoğul ad; kırmızı (elma)=ön ad; onlar=adıl; zıpladı=eylem
b "Kuşlar uçuyor." cümlesindeki eylem ___ sözcüğüdür. | uçuyor
d "Sürü" sözcüğü -ler eki almadan topluluk anlatır. | D
? Hangi sözcük özel addır? | Van Gölü | göl | deniz | dağ = Van Gölü tek bir gölün adıdır; özel adlar büyük harfle başlar.
? "Yeşil kapı gıcırdadı." cümlesindeki ön ad hangisidir? | yeşil | kapı | gıcırdadı | yok = "Nasıl kapı?" sorusunun cevabı "yeşil"dir, kapının özelliğini bildirir.
? "Ayşe geldi. O çok mutluydu." İkinci cümlede "Ayşe" yerine hangi sözcük kullanılmıştır? | o | çok | mutluydu | geldi = "O" adıldır, Ayşe adının yerini tutar.
? Hangi sözcük eylemdir? | yazdı | yazar | yazı tahtası | yazlık = "Yazdı" bir iş bildirir; "Ne yaptı?" sorusunun cevabıdır.
? Hangi cümlede sayı bildiren ön ad vardır? | Beş kuş havalandı. | Güzel kuş öttü. | Kuşlar gitti. | O kuşu gördüm. = "Kaç kuş?" sorusunun cevabı "beş"tir, kuşların sayısını bildirir.
## tr-buyuk-harf | Büyük harfler ve sayıların yazımı
- Her cümle ve her dize büyük harfle başlar.
- Özel adlar büyük harfle başlar: kişi, hayvan, şehir, ülke, dil, millet, kurum, kitap adları.
- Özel ada gelen çekim ekleri kesme işaretiyle ayrılır: Ankara'da, Elif'in.
- Kesin tarih bildiren ay ve gün adları büyük yazılır: 29 Ekim 1923 Pazartesi. Tek başlarına küçüktür: Her ekim ayında...
- Yazıyla yazılan sayılar ayrı yazılır: yirmi beş, iki yüz on.
! Kurumların adına gelen ekler kesmeyle ayrılmaz: Türkiye Büyük Millet Meclisine.
* Ailen hakkında, içinde 3 kişi, 1 şehir ve 1 tarih geçen 5 cümle yaz. Büyük harfleri kontrol et.
b "elif'in kedisi" ifadesindeki özel adı doğru yaz: ___ | Elif
b 48 sayısını yazıyla yaz: ___ | kırk sekiz
d "Her Salı yüzmeye giderim." cümlesinde gün adı doğru yazılmıştır. | Y
? Hangi cümlenin yazımı doğrudur? | Ali, İzmir'e gitti. | ali, İzmir'e gitti. | Ali, izmir'e gitti. | Ali, İzmire gitti. = Özel adlar büyük harfle başlar, gelen ek kesme işaretiyle ayrılır.
? Hangisi doğru yazılmıştır? | on dört | ondört | On Dört yaşında | on-dört = Yazıyla yazılan sayılarda her sözcük ayrı yazılır.
? Hangi cümlede yazım yanlışı vardır? | Her Mayıs köye gideriz. | 19 Mayıs 1919'da Samsun'a çıktı. | Bugün pazar. | Türkçe dersini severim. = Belirli bir tarih bildirmeyen ay adı küçük yazılır.
? Hangi sözcük cümle ortasında da büyük harfle başlar? | Türkiye | ülke | şehir | bayrak = Türkiye ülke adıdır; özel adlar her yerde büyük harfle başlar.
? "Kedim pamuk çok uykucu." cümlesinde hangi sözcük düzeltilmelidir? | pamuk | kedim | çok | uykucu = Pamuk kedinin adıdır, özel ad olduğu için "Pamuk" yazılmalıdır.
## tr-yazim | "De", "ki" ve "mi" yazımı
- "Dahi, bile" anlamındaki "de / da" ayrı yazılır: Sen de gel.
- Bulunma bildiren "-de / -da" eki bitişik yazılır: Okulda kaldı.
- Soru eki "mi" her zaman ayrı yazılır: Geldin mi? Okudun mu?
- Bağlaç olan "ki" ayrı yazılır: Duydum ki gelmişsin. Ek olan "-ki" bitişiktir: evdeki, benimki.
! "De"yi cümleden çıkar. Anlam bozulmuyorsa ayrı yaz.
"Ben de geldim" ile "Ben geldim" düzgündür: ayrı. "Evde kaldım" ile "Ev kaldım" bozulur: bitişik.
* "De" bağlacı ve "-de" eki ile üçer cümle yaz.
b "Sen ___ bizimle gel." (de / -de) | de
b "Ödevini yaptın ___?" | mı
d "Kitapta okudum." cümlesinde "-ta" eki doğru yazılmıştır. | D
d "Gelirmisin?" yazımı doğrudur. | Y
? Hangi cümlede "de / da" doğru yazılmıştır? | Ablam da resim yapıyor. | Ablamda resim yapıyor. | Okul da kaldım. | Bende geliyorum. = Buradaki "da" "dahi" anlamındadır, bu yüzden ayrı yazılır.
? Hangi soru doğru yazılmıştır? | Kahvaltı yaptın mı? | Kahvaltı yaptınmı? | Kahvaltı yaptınmı | Kahvaltı yaptın mı. = Soru eki "mı" her zaman ayrı yazılır.
? "Masada___ kalem kimin?" boşluğa ne gelir? | ki (bitişik) | ki (ayrı) | de (ayrı) | mi (ayrı) = "Masadaki" sözcüğünde "-ki" ektir ve bitişik yazılır.
? Hangi cümlede "de" yanlış yazılmıştır? | Bende seninle geleceğim. | Bende iki kalem var. | Ben de geleceğim. | Kalem bende. = "Dahi, bile" anlamındaki "de" ayrı yazılır: Ben de seninle geleceğim.
? "Öyle güzel ___ bakmaya doyamadım." boşluğa ne gelir? | ki | de | mi | -ki = Bağlaç olan "ki" ayrı yazılır: "Öyle güzel ki bakmaya doyamadım."
## tr-noktalama | Noktalama işaretleri
- Nokta (.): Tamamlanan cümlenin sonuna, sıra bildiren sayılara (4. sınıf) ve bazı kısaltmalara konur.
- Virgül (,): Sıralanan sözcükleri ayırır. Hitaplardan sonra da konur: Sevgili Dedeciğim,
- Soru işareti (?): Soru cümlesinin sonuna konur.
- Ünlem (!): Sevinç, korku, şaşkınlık bildiren cümlelerde kullanılır.
- İki nokta (:): Açıklama veya örneklerden önce konur.
- Üç nokta (...): Tamamlanmamış cümlelerde kullanılır.
- Kısa çizgi (-) satır sonunda, uzun çizgi (—) konuşmalarda, tırnak (" ") aktarılan sözlerde kullanılır.
! Annem: "Hava soğuk, montunu giy." dedi.
Bu cümlede iki nokta, tırnak, virgül ve nokta birlikte kullanılmıştır.
* Bir arkadaşınla konuşmanı uzun çizgi kullanarak 6 satır yaz.
e .=cümle bitti; ?=soru soruldu; !=heyecan, korku; ,=sıralama; :=açıklama gelecek
d "Eyvah, geç kaldım" cümlesinin sonuna ünlem konur. | D
? "Pazardan elma ( ) armut ve üzüm aldık." Boşluğa hangi işaret gelir? | virgül | nokta | ünlem | soru işareti = Elma, armut ve üzüm sıralanmıştır; sıralanan sözcükler virgülle ayrılır.
? "Yaşasın, kazandık ( )" Boşluğa hangi işaret gelir? | ünlem | soru işareti | iki nokta | virgül = Cümle sevinç bildiriyor; güçlü duygulardan sonra ünlem konur.
? "Çantamda şunlar var ( ) defter, kalem, silgi." Boşluğa hangi işaret gelir? | iki nokta | nokta | ünlem | kesme işareti = İşaretten sonra örnekler sayılıyor; örneklerden önce iki nokta konur.
? Hangi cümlenin sonuna soru işareti konur? | Saat kaçta geleceksin | Ne güzel bir gün | Nerede olduğunu biliyorum | Eve gel = "Kaçta" sözcüğü soru sorar, cümle cevap bekler.
? Nokta hangisinde sıra bildirir? | 3. kat | Geldi. | Dr. Ali | Okudum. = "3. kat" üçüncü kat demektir; nokta "-üncü" ekinin yerini tutar.
# Yazma ve konuşma
## tr-yazma | Metin, mektup ve davetiye yazma
- Yazmadan önce plan yap: konu, ana fikir, giriş, gelişme, sonuç.
- Her paragraf yeni bir düşünceyle ve içeriden başlar.
- Mektupta sırasıyla yer ve tarih, hitap, metin, iyi dilek, ad ve imza bulunur.
- Davetiyede ne, nerede, ne zaman sorularının cevabı olmalıdır.
- Konuşurken göz teması kur, sıranı bekle, karşındakini sözünü kesmeden dinle.
! Yazını bitirince üç kez oku: 1) Anlam 2) Yazım 3) Noktalama.
* "Bir gün görünmez olsaydım" konulu, üç bölümlü bir hikâye yaz.
* Uzakta yaşayan bir yakınına mektup yaz.
* 23 Nisan töreni için bir davetiye hazırla.
e hitap=Sevgili Teyzeciğim,; giriş=konunun tanıtılması; gelişme=olayın anlatılması; sonuç=yazının bağlanması
d Davetiyede tarih yazmasa da olur. | Y
? Mektup hangisiyle başlar? | yer ve tarih ile hitap | imza | iyi dilekler | adres defteri = Mektupta önce yer ve tarih, sonra "Sevgili..." gibi hitap yazılır.
? Hangisi davetiyede bulunması gereken bilgi değildir? | dün akşam yenen yemek | etkinliğin yeri | etkinliğin saati | davet eden kişi = Davetiyede etkinliğin adı, yeri ve zamanı yazılır; yemek bununla ilgili değildir.
? Planlı bir yazının sırası hangisidir? | giriş, gelişme, sonuç | sonuç, giriş, gelişme | gelişme, sonuç, giriş | giriş, sonuç, gelişme = Önce konu tanıtılır, sonra ayrıntılar anlatılır, en sonda toparlanır.
? İyi bir dinleyici ne yapar? | Sözü kesmeden dinler. | Başka şeyle ilgilenir. | Hemen kendi konusuna geçer. | Yanındakiyle konuşur. = Karşımızdaki sözünü bitirene kadar beklemek hem saygıdır hem anlamayı kolaylaştırır.
? Yeni bir düşünceye geçerken ne yaparız? | yeni paragraf açarız | yazıyı bitiririz | başlığı sileriz | sözcükleri birleştiririz = Her paragraf ayrı bir düşünceyi anlatır, böylece yazı kolay okunur.
`),ders("matematik","Matematik","#1f6fb8","Haftada 5 saat.",`
# Doğal sayılar
## mat-okuma | 4, 5 ve 6 basamaklı sayılar
- Sayılar sağdan başlayarak üçerli bölüklere ayrılır: 345.678 sayısında birler bölüğü 678, binler bölüğü 345'tir.
- Önce binler bölüğü okunup "bin" denir, sonra birler bölüğü okunur: 45.206, kırk beş bin iki yüz altı.
- Basamaklar sağdan sola: birler, onlar, yüzler, binler, on binler, yüz binler.
- Rakamın kendi değerine sayı değeri, bulunduğu yere göre aldığı değere basamak değeri denir.
- Çözümleme: 5.274 = 5000 + 200 + 70 + 4.
! 62.815 sayısında 2'nin sayı değeri 2, basamak değeri 2.000'dir.
* Bir gazete veya broşürden 5 büyük sayı bul. Yazıyla yaz ve çözümle.
? "Üç yüz bin yirmi beş" sayısı hangisidir? | 300.025 | 325.000 | 30.025 | 300.250 = Binler bölüğü 300, birler bölüğü 025'tir; yüzler basamağına 0 yazılır.
? 74.309 sayısında yüzler basamağındaki rakam kaçtır? | 3 | 0 | 4 | 7 = 74.309'da sağdan üçüncü rakam yüzler basamağındadır: 3.
? 581.264 sayısında 8'in basamak değeri kaçtır? | 80.000 | 8.000 | 800 | 8 = 8, on binler basamağındadır: 8 × 10.000 = 80.000.
? 40.000 + 6.000 + 50 + 2 toplamı hangi sayıdır? | 46.052 | 46.502 | 40.652 | 46.520 = 40.000 + 6.000 = 46.000; 46.000 + 52 = 46.052.
? 4, 0, 7, 9 rakamları birer kez kullanılarak yazılabilecek en küçük dört basamaklı sayı kaçtır? | 4.079 | 0.479 | 4.097 | 4.709 = Sayı 0 ile başlayamaz.
## mat-siralama | Sıralama, yuvarlama ve örüntü
- Basamak sayısı çok olan sayı büyüktür. Basamak sayıları eşitse en soldan başlayarak karşılaştır.
- Küçüktür < , büyüktür > sembolüyle gösterilir.
- En yakın onluğa yuvarlarken birler basamağına bakılır: 0-4 ise aşağı, 5-9 ise yukarı yuvarlanır.
- En yakın yüzlüğe yuvarlarken onlar basamağına bakılır.
- Örüntüde kuralı bulmak için ardışık sayılar arasındaki farka bak.
! 3.467 en yakın onluğa 3.470, en yakın yüzlüğe 3.500 olarak yuvarlanır.
* 5 kişinin doğum yılını küçükten büyüğe sırala.
? 45.120, 45.210, 44.999 sayılarının küçükten büyüğe sıralanışı hangisidir? | 44.999 < 45.120 < 45.210 | 45.120 < 45.210 < 44.999 | 45.210 < 45.120 < 44.999 | 44.999 < 45.210 < 45.120 = 44.999'un binler bölüğü en küçüktür; 45'liklerde yüzler basamağına bakılır.
? 2.748 sayısı en yakın yüzlüğe yuvarlanınca kaç olur? | 2.700 | 2.800 | 2.750 | 3.000 = Onlar basamağı 4, aşağı yuvarlanır.
? 6.385 en yakın onluğa yuvarlanınca kaç olur? | 6.390 | 6.380 | 6.400 | 6.300 = Birler basamağı 5 olduğu için sayı yukarı, 6.390'a yuvarlanır.
? 150, 175, 200, ... örüntüsünde sıradaki sayı kaçtır? | 225 | 205 | 220 | 250 = Örüntü her adımda 25 artıyor: 200 + 25 = 225.
? 5, 11, 17, 23, ... örüntüsünün 6. adımı kaçtır? | 35 | 29 | 34 | 41 = 5. adım 29, 6. adım 35.
# Dört işlem
## mat-toplama | Toplama
- Toplanan sayılara toplanan (terim), sonuca toplam denir.
- Aynı basamaklar alt alta yazılır, birlerden başlanır. 10 ve üstü elde olarak yandaki basamağa aktarılır.
- Toplananların yeri değişse de toplam değişmez.
- 100'ün katlarıyla zihinden toplarken yüzler basamağı artırılır: 2.450 + 300 = 2.750.
! 4.768 + 2.459: 8+9=17 (7 yaz, elde 1), 6+5+1=12 (2 yaz, elde 1), 7+4+1=12 (2 yaz, elde 1), 4+2+1=7. Sonuç 7.227.
* Bir market fişindeki fiyatları tam sayıya yuvarlayıp toplamı tahmin et. Gerçek toplamla karşılaştır.
? Bir okulda 1.248 kız, 1.375 erkek öğrenci var. Toplam kaç öğrenci vardır? | 2.623 | 2.523 | 2.613 | 2.723 = 1.248 + 1.375 = 2.623.
? 3.200 + 500 işleminin sonucu zihinden kaçtır? | 3.700 | 3.250 | 8.200 | 3.750 = 32 yüzlük ile 5 yüzlük, 37 yüzlük eder: 3.700.
? Ayşe pazartesi 385 TL, salı 415 TL biriktirdi. Toplam kaç TL biriktirdi? | 800 | 790 | 700 | 810 = 385 + 415 = 800.
? 398 + 205 işlemi yüzlüğe yuvarlanarak tahmin edilirse sonuç kaç olur? | 600 | 500 | 700 | 603 = 400 + 200 = 600.
? Bir çiftlikte 2.150 tavuk ve tavuklardan 350 fazla hindi var. Toplam kaç hayvan vardır? | 4.650 | 2.500 | 4.300 | 5.000 = Hindi 2.500, toplam 4.650.
## mat-cikarma | Çıkarma
- Eksilen, çıkan ve fark çıkarmanın terimleridir. Eksilen - çıkan = fark.
- Üstteki rakam küçükse soldaki basamaktan bir onluk bozulur.
- Sağlama: Fark + çıkan = eksilen.
! 5.003 - 1.247 = 3.756. Sağlama: 3.756 + 1.247 = 5.003.
* Kitabının sayfa sayısından okuduğun sayfayı çıkar. Kaç günde biteceğini planla.
? 4.000 - 1.350 işleminin sonucu kaçtır? | 2.650 | 3.650 | 2.750 | 2.550 = 4.000 - 1.000 = 3.000; 3.000 - 350 = 2.650.
? Eksilen 6.200, fark 2.450 ise çıkan kaçtır? | 3.750 | 8.650 | 3.850 | 4.750 = Çıkan = eksilen - fark: 6.200 - 2.450 = 3.750.
? 1.560 TL'si olan Can 875 TL'lik ayakkabı aldı. Kaç TL'si kaldı? | 685 | 785 | 695 | 715 = 1.560 - 875 = 685.
? 3.480 - 200 işleminin sonucu zihinden kaçtır? | 3.280 | 3.460 | 1.480 | 3.300 = 34 yüzlükten 2 yüzlük çıkar, 32 yüzlük kalır; 80 aynen durur.
? Bir trende 742 yolcu vardı. İlk durakta 185 kişi indi, 96 kişi bindi. Trende kaç yolcu oldu? | 653 | 557 | 461 | 643 = 742 - 185 = 557; 557 + 96 = 653.
## mat-carpma | Çarpma
- Çarpılan sayılara çarpan, sonuca çarpım denir.
- 10 ile çarparken sayının sağına bir, 100 için iki, 1000 için üç sıfır eklenir.
- İki basamaklı sayıyla çarparken önce birler, sonra onlar basamağıyla çarpılır; ikinci satır bir basamak sola yazılır.
- 5 ile kısa yoldan çarpma: 10 ile çarp, 2'ye böl.
- Çarpanların yeri değişse de çarpım değişmez.
! 124 × 23: 124×3 = 372, 124×20 = 2.480. Toplam 2.852.
* Çarpım tablosunda zorlandığın 5 çarpımı kartlara yaz, her gün tekrar et.
? Bir kutuda 24 kalem var. 15 kutuda kaç kalem vardır? | 360 | 340 | 380 | 39 = 24 × 10 = 240, 24 × 5 = 120; toplam 360.
? 36 × 100 işleminin sonucu kaçtır? | 3.600 | 360 | 36.000 | 136 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 48 × 5 işlemi kısa yoldan nasıl yapılır? | 480 ÷ 2 | 48 ÷ 2 | 480 × 2 | 48 + 5 = 5, 10'un yarısıdır: Önce 10 ile çarp, sonra 2'ye böl. Sonuç 240.
? Günde 35 sayfa okuyan biri 4 haftada kaç sayfa okur? | 980 | 140 | 245 | 840 = 4 hafta 28 gündür, 35 × 28 = 980.
? 125 × 8 = 1.000 ise 125 × 16 kaçtır? | 2.000 | 1.008 | 1.600 | 1.125 = 16, 8'in iki katıdır; sonuç da iki katına çıkar.
## mat-bolme | Bölme
- Bölünen, bölen, bölüm ve kalan bölmenin terimleridir.
- Bölünen = bölen × bölüm + kalan. Kalan her zaman bölenden küçüktür.
- Sonu sıfırlı sayıları 10, 100, 1000'e bölerken aynı sayıda sıfır silinir: 4.500 ÷ 100 = 45.
- Bölümde sıfır yazmayı unutma: 618 ÷ 6 = 103.
! 437 ÷ 12: bölüm 36, kalan 5. Sağlama: 12 × 36 + 5 = 437.
* 50 fasulyeyi 3, 4, 6 ve 7 kişiye paylaştır. Kalanları tabloya yaz.
? 144 ceviz 12 çocuğa eşit paylaştırılırsa her birine kaç ceviz düşer? | 12 | 14 | 10 | 132 = 12 × 12 = 144.
? Bir bölmede bölen 7 ise kalan en çok kaç olabilir? | 6 | 7 | 8 | 1 = Kalan her zaman bölenden küçüktür; 7'den küçük en büyük sayı 6'dır.
? Bölen 9, bölüm 25, kalan 4 ise bölünen kaçtır? | 229 | 225 | 221 | 38 = Bölünen = bölen × bölüm + kalan: 9 × 25 + 4 = 229.
? 8.000 ÷ 100 işleminin sonucu kaçtır? | 80 | 800 | 8 | 8.100 = 100'e bölerken sondan iki sıfır silinir.
? 130 öğrenci 40 kişilik otobüslerle geziye gidecek. En az kaç otobüs gerekir? | 4 | 3 | 5 | 10 = 3 otobüse 120 kişi sığar, kalan 10 kişi için bir otobüs daha gerekir.
## mat-problem | Problem çözme
- 1) Anla: Ne veriliyor, ne isteniyor? 2) Planla: Hangi işlemler? 3) Uygula. 4) Kontrol et.
- "Toplam, hepsi" çoğunlukla toplama; "fark, kaldı" çıkarma; "her birinde" çarpma; "eşit paylaştırma" bölme gerektirir. Yine de anlamı düşün.
! 3 defter 90 TL ise 5 defter kaç TL?
Önce biri: 90 ÷ 3 = 30. Sonra beşi: 30 × 5 = 150 TL.
* İki işlem gerektiren bir problem yaz. Ailenden biri çözsün, sen kontrol et.
? 4 kalem 60 TL ise 7 kalem kaç TL'dir? | 105 | 240 | 95 | 420 = Bir kalem 60 ÷ 4 = 15 TL; 7 kalem 7 × 15 = 105 TL.
? 500 TL ile 3 tane 120 TL'lik kitap alan Ali'ye kaç TL para üstü verilir? | 140 | 380 | 360 | 240 = Kitaplar 3 × 120 = 360 TL; 500 - 360 = 140 TL.
? Annesi 36, kızı 9 yaşında. 5 yıl sonra yaşları toplamı kaç olur? | 55 | 50 | 45 | 41 = İkisi de 5 yaş büyür: 45 + 10.
? 6 koli yumurtanın her birinde 30 yumurta var. 18'i kırıldı. Kaç sağlam yumurta kaldı? | 162 | 180 | 198 | 152 = 6 × 30 = 180; 180 - 18 = 162.
? İki sayının toplamı 80, biri diğerinden 20 fazla. Küçük sayı kaçtır? | 30 | 40 | 50 | 20 = (80 - 20) ÷ 2 = 30.
# Kesirler
## mat-kesir | Kesir türleri ve karşılaştırma
- Kesirde üstteki sayı pay, alttaki sayı payda, aradaki çizgi kesir çizgisidir.
- [[kesir 3 8]]Bütün 8 eş parçaya bölünmüş, 3'ü boyanmış: 3/8 (sekizde üç).
- Birim kesir: payı 1'dir (1/4). Basit kesir: payı paydasından küçüktür (3/5).
- Bileşik kesir: payı paydasına eşit veya büyüktür (7/4). Tam sayılı kesir: 1 tam 3/4.
- Paydalar eşitse payı büyük olan büyüktür: 5/8 > 3/8. Birim kesirlerde paydası küçük olan büyüktür: 1/3 > 1/6.
! 7/4 kesrini tam sayılı yapma: 7'nin içinde 4 bir kez var, 3 artar. Sonuç 1 tam 3/4.
* Bir kâğıdı ikiye, dörde, sekize katla. Parçaları boyayıp hangi birim kesrin büyük olduğunu göster.
? [[kesir 5 6]]Boyalı kısım hangi kesirdir? | 5/6 | 1/6 | 6/5 | 5/1 = Şekil 6 eş parçaya bölünmüş, 5'i boyanmıştır.
? Hangisi birim kesirdir? | 1/9 | 9/1 | 2/9 | 9/9 = Birim kesrin payı 1'dir, bir eş parçayı gösterir.
? Hangisi bileşik kesirdir? | 9/5 | 5/9 | 1/5 | 4/5 = Payı paydasından büyük olan kesir bileşik kesirdir.
? Hangi sıralama doğrudur? | 1/8 < 1/5 < 1/2 | 1/2 < 1/5 < 1/8 | 1/5 < 1/8 < 1/2 | 1/8 < 1/2 < 1/5 = Payları 1 olan kesirlerde payda büyüdükçe kesir küçülür.
? 2 tam 1/3 kesri bileşik kesir olarak nasıl yazılır? | 7/3 | 3/3 | 5/3 | 6/3 = 2 × 3 + 1 = 7.
## mat-kesir-islem | Kesirlerle işlemler
- Paydaları eşit kesirler toplanırken paylar toplanır, payda aynı kalır: 2/7 + 3/7 = 5/7.
- Çıkarırken paylar çıkarılır, payda aynı kalır: 5/9 - 2/9 = 3/9.
- Bir çokluğun kesri bulunurken çokluk paydaya bölünür, payla çarpılır.
! 24'ün 3/4'ü: 24 ÷ 4 = 6, 6 × 3 = 18.
* 12 düğmenin 1/2, 1/3, 1/4 ve 1/6'sını ayır, sayılarını yaz.
? 3/10 + 4/10 işleminin sonucu kaçtır? | 7/10 | 7/20 | 1/10 | 12/10 = Paydalar eşitse paylar toplanır: 3 + 4 = 7; payda değişmez.
? 7/8 - 5/8 işleminin sonucu kaçtır? | 2/8 | 2/0 | 12/8 | 2/16 = Paydalar eşitse paylar çıkarılır: 7 - 5 = 2; payda değişmez.
? 30 öğrencinin 2/5'i kızdır. Kaç kız öğrenci vardır? | 12 | 6 | 15 | 18 = 30 ÷ 5 = 6, 6 × 2 = 12.
? Pastanın 3/8'i yendi. Geriye kaçta kaçı kaldı? | 5/8 | 3/8 | 8/5 | 5/3 = Bütün 8/8'dir.
? 1/4'ü 9 olan sayı kaçtır? | 36 | 13 | 27 | 45 = Bütün, 4 tane çeyrektir: 9 × 4 = 36.
# Ölçme
## mat-zaman | Zaman ölçme
- 1 gün 24 saat, 1 saat 60 dakika, 1 dakika 60 saniyedir.
- 1 yıl 12 ay, 52 haftadır. 1 hafta 7 gündür. 1 yıl 365 gün 6 saattir; 4 yılda bir 366 gün çeker (artık yıl).
- Büyük birimden küçüğe çevirirken çarpılır, küçükten büyüğe çevirirken bölünür.
! [[saat 9 20]]Saat 09.20'de başlayan 40 dakikalık ders 10.00'da biter.
* Bir gün boyunca yaptıklarını ve sürelerini yaz. Ekran, oyun ve ders sürelerini karşılaştır.
? 3 saat 15 dakika kaç dakikadır? | 195 | 315 | 180 | 185 = 3 × 60 = 180; 180 + 15 = 195.
? 5 dakika kaç saniyedir? | 300 | 60 | 500 | 65 = 1 dakika 60 saniyedir: 5 × 60 = 300.
? 14.30'da başlayan film 1 saat 50 dakika sürüyor. Kaçta biter? | 16.20 | 15.80 | 16.10 | 15.20 = 14.30'dan 1 saat sonra 15.30, 50 dakika sonra 16.20 olur.
? [[saat 4 45]]Öğleden sonra saat kaçtır? | 16.45 | 15.45 | 09.20 | 17.45 = Saat 4'ü 45 geçiyor; öğleden sonra 12 eklenir: 16.45.
? 2 yıl 3 ay toplam kaç aydır? | 27 | 23 | 24 | 15 = 1 yıl 12 aydır: 2 × 12 + 3 = 27.
## mat-uzunluk | Uzunluk ölçme
- 1 km = 1.000 m, 1 m = 100 cm, 1 cm = 10 mm, 1 m = 1.000 mm.
- Şehirler arası uzaklık km, sınıfın boyu m, kalem cm, kâğıdın kalınlığı mm ile ölçülür.
! 2 m 35 cm = 200 + 35 = 235 cm.
* Masanı önce karışınla, sonra cetvelle ölç. Sonuçları karşılaştır.
? 3 km 200 m kaç metredir? | 3.200 | 320 | 5.000 | 3.020 = 1 km = 1.000 m: 3.000 + 200 = 3.200.
? 7 cm kaç milimetredir? | 70 | 700 | 7 | 17 = 1 cm = 10 mm: 7 × 10 = 70.
? İki şehir arası hangi birimle ölçülür? | km | m | cm | mm = Uzun mesafeler kilometreyle ölçülür; cm ve mm çok küçük kalır.
? 5 m kumaştan 180 cm kesildi. Kaç cm kaldı? | 320 | 420 | 175 | 380 = 5 m = 500 cm; 500 - 180 = 320.
? Hangisi en uzundur? | 2 m | 150 cm | 1.900 mm | 19 cm = 2 m = 2.000 mm.
## mat-cevre | Çevre
- Bir şeklin kenar uzunlukları toplamına çevre denir.
- Karenin çevresi: 4 × bir kenar.
- Dikdörtgenin çevresi: 2 × (uzun kenar + kısa kenar).
! [[dik 8 5]]Çevre = 2 × (8 + 5) = 26 cm.
* Odanın çevresini adımlarınla, sonra metreyle ölç.
? Bir kenarı 9 cm olan karenin çevresi kaç cm'dir? | 36 | 18 | 81 | 27 = Karenin dört kenarı eşittir: 4 × 9 = 36.
? [[dik 12 7]]Dikdörtgenin çevresi kaç cm'dir? | 38 | 19 | 84 | 31 = 2 × (12 + 7) = 2 × 19 = 38.
? Çevresi 48 cm olan karenin bir kenarı kaç cm'dir? | 12 | 24 | 16 | 8 = Dört kenar eşittir: 48 ÷ 4 = 12.
? Kenarları 5, 6 ve 8 cm olan üçgenin çevresi kaç cm'dir? | 19 | 18 | 21 | 40 = Çevre bütün kenarların toplamıdır: 5 + 6 + 8 = 19.
? 20 m'ye 15 m'lik bahçenin çevresine 2 sıra tel çekilecek. Kaç m tel gerekir? | 140 | 70 | 35 | 300 = Çevre 2 × (20 + 15) = 70 m; 2 sıra tel 140 m eder.
## mat-alan | Alan
- Bir şeklin kapladığı yere alan denir. Alan, birim karelerle ölçülür.
- [[alan 6 3]]Her satırda 6 kare, 3 satır var. Alan 18 birim karedir.
- Kare ve dikdörtgende satırdaki kare sayısı ile satır sayısı çarpılır.
! Çevre kenarların etrafıdır, alan ise iç bölgedir. İkisini karıştırma.
* Kareli deftere alanı 12 birim kare olan üç farklı dikdörtgen çiz. Çevreleri aynı mı?
? [[alan 5 4]]Şeklin alanı kaç birim karedir? | 20 | 18 | 9 | 25 = Her sırada 5 kare, 4 sıra var: 5 × 4 = 20.
? Kısa kenarı 3, uzun kenarı 7 birim olan dikdörtgenin alanı kaç birim karedir? | 21 | 20 | 10 | 24 = 3 × 7 = 21.
? Bir kenarı 6 birim olan karenin alanı kaç birim karedir? | 36 | 24 | 12 | 30 = 6 × 6 = 36.
? Alanı 24 birim kare, bir satırında 8 kare olan dikdörtgende kaç satır vardır? | 3 | 4 | 16 | 32 = 24 ÷ 8 = 3.
? Hangisinde alan ölçülür? | odaya halı seçerken | bahçeye çit çekerken | ip keserken | koşu yolunu ölçerken = Halı bir yüzeyi kaplar; kaplanan yüzeyin ölçüsü alandır.
## mat-tartma | Tartma
- 1 ton (t) = 1.000 kg, 1 kg = 1.000 g, 1 g = 1.000 mg.
- Kamyon yükü ton, insan kg, kuru yemiş g, ilacın etken maddesi mg ile ölçülür.
- Yarım kilogram 500 g, çeyrek kilogram 250 g'dır.
! 2 kg 400 g = 2.000 + 400 = 2.400 g.
* Mutfaktaki 5 paketin üstündeki kütleyi oku, hafiften ağıra sırala.
? 4 kg 50 g kaç gramdır? | 4.050 | 450 | 4.500 | 4.005 = 4 kg = 4.000 g; 4.000 + 50 = 4.050.
? 3 ton kaç kilogramdır? | 3.000 | 300 | 30 | 30.000 = 1 ton = 1.000 kg: 3 × 1.000 = 3.000.
? 1 kg'lık paketten 350 g pirinç kullanıldı. Kaç gram kaldı? | 650 | 750 | 550 | 999 = 1 kg = 1.000 g; 1.000 - 350 = 650.
? Bir filin kütlesi en uygun hangi birimle söylenir? | ton | gram | miligram | litre = Fil birkaç bin kilogramdır; çok ağır varlıklar tonla ölçülür.
? Çeyrek kilogramlık 6 paket kaç gramdır? | 1.500 | 1.250 | 600 | 3.000 = Çeyrek kilogram 250 g'dır: 6 × 250 = 1.500.
## mat-sivi | Sıvı ölçme
- 1 litre (L) = 1.000 mililitre (mL). Yarım litre 500 mL'dir.
- Şurup ve meyve suyu kutusu mL, damacana ve depo L ile ölçülür.
! 1 L 250 mL = 1.250 mL.
* Günde kaç bardak su içtiğini say. Bir bardak 200 mL ise toplamı hesapla.
? 3 L kaç mililitredir? | 3.000 | 300 | 30 | 1.003 = 1 L = 1.000 mL: 3 × 1.000 = 3.000.
? 2 L suyla 250 mL'lik kaç bardak dolar? | 8 | 4 | 6 | 10 = 1 litrede 4 bardak vardır: 2 × 4 = 8.
? 1.750 mL kaç litre kaç mililitredir? | 1 L 750 mL | 17 L 50 mL | 7 L 150 mL | 1 L 75 mL = 1.000 mL 1 litredir, geriye 750 mL kalır.
? Hangisi mililitreyle ölçülmeye uygundur? | bir kaşık şurup | havuzdaki su | yakıt tankeri | damacana = Çok az sıvılar mililitreyle ölçülür; bir kaşık yaklaşık 5 mL'dir.
? 5 L sütün 1.500 mL'si içildi. Kaç mL kaldı? | 3.500 | 4.500 | 2.500 | 6.500 = 5 L = 5.000 mL; 5.000 - 1.500 = 3.500.
# Geometri
## mat-sekil | Geometrik şekil ve cisimler
- Karenin dört kenarı eşittir. Dikdörtgenin karşılıklı kenarları eşittir. İkisinin de dört açısı diktir.
- Üçgenler kenarlarına göre: çeşitkenar (hepsi farklı), ikizkenar (ikisi eşit), eşkenar (üçü eşit).
- Küpün 6 yüzü, 12 ayrıtı, 8 köşesi vardır. Yüzleri karedir.
- Küpün açık hâlinde (açınımında) 6 kare görülür.
! Şekli köşelerindeki harflerle adlandırırız: ABC üçgeni, KLMN karesi.
* Bir kutuyu kenarlarından kesip aç. Kaç yüzü olduğunu say ve çiz.
? Kenarları 6, 6 ve 4 cm olan üçgen hangi türdür? | ikizkenar | eşkenar | çeşitkenar | dik kenar = İki kenarı eşit olan üçgene ikizkenar denir.
? Küpün kaç yüzü vardır? | 6 | 8 | 12 | 4 = Zarı düşün: 1'den 6'ya kadar altı yüzü vardır.
? Kare ile dikdörtgenin ortak özelliği nedir? | Dört açısı da diktir. | Dört kenarı hep eşittir. | Üç köşesi vardır. | Kenarları eğridir. = İkisinde de dört açı 90 derecedir; karede ayrıca bütün kenarlar eşittir.
? Eşkenar üçgenin çevresi 27 cm ise bir kenarı kaç cm'dir? | 9 | 27 | 13 | 6 = Üç kenar eşittir: 27 ÷ 3 = 9.
? Küpün kaç köşesi vardır? | 8 | 6 | 12 | 4 = Üstte 4, altta 4 köşe vardır.
## mat-aci | Düzlem ve açılar
- Masa üstü, duvar, durgun su yüzeyi düzleme örnek modellerdir. Düzlem her yönde sonsuza uzar.
- Başlangıç noktaları ortak iki ışın açı oluşturur. Ortak nokta köşe, ışınlar kenardır.
- Dar açı 90 dereceden küçük, dik açı 90 derece, geniş açı 90 ile 180 derece arası, doğru açı 180 derecedir.
- Açı açıölçerle (iletki) ölçülür. Harfle adlandırmada köşe ortada yazılır: ABC açısı.
! [[aci 90]]Dik açı. Kitabının köşesi de dik açıdır.
* Evde 3 dik, 3 dar, 3 geniş açı bul ve çiz.
? [[aci 45]]Bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 45 derece, 90 dereceden küçüktür.
? [[aci 130]]Bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 130 derece, 90 ile 180 derece arasındadır.
? 180 derecelik açıya ne denir? | doğru açı | dik açı | geniş açı | dar açı = Kolları düz bir çizgi oluşturur.
? Saat 03.00'te akrep ile yelkovan arasındaki açı hangisidir? | dik açı | dar açı | geniş açı | doğru açı = Yelkovan 12'de, akrep 3'tedir; aralarında 90 derece vardır.
? KLM açısının köşesi hangi noktadır? | L | K | M | KM = Üç harfle yazılan açıda köşe harfi ortadadır.
## mat-simetri | Simetri
- Bir şekil ortasından katlanınca iki parça üst üste geliyorsa şekil simetriktir. Kat çizgisi simetri doğrusudur.
- [[simetri]]Kesik çizgi simetri doğrusudur.
- Karenin 4, dikdörtgenin 2, eşkenar üçgenin 3 simetri doğrusu vardır. Dairede sayısızdır.
! Dikdörtgenin köşegeni simetri doğrusu değildir. Kâğıdı köşegeninden katlayıp dene.
* Katlanmış kâğıttan kelebek kes. Bir yarısını boya, diğer yarısını aynı şekilde tamamla.
e kare=4 doğru; dikdörtgen=2 doğru; eşkenar üçgen=3 doğru; daire=sayısız doğru
d "A" harfinin dikey bir simetri doğrusu vardır. | D
d Her şekil simetriktir. | Y
? Karenin kaç simetri doğrusu vardır? | 4 | 2 | 1 | 8 = İki kenar ortasından, iki de köşeden köşeye katlanabilir.
? Hangi harf simetriktir? | M | F | R | G = M ortadan dikey katlanınca iki yarısı üst üste gelir.
? Dikdörtgenin kaç simetri doğrusu vardır? | 2 | 4 | 1 | 0 = Yatay ve dikey katlanır; köşeden köşeye katlanınca parçalar üst üste gelmez.
? Simetri doğrusu şekli nasıl ayırır? | iki eş parçaya | üç parçaya | farklı boyda iki parçaya | dört köşeye = Katlayınca iki parça tam üst üste gelir, yani eştir.
? Hangisi doğada simetriye örnektir? | kelebeğin kanatları | kırık taş | bulut | ağaç kabuğu = Kelebeğin sağ ve sol kanadı birbirinin aynadaki görüntüsü gibidir.
# Veri işleme
## mat-veri | Veri toplama ve sütun grafiği
- Bir araştırma sorusu için toplanan bilgilere veri denir. Veriler sıklık veya çetele tablosuna yazılır.
- Sütun grafiğinde her sütunun yüksekliği sayıyı gösterir. Grafiğin adı ve eksen adları olmalıdır.
! [[grafik 6 4 8 5]]En çok sevilen meyve üzüm (8), en az sevilen muz (4). Toplam 23 kişi.
* Sınıfında "En sevdiğin spor nedir?" anketi yap, sütun grafiğini çiz.
? [[grafik 7 3 9 5]]En çok seçilen meyve hangisidir? | Üzüm | Elma | Muz | Kiraz = En uzun sütun 9 kişiyle üzümündür.
? [[grafik 7 3 9 5]]Toplam kaç kişi seçim yapmıştır? | 24 | 23 | 19 | 25 = 7 + 3 + 9 + 5 = 24.
? [[grafik 7 3 9 5]]Elma seçenler muz seçenlerden kaç fazladır? | 4 | 10 | 3 | 2 = Elma 7, muz 3: 7 - 3 = 4.
? Hangisi iyi bir araştırma sorusudur? | Sınıfımızın en sevdiği meyve nedir? | Bugün günlerden ne? | 2 kere 2 kaç eder? | Adın ne? = Bu soruyu herkese sorup cevapları sayabilir, tabloya yazabiliriz.
? Sütun grafiğinde sütunun uzun olması neyi gösterir? | sayının çok olduğunu | rengin koyu olduğunu | verinin yanlış olduğunu | sıranın sonda olduğunu = Sütunun boyu sayıyı gösterir; uzadıkça sayı artar.
`);{const u=(o,y)=>o+Math.floor(Math.random()*(y-o+1)),p=o=>String(o).replace(/\B(?=(\d{3})+$)/g,"."),v=o=>o[u(0,o.length-1)],E=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],M=["","on","yirmi","otuz","kırk","elli","altmış","yetmiş","seksen","doksan"],A=o=>[o>99?(o>199?E[o/100|0]+" ":"")+"yüz":"",M[(o/10|0)%10],E[o%10]].filter(Boolean).join(" "),_=o=>(A(o/1e3|0)+" bin "+A(o%1e3)).trim();Object.assign(URET,{"mat-okuma":()=>{const o=u(2e3,999999);if(u(0,1))return{q:`Rakamla yaz: ${_(o)}`,a:p(o)};const y=String(o),g=u(0,y.length-1);return{q:`${p(o)} sayısında soldan ${g+1}. rakamın (${y[g]}) basamak değeri kaçtır?`,a:p(y[g]*10**(y.length-1-g))}},"mat-siralama":()=>{const o=u(0,2),y=u(1e3,9899);if(o===0)return{q:`${p(y)} sayısını en yakın onluğa yuvarla.`,a:p(Math.round(y/10)*10),y:`Birler basamağı ${y%10}.`};if(o===1)return{q:`${p(y)} sayısını en yakın yüzlüğe yuvarla.`,a:p(Math.round(y/100)*100),y:`Onlar basamağı ${(y/10|0)%10}.`};const g=u(3,25),z=u(1,60);return{q:`${z}, ${z+g}, ${z+2*g}, ${z+3*g}, ... Sıradaki sayı kaç?`,a:String(z+4*g),y:`Kural: ${g} ekle.`}},"mat-toplama":()=>{const o=u(1e3,5999),y=u(200,3999);return{q:`${p(o)} + ${p(y)} = ?`,a:p(o+y)}},"mat-cikarma":()=>{const o=u(3e3,9999),y=u(200,2999);return{q:`${p(o)} - ${p(y)} = ?`,a:p(o-y),y:`Sağlama: ${p(o-y)} + ${p(y)} = ${p(o)}.`}},"mat-carpma":()=>{const o=u(0,1)?u(12,99):u(101,399),y=v([u(3,9),u(11,49),10,100]);return{q:`${o} × ${y} = ?`,a:p(o*y)}},"mat-bolme":()=>{const o=u(0,1)?u(3,9):u(11,25),y=u(12,99),g=u(0,o-1),z=u(0,1);return{q:`${p(o*y+g)} ÷ ${o} işleminde ${z?"bölüm":"kalan"} kaçtır?`,a:String(z?y:g),y:`${o} × ${y} + ${g} = ${p(o*y+g)}.`}},"mat-problem":()=>{const o=u(0,2);if(!o){const z=u(2,6),K=u(8,40),H=u(7,12);return{q:`${z} defter ${z*K} TL ise ${H} defter kaç TL'dir?`,a:p(H*K),y:`Bir defter ${K} TL.`}}if(o===1){const z=u(3,9),K=u(20,60),H=u(5,19);return{q:`${z} kasanın her birinde ${K} elma var. ${H} elma çürük çıktı. Kaç sağlam elma vardır?`,a:p(z*K-H),y:`${z} × ${K} = ${z*K}.`}}const y=u(15,60),g=u(5,30);return{q:`Ece'nin ${y} boncuğu var. Ela'nın boncukları ondan ${g} fazla. İkisinin toplam kaç boncuğu var?`,a:String(2*y+g),y:`Ela'nın ${y+g} boncuğu var.`}},"mat-kesir":()=>{const o=u(3,10),y=u(1,o-1),g=u(0,2);if(!g)return{q:`[[kesir ${y} ${o}]]Boyalı kısmı kesir olarak yaz. (Örnek: 2/5)`,a:`${y}/${o}`};if(g===1){const K=v([2,3,4,5,6,7,8,9,10].filter(H=>H!==o));return{q:`1/${o} ile 1/${K} kesirlerinden hangisi büyüktür?`,a:`1/${Math.min(o,K)}`,w:[`1/${Math.max(o,K)}`],y:"Birim kesirlerde paydası küçük olan büyüktür."}}const z=u(1,4);return{q:`${z} tam ${y}/${o} kesrini bileşik kesir olarak yaz.`,a:`${z*o+y}/${o}`,y:`${z} × ${o} + ${y} = ${z*o+y}.`}},"mat-kesir-islem":()=>{const o=u(0,2),y=u(5,12),g=u(2,y-1),z=u(1,g-1);if(!o){const K=u(3,9),H=u(1,K-1),O=u(2,12);return{q:`${K*O} sayısının ${H}/${K}'i kaçtır?`.replace(/'i/," kadarı"),a:String(H*O),y:`${K*O} ÷ ${K} = ${O}, ${O} × ${H} = ${H*O}.`}}return o===1?{q:`${g}/${y} - ${z}/${y} = ? (Sadeleştirmeden yaz.)`,a:`${g-z}/${y}`}:{q:`${g}/${y} + ${z}/${y} = ? (Sadeleştirmeden yaz.)`,a:`${g+z}/${y}`}},"mat-zaman":()=>{const o=u(0,2),y=u(2,9),g=u(5,55);if(!o)return{q:`${y} saat ${g} dakika kaç dakikadır?`,a:String(y*60+g),y:`${y} × 60 = ${y*60}.`};if(o===1)return{q:`${y} dakika ${g} saniye kaç saniyedir?`,a:String(y*60+g),y:`${y} × 60 = ${y*60}.`};const z=u(1,11),K=u(1,11)*5;return{q:`[[saat ${z} ${K}]]Sabah saat kaç? (Örnek: 08.15)`,a:`${String(z).padStart(2,0)}.${String(K).padStart(2,0)}`}},"mat-uzunluk":()=>{const[o,y,g,z]=v([["km","m",1e3,950],["m","cm",100,99],["cm","mm",10,9]]),K=u(2,9),H=u(1,z);return{q:`${K} ${o} ${H} ${y} kaç ${y}'dir?`.replace(/'dir/," eder"),a:p(K*g+H),y:`1 ${o} = ${p(g)} ${y}.`}},"mat-cevre":()=>{const o=u(6,20),y=u(2,o-1);return u(0,1)?{q:`[[dik ${o} ${y}]]Çevresi kaç cm'dir?`,a:String(2*(o+y)),y:`2 × (${o} + ${y}).`}:{q:`Bir kenarı ${o} cm olan karenin çevresi kaç cm'dir?`,a:String(4*o),y:`4 × ${o}.`}},"mat-alan":()=>{const o=u(3,9),y=u(2,6);return{q:`[[alan ${o} ${y}]]Alanı kaç birim karedir?`,a:String(o*y),y:`${o} × ${y}.`}},"mat-tartma":()=>{const[o,y]=v([["kg","g"],["ton","kg"],["g","mg"]]),g=u(1,9),z=u(1,19)*50;return{q:`${g} ${o} ${z} ${y} kaç ${y} eder?`,a:p(g*1e3+z),y:`1 ${o} = 1.000 ${y}.`}},"mat-sivi":()=>{const o=u(1,9),y=u(1,19)*50;if(u(0,1))return{q:`${o} L ${y} mL kaç mL eder?`,a:p(o*1e3+y),y:"1 L = 1.000 mL."};const g=v([100,125,200,250,500]),z=u(1,4);return{q:`${z} L suyla ${g} mL'lik kaç bardak dolar?`,a:String(z*1e3/g),y:`${p(z*1e3)} ÷ ${g}.`}},"mat-sekil":()=>{const o=u(4,12),y=u(0,2),g=o+u(1,3),z=["eşkenar","ikizkenar","çeşitkenar"];return{q:`Kenarları ${[[o,o,o],[o,o,g],[o,g,g+1]][y].join(" cm, ")} cm olan üçgen kenarlarına göre hangi türdür?`,a:z[y],w:z.filter((H,O)=>O!==y)}},"mat-aci":()=>{const o=v([90,180,u(2,16)*5,u(20,34)*5]),y=["dar açı","dik açı","geniş açı","doğru açı"],g=o<90?0:o===90?1:o<180?2:3;return{q:`[[aci ${o}]]${o} derecelik bu açının türü nedir?`,a:y[g],w:y.filter((z,K)=>K!==g)}},"mat-veri":()=>{const o=[u(2,10),u(2,10),u(2,10),u(2,10)],y=["elma","muz","üzüm","kiraz"];if(u(0,1))return{q:`[[grafik ${o.join(" ")}]]Toplam kaç kişi seçim yapmıştır?`,a:String(o[0]+o[1]+o[2]+o[3])};const g=u(0,3),z=(g+u(1,3))%4;return{q:`[[grafik ${o.join(" ")}]]${y[g]} ile ${y[z]} seçenlerin sayısı arasındaki fark kaçtır?`,a:String(Math.abs(o[g]-o[z]))}}})}ders("fen","Fen bilimleri","#0c7a5b","Haftada 3 saat.",`
# Yer kabuğu ve Dünya'mızın hareketleri
## fen-kayac | Kayaçlar, madenler ve fosiller
- Yer kabuğu karalardan ve sularla kaplı alanlardan oluşur. Kara tabakasını kayaçlar oluşturur.
- Kayaçlar zamanla ufalanır: kaya, taş, çakıl, kum. Toprağın oluşmasında kayaçların ufalanması rol oynar.
- Ekonomik değeri olan mineral ve kayaçlara maden denir: altın, demir, bakır, bor, mermer, kömür.
- Fosil, milyonlarca yıl önce yaşamış canlıların taşlaşmış kalıntısı veya izidir. Geçmişteki yaşamı öğrenmemizi sağlar.
- Fosilleri inceleyen bilim insanına paleontolog denir.
! Türkiye, dünyadaki bor yataklarının büyük bölümüne sahiptir.
* Çevrenden 5 taş topla. Renk, sertlik ve parlaklıklarına göre grupla.
* Oyun hamuruna bir yaprak bastırıp izini çıkar. Bu, fosil izine benzer.
e altın=takı; demir=inşaat; mermer=zemin kaplama; kömür=yakıt; bakır=elektrik kablosu
b Milyonlarca yıl önce yaşamış canlıların taşlaşmış kalıntısına ___ denir. | fosil
d Bütün kayaçların rengi ve sertliği aynıdır. | Y
? Yer kabuğunun kara tabakası temel olarak nelerden oluşur? | kayaçlardan | bulutlardan | buzdan | tahtadan = Karalar kaya, taş ve bunların ufalanmış hâli olan topraktan oluşur.
? Fosiller bize neyi öğretir? | geçmişte yaşamış canlıları | yarının hava durumunu | yıldızların sayısını | denizin tuzunu = Fosil, çok eski canlıların taşlaşmış kalıntısı ya da izidir.
? Hangisi madendir? | bakır | plastik | cam şişe | kâğıt = Bakır yer altından çıkarılan bir metaldir.
? Fosilleri hangi bilim insanı inceler? | paleontolog | astronot | meteorolog | botanikçi = Paleontoloji eski canlıları, fosilleri inceleyen bilimdir.
? Büyükten küçüğe sıralama hangisidir? | kaya, taş, çakıl, kum | kum, çakıl, taş, kaya | taş, kum, kaya, çakıl | çakıl, kaya, kum, taş = Kaya parçalanınca taş, sonra çakıl, en sonunda kum oluşur.
## fen-dunya | Dünya'nın dönme ve dolanma hareketi
- Dünya kendi ekseni etrafında batıdan doğuya döner. Bir dönüş 24 saat, yani 1 gün sürer.
- Dönmenin sonucunda gece ve gündüz oluşur. Güneş'e dönük yüz gündüzü yaşar.
- Dünya aynı anda Güneş'in etrafında dolanır. Bir dolanma 365 gün 6 saat, yani 1 yıl sürer.
- Güneş'in doğudan doğup batıdan batıyor gibi görünmesinin nedeni Dünya'nın dönmesidir.
! [[dunya]]
* Karanlık odada top ve el feneriyle gece-gündüzü canlandır.
* Bir çubuğun gölgesini sabah, öğle ve akşam işaretle. Gölge neden yer değiştiriyor?
e dönme=24 saat; dolanma=365 gün 6 saat; gündüz=Güneş'e dönük yüz; gece=Güneş almayan yüz
b Dünya'nın kendi ekseni etrafında dönmesi sonucu gece ve ___ oluşur. | gündüz
d Güneş her gün Dünya'nın etrafını dolaşır. | Y
? Gece ve gündüzün oluşma nedeni nedir? | Dünya'nın kendi ekseni etrafında dönmesi | Güneş'in sönmesi | Ay'ın Güneş'i örtmesi | Bulutların ışığı kesmesi = Dünya dönerken bir yüzü Güneş'e bakar, öteki yüzü karanlıkta kalır.
? Dünya Güneş çevresindeki bir dolanımını ne kadar sürede tamamlar? | 365 gün 6 saat | 24 saat | 30 gün | 7 gün = Bu süreye 1 yıl denir; artan 6 saatler 4 yılda bir gün eder.
? Dünya kendi etrafında hangi yönde döner? | batıdan doğuya | doğudan batıya | kuzeyden güneye | güneyden kuzeye = Bu yüzden Güneş'i doğudan doğup batıdan batıyor gibi görürüz.
? 3 kez kendi etrafında dönen Dünya için kaç gün geçer? | 3 | 1 | 24 | 72 = Dünya'nın kendi etrafında bir dönüşü 1 gün sürer: 3 × 1 = 3.
? Türkiye'de gündüzken Dünya'nın Güneş görmeyen tarafında ne yaşanır? | gece | gündüz | öğle | öğleden sonra = Güneş ışığı yalnız Dünya'nın Güneş'e bakan yarısını aydınlatır.
# Besinlerimiz
## fen-besin | Besin içerikleri
- Besinlerde karbonhidrat, protein, yağ, vitamin, su ve mineral bulunur.
- Karbonhidrat ve yağ en çok enerji verir. Karbonhidrat: ekmek, makarna, patates, bal. Yağ: zeytinyağı, tereyağı, ceviz.
- Protein büyüme ve onarımı sağlar: et, süt, yumurta, kuru baklagiller.
- Vitaminler hastalıklardan korur ve düzenler, en çok taze sebze ve meyvede bulunur.
- Su ve mineraller bütün besinlerde az ya da çok bulunur, vücudun düzenli çalışmasını sağlar.
! Aynı besinde birden çok içerik olur. Sütte hem protein hem yağ hem su vardır.
* Bir öğününü çiz. Her besinin yanına içindeki en önemli besin içeriğini yaz.
e ekmek=karbonhidrat; yumurta=protein; zeytinyağı=yağ; portakal=vitamin; maden suyu=su ve mineral
b Büyümemizi ve yaraların onarılmasını sağlayan besin içeriği ___ olarak adlandırılır. | protein
d Vitaminler en çok taze sebze ve meyvelerde bulunur. | D
? Hangisi protein bakımından zengindir? | et | şeker | pirinç | tereyağı = Et, süt, yumurta ve baklagiller protein kaynağıdır.
? Koşudan önce enerji için hangisi uygundur? | makarna | tuz | su | marul = Makarna karbonhidratlıdır, karbonhidrat enerji verir.
? Hastalıklara karşı direnç kazandıran içerik hangisidir? | vitamin | yağ | karbonhidrat | şeker = Vitaminler düzenleyicidir, vücudu hastalıklardan korumaya yardım eder.
? Hangisi yağ içeriği yüksek besindir? | ceviz | salatalık | elma | pirinç = Ceviz ve fındık gibi kuruyemişlerin yağı çoktur.
? Hangi içerik çifti bütün besinlerde bulunur? | su ve mineral | protein ve yağ | yağ ve şeker | vitamin ve yağ = Su ve mineral, az ya da çok bütün besinlerde vardır.
## fen-beslenme | Dengeli beslenme ve sağlık
- Her besin grubundan yeterli miktarda yemeye dengeli beslenme denir.
- Tazelik ve doğallık önemlidir. Paketli üründe son tüketim tarihine ve içindekiler bölümüne bakılır.
- Dondurma, kurutma, tuzlama, konserve besinleri uzun süre saklama yollarıdır.
- Aşırı şeker ve yağ obeziteye yol açabilir.
- Sigara akciğerlere, alkol karaciğere büyük zarar verir. Sigara dumanı yanındaki insana da zararlıdır.
! Kahvaltıyı atlamamak derste dikkatini toplamana yardım eder.
* Bir haftalık beslenme günlüğü tut. Sebze ve meyve yemediğin günleri işaretle.
* Bir paketin son tüketim tarihini ve içindekileri incele.
e balık=dondurma; üzüm=kurutma; bezelye=konserve; zeytin=tuzlama
b Paketli ürün alırken son ___ tarihine bakmalıyız. | tüketim
d Sigara dumanı yalnızca içene zarar verir. | Y
? Dengeli beslenme nedir? | her gruptan yeterli yemek | yalnızca et yemek | çok yemek | hiç yağ yememek = Tek tür besin yetmez; vücudun protein, karbonhidrat, yağ ve vitamine ihtiyacı vardır.
? Hangisi en dengeli öğündür? | tavuk, pilav, salata, ayran | cips ve kola | üç dilim pasta | yalnız makarna = Tavuk protein, pilav enerji, salata vitamin, ayran kalsiyum verir.
? Sigara en çok hangi organa zarar verir? | akciğer | saç | tırnak | kulak memesi = Duman solunumla akciğerlere gider ve onlara zarar verir.
? Sütü bozulmadan saklamak için ne yaparız? | buzdolabına koyarız | güneşe koyarız | kapağını açık bırakırız | ısıtıcının yanına koyarız = Soğukta mikroplar yavaş çoğalır, süt daha geç bozulur.
? Aşırı şekerli ve yağlı beslenme neye yol açabilir? | obeziteye | boy uzamasına | göz rengi değişimine | güçlü dişlere = Harcanmayan fazla enerji vücutta yağ olarak birikir.
# Kuvvetin etkileri
## fen-kuvvet | Kuvvet ve hareket
- Kuvvet, itme veya çekmedir.
- Kuvvet duran cismi hareket ettirebilir, hareketli cismi durdurabilir, hızlandırıp yavaşlatabilir ve yönünü değiştirebilir.
- Kuvvet cisimlerin şeklini de değiştirebilir. Sünger eski hâline döner, oyun hamuru dönmez.
! Kaleci topu tutunca durdurur, yumruklayınca yönünü değiştirir.
* Evde 5 itme, 5 çekme hareketi bul ve tablo yap.
e çekmeceyi açmak=çekme; market arabasını sürmek=itme; frene basmak=yavaşlatma; topa raketle vurmak=yön değiştirme; hamuru sıkmak=şekil değiştirme
d Kuvvet uygulanan sünger, bırakınca eski hâline döner. | D
b Kuvvet, itme veya ___ olarak ikiye ayrılır. | çekme
? Hangisi çekme kuvvetidir? | halatı kendine çekmek | topa vurmak | kapıyı itmek | düğmeye basmak = Halat bize doğru geliyorsa çekme kuvveti uygularız.
? Kuvvet hangisini yapamaz? | cismin rengini kırmızıya boyamak | cismi durdurmak | cismin yönünü değiştirmek | cismi hızlandırmak = Kuvvet hareketi ve şekli değiştirir, renge etki etmez.
? Hangisi kuvvet kalkınca eski hâline döner? | lastik | cam | hamur | kâğıt = Lastik esnektir; bırakılınca eski boyuna döner.
? Hareket hâlindeki salıncağı eliyle tutan çocuk ne yapar? | yavaşlatır, durdurur | rengini değiştirir | ağırlaştırır | ısıtır = Harekete karşı uygulanan kuvvet cismi yavaşlatır ve durdurur.
? Duran topa vurunca topun hareket etmesi neyi gösterir? | Kuvvet, duran cismi hareket ettirir. | Kuvvet, cismi eritir. | Top kendi hareket eder. | Kuvvet topu büyütür. = Top kendi kendine hareket etmez, hareketi vuruşun kuvveti başlatır.
## fen-miknatis | Mıknatıs
- Mıknatıs demir, nikel ve kobalt içeren maddeleri çeker. Tahta, plastik, cam, kâğıt, bakır ve alüminyumu çekmez.
- Mıknatısın N (kuzey) ve S (güney) kutbu vardır.
- Aynı kutuplar iter, zıt kutuplar çeker.
- Mıknatıs temas etmeden de kuvvet uygular.
- Buzdolabı kapağı, pusula, vinç, hoparlör ve bazı oyuncaklarda kullanılır.
! N-N iter, S-S iter, N-S çeker.
* Mıknatısla evdeki 10 eşyayı dene. "Çeker, çekmez" tablosu yap. Telefona ve karta yaklaştırma.
e ataş=mıknatıs çeker; N ile S=birbirini çeker; N ile N=birbirini iter; plastik kaşık=mıknatıs çekmez
b Mıknatısın aynı kutupları birbirini ___. | iter
d Mıknatıs bütün metalleri çeker. | Y
? Mıknatıs hangisini çeker? | demir çivi | silgi | cam bilye | alüminyum folyo = Mıknatıs demir, nikel ve kobaltı çeker; çivi demirdendir.
? İki mıknatıs birbirini itiyorsa ne söylenir? | aynı kutuplar karşı karşıya | zıt kutuplar karşı karşıya | biri bozuk | ikisi de tahta = Aynı kutuplar iter, zıt kutuplar çeker.
? Hangisinde mıknatıs kullanılır? | pusula | cetvel | bardak | silgi = Pusulanın iğnesi küçük bir mıknatıstır.
? Demir tozu ile kum karışımı en kolay nasıl ayrılır? | mıknatısla | süzgeçle | suyla yıkayarak | elle = Mıknatıs demir tozunu çeker, kumu çekmez.
? Mıknatısın kaç kutbu vardır? | 2 | 1 | 3 | 4 = Kutuplar N (kuzey) ve S (güney) harfleriyle gösterilir.
# Maddenin özellikleri
## fen-madde-ozellik | Maddeyi niteleyen özellikler
- Maddeleri beş duyumuzla niteleriz: sert-yumuşak, esnek-kırılgan, pürüzlü-pürüzsüz, renkli-renksiz, kokulu-kokusuz.
- Suda yüzme ve batma: tahta yüzer, demir çivi batar.
- Suyu çekme ve çekmeme: havlu ve sünger çeker, naylon ve cam çekmez.
- Mıknatısla çekilme de bir özelliktir.
! Bilmediğin bir maddeyi asla tatma ve doğrudan koklama.
* Bir kaba su koy. 8 küçük eşyayı önce tahmin et, sonra yüzüp yüzmediğini dene.
e havlu=suyu çeker; şemsiye=suyu çekmez; mantar=suda yüzer; taş=suda batar; cam=kırılgandır
d Yağmurluk suyu çeken maddeden yapılır. | Y
b Suya atılan demir çivi suda ___. | batar
? Dökülen suyu silmek için hangisi en uygundur? | pamuklu bez | naylon poşet | cam | folyo = Pamuk suyu emer; naylon gibi maddeler emmez.
? Hangi madde esnektir? | paket lastiği | cam | tebeşir | taş = Paket lastiği çekilince uzar, bırakılınca eski hâline döner.
? Zımpara kâğıdının yüzeyi nasıldır? | pürüzlü | pürüzsüz | kaygan | ıslak = Üzerindeki sert tanecikler elle dokununca pütürlü hissedilir.
? Hangisi suda yüzer? | tahta parçası | demir bilye | taş | anahtar = Tahta suda batmaz; taş ve çivi batar.
? Bilinmeyen bir maddeyi tanımak için hangisi yapılmamalıdır? | tadına bakmak | uzaktan incelemek | bir yetişkine sormak | etiketini okumak = Tanımadığımız madde zehirli olabilir, tadılmaz.
## fen-kutle | Maddenin ölçülebilir özellikleri
- Kütle, eşit kollu terazi veya elektronik tartıyla ölçülür. Birimi gram ve kilogramdır.
- Hacim, maddenin boşlukta kapladığı yerdir. Sıvı hacmi dereceli kapla ölçülür. Birimi litre ve mililitredir.
- Kütlesi ve hacmi olan her şey maddedir. Işık, ses ve gölge madde değildir.
- Net kütle = brüt kütle - dara (boş kabın kütlesi).
! Dolu bal kavanozu 850 g, boş kavanoz 350 g. Net bal 500 g'dır.
* Bir bardağı boş ve su dolu tart. Suyun kütlesini hesapla.
e kütle=terazi; sıvı hacmi=dereceli kap; dara=boş kabın kütlesi; brüt kütle=kapla birlikte toplam kütle
d Hava maddedir çünkü kütlesi ve hacmi vardır. | D
d Gölge maddedir. | Y
? Kütle ne ile ölçülür? | terazi | cetvel | termometre | saat = Terazi kütleyi ölçer; cetvel uzunluğu, termometre sıcaklığı ölçer.
? Boş kap 200 g, zeytinle dolu kap 1.200 g ise zeytin kaç gramdır? | 1.000 | 1.400 | 1.200 | 200 = 1.200 - 200 = 1.000 g.
? Hangisi madde değildir? | ışık | hava | su | taş = Maddenin kütlesi ve hacmi vardır; ışığın yoktur.
? Maddenin boşlukta kapladığı yere ne denir? | hacim | kütle | dara | sıcaklık = Her maddenin kapladığı bir yer vardır, bunun ölçüsü hacimdir.
? 100 mL su bulunan kaba taş atılınca su 140 mL oldu. Taşın hacmi kaç mL'dir? | 40 | 240 | 140 | 100 = Yükselen su taşın hacmi kadardır: 140 - 100 = 40.
## fen-hal | Maddenin hâlleri ve ısının etkisi
- Katıların belirli şekli vardır: taş, kalem. Sıvılar akar, kabının şeklini alır: su, süt. Gazlar bulunduğu ortama yayılır: hava, su buharı.
- Madde ısı alınca ısınır, ısı verince soğur. Sıcaklık termometreyle ölçülür.
- Katı ısınınca eriyip sıvı olur: buzun erimesi. Sıvı soğuyunca donar.
- Sıvı ısı alınca buharlaşıp gaz olur: ıslak çamaşırın kuruması.
! Kum ve tuz döküldüğünde akar ama katıdır; her bir tanesinin kendi şekli vardır.
* Üç buz parçasını güneşe, gölgeye ve buzdolabına koy. Erime sürelerini karşılaştır.
e buzun su olması=erime; suyun buz olması=donma; çamaşırın kuruması=buharlaşma; termometre=sıcaklık ölçer
b Bulunduğu kabın şeklini alan ve akan madde ___ hâldedir. | sıvı
d Madde ısı verince soğur. | D
? Hangisi gazdır? | balondaki hava | zeytinyağı | kum | buz = Hava gazdır; bulunduğu balonun her yerine yayılır.
? Dondurmanın güneşte su gibi olması hangi olaydır? | erime | donma | buharlaşma | yanma = Dondurma ısı alıp katı hâlden sıvı hâle geçer.
? Kum hangi hâldedir? | katı | sıvı | gaz | hem sıvı hem gaz = Her kum tanesinin belirli bir şekli vardır, bu yüzden katıdır.
? Buzlukta suyun buza dönüşmesinin nedeni nedir? | suyun ısı vermesi | suyun ısı alması | suya tuz atılması | ışığın kapanması = Su ısı verip soğur ve sıvıdan katıya geçer; buna donma denir.
? Yerdeki su birikintisi güneşli günde niçin kaybolur? | buharlaştığı için | donduğu için | eridiği için | taşa dönüştüğü için = Su ısı alıp gaz hâline geçer ve havaya karışır.
## fen-karisim | Saf madde ve karışım
- Aynı tür maddeden oluşana saf madde denir: altın, saf su, şeker.
- Birden çok maddenin bir araya gelmesiyle karışım oluşur: salata, ayran, tuzlu su, hava, toprak.
- Karışımı ayırma: eleme (un-kepek), süzme (makarna-su), mıknatısla ayırma (demir tozu-kum).
- Atıklar da karışımdır. Ayırıp geri dönüştürmek ülke ekonomisine katkı sağlar.
! Hangi yöntem? Tanelerin boyu farklıysa ele, katı ile sıvıysa süz, biri demirse mıknatıs kullan.
* Mercimek, un ve suyu karıştırıp ayırmak için bir plan yap.
e un ve kepek=eleme; makarna ve su=süzme; ataş ve talaş=mıknatıs; altın=saf madde; ayran=karışım
d Musluk suyunda çözünmüş mineraller vardır, karışımdır. | D
b Birden çok maddeden oluşana ___ denir. | karışım
? Hangisi saf maddedir? | altın | limonata | çorba | toprak = Altın tek tür maddeden oluşur, içine başka madde karışmamıştır.
? Çay ile çay yaprağı nasıl ayrılır? | süzerek | mıknatısla | eleyerek | dondurarak = Süzgeç yaprakları tutar, çay geçer.
? Hangisi karışımdır? | salata | saf su | şeker | demir = Salatada domates, salatalık gibi birden çok madde bir aradadır.
? Pirinç ile demir raptiyeyi ayırmak için ne kullanılır? | mıknatıs | süzgeç kâğıdı | terazi | termometre = Raptiye demirdendir, mıknatıs onu çeker; pirinç kalır.
? Atıkları ayrı kutulara atmanın yararı nedir? | geri dönüşümü kolaylaştırır | çöpü artırır | suyu kirletir | hiçbir yararı yoktur = Kâğıt, cam ve plastik karışmazsa yeniden kullanılabilir.
# Aydınlatma ve ses teknolojileri
## fen-isik | Aydınlatma ve ışık kirliliği
- Aydınlatma araçları geçmişten günümüze gelişti: ateş, meşale, mum, kandil, gaz lambası, ampul, LED.
- Kullanışlı elektrik ampulünü Thomas Edison geliştirdi.
- Uygun aydınlatma göz sağlığını korur. Işık arkadan veya yandan gelmeli, göze doğrudan vurmamalıdır.
- Gereksiz, yanlış yöne ve aşırı ışık kullanmak ışık kirliliğidir. Gökyüzü gözlemini zorlaştırır, deniz kaplumbağası gibi canlıları şaşırtır.
- Tasarruf: LED kullan, boş odanın ışığını söndür, gün ışığından yararlan.
! Sokak lambasının üstü kapalı olursa ışık göğe kaçmaz, yere iner.
* Gelecekte kullanılabilecek bir aydınlatma aracı tasarla ve çiz.
e mum=eski araç; LED lamba=az enerji harcar; siperli sokak lambası=ışığı yere yöneltir; Edison=ampulü geliştirdi
d Işık kirliliği yıldızları görmeyi zorlaştırır. | D
b Gereksiz ve yanlış ışık kullanımına ışık ___ denir. | kirliliği
? Eskiden yeniye doğru sıralama hangisidir? | meşale, gaz lambası, ampul, LED | LED, ampul, gaz lambası, meşale | ampul, meşale, LED, mum | gaz lambası, LED, meşale, ampul = Önce ateş, sonra gaz yağı, daha sonra elektrikli ampul ve LED kullanıldı.
? Kitap okurken doğru aydınlatma hangisidir? | ışığın yandan sayfaya gelmesi | ışığın göze vurması | karanlıkta telefon ışığı | çok loş oda = Işık göze değil sayfaya gelmelidir, böylece gözümüz yorulmaz.
? Hangisi ışık kirliliğini azaltır? | siperli lamba kullanmak | ışığı göğe çevirmek | bütün gece tabela yakmak | gereksiz lamba eklemek = Siper, ışığın gökyüzüne kaçmasını önleyip yere yönlendirir.
? Hangi lamba daha az enerji harcar? | LED | akkor ampul | halojen | hepsi aynı = LED aynı aydınlığı daha az elektrikle verir ve daha az ısınır.
? Yavru deniz kaplumbağaları sahildeki ışıklardan nasıl etkilenir? | yönlerini şaşırırlar | daha hızlı büyürler | hiç etkilenmezler | renk değiştirirler = Denizin parıltısına göre yürürler; şehir ışığını deniz sanıp yanlış yöne giderler.
## fen-ses | Ses teknolojileri ve ses kirliliği
- Ses şiddetini artıran araçlar: mikrofon, hoparlör, megafon, işitme cihazı.
- Ses kayıt ve dinleme araçları gelişti: gramofon, plak, kaset, CD, dijital dosya.
- İnsanı ve çevreyi rahatsız eden sesler ses kirliliği yaratır: korna, inşaat, yüksek müzik.
- Ses kirliliği işitme kaybına, strese ve dikkat dağınıklığına yol açabilir.
- Çözümler: ses yalıtımı, ağaçlandırma, korna çalmamak, kulaklık sesini kısmak.
! Kulaklıkla dinlerken yanındaki kişi müziği duyuyorsa ses fazla yüksektir.
* Beş dakika sessizce otur, duyduğun sesleri yaz. Hangileri rahatsız edici?
e megafon=sesi yükseltir; stetoskop=kalp sesini dinletir; yalıtım=sesin geçişini azaltır; gramofon=eski müzik aracı
d Uzun süre çok yüksek ses dinlemek işitmeye zarar verir. | D
? Hangisi ses kirliliğidir? | gereksiz korna | kuş cıvıltısı | fısıltı | hafif rüzgâr = Gereksiz ve yüksek ses, insanları ve hayvanları rahatsız eder.
? Ses kirliliğini azaltmak için ne yapılır? | ses yalıtımı | hoparlör eklemek | kornaya basmak | pencereyi açıp bağırmak = Yalıtım malzemeleri sesin geçmesini azaltır.
? Az duyan kişilerin kullandığı teknoloji hangisidir? | işitme cihazı | gözlük | termometre | megafon = İşitme cihazı sesi yükselterek kulağa iletir.
? Hangi araç daha eskidir? | gramofon | CD çalar | akıllı telefon | MP3 çalar = Gramofon plak çalar; kaset, CD ve dijital dosyadan çok önce bulundu.
? Ses kirliliğinin sonucu hangisi olabilir? | dikkat dağınıklığı | daha iyi uyku | güçlü işitme | sakinlik = Gürültüde dikkatimizi toplamak zorlaşır.
# İnsan ve çevre
## fen-cevre | Bilinçli tüketici ve tasarruf
- Elektrik, su ve besin gibi kaynaklar sınırsız değildir, tasarruflu kullanılmalıdır.
- Diş fırçalarken musluğu kapat, kullanmadığın ışığı söndür, tabağına yiyeceğin kadar al.
- Üç adım: azalt, yeniden kullan, geri dönüştür.
- Kâğıt, cam, metal ve plastik geri dönüştürülür. Atık pil özel kutuya atılır çünkü toprağı zehirler.
! Bilinçli tüketici önce "Buna gerçekten ihtiyacım var mı?" diye sorar.
* Bir hafta evde atılan ekmeği not et. Bayat ekmekle yapılabilecek bir tarif bul.
* Kullanılmış kavanozdan kalemlik yap.
e gazete=kâğıt kutusu; kavanoz=cam kutusu; su şişesi=plastik kutusu; konserve kutusu=metal kutusu; bitmiş pil=atık pil kutusu
d Atık piller normal çöpe atılmalıdır. | Y
? Su tasarrufu için hangisi yapılır? | diş fırçalarken musluğu kapatmak | uzun duş almak | damlayan musluğu bırakmak | arabayı hortumla yıkamak = Açık musluk dakikada litrelerce suyu boşa akıtır.
? Hangisi geri dönüştürülür? | cam şişe | yemek artığıyla ıslanmış peçete | kullanılmış maske | sakız = Cam eritilip defalarca yeni cama dönüştürülebilir.
? Bilinçli tüketici ne yapar? | ihtiyacı kadar alır | reklamda gördüğü her şeyi alır | son tarihe bakmaz | çok alıp çöpe atar = İhtiyaçtan fazlası hem paranın hem kaynakların boşa gitmesidir.
? Eski tişörtten bez çanta yapmak hangisine örnektir? | yeniden kullanma | israf | kirletme | satın alma = Eşya atılmadan başka bir işte yeniden kullanılmıştır.
? Atık pil neden ayrı toplanır? | toprağa ve suya zararlı olduğu için | çok ağır olduğu için | renkli olduğu için | ses çıkardığı için = Pilin içindeki zararlı maddeler toprağa ve suya karışabilir.
# Basit elektrik devreleri
## fen-elektrik | Basit elektrik devresi
- [[devre]]Devre elemanları: pil, ampul, bağlantı kablosu, anahtar. Duy ve pil yatağı da yardımcı parçalardır.
- Pil, devreye elektrik enerjisi verir. Ampul ışık verir. Kablo elektriği iletir. Anahtar devreyi açıp kapatır.
- Anahtar kapalıysa devre tamamlanır, ampul yanar. Anahtar açıksa ampul yanmaz.
- Ampul yanmıyorsa: pil bitmiş, ampul patlak, kablo kopuk veya gevşek, anahtar açık olabilir.
! "Kapalı anahtar" devrenin tamam olduğu anlamına gelir. Günlük konuşmadaki "ışığı kapat" sözüyle karıştırma.
* Deneylerde yalnızca pil kullan. Prizle asla deney yapma.
* Pil, ampul, kablo ve anahtardan oluşan devreyi çiz, parçaların adını yaz.
e pil=enerji kaynağı; ampul=ışık verir; kablo=elektriği iletir; anahtar=devreyi açar, kapatır
b Ampulün yanması için anahtar ___ olmalıdır. (açık / kapalı) | kapalı
d Pili biten devrede ampul yanar. | Y
? Devredeki enerji kaynağı hangisidir? | pil | ampul | kablo | anahtar = Pilin içindeki enerji elektrik enerjisine dönüşüp ampulü yakar.
? Anahtar açıkken ampul niçin yanmaz? | devre tamamlanmadığı için | pil ısındığı için | ampul büyük olduğu için | kablo uzun olduğu için = Açık anahtarda yol kesiktir, elektrik dolaşamaz.
? Elektriği pilden ampule hangisi iletir? | bağlantı kablosu | duy vidası | cam | tahta = Kablonun içindeki metal tel elektriği iletir.
? Ampul yanmıyorsa hangisi neden olamaz? | kablonun renginin mavi olması | pilin bitmesi | ampulün patlaması | kablonun kopması = Kablonun rengi yalnız dış kaplamasıdır, elektriği etkilemez.
? Hangi davranış güvenlidir? | deneyde pil kullanmak | prize metal sokmak | ıslak elle fişi tutmak | kopuk kabloya dokunmak = Pilin gücü azdır; priz elektriği ise çarpar ve çok tehlikelidir.
`),ders("sosyal","Sosyal bilgiler","#b4541a","Haftada 3 saat.",`
# Birey ve toplum
## sos-kimlik | Resmî kimlik belgeleri ve kronoloji
- Nüfus cüzdanının yerini alan T.C. kimlik kartı, bizi resmî olarak tanıtır.
- Pasaport yurt dışına çıkarken, sürücü belgesi araç kullanırken gerekir.
- Kimlikte ad, soyad, T.C. kimlik numarası, doğum tarihi gibi bilgiler bulunur. T.C. kimlik numarası 11 rakamdan oluşur.
- Olayları oluş sırasına dizmeye kronolojik sıralama denir.
! Yaşam öyküsü sırası: doğdum, yürüdüm, anaokuluna başladım, okuma yazma öğrendim, 4. sınıfa geçtim.
* Hayatından 6 önemli olayla bir zaman şeridi hazırla.
e pasaport=yurt dışına çıkış; kimlik kartı=vatandaşlığı kanıtlar; sürücü belgesi=araç kullanma izni; zaman şeridi=olayları sıralar
b T.C. kimlik numarası ___ rakamdan oluşur. | 11/on bir
d Kimlik bilgilerimizi internette herkesle paylaşabiliriz. | Y
? Yurt dışına çıkarken genellikle hangi belge istenir? | pasaport | karne | kütüphane kartı | diploma = Pasaport, başka ülkelerde kimliğimizi gösteren belgedir.
? Olayları oluş sırasına göre dizmeye ne denir? | kronolojik sıralama | alfabetik sıralama | rastgele sıralama | gruplama = "Kronoloji" zaman sırası demektir.
? Kimlik kartında hangisi bulunmaz? | en sevilen yemek | ad ve soyad | doğum tarihi | T.C. kimlik numarası = Kartta kimliğimizi belirten resmî bilgiler bulunur, zevklerimiz yazmaz.
? Hangisi önce olur? | doğmak | okula başlamak | yürümek | konuşmak = Bütün öteki olaylar doğduktan sonra yaşanır.
? Kimliğini bulan bir yabancı fotoğrafını isterse ne yapmalısın? | paylaşmayıp ailene haber vermek | hemen göndermek | şifreni de vermek | internette yayımlamak = Kişisel bilgi ve fotoğraflar tanımadığımız kişilere verilmez.
## sos-farklilik | İlgi, yetenek ve farklılıklar
- Her insanın ilgisi, yeteneği ve güçlü yanı farklıdır: müzik, spor, matematik, resim.
- İlgi, yapmaktan hoşlandığımız şey; yetenek, iyi yapabildiğimiz şeydir. Çalışarak gelişir.
- Kendimizi başkasının yerine koyup duygularını anlamaya empati denir.
- Farklı görüşlere ve özelliklere saygı duyarız.
! Empati sorusu: "Ben onun yerinde olsam ne hissederdim?"
* Ailenden üç kişinin bir yeteneğini yaz. Her birine bir teşekkür notu hazırla.
b Kendini başkasının yerine koymaya ___ denir. | empati
d Yetenek çalışmayla geliştirilebilir. | D
d Herkes aynı şeylerden hoşlanmalıdır. | Y
? Hangisi empatiye örnektir? | Yeni gelen öğrencinin yalnızlığını anlayıp yanına gitmek | Arkadaşının hatasına gülmek | Kendi isteğini dayatmak | Kimseyle konuşmamak = Empati, kendini başkasının yerine koyup duygusunu anlamaktır.
? Farklı düşünen arkadaşına nasıl davranırsın? | saygıyla dinlerim | susturum | oyundan çıkarırım | alay ederim = Herkes farklı düşünebilir; dinlemek saygının gereğidir.
? Hangisi ilgi alanıdır? | resim yapmaktan hoşlanmak | göz rengi | boy uzunluğu | doğum yeri = İlgi, yapmaktan hoşlandığımız şeydir.
? Tekerlekli sandalye kullanan arkadaşın için hangisi doğrudur? | Yardım ister misin diye sorarım. | Onu oyuna almam. | Ona acıyarak bakarım. | Görmezden gelirim. = Önce sormak hem yardımseverlik hem de saygıdır.
? Piyano çalmayı iyi yapan bir çocuk için bu nedir? | yetenek | görev | hak | kural = Yetenek, bir işi iyi yapabilme gücüdür.
# Kültür ve miras
## sos-kultur | Aile tarihi ve millî kültür
- Büyüklerimizden dinleyerek geçmişi öğrenmeye sözlü tarih denir.
- Yazılı kaynaklar, fotoğraflar ve eşyalar da geçmişi anlatır.
- Millî kültür ögeleri: dil, bayram, halk oyunu, giysi, yemek, el sanatı, türkü, mani.
- Geleneksel çocuk oyunları: mangala, aşık, topaç, körebe, yakan top, seksek.
! Büyüklere sorulabilecek sorular: Çocukken ne oynardınız? Okulunuz nasıldı? Bayramlar nasıl geçerdi?
* Büyükannen veya büyükbabanla 5 soruluk bir sözlü tarih görüşmesi yap, yaz.
* Mangala veya seksek öğrenip arkadaşlarınla oyna.
e ebru=su üstünde boya sanatı; mangala=zekâ oyunu; zeybek=halk oyunu; aşure=geleneksel tatlı; kilim=dokuma
d Eski bir fotoğraf geçmiş hakkında bilgi verir. | D
b Büyüklerimizin anlattıklarıyla geçmişi öğrenmeye ___ tarih denir. | sözlü
? Sözlü tarih çalışması için ne yapılır? | büyüklerle görüşme | hava tahmini | alışveriş | deney = Geçmiş, onu yaşayan kişilerin anlattıklarından öğrenilir.
? Hangisi geleneksel çocuk oyunudur? | körebe | bilgisayar oyunu | konsol yarışı | tablet bulmacası = Körebe yıllardır oynanan, araç gerektirmeyen bir oyunumuzdur.
? Hangisi millî kültür ögesi değildir? | hazır yabancı çizgi film | nazar boncuğu | halk oyunları | keşkek = Millî kültür bizim dilimiz, yemeğimiz, oyunumuz ve geleneklerimizdir.
? Hangisi geleneksel el sanatımızdır? | çinicilik | robotik | kodlama | fotoğraf filtresi = Çinicilik, toprak levhaları desenleyip fırınlama sanatıdır.
? Dedenin eski saatini saklamak neden önemlidir? | aile geçmişini anlattığı için | çok pahalı olduğu için | saat göstermediği için | yer kapladığı için = Eski eşyalar ailemizin geçmişi hakkında bilgi veren kaynaklardır.
## sos-milli-mucadele | Millî Mücadele kahramanları
- Birinci Dünya Savaşı sonrasında yurdumuz işgal edildi. Türk milleti Mustafa Kemal'in önderliğinde bağımsızlığı için mücadele etti.
- 19 Mayıs 1919: Mustafa Kemal Samsun'a çıktı. 23 Nisan 1920: TBMM açıldı.
- 30 Ağustos 1922: Büyük Taarruz zaferle sonuçlandı. 29 Ekim 1923: Cumhuriyet ilan edildi.
- Kahramanlar: Sütçü İmam (Kahramanmaraş), Şahin Bey (Gaziantep), Şerife Bacı (Kastamonu), Kâzım Karabekir (Doğu Cephesi).
- Mücadelede kadın, erkek, genç, yaşlı herkes görev aldı.
! Maraş "Kahraman", Antep "Gazi", Urfa "Şanlı" unvanını halkının direnişiyle aldı.
* Bir Millî Mücadele kahramanını araştır, 10 cümleyle tanıt.
e 19 Mayıs 1919=Samsun'a çıkış; 23 Nisan 1920=TBMM'nin açılışı; 30 Ağustos 1922=Büyük Zafer; 29 Ekim 1923=Cumhuriyetin ilanı
b Sütçü İmam ___ ilimizin kahramanıdır. | Kahramanmaraş/Maraş
d TBMM Ankara'da açılmıştır. | D
? Mustafa Kemal 19 Mayıs 1919'da nereye çıktı? | Samsun | İzmir | Ankara | Erzurum = Millî Mücadele, 19 Mayıs 1919'da Samsun'a çıkışla başladı.
? Şahin Bey hangi şehrin savunmasında kahramanlık gösterdi? | Gaziantep | Edirne | Trabzon | Bursa = Şahin Bey, Antep'i işgale karşı savunurken şehit oldu.
? Hangi olay en son gerçekleşti? | Cumhuriyetin ilanı | TBMM'nin açılması | Büyük Taarruz | Samsun'a çıkış = Cumhuriyet 1923'te, savaş kazanıldıktan sonra ilan edildi.
? Cephaneyi taşırken donarak şehit olan Kastamonulu kahraman kimdir? | Şerife Bacı | Sütçü İmam | Kâzım Karabekir | Şahin Bey = Şerife Bacı, kağnısıyla cephane taşırken soğukta şehit oldu.
? 23 Nisan'ı hangi bayram olarak kutlarız? | Ulusal Egemenlik ve Çocuk Bayramı | Zafer Bayramı | Cumhuriyet Bayramı | Gençlik ve Spor Bayramı = 23 Nisan 1920'de TBMM açıldı; Atatürk bu günü çocuklara armağan etti.
# İnsanlar, yerler ve çevreler
## sos-yon | Yönler ve kroki
- [[pusula]]Ana yönler: doğu, batı, kuzey, güney. Ara yönler: kuzeydoğu, kuzeybatı, güneydoğu, güneybatı.
- Güneş'in doğduğu yön doğu, battığı yön batıdır. Sağ kolunu doğuya uzatırsan önün kuzey, arkan güneydir.
- Pusulanın renkli ucu kuzeyi gösterir. Kutup Yıldızı kuzeydedir.
- Ağaçların yosunlu tarafı ve karınca yuvasının toprak yığılan yanı genellikle kuzeyi gösterir.
- Bir yerin kuşbakışı, kabataslak ve ölçüsüz çizimine kroki denir.
! Bizim ülkemizde öğle vakti gölge kuzeye düşer.
* Evinle okulun arasının krokisini çiz. Üç yer işaretle.
e Güneş'in doğduğu yön=doğu; Kutup Yıldızı=kuzey; doğunun karşısı=batı; kuzey ile doğu arası=kuzeydoğu
b Sağ kolunu doğuya açarsan sırtın ___ yönündedir. | güney
d Krokide kesin ölçü kullanılır. | Y
? Yön bulmaya yarayan araç hangisidir? | pusula | terazi | termometre | cetvel = Pusulanın renkli ucu kuzeyi gösterir.
? Kuzeye bakan kişinin solu hangi yöndür? | batı | doğu | güney | kuzeydoğu = Kuzeye bakarken sağımız doğu, solumuz batıdır.
? Güney ile batı arasındaki ara yön hangisidir? | güneybatı | kuzeybatı | güneydoğu | kuzeydoğu = Ara yön adında önce kuzey ya da güney söylenir.
? Kroki nasıl çizilir? | kuşbakışı ve kabataslak | yandan ve ölçülü | rastgele renklerle | karşıdan = Kroki, bir yerin yukarıdan bakılıyormuş gibi ölçüsüz çizimidir.
? Gece yönümüzü hangisiyle buluruz? | Kutup Yıldızı | gölge | gökkuşağı | bulut = Kutup Yıldızı her zaman kuzeyi gösterir.
## sos-cevre | Çevremiz, yer şekilleri ve hava olayları
- Kendiliğinden oluşan unsurlar doğaldır: dağ, göl, nehir, ova. İnsanların yaptıkları beşerîdir: köprü, yol, baraj, okul.
- Dağ: yüksek yer. Ova: alçak ve düz alan. Plato: akarsularla yarılmış yüksek düzlük. Vadi: akarsuyun açtığı çukur.
- Hava olayları: yağmur, kar, dolu, rüzgâr, sis. Yaşamı ve ulaşımı etkiler. Hava tahminini Meteoroloji yapar.
- Hava durumu kısa süreli, iklim uzun yılların ortalamasıdır.
! En yüksek dağımız Ağrı Dağı (5.137 m), en büyük gölümüz Van Gölü, sınırlarımız içindeki en uzun nehrimiz Kızılırmak'tır.
* Bir hafta hava durumunu gözle, sembollerle tabloya işle.
e dağ=yüksek yer şekli; ova=düz ve alçak alan; vadi=akarsuyun açtığı çukur; köprü=beşerî unsur; göl=doğal unsur
d Baraj doğal bir unsurdur. | Y
b Hava tahminlerini yapan kurumumuz ___ Genel Müdürlüğüdür. | Meteoroloji
? Hangisi doğal unsurdur? | orman | tünel | havaalanı | cami = Orman kendiliğinden oluşur; bina ve yolu insanlar yapar.
? Tarıma en elverişli yer şekli hangisidir? | ova | sarp dağ | uçurum | buzul = Ovalar düz olduğu için sürmek ve sulamak kolaydır.
? Türkiye'nin en yüksek dağı hangisidir? | Ağrı Dağı | Uludağ | Erciyes | Kaçkar Dağı = Ağrı Dağı 5.137 metredir.
? Yoğun sis en çok neyi olumsuz etkiler? | ulaşımı | resim dersini | evde kitap okumayı | yemek pişirmeyi = Siste uzağı görmek zorlaşır; araçlar, uçaklar ve gemiler yavaşlar.
? Hangisi beşerî unsurdur? | köprü | şelale | ada | dağ = Beşerî, insan yapımı demektir; köprüyü insanlar yapar.
## sos-afet | Doğal afetler ve hazırlık
- Doğal afetler: deprem, sel, heyelan (toprak kayması), çığ, fırtına, orman yangını.
- Deprem öncesi: dolapları duvara sabitle, afet çantası hazırla, toplanma alanını öğren.
- Deprem anı: Çök, kapan, tutun. Asansöre binme, pencereden uzak dur.
- Deprem sonrası: büyüklerinle dışarı çık, toplanma alanına git. Acil durumda 112'yi ara.
- Ağaç dikmek seli, erozyonu ve heyelanı azaltır.
! Afet çantası: su, bozulmayan yiyecek, düdük, el feneri, pil, radyo, ilk yardım çantası, belge kopyaları, battaniye.
* Ailenle afet planı yap: buluşma yeri, aranacak kişi, çantanın yeri.
* "Çök, kapan, tutun" hareketini üç kez uygula.
e deprem=çök, kapan, tutun; sel=yüksek yere çık; çığ=karın yamaçtan kayması; heyelan=toprağın kayması
b Türkiye'de acil çağrı numarası ___ olarak bilinir. | 112
d Deprem sırasında asansöre binilmelidir. | Y
? Deprem anında ne yapılır? | çök, kapan, tutun | balkona koş | asansöre bin | camın önünde dur = Bu hareket başımızı ve boynumuzu düşen eşyalardan korur.
? Afet çantasında hangisi bulunmalıdır? | düdük | oyun konsolu | vazo | dondurma = Enkaz altında düdük çalarak yerimizi kolayca duyurabiliriz.
? Ağaçlandırma hangi afetleri azaltır? | sel ve heyelan | deprem | yanardağ | fırtına = Kökler toprağı tutar, ağaçlar suyun hızını azaltır.
? Eşyaları duvara sabitlemek hangi afet için hazırlıktır? | deprem | sis | kuraklık | çığ = Sarsıntıda dolap gibi eşyalar devrilebilir.
? Deprem sonrası nereye gidilir? | toplanma alanına | hasarlı binaya | bodruma | asansöre = Toplanma alanları binalardan uzak, güvenli yerlerdir.
# Bilim, teknoloji ve toplum
## sos-teknoloji | Teknoloji ve buluşlar
- Teknolojik ürünler ihtiyaçtan doğar, zamanla gelişir: mektup, telgraf, telefon, cep telefonu.
- Mucit yeni bir şey bulan kişidir. Telefon: Graham Bell. Ampul: Edison. Uçak: Wright Kardeşler.
- Türk-İslam dünyasından Cezerî, otomatik makineler yaptı; robot biliminin öncülerindendir.
- Teknolojiyi kendine, başkasına ve doğaya zarar vermeden kullanmak gerekir.
! Günlük ekran süreni ailenle belirle. Şifreni kimseyle paylaşma.
* Günlük hayattaki bir sorunu çözen buluş tasarla, çiz, adını koy.
e Graham Bell=telefon; Wright Kardeşler=uçak; Edison=ampul; Cezerî=otomatik makineler
d Teknolojik ürünler zamanla gelişir. | D
d İnternette tanımadığımız kişilere adresimizi verebiliriz. | Y
? İletişim araçlarının eskiden yeniye sırası hangisidir? | mektup, telgraf, telefon, akıllı telefon | telefon, mektup, telgraf, akıllı telefon | akıllı telefon, telefon, telgraf, mektup | telgraf, akıllı telefon, mektup, telefon = Her yeni araç, haberi öncekinden daha hızlı iletmiştir.
? Buluş yapan kişiye ne denir? | mucit | tüketici | muhtar | seyyah = Yeni bir şey bulan kişiye mucit, bulduğu şeye icat denir.
? Otomatik makineleriyle ünlü bilim insanı kimdir? | Cezerî | Evliya Çelebi | Mimar Sinan | Yunus Emre = Cezerî yaklaşık 800 yıl önce su saatleri ve otomatik makineler yaptı.
? Teknolojiyi doğru kullanmak nedir? | süresini sınırlamak | bütün gece oynamak | yemekte ekrana bakmak | şifre paylaşmak = Uzun ekran süresi gözlerimizi, uykumuzu ve derslerimizi olumsuz etkiler.
? Çamaşır makinesi hangi ihtiyaçtan doğmuştur? | temizlik | ulaşım | iletişim | aydınlatma = İhtiyaçlar yeni buluşlara yol açar; makine elle yıkama işini kolaylaştırdı.
# Üretim, dağıtım ve tüketim
## sos-ekonomi | İstek, ihtiyaç ve bütçe
- İhtiyaç, yaşamak için gerekli olandır: beslenme, barınma, giyinme. İstek, olmasa da yaşayabildiğimiz şeydir.
- Gelir kazanılan, gider harcanan paradır. Bütçe, gelir ve giderin planıdır.
- Üretim: ürünün yapılması. Dağıtım: satış yerine ulaştırılması. Tüketim: kullanılması.
- Bilinçli tüketici fiyatı karşılaştırır, fiş alır, son tüketim tarihine ve TSE işaretine bakar.
! Ekmeğin yolculuğu: çiftçi (buğday), değirmenci (un), fırıncı (ekmek), market, sofra.
* Haftalık harçlığın için gelir-gider tablosu yap. Biriktirme hedefi koy.
e çiftçi=üretim; kamyon şoförü=dağıtım; alışveriş yapan kişi=tüketim; bütçe=gelir gider planı
b Kazandığımız paraya ___ denir. | gelir
d Oyun konsolu temel bir ihtiyaçtır. | Y
? Hangisi ihtiyaçtır? | su | oyuncak araba | sakız | poster = Su olmadan yaşayamayız; olmadan da yaşayabildiklerimiz istektir.
? Geliri 500 TL, gideri 420 TL olan kişi kaç TL biriktirir? | 80 | 920 | 100 | 60 = Birikim = gelir - gider: 500 - 420 = 80.
? Alışverişten sonra niçin fiş alırız? | değişim ve iade hakkı için | süs olsun diye | koleksiyon için | gerek yoktur = Fiş, ürünü nereden ve ne zaman aldığımızı kanıtlar.
? Ürünün fabrikadan markete taşınması hangisidir? | dağıtım | üretim | tüketim | israf = Üretim yapmak, dağıtım ulaştırmak, tüketim kullanmaktır.
? Az parası olan biri önce neyi karşılamalıdır? | ihtiyaçlarını | isteklerini | arkadaşının isteklerini | reklamdaki ürünü = İhtiyaçlar yaşamak için gereklidir, istekler bekleyebilir.
## sos-meslek | Meslekler ve ekonomik faaliyetler
- Başlıca ekonomik faaliyetler: tarım, hayvancılık, ormancılık, madencilik, sanayi, ticaret, turizm.
- Çevredeki faaliyetler yer şekline ve iklime bağlıdır: Rize'de çay, Zonguldak'ta kömür, Antalya'da turizm.
- Her meslek toplumun bir ihtiyacını karşılar.
! Rize çay, Malatya kayısı, Giresun fındık, Aydın incir ile tanınır.
* Bir meslek sahibiyle konuş: İşinde ne yapıyor, neyi seviyor, ne zor?
e Rize=çay; Malatya=kayısı; Giresun=fındık; Zonguldak=taş kömürü; Antalya=turizm
d Balıkçılık deniz kıyısında yaygındır. | D
? Çay en çok nerede yetişir? | Rize | Konya | Ankara | Van = Çay bol yağış ister; Rize Türkiye'nin en çok yağış alan ilidir.
? Binaların planını çizen kişi kimdir? | mimar | eczacı | terzi | veteriner = Mimar binayı tasarlar ve planını çizer.
? Hangisi sanayi faaliyetidir? | otomobil fabrikasında üretim | buğday ekmek | koyun otlatmak | balık tutmak = Sanayi, ham maddenin fabrikada ürüne dönüştürülmesidir.
? Deniz, kum ve tarihî yerleri olan şehirde hangi faaliyet gelişir? | turizm | kömür madenciliği | ormancılık | çay tarımı = Gezip görmeye gelenler bu şehirde turizmi geliştirir.
? Hasta hayvanları kim iyileştirir? | veteriner | mimar | muhasebeci | pilot = Veteriner, hayvanların doktorudur.
# Etkin vatandaşlık
## sos-vatandas | Çocuk hakları, sorumluluk ve bağımsızlık
- Her çocuğun yaşama, eğitim, sağlık, oyun, korunma ve düşüncesini söyleme hakkı vardır.
- Çocuk Haklarına Dair Sözleşme 20 Kasım 1989'da Birleşmiş Milletlerde kabul edildi. 18 yaşına kadar herkes çocuktur.
- Sorumluluk, üzerimize düşen görevi yerine getirmektir.
- Eğitsel kollar ve sınıf başkanlığı seçimi okul yaşamına katılmaktır.
- Bağımsızlık, bir ülkenin kendi kararlarını kendisinin vermesidir. Bayrağımız ve İstiklal Marşı'mız bağımsızlık sembolümüzdür.
! İstiklal Marşı'nın şairi Mehmet Âkif Ersoy'dur. 12 Mart 1921'de TBMM'de kabul edildi.
* Evde, okulda ve sokakta birer sorumluluğunu yaz. Bir hafta takip et.
e oyun oynamak=hak; odasını toplamak=sorumluluk; bayrak=bağımsızlık sembolü; Mehmet Âkif Ersoy=İstiklal Marşı şairi
b Dünya Çocuk Hakları Günü 20 ___ tarihinde kutlanır. | Kasım
d 10 yaşındaki çocuğun okula gitmeyip fabrikada çalışması bir haktır. | Y
? Hangisi çocuk hakkıdır? | eğitim görmek | ağır işte çalışmak | gece sokakta kalmak | trafik kurallarına uymamak = Her çocuğun okula gitme hakkı vardır.
? Hangisi okuldaki sorumluluğundur? | sınıfı temiz tutmak | tahtayı çizmek | sırayı kırmak | derse geç gelmek = Sınıfı hepimiz kullanırız, temizliğinden de hepimiz sorumluyuz.
? İstiklal Marşı hangi yıl kabul edildi? | 1921 | 1919 | 1923 | 1938 = Marş, 12 Mart 1921'de TBMM'de kabul edildi.
? Sınıf başkanı nasıl belirlenmelidir? | seçimle | kavgayla | en uzun boylu olarak | zorla = Seçimde herkes oy verir, en çok oy alan başkan olur.
? Bağımsız ülke ne demektir? | kendi kararlarını veren ülke | denizi olan ülke | kalabalık ülke | başka ülkenin yönettiği ülke = Bağımsız ülke başka bir ülkenin yönetimi altında değildir.
# Küresel bağlantılar
## sos-dunya | Ülkeler, komşularımız ve kültürler
- Kara komşularımız: Yunanistan, Bulgaristan, Gürcistan, Ermenistan, Azerbaycan (Nahçıvan), İran, Irak, Suriye.
- Türk cumhuriyetleri: Azerbaycan, Kazakistan, Kırgızistan, Özbekistan, Türkmenistan, KKTC.
- Her ülkenin bayrağı, dili, yemeği, giysisi ve kutlamaları farklıdır. Farklı kültürlere saygı duyarız.
- Ülkeler turizm, spor, eğitim ve ticaretle etkileşir.
! Başkentler: Bakü (Azerbaycan), Atina (Yunanistan), Sofya (Bulgaristan), Tahran (İran).
* Bir ülke seç. Bayrağını, başkentini, yemeğini ve bir geleneğini gösteren poster yap.
e Azerbaycan=Bakü; Yunanistan=Atina; Bulgaristan=Sofya; İran=Tahran; Irak=Bağdat; Kazakistan=Astana
d Almanya Türkiye'nin kara komşusudur. | Y
b Azerbaycan'ın başkenti ___ şehridir. | Bakü
? Hangi ülke Türkiye'nin kara komşusudur? | Gürcistan | İtalya | Japonya | Mısır = Gürcistan, Türkiye'nin kuzeydoğusunda sınır komşumuzdur.
? Hangisi Türk cumhuriyetidir? | Kazakistan | Fransa | Brezilya | Çin = Kazakistan'da Türk dillerinden biri olan Kazakça konuşulur.
? Batımızdaki kara komşularımız hangileridir? | Yunanistan ve Bulgaristan | İran ve Irak | Gürcistan ve Ermenistan | Suriye ve Irak = Kuzeybatımızda Bulgaristan, batımızda Yunanistan vardır.
? Başka kültürden bir arkadaşa nasıl davranırız? | merak eder, saygı duyarız | giysisiyle alay ederiz | oyuna almayız | dilini yasaklarız = Farklı kültürleri tanımak bize yeni şeyler öğretir.
? Kimono hangi ülkenin geleneksel giysisidir? | Japonya | Meksika | Türkiye | İspanya = Kimono, Japonların uzun kollu ve kuşaklı giysisidir.
`),ders("ingilizce","İngilizce","#6b3fa0","Haftada 2 saat.",`
# Classroom Rules
## ing-rules | Classroom rules: sınıf kuralları
- Emir cümlesi eylemle başlar: Open the door. Sit down. Listen to me.
- Olumsuzu "Don't" ile kurulur: Don't run. Don't shout.
- İzin isteme: May I come in? (Girebilir miyim?) May I go out? (Çıkabilir miyim?)
- Yanıt: Yes, you may. / Of course. / Not right now, please.
! be quiet: sessiz ol, stand up: ayağa kalk, clean the board: tahtayı sil, turn on / turn off: aç / kapat
* Sınıfın için 5 İngilizce kural yazıp poster yap.
e Be quiet.=Sessiz ol.; Stand up.=Ayağa kalk.; Close the window.=Pencereyi kapat.; Raise your hand.=Elini kaldır.; Come in.=İçeri gir.
b ___ run in the classroom! (Koşma!) | Don't/Do not
? Öğretmenin sessiz olmanızı istiyor. Ne der? | Be quiet, please. | Open the book. | Stand up. | Come here. = "Quiet" sessiz, "please" lütfen demektir.
? "May I go out?" ne demektir? | Dışarı çıkabilir miyim? | İçeri girebilir miyim? | Su içebilir miyim? | Tahtayı silebilir miyim? = "May I" izin istemek, "go out" dışarı çıkmak içindir.
? "Turn off the lights" ne demektir? | Işıkları kapat. | Işıkları aç. | Kapıyı kapat. | Sola dön. = "Turn off" kapatmak, "turn on" açmak demektir.
? Hangisi olumsuz emirdir? | Don't shout. | Sit down. | Listen. | Open the door. = Olumsuz emir "Don't" ile başlar.
? "May I come in?" sorusuna uygun yanıt hangisidir? | Yes, you may. | I am ten. | It's red. | Good night. = "Come in" içeri girmek demektir; "Yes, you may." izin verir.
# Nationality
## ing-nation | Nationality: ülkeler ve milletler
- Where are you from? (Nerelisin?) I'm from Türkiye. I'm Turkish.
- Where is she from? She is from Germany. She is German.
- Ülke ve millet adları büyük harfle başlar.
! Türkiye: Turkish, Germany: German, Britain: British, America: American, France: French, Italy: Italian, Japan: Japanese, Russia: Russian
* Üç ülkenin bayrağını çiz. Altına "He is from..., He is ..." yaz.
e Türkiye=Turkish; Germany=German; France=French; Japan=Japanese; Italy=Italian; Britain=British
b I'm from Türkiye. I'm ___. | Turkish
? "Where are you from?" sorusunun yanıtı hangisidir? | I'm from Türkiye. | I'm fine. | I'm nine. | I'm Ali. = "Where" nereden diye sorar, cevap "I'm from..." ile başlar.
? He is from Italy. He is ___. | Italian | Italy | French | Italish = Ülke Italy, millet Italian.
? "Alman" İngilizcede nasıl söylenir? | German | Germany | British | Russian = Almanya "Germany", Alman "German"dır.
? She is from Japan. She is ___. | Japanese | Japan | Chinese | Japanish = Ülke Japan, millet Japanese.
? "Is he French?" sorusuna olumsuz yanıt hangisidir? | No, he isn't. | No, she isn't. | Yes, he is. | No, I'm not. = "Is he" ile sorulan soruya "he isn't" ile olumsuz cevap verilir.
# Cartoon Characters
## ing-can | Can ve can't: yapabilirim, yapamam
- Yetenek "can" ile anlatılır: I can swim. (Yüzebilirim.) Olumsuzu can't: Birds can fly but fish can't fly.
- Can you ride a bike? Yes, I can. / No, I can't.
- Can bütün kişilerle aynıdır ve ardından eylem yalın gelir: She can dance.
- Sahiplik: my, your, his (erkek), her (kız). Her hair is long.
! run: koşmak, jump: zıplamak, climb: tırmanmak, sing: şarkı söylemek, draw: çizmek, dive: dalmak
* Kendi çizgi kahramanını çiz. "He/She can..., can't..." ile 4 cümle yaz.
e fly=uçmak; swim=yüzmek; climb=tırmanmak; sing=şarkı söylemek; ride a bike=bisiklete binmek
b A fish can swim but it ___ walk. | can't/cannot/can not
d "She can sings." doğru bir cümledir. | Y
? "Yüzebilirim" nasıl söylenir? | I can swim. | I can't swim. | I swim can. | Can I fly? = "I can" yapabilirim, "swim" yüzmek demektir.
? Can a bird fly? | Yes, it can. | No, it can't. | Yes, I am. | No, she can't. = Kuş uçabilir; "Can" ile sorulan soruya "can" ile cevap verilir.
? A cat ___ climb trees. | can | is | am | are = Kediler ağaca tırmanabilir; "can" -ebilmek anlamı verir.
? "Can you play the guitar?" ne sorar? | Gitar çalabilir misin? | Gitarın var mı? | Gitar nerede? | Gitarı sever misin? = "Can you" yapabilir misin, "play the guitar" gitar çalmak demektir.
? This is Elsa. ___ dress is blue. | Her | His | He | She = Elsa kızdır; kızlar için "her" (onun) kullanılır.
# Free Time
## ing-free | Free time: boş zaman etkinlikleri
- Sevdiğimizi söyleme: I like playing chess. Sevmediğimizi: I don't like fishing.
- Soru: Do you like reading books? Yes, I do. / No, I don't.
- What do you like doing? I like watching cartoons.
- "Like" sözünden sonra gelen eylem -ing alır.
! play chess: satranç oynamak, watch TV: TV izlemek, do puzzles: yapboz yapmak, colour: boyamak, ride a bike: bisiklete binmek
* Üç kişiye "Do you like ...?" diye sor, tablo yap.
e reading books=kitap okumak; watching TV=televizyon izlemek; playing chess=satranç oynamak; swimming=yüzmek; taking photos=fotoğraf çekmek
b Do you like swimming? Yes, I ___. | do
b I don't ___ fishing. (sevmem) | like
? "Kitap okumayı severim." hangisidir? | I like reading books. | I don't like books. | I can read. | I am a book. = "I like" severim, "reading books" kitap okumak demektir.
? Do you like dancing? | No, I don't. | No, I'm not. | Yes, I can. | Yes, it is. = "Do you" sorusuna "I do" ya da "I don't" ile cevap verilir.
? "What do you like doing?" sorusuna uygun yanıt hangisidir? | I like playing football. | I'm from İzmir. | It's Monday. | She is a nurse. = Soru ne yapmayı sevdiğini sorar, cevap "I like ...-ing" ile verilir.
? Hangisi boş zaman etkinliğidir? | riding a bike | a pencil | Monday | a teacher = "Riding a bike" bisiklete binmek demektir.
? I like ___ cartoons. | watching | watches | a watch | watched = "Like" sözcüğünden sonra etkinlik "-ing" alır.
# My Day
## ing-day | My day: günlük işler ve saat
- What time is it? It's seven o'clock. (Saat yedi.) It's half past seven. (Yedi buçuk.)
- I get up at 7 o'clock. I have breakfast. I go to school.
- Günün bölümleri: in the morning (sabah), in the afternoon (öğleden sonra), in the evening (akşam), at night (gece).
- Sıra bildirme: first (önce), then (sonra).
! get up: kalkmak, wash my face: yüzümü yıkamak, do my homework: ödevimi yapmak, have dinner: akşam yemeği yemek, go to bed: yatmak
* Gününü 6 resimle çiz, altına İngilizce cümlesini ve saatini yaz.
e get up=kalkmak; have breakfast=kahvaltı yapmak; go to school=okula gitmek; do homework=ödev yapmak; go to bed=yatmak
b [[saat 8 0]]It's eight ___. | o'clock/oclock
? Sabah ilk ne yaparız? | get up | go to bed | have dinner | have lunch = "Get up" kalkmak demektir.
? "Akşam yemeği yerim." hangisidir? | I have dinner. | I have breakfast. | I have lunch. | I have a dog. = "Dinner" akşam yemeği, "breakfast" kahvaltıdır.
? [[saat 3 0]]What time is it? | It's three o'clock. | It's twelve o'clock. | It's half past three. | It's five o'clock. = Yelkovan 12'de, akrep 3'te; tam saatlerde "o'clock" denir.
? I sleep ___ night. | at | in | on | to = "Night" ile "at" kullanılır: at night.
? "In the morning" ne demektir? | sabahleyin | akşamleyin | geceleyin | öğleden sonra = "Morning" sabah demektir.
# Fun with Science
## ing-science | Fun with science: deney ve yer bildirme
- Where is the magnet? It's on the table.
- Yer edatları: in (içinde), on (üstünde), under (altında), behind (arkasında), next to (yanında), in front of (önünde).
- Deney yönergeleri: Cut the paper. Mix the water and salt. Put it in the glass. Freeze. Melt.
! scissors: makas, glue: yapıştırıcı, glass: bardak, magnet: mıknatıs, magnifying glass: büyüteç
* Basit bir deneyi (su, tuz, bardak) 4 İngilizce emir cümlesiyle anlat.
e in=içinde; on=üstünde; under=altında; behind=arkasında; next to=yanında
b The cat is ___ the box. (içinde) | in
? "Kalem masanın altında." hangisidir? | The pencil is under the table. | The pencil is on the table. | The pencil is in the table. | The table is under the pencil. = "Under" altında, "on" üstünde, "in" içinde demektir.
? "Scissors" ne demektir? | makas | cetvel | bardak | yapıştırıcı = "Scissors" kâğıt kesmeye yarar; İngilizcede hep çoğul söylenir.
? "Mix the water and sugar." ne ister? | suyla şekeri karıştır | suyu iç | şekeri kes | suyu dondur = "Mix" karıştırmak, "sugar" şeker demektir.
? Where is the glass? | It's on the desk. | It's green. | It's six o'clock. | Yes, it is. = "Where" yer sorar; "on the desk" masanın üstünde demektir.
? Ice becomes water. It ___. | melts | freezes | cuts | flies = "Melt" erimek demektir; buz ısınınca su olur.
# Jobs
## ing-jobs | Jobs: meslekler
- What does your mother do? She is a doctor. My father is a farmer.
- Ünlü sesle başlayan mesleklerde "an" kullanılır: an engineer, an actor. Diğerlerinde "a": a nurse.
- Nerede çalışır: A teacher works at a school. A chef works in a restaurant.
! fireman: itfaiyeci, vet: veteriner, pilot: pilot, waiter: garson, policeman: polis, dentist: diş hekimi
* "When I grow up, I want to be a..." cümlesini tamamla ve resmini çiz.
e doctor=hospital; teacher=school; farmer=farm; chef=restaurant; pilot=plane
b She is ___ engineer. (a / an) | an
? "Veteriner" İngilizcede nedir? | vet | nurse | waiter | driver = "Vet", hayvan doktoru demektir.
? Who works at a school? | a teacher | a farmer | a fireman | a pilot = "Teacher" öğretmendir ve okulda çalışır.
? What does your father do? | He is a driver. | He is fine. | He is tall. | He is 40. = "What does ... do?" meslek sorar; cevap "He is a ..." ile verilir.
? He puts out fires. He is a ___. | fireman | dentist | singer | chef = "Put out fires" yangın söndürmek demektir.
? Hangisi doğrudur? | He is a nurse. | He is an nurse. | He a nurse is. | He are a nurse. = Meslek adından önce "a" ya da "an" gelir.
# My Clothes
## ing-clothes | My clothes: giysiler ve hava
- What is the weather like? It's sunny / rainy / snowy / windy / cloudy / hot / cold.
- Put on your coat. (Paltonu giy.) Take off your hat. (Şapkanı çıkar.)
- Can I borrow your scarf? (Atkını ödünç alabilir miyim?) Sure, here you are.
- Mevsimler: spring, summer, autumn, winter.
! coat: palto, boots: bot, gloves: eldiven, scarf: atkı, skirt: etek, shorts: şort, trousers: pantolon, shoes: ayakkabı
* Dört mevsim için birer çocuk çiz, giysilerinin adını İngilizce yaz.
e coat=palto; gloves=eldiven; shorts=şort; scarf=atkı; boots=bot; dress=elbise
b It's snowy. Put on your ___. (eldiven) | gloves
? It's rainy. Take your ___. | umbrella | shorts | sunglasses | sandals = "Rainy" yağmurlu, "umbrella" şemsiye demektir.
? "It's sunny" ne demektir? | Hava güneşli. | Hava yağmurlu. | Hava karlı. | Hava rüzgârlı. = "Sun" güneş, "sunny" güneşli demektir.
? Yazın hangisini giyeriz? | T-shirt and shorts | coat and boots | gloves and scarf | a coat and gloves = Yaz sıcaktır; tişört ve şort serin tutar.
? "Take off your hat" ne demektir? | Şapkanı çıkar. | Şapkanı tak. | Şapkanı al. | Şapkanı yıka. = "Take off" çıkarmak, "put on" giymek demektir.
? Kar yağan mevsim hangisidir? | winter | summer | spring | Sunday = "Winter" kış demektir.
# My Friends
## ing-friends | My friends: insanları tanımlama
- What does she look like? She is tall and slim. She has got blue eyes.
- have got: I / you / we / they. has got: he / she / it.
- Olumsuz: He hasn't got a beard. Soru: Has she got long hair? Yes, she has.
- Saç: long (uzun), short (kısa), curly (kıvırcık), straight (düz), blonde (sarı), dark (koyu).
! tall: uzun boylu, short: kısa, young: genç, old: yaşlı, slim: ince, beautiful: güzel, handsome: yakışıklı
* En iyi arkadaşını 5 İngilizce cümleyle tanıt, resmini çiz.
e tall=uzun boylu; short=kısa boylu; young=genç; old=yaşlı; curly hair=kıvırcık saç
b She ___ got brown eyes. | has
b I ___ got short hair. | have
? "Uzun boylu" hangisidir? | tall | short | old | young = "Tall" uzun boylu, "short" kısa boylu demektir.
? Has he got a moustache? | No, he hasn't. | No, he isn't. | No, she hasn't. | Yes, I have. = "Has he got" sorusuna "hasn't" ile olumsuz cevap verilir.
? "Young" sözcüğünün zıttı nedir? | old | tall | slim | short = "Young" genç, "old" yaşlı demektir.
? "Onun (kız) sarı saçları var." hangisidir? | She has got blonde hair. | He has got blonde hair. | She has got brown eyes. | She have got blonde hair. = "She" kız için kullanılır, "blonde hair" sarı saç demektir.
? They ___ got a dog. | have | has | is | can = They, we, you, I ile "have"; he, she, it ile "has" kullanılır.
# Food and Drinks
## ing-food | Food and drinks: yiyecek ve içecekler
- Do you want some cake? Yes, please. / No, thanks. I'm full.
- Would you like some milk? (Biraz süt ister misin?)
- I'm hungry. (Açım.) I'm thirsty. (Susadım.)
- Can I have some water, please?
! bread: ekmek, cheese: peynir, egg: yumurta, soup: çorba, chicken: tavuk, fish: balık, juice: meyve suyu, tea: çay
* Bir lokanta menüsü hazırla. Ailenle garson ve müşteri oyunu oyna.
e bread=ekmek; cheese=peynir; milk=süt; egg=yumurta; soup=çorba; water=su
b I'm ___. I want some water. (susadım) | thirsty
? Karnın aç. Ne dersin? | I'm hungry. | I'm thirsty. | I'm full. | I'm happy. = "Hungry" aç, "thirsty" susamış demektir.
? "Do you want some soup?" sorusuna kibar kabul yanıtı hangisidir? | Yes, please. | No, thanks. | I'm Turkish. | It's soup. = "Please" lütfen demektir ve cevabı kibar yapar.
? Hangisi içecektir? | orange juice | bread | cheese | chicken = "Orange juice" portakal suyudur.
? "I'm full" ne demektir? | Tokum. | Açım. | Susadım. | Yorgunum. = "Full" dolu, tok demektir; tersi "hungry"dir.
? "Biraz süt alabilir miyim?" hangisidir? | Can I have some milk, please? | Do you like milk? | Milk is white. | Where is the milk? = "Can I have ...?" bir şey istemek için kullanılır, "milk" süttür.
`),ders("din","Din kültürü","#0f7f8c","Haftada 2 saat.",`
# Günlük hayattaki dinî ifadeler
## din-ifade | Selamlaşma, dua ve şükür ifadeleri
- Selam: "Selamün aleyküm" (Allah'ın selamı üzerinize olsun). Yanıtı: "Aleyküm selam". "Merhaba" ve "günaydın" da selamdır.
- Besmele: Bismillahirrahmanirrahim, "Rahman ve Rahim olan Allah'ın adıyla". İşe başlarken söylenir.
- Şükür: "Elhamdülillah", "Allah'a şükür".
- İnşallah: "Allah dilerse", gelecekteki işler için. Maşallah: beğenilen şey için. Estağfirullah: Allah'tan af dilemek.
- Tekbir: "Allahu ekber", Allah en büyüktür. Kelime-i tevhid ve kelime-i şehadet inancı ifade eder.
! Subhaneke, namazda okunan bir duadır; Allah'ı över ve ona saygıyı dile getirir.
* Bir gün boyunca evde duyduğun dinî ifadeleri not et. Hangi durumda söylendiğini yaz.
e besmele=işe başlarken; elhamdülillah=şükrederken; inşallah=gelecek iş için; maşallah=beğeni bildirirken; estağfirullah=af dilerken
b "Selamün aleyküm" sözüne "Aleyküm ___" diye yanıt verilir. | selam
? Yemeğe başlarken ne söylenir? | besmele | maşallah | aleyküm selam | estağfirullah = Besmele, "Bismillâhirrahmânirrahîm" demektir; işe Allah'ın adıyla başlanır.
? "Yarın ___ size geleceğiz." boşluğa hangisi uygundur? | inşallah | maşallah | estağfirullah | elhamdülillah = "İnşallah", Allah izin verirse demektir ve gelecekteki işler için söylenir.
? "Allahu ekber" ne demektir? | Allah en büyüktür. | Allah'a şükür. | Allah dilerse. | Allah'ın adıyla. = Bu söze tekbir denir; ezanda ve namazda söylenir.
? Yemekten sonra şükretmek için ne denir? | elhamdülillah | inşallah | selamün aleyküm | besmele = "Elhamdülillah", Allah'a hamdolsun demektir.
? Selamlaşmanın yararı hangisidir? | sevgi ve dostluğu artırır | insanları uzaklaştırır | zaman kaybettirir | kavga çıkarır = Selam vermek karşımızdakine iyi niyetimizi gösterir.
# İslam'ı tanıyalım
## din-islam | İslam'ın inanç, ibadet ve ahlakı
- İslam'ın inanç esasları (imanın şartları) altıdır: Allah'a, meleklere, kitaplara, peygamberlere, ahirete, kaza ve kadere inanmak.
- İslam'ın beş şartı: kelime-i şehadet getirmek, namaz kılmak, oruç tutmak, zekât vermek, hacca gitmek.
- İslam güzel ahlaka önem verir: doğruluk, yardımlaşma, saygı.
- Bu dine inanana Müslüman denir. Son peygamber Hz. Muhammed'dir.
! Âmentü, inanç esaslarını özetleyen metindir.
* İnanç esaslarını ve İslam'ın şartlarını iki sütunlu tabloya yaz.
e namaz=günde beş vakit; oruç=ramazan ayında; zekât=malın bir kısmını yoksula vermek; hac=Kâbe'yi ziyaret
b İslam'ın ___ şartı vardır. | beş/5
b İmanın ___ şartı vardır. | altı/6
? Hangisi inanç esasıdır? | meleklere inanmak | zekât vermek | hacca gitmek | oruç tutmak = İmanın altı şartından biri meleklere inanmaktır.
? Hangisi İslam'ın beş şartından biridir? | namaz kılmak | kitaplara inanmak | meleklere inanmak | ahirete inanmak = Beş şart: kelime-i şehadet, namaz, oruç, zekât ve hac.
? Oruç hangi ayda tutulur? | ramazan | muharrem | şevval | recep = Ramazan, oruç ibadetinin yapıldığı aydır.
? Zekât kime verilir? | ihtiyacı olana | en zengin komşuya | hiç kimseye | yalnız akrabaya = Zekât, durumu iyi olanların ihtiyaç sahipleriyle paylaşmasıdır.
? İnanç esaslarını özetleyen metnin adı nedir? | âmentü | ezan | mani | hutbe = Âmentü, "inandım" demektir ve imanın şartlarını sayar.
## din-kuran | Kur'an-ı Kerim'i tanıyalım
- Kur'an-ı Kerim, Allah'ın Hz. Muhammed'e vahiy yoluyla gönderdiği son kutsal kitaptır.
- Vahiy meleği Cebrail'dir. Kur'an yaklaşık 23 yılda indirilmiştir. İlk vahiy Hira Mağarası'nda geldi.
- Ayet: Kur'an'ın cümle veya bölümleri. Sure: ayetlerden oluşan bölüm; 114 sure vardır. Cüz: 20 sayfalık bölüm; 30 cüz vardır.
- İlk sure Fâtiha, en uzun sure Bakara, en kısa sure Kevser'dir. Son sıradaki sure Nâs'tır.
- Kur'an'ı ezbere bilene hafız denir. Kitap hâline getirilmiş Kur'an'a mushaf denir.
! Büyükten küçüğe: Kur'an, cüz, sure, ayet diye düşünebilirsin; ama sureler farklı uzunluktadır.
* Evde bir mealden kısa bir surenin anlamını oku, anladığını iki cümleyle yaz.
e sure=ayetlerden oluşan bölüm; cüz=20 sayfalık bölüm; hafız=Kur'an'ı ezbere bilen; Cebrail=vahiy meleği; Fâtiha=ilk sure
b Kur'an'da ___ sure vardır. | 114
? Kur'an kaç cüzdür? | 30 | 20 | 114 | 23 = Her cüz 20 sayfadır.
? İlk vahiy nerede gelmiştir? | Hira Mağarası | Kâbe | Medine | Sevr Mağarası = Hira Mağarası Mekke yakınlarındaki Nur Dağı'ndadır.
? Kur'an'ın ilk sırasındaki sure hangisidir? | Fâtiha | Bakara | Kevser | Nâs = Fâtiha "açış, başlangıç" demektir.
? Kur'an'ın en kısa suresi hangisidir? | Kevser | Bakara | Fâtiha | İhlâs = Kevser suresi yalnız 3 ayettir.
? Kur'an'ı baştan sona ezberleyene ne denir? | hafız | müezzin | imam | hacı = Hafız, Kur'an'ın tamamını ezbere bilen kişidir.
# Güzel ahlak
## din-ahlak | Güzel ahlak ve insan ilişkileri
- Güzel ahlak, iyi huy ve davranıştır: doğruluk, sabır, yardımseverlik, adalet, emanete sahip çıkmak.
- Hz. Muhammed'e doğruluğu ve güvenilirliği nedeniyle "el-Emin" (güvenilir) denirdi.
- Sevgi ve saygı aileden başlar. Büyüklere saygı, küçüklere sevgi gösteririz.
- Özür dilemek ve teşekkür etmek ilişkileri güçlendirir. Yalan, alay ve dedikodudan kaçınırız.
! Paylaşmak yalnızca eşya vermek değildir. Güler yüz ve güzel söz de paylaşmaktır.
* Her gün bir iyilik yap. Bir hafta "iyilik günlüğü" tut.
e sözünde durmak=güvenilirlik; oyuncağını paylaşmak=cömertlik; sırasını beklemek=sabır; hatasını söylemek=dürüstlük
b Hz. Muhammed'e verilen "güvenilir" anlamındaki ad el-___ idi. | Emin
d Şaka için yalan söylemek güzel ahlaka uygundur. | Y
? Hangisi güzel ahlaktır? | emaneti geri vermek | alay etmek | söz verip tutmamak | dedikodu yapmak = Emanet, korumamız için bize bırakılan şeydir; geri vermek güvenilirliktir.
? Yanlışlıkla arkadaşının kalemini kırdın. Ne yaparsın? | özür diler, telafi ederim | saklarım | başkasını suçlarım | güler geçerim = Hatamızı kabul edip düzeltmek dürüst ve sorumlu bir davranıştır.
? "el-Emin" ne demektir? | güvenilir | zengin | güçlü | genç = Hz. Muhammed'e dürüstlüğü nedeniyle bu ad verilmiştir.
? Yaşlı komşunun poşetlerini taşımak nedir? | yardımseverlik | israf | kibir | sabırsızlık = Karşılık beklemeden yapılan destek yardımseverliktir.
? Teşekkür etmek neyi gösterir? | değer bilmeyi | korkmayı | küsmeyi | acele etmeyi = Teşekkür, bize yapılan iyiliği fark ettiğimizi gösterir.
# Hz. Muhammed'i tanıyalım
## din-peygamber | Hz. Muhammed'in ailesi, çocukluğu ve hayatı
- 571 yılında Mekke'de doğdu. Babası Abdullah, annesi Âmine, dedesi Abdülmuttalib'dir.
- Babası o doğmadan, annesi o 6 yaşındayken vefat etti. Önce dedesi, sonra amcası Ebu Talib baktı. Sütannesi Halime'dir.
- 25 yaşında Hz. Hatice ile evlendi. 40 yaşında, 610 yılında peygamber oldu.
- 622'de Mekke'den Medine'ye göç etti. Buna hicret denir.
- 632'de Medine'de vefat etti. Kabri Mescid-i Nebi'dedir.
! Zaman çizgisi: 571 doğum, 610 peygamberlik, 622 hicret, 632 vefat.
* Bu dört tarihle zaman şeridi hazırla.
e 571=doğum; 610=ilk vahiy; 622=hicret; 632=vefat; Âmine=annesi; Halime=sütannesi
b Mekke'den Medine'ye göçe ___ denir. | hicret
? Hz. Muhammed nerede doğdu? | Mekke | Medine | Kudüs | Taif = 571 yılında Mekke'de doğdu, sonra Medine'ye göç etti.
? Annesinin adı nedir? | Âmine | Halime | Hatice | Fatıma = Annesi Âmine, babası Abdullah'tır.
? Dedesinden sonra ona kim baktı? | amcası Ebu Talib | babası Abdullah | Hz. Ömer | sütannesi Halime = Önce dedesi Abdülmuttalib, o ölünce amcası Ebu Talib baktı.
? Kaç yaşında peygamber oldu? | 40 | 25 | 6 | 63 = İlk vahiy 610 yılında, 40 yaşındayken geldi.
? Hicret hangi yıl oldu? | 622 | 571 | 610 | 632 = Hicret, Mekke'den Medine'ye göçtür ve hicri takvimin başlangıcıdır.
# Din ve temizlik
## din-temizlik | Temizlik: beden, çevre ve abdest
- İslam temizliğe önem verir. Beden, elbise ve çevre temizliği kadar davranış temizliği de önemlidir.
- Abdest, namazdan önce el, yüz ve kolları yıkamak, başı meshetmek, ayakları yıkamaktır.
- Gusül, bütün vücudu yıkamaktır. Su yoksa temiz toprakla teyemmüm yapılır.
- Yemekten önce ve sonra eller yıkanır, dişler fırçalanır. Çevreyi temiz tutmak herkesin sorumluluğudur.
! Abdestin farzı dörttür: yüzü yıkamak, kolları dirseklerle yıkamak, başın dörtte birini meshetmek, ayakları topuklarla yıkamak.
* Okul bahçesinde veya mahallende 10 dakikalık temizlik yap. Eldiven kullan.
e abdest=namaz öncesi temizlik; teyemmüm=su yokken temizlik; gusül=bütün vücudu yıkama; mesh=ıslak eli sürme
b Su bulunmadığında temiz toprakla ___ yapılır. | teyemmüm
d Çevreyi temiz tutmak yalnızca temizlik görevlilerinin işidir. | Y
? Namazdan önce ne yapılır? | abdest alınır | yemek yenir | uyunur | koşulur = Abdest, namazdan önce yapılması gereken temizliktir.
? Abdestte başa ne yapılır? | meshedilir | sabunla yıkanır | taranır | örtülür = Meshetmek, ıslak elle sıvazlamaktır.
? Hangisi beden temizliğidir? | tırnak kesmek | yalan söylememek | park temizlemek | sınıfı süpürmek = Tırnak altında kir ve mikrop birikir; kesmek bedenimizi temiz tutar.
? Hangisi çevre temizliğidir? | çöpü kutuya atmak | diş fırçalamak | yıkanmak | saç taramak = Çöpü yere atmamak yaşadığımız yeri temiz tutar.
? Yemekten önce niçin el yıkarız? | mikroplardan korunmak için | elimiz ıslansın diye | yemeği soğutmak için | oyun için = Ellerimize bulaşan mikroplar yiyecekle vücudumuza girebilir.
`),ders("insan","İnsan hakları","#a8286e","İnsan Hakları, Yurttaşlık ve Demokrasi, haftada 2 saat.",`
# İnsan olmak
## ih-insan | İnsan olmanın değeri
- İnsan düşünür, konuşur, seçim yapar, sorumluluk alır. Bu özellikleri onu diğer canlılardan ayırır.
- Her insan yalnızca insan olduğu için değerlidir.
- İnsan hakları doğuştan gelir, herkes içindir. Vazgeçilmez ve devredilemez.
- Çocuk da haklara sahip bir bireydir. Yetişkinden farklı olarak özel korunma hakkı vardır.
! 10 Aralık Dünya İnsan Hakları Günü'dür. Evrensel Beyanname 1948'de kabul edildi.
* "İnsanım çünkü..." cümlesini 5 farklı şekilde tamamla.
b İnsan hakları ___ gelir, sonradan kazanılmaz. | doğuştan
d İnsan hakları yalnızca yetişkinler içindir. | Y
d Haklar başkasına devredilemez. | D
? İnsan haklarına kim sahiptir? | bütün insanlar | yalnız zenginler | yalnız yetişkinler | yalnız erkekler = İnsan hakları dil, din, renk ayırmadan herkes içindir.
? İnsan hakları ne zaman başlar? | doğumla | 18 yaşında | okula başlayınca | işe girince = Bu haklar sonradan verilmez, doğuştan gelir.
? İnsanı diğer canlılardan ayıran özellik hangisidir? | sorumluluk alması | beslenmesi | uyuması | büyümesi = İnsan düşünüp seçim yapar ve yaptıklarından sorumlu olur.
? Dünya İnsan Hakları Günü ne zamandır? | 10 Aralık | 23 Nisan | 29 Ekim | 1 Ocak = İnsan Hakları Evrensel Beyannamesi 10 Aralık 1948'de kabul edildi.
? Çocukların hangi hakkı vardır? | korunma | araç kullanma | oy verme | ağır işte çalışma = Çocuklar büyürken tehlikelere karşı özel olarak korunur.
# Hak, özgürlük ve sorumluluk
## ih-hak | Haklar, özgürlükler ve sınırları
- Hak, yasaların tanıdığı yetkidir. Özgürlük, zarar vermeden seçebilmektir.
- Benim özgürlüğüm, başkasının hakkının başladığı yerde biter.
- Her hakkın yanında bir sorumluluk vardır: Eğitim hakkım var, derse çalışma sorumluluğum var.
- Hakkımız çiğnenirse öğretmene, aileye, yetkililere başvururuz. Okulda rehber öğretmenden, dışarıda 183 hattından destek alınabilir.
! Örnek: Müzik dinleme özgürlüğüm var. Gece yüksek sesle dinlersem komşumun dinlenme hakkını çiğnerim.
* Üç hakkını ve bunlara karşılık gelen üç sorumluluğunu yaz.
e eğitim hakkı=derslerine çalışmak; oyun hakkı=oyuncakları toplamak; sağlık hakkı=temizliğe dikkat etmek; temiz çevre hakkı=yere çöp atmamak
d Özgürlük, her istediğimizi sınırsızca yapmaktır. | Y
? Özgürlüğün sınırı nedir? | başkalarının hakları | hava durumu | yaşımızın büyüklüğü | paramız = Özgürlük, başkasına zarar verme hakkı değildir.
? Hastalanınca hastaneye gidebilmek hangi haktır? | sağlık | oyun | seçme | eğitim = Herkes tedavi olma ve sağlıklı yaşama hakkına sahiptir.
? Kütüphanede yüksek sesle konuşan biri neyi çiğner? | başkalarının sessiz çalışma hakkını | kendi oyun hakkını | oy verme hakkını | hiçbir şeyi = Kütüphane ortak alandır; gürültü başkalarının okumasını engeller.
? Hakkın çiğnendiğinde ne yapmalısın? | güvendiğim yetişkine söylemeliyim | susmalıyım | kavga etmeliyim | intikam almalıyım = Hakkımızı kavga etmeden, yardım isteyerek koruruz.
? Kitap okuma hakkının karşılığı olan sorumluluk hangisidir? | ödünç kitabı temiz geri vermek | kitabı saklamak | sayfasını yırtmak | geri vermemek = Her hak bir sorumluluk getirir; kitabı başkaları da okuyacaktır.
# Adalet ve eşitlik
## ih-adalet | Adalet ve eşitlik
- Eşitlik, herkesin aynı haklara sahip olmasıdır. Kız-erkek, zengin-yoksul ayrımı yapılmaz.
- Adalet, herkese hak ettiğini ve ihtiyacı olanı vermektir.
- Bazen adalet için farklı destek gerekir: Görme engelli öğrenciye kabartma yazılı (Braille) kitap vermek gibi.
- Ayrımcılık; dil, renk, cinsiyet, engel gibi nedenlerle farklı davranmaktır, yanlıştır.
! Üç çocuk duvarın arkasından maç izlemek istiyor. Herkese aynı kasa eşitlik; kısa olana iki kasa vermek adalettir.
* Okulunda engelli bireyler için neler var? Eksik gördüğün bir şeyi yaz ve öğretmeninle paylaş.
e rampa=tekerlekli sandalye için; Braille alfabesi=görme engelliler için; işaret dili=işitme engelliler için; aynı oy hakkı=eşitlik
b Dil, renk veya cinsiyet yüzünden kötü davranmaya ___ denir. | ayrımcılık/ayırımcılık
? Hangisi eşitliktir? | herkesin birer oy kullanması | yalnız erkeklerin oynaması | sevilene iki kat söz | yeni gelene söz vermemek = Eşitlik, herkese aynı hakkın verilmesidir.
? Okula rampa yapılması neyi sağlar? | adaleti | ayrımcılığı | israfı | yarışı = Tekerlekli sandalye kullanan öğrenci de okula rahatça girebilir.
? "Kızlar futbol oynayamaz." sözü nedir? | ayrımcılık | eşitlik | adalet | kural = Birini kız ya da erkek olduğu için dışlamak ayrımcılıktır.
? Adil hakem ne yapar? | kuralı herkese aynı uygular | arkadaşını kayırır | güçlü takımı tutar | kararını parayla verir = Adil kişi arkadaşını ya da tuttuğu takımı kayırmaz.
? Oyunda herkes sırayla oynuyorsa ne vardır? | eşitlik | ayrımcılık | haksızlık | kargaşa = Sıra herkese aynı oynama hakkını verir.
# Uzlaşı
## ih-uzlasi | Anlaşmazlıkları çözme
- Uzlaşı, herkesin kabul ettiği ortak noktada anlaşmaktır.
- Adımlar: Sakinleş, dinle, duygunu söyle, çözüm öner, birlikte seç.
- Uzlaşmak yenilmek değildir; iki taraf da kazanır.
- "Sen hep böylesin!" yerine "Kalemimi sormadan alınca üzülüyorum." de. Buna ben dili denir.
! Tek top, iki oyun: On dakika futbol, on dakika voleybol. İşte uzlaşı.
* Son yaşadığın bir anlaşmazlığı yaz. Ben diliyle nasıl çözebilirdin?
d Bağırmak uzlaşmayı kolaylaştırır. | Y
d Uzlaşıda iki taraf da biraz fedakârlık yapabilir. | D
b "Üzülüyorum" gibi kendi duygumuzu anlatan konuşmaya ___ dili denir. | ben
? Uzlaşının ilk adımı hangisidir? | sakinleşip dinlemek | bağırmak | küsmek | itmek = Sinirliyken birbirimizi anlayamayız; önce sakinleşmek gerekir.
? Ben diline örnek hangisidir? | Sözüm kesilince üzülüyorum. | Sen çok kabasın. | Hep senin yüzünden. | Sus artık. = Ben dili, suçlamadan kendi duygumuzu anlatmaktır.
? İki kardeş aynı programı izlemek istemiyor. Uzlaşı hangisidir? | sırayla izlemek | televizyonu kırmak | büyük olanın kazanması | küsmek = Sıra ile izleyince iki kardeşin isteği de karşılanır.
? Uzlaşı sonunda ne olur? | iki taraf da memnun olur | biri mutlaka kaybeder | sorun büyür | arkadaşlık biter = Uzlaşıda iki taraf da biraz anlayış gösterir, kaybeden olmaz.
? Anlaşamadığımızda kimden destek alabiliriz? | öğretmenden | tanımadığımız birinden | hiç kimseden | sosyal medyadaki yabancıdan = Öğretmen iki tarafı da dinleyip tarafsızca yardım eder.
# Kurallar
## ih-kural | Kurallar ve demokrasi
- Kurallar güvenliği, düzeni ve haklarımızı korur. Kuralsızlık karışıklık yaratır.
- Kurallar değişebilir: Birlikte konuşur, daha iyisini oylarız.
- Demokraside kararlar katılımla alınır. Türkiye'de 18 yaşını dolduran vatandaşlar oy kullanır.
- Yasalar TBMM'de yapılır. Yasa önünde herkes eşittir.
! Sınıfta demokrasi: aday olma, gizli oy, açık sayım, sonuca saygı.
* Ailenle bir ev kuralı öner, oylayın. Bir hafta uygulayıp değerlendirin.
e yasaları yapan=TBMM; oy verme yaşı=18; gizli oy=kimse görmez; açık sayım=herkesin önünde sayılır
b Yasalar Türkiye Büyük ___ Meclisinde yapılır. | Millet
d Kurallar hiçbir zaman değiştirilemez. | Y
? Kurallar olmasaydı ne olurdu? | karışıklık çıkardı | herkes güvende olurdu | haklar korunurdu | düzen artardı = Kurallar düzeni ve güvenliği sağlar.
? Sınıf kuralları nasıl belirlenmelidir? | herkesin katılımıyla | tek kişinin isteğiyle | kurayla | sınıf dışından biriyle = Kuralı birlikte koyarsak herkes ona daha istekle uyar.
? Türkiye'de oy kullanma yaşı kaçtır? | 18 | 16 | 21 | 10 = 18 yaşını dolduran her vatandaş oy kullanabilir.
? Seçimi arkadaşın kazandı. Ne yaparsın? | sonucu saygıyla kabul ederim | oyları yırtarım | küserim | sayımı bozarım = Demokraside çoğunluğun kararına saygı gösterilir.
? Yanlış bulduğun bir okul kuralı için ne yaparsın? | önerimi öğretmene iletirim | kuralı çiğnerim | herkesi kışkırtırım | okula gitmem = Kurala uymamak yerine değişmesi için öneride bulunmak doğrudur.
# Birlikte yaşama
## ih-birlik | Birlikte yaşama ve yurttaşlık
- Yurttaş, bir ülkeye vatandaşlık bağıyla bağlı kişidir. Hakları ve sorumlulukları vardır.
- Yurttaşlık sorumlulukları: yasalara uymak, vergi vermek, seçimde oy kullanmak, çevreyi korumak.
- Birlikte yaşamak için saygı, yardımlaşma, dayanışma ve hoşgörü gerekir.
- Devlet de yurttaşın güvenlik, sağlık ve eğitimini sağlamakla görevlidir.
! Kızılay, AFAD ve gönüllü kuruluşlar dayanışmaya örnektir.
* Mahallende birlikte çözülebilecek bir sorunu seç, belediyeye dilekçe taslağı yaz.
e vergi vermek=sorumluluk; Kızılay=yardım kuruluşu; hoşgörü=farklılığa anlayış; dayanışma=birlikte destek olma
b Bir ülkeye vatandaşlık bağıyla bağlı kişiye ___ denir. | yurttaş/vatandaş
? Hangisi yurttaşlık sorumluluğudur? | vergi vermek | tatile gitmek | film izlemek | oyuncak almak = Vergilerle okul, yol ve hastane yapılır.
? Deprem bölgesine yardım göndermek nedir? | dayanışma | ayrımcılık | yarış | gösteriş = Zor günde birbirine destek olmak dayanışmadır.
? Apartmanda birlikte yaşamak için ne yapılmalıdır? | ortak kurallara uyulmalı | gece gürültü yapılmalı | çöp kapıya bırakılmalı | asansör kirletilmeli = Gürültü ve temizlik kuralları komşuların rahat yaşamasını sağlar.
? Hangisi yardım kuruluşudur? | Kızılay | sinema | lunapark | pastane = Kızılay, afetlerde ve kan bağışında yardım eder.
? Vergiler ne için kullanılır? | okul, yol, hastane için | yalnız oyuncak için | hediye için | hiçbir şey için = Vergi, herkesin yararlandığı hizmetler için toplanır.
`),ders("trafik","Trafik güvenliği","#b07a00","Haftada 1 saat.",`
# Trafikte güvenlik
## tf-yaya | Yayalar, işaretler ve karşıya geçme
- Trafiğin unsurları: insan, araç, yol. Yaya kaldırımı kullanır; kaldırım yoksa yolun solundan, gelen araçları görerek yürür.
- Karşıya geçerken üst geçit, alt geçit, ışıklı geçit veya yaya geçidi kullanılır.
- Önce sola, sonra sağa, tekrar sola bak. Yol boşsa koşmadan, düz geç.
- Işık: kırmızı dur, sarı hazırlan, yeşil geç. Trafik polisi varsa ışığa değil onun işaretine uyulur.
- Üçgen levhalar tehlikeyi bildirir. Kırmızı çerçeveli daire yasaklar. Mavi levhalar bilgi verir veya zorunluluk bildirir. "Dur" levhası sekizgendir.
! Park etmiş iki aracın arasından yola çıkma; sürücü seni göremez.
* Evinden okula en güvenli yolu krokiyle çiz. Geçitleri işaretle.
e kırmızı ışık=dur; yeşil ışık=geç; üçgen levha=tehlike uyarısı; kırmızı çerçeveli daire=yasak; sekizgen=dur levhası
b Karşıya geçerken önce ___ tarafa bakarız. | sol/sola
d Yeşil yanınca hiç bakmadan geçebiliriz. | Y
? Kaldırım yoksa yaya nereden yürür? | yolun solundan | yolun sağından | yolun ortasından | araçların arasından = Soldan yürüyünce karşıdan gelen araçları görürüz.
? Işık yeşil ama trafik polisi "dur" diyor. Ne yaparsın? | dururum | geçerim | koşarım | polise aldırmam = Trafik polisinin işareti ışıktan ve levhadan önce gelir.
? Karşıya geçmek için en güvenli yer hangisidir? | üst geçit | viraj | park etmiş araçların arası | tepe üstü = Üst geçitte araçlarla hiç karşılaşmayız.
? Kırmızı çerçeveli yuvarlak levha genellikle ne bildirir? | yasaklama | park yeri | hastane | yaya bilgisi = Kırmızı çerçeveli daire "yapma" der: girme, park etme gibi.
? Gece yürürken hangi giysi uygundur? | açık renkli ve reflektörlü | siyah | koyu lacivert | koyu kahverengi = Sürücüler açık rengi ve reflektörü karanlıkta kolay görür.
## tf-yolcu | Araçta yolculuk ve bisiklet
- Her yolcu emniyet kemeri takar. Çocuklar arka koltukta, boyuna ve kilosuna uygun çocuk koltuğunda oturur.
- Kol ve baş pencereden çıkarılmaz. Sürücünün dikkati dağıtılmaz.
- Otobüste inen beklenir, sonra binilir. Araç durmadan inilmez. Servisin önünden veya arkasından yola fırlanmaz.
- Bisiklette kask, dizlik ve dirseklik takılır. Zil, önde beyaz, arkada kırmızı ışık veya reflektör bulunur.
- Bisiklet yolu varsa kullanılır, tek sıra ve yolun sağından gidilir.
! Kaskı çenenin altından bağla. Kaskla çenen arasına iki parmak sığmalı.
* Bisikletinin fren, zil, ışık ve lastiğini bir büyüğünle kontrol et.
e kask=başı korur; emniyet kemeri=araçta tutar; zil=uyarı verir; reflektör=gece görünür kılar
d Kısa yolda emniyet kemeri takmaya gerek yoktur. | Y
b Bisiklet sürerken başımızı korumak için ___ takarız. | kask
? Çocuklar araçta nerede oturmalıdır? | arka koltukta, kemerli | ön koltukta | bagajda | sürücünün kucağında = Arka koltuk ve kemer, çarpma anında daha iyi korur.
? Servisten inince ne yaparsın? | servis uzaklaşınca bakıp geçerim | servisin önünden koşarım | arkasında oynarım | hemen yola çıkarım = Servis dururken arkasından gelen aracı göremeyiz.
? Bisikletin arkasındaki ışık ne renktir? | kırmızı | beyaz | mavi | yeşil = Önde beyaz, arkada kırmızı ışık ya da reflektör bulunur.
? Otobüse binerken doğru davranış nedir? | inenleri beklemek | itişmek | araç giderken atlamak | kapıya yaslanmak = İnenler çıkınca içeride yer açılır ve kapıda sıkışma olmaz.
? Araçta hangi davranış yanlıştır? | sürücüyle şakalaşıp gözünü kapatmak | kemer takmak | yerinde oturmak | sessiz konuşmak = Sürücünün dikkati dağılırsa kaza olabilir.
# Kazalar ve ilk yardım
## tf-ilkyardim | Trafik kazaları ve ilk yardım
- Kazaların çoğunun nedeni insan hatasıdır: aşırı hız, telefon kullanmak, yorgunluk, kurala uymamak.
- İlk yardım, sağlık ekibi gelene kadar yapılan ilaçsız uygulamadır. Bunu eğitimli kişiler yapar.
- Kazada adımlar: koru (kendi güvenliğin), bildir (112), kurtar (eğitimli kişi).
- 112'ye yer, olay, yaralı sayısı ve kim olduğun söylenir. Görevli kapat demeden telefon kapatılmaz.
- Yaralı yerinden oynatılmaz, su verilmez.
! 112 tek numaradır: ambulans, itfaiye, polis ve jandarma için aranır. Gereksiz arama birinin hayatına mal olabilir.
* Ailenle 112 arama oyunu oyna: adresini ve olayı açıkça anlat. Gerçekten arama.
e koru=önce güvenlik; bildir=112'yi ara; kurtar=eğitimli kişi yapar; aşırı hız=kaza nedeni
d Kazada yaralıya hemen su verilmelidir. | Y
b Kaza gördüğümüzde ___ numarasını ararız. | 112
? 112'yi arayınca önce ne söylenir? | kaza yeri ve ne olduğu | en sevdiğin renk | hava durumu | okul numaran = Ekip, nereye geleceğini ve nasıl hazırlanacağını bilmelidir.
? Kazada çocuk olarak ne yapmalısın? | güvenli yere geçip haber vermek | yaralıyı taşımak | araca girmek | yola çıkıp bakmak = Önce kendi güvenliğimizi sağlar, sonra 112'yi ararız.
? Kazaların en büyük nedeni nedir? | insan hatası | hava | yol çizgisi | araç rengi = Hız, dikkatsizlik ve kurala uymamak insan hatasıdır.
? Direksiyonda telefon kullanmak neye yol açar? | dikkat dağılmasına | daha güvenli sürüşe | yakıt tasarrufuna | hiçbir şeye = Telefona bakan sürücü birkaç saniye yolu görmez.
? İlk yardımı kim yapmalıdır? | eğitim almış kişi | meraklı herkes | en genç kişi | kimse = Yanlış müdahale yaralıya daha çok zarar verebilir.
# Trafik, çevre ve toplum
## tf-cevre | Trafikte saygı, çevre ve ulaşım türleri
- Ulaşım türleri: kara, deniz, hava, demir yolu.
- Toplu taşıma, yürüme ve bisiklet hava kirliliğini, gürültüyü ve trafik sıkışıklığını azaltır.
- Trafikte sabır, saygı ve empati gerekir. Yaşlı, hamile, engelli ve çocuklu yolcuya yer verilir.
- Ambulans, itfaiye ve polis aracına yol verilir.
- Sarı kabartmalı yol görme engelliler içindir, üzerine eşya konmaz.
! Bir otobüs onlarca otomobilin taşıdığı yolcuyu tek başına taşıyabilir.
* Bir hafta kısa mesafelere büyüğünle yürüyerek git, kaç kez araba kullanmadığını say.
e tren=demir yolu; vapur=deniz yolu; uçak=hava yolu; otobüs=kara yolu
d Toplu taşıma hava kirliliğini azaltır. | D
d Sarı kabartmalı yola bisiklet park edilebilir. | Y
? Hangisi çevreye en az zarar verir? | bisiklet | tek kişilik otomobil | kamyon | motosiklet = Bisiklet yakıt kullanmaz, duman ve gürültü çıkarmaz.
? Siren çalan ambulansı gören sürücü ne yapar? | yol verir | önüne geçer | yarışır | durup izler = Ambulansta hasta vardır, her saniye önemlidir.
? Otobüste yaşlı bir yolcu ayakta. Ne yaparsın? | yer veririm | uyuyor gibi yaparım | camdan bakarım | çantamı yanıma koyarım = Yaşlıların ayakta dengede durması zordur; yer vermek saygıdır.
? Kaldırıma park eden araç kime engel olur? | yayalara ve engellilere | uçaklara | gemilere | hiç kimseye = Yaya, tekerlekli sandalye ya da bebek arabası yola inmek zorunda kalır.
? Vapur hangi ulaşım türüdür? | deniz yolu | hava yolu | demir yolu | kara yolu = Vapur denizde gider.
`),ders("sanat","Sanat ve spor","#3c4fa8","Görsel Sanatlar 1, Müzik 1, Beden Eğitimi ve Oyun 2 saat (haftalık).",`
# Görsel sanatlar
## sn-gorsel | Renkler, sanat eserleri ve müze
- Ana renkler: kırmızı, sarı, mavi. Ara renkler: turuncu (kırmızı + sarı), yeşil (sarı + mavi), mor (kırmızı + mavi).
- Sıcak renkler: kırmızı, sarı, turuncu. Soğuk renkler: mavi, yeşil, mor.
- Portre insanı, peyzaj doğayı, natürmort cansız nesneleri konu alır.
- Yakındaki nesne büyük, uzaktaki küçük çizilir. Müzede esere dokunulmaz.
- Geleneksel sanatlarımız: ebru, çini, hat, minyatür, tezhip.
! Kaplumbağa Terbiyecisi tablosunu Osman Hamdi Bey yapmıştır.
* Yalnızca sıcak renklerle bir gün batımı, yalnızca soğuk renklerle bir deniz çiz.
* Atık malzemeden üç boyutlu bir hayvan yap.
* Aynaya bakarak kendi portreni çiz.
e kırmızı + sarı=turuncu; sarı + mavi=yeşil; kırmızı + mavi=mor; portre=insan resmi; peyzaj=doğa resmi
d Uzaktaki ağaç yakındakinden büyük çizilir. | Y
? Hangisi ana renktir? | mavi | yeşil | mor | turuncu = Ana renkler kırmızı, sarı ve mavidir; başka renklerden elde edilmez.
? Sarı ile mavi karışınca ne olur? | yeşil | mor | turuncu | siyah = İki ana renk karışınca ara renk oluşur.
? Hangisi sıcak renktir? | turuncu | mavi | yeşil | mor = Kırmızı, turuncu ve sarı güneşi, ateşi çağrıştırır.
? Su üzerinde boyalarla yapılan geleneksel sanat hangisidir? | ebru | çini | hat | heykel = Boyalar su yüzüne serpilir, desen kâğıda alınır.
? Müzede doğru davranış hangisidir? | esere dokunmadan bakmak | esere yaslanmak | koşmak | flaşlı fotoğraf çekmek = Dokunmak eserlere zarar verir.
# Müzik
## sn-muzik | Ritim, nota ve millî marşımız
- Notalar: do, re, mi, fa, sol, la, si. Beş çizgiye porte (dizek) denir.
- Sesin gürlüğü kuvvetli (forte) veya hafif (piano), hızı yavaş veya hızlı olabilir. İnce ve kalın sesler vardır.
- Vurmalı çalgı: davul, darbuka. Telli: bağlama, gitar. Yaylı: keman, kemençe. Üflemeli: ney, flüt, zurna.
- İstiklal Marşı'nın sözleri Mehmet Âkif Ersoy'a, bestesi Osman Zeki Üngör'e aittir. Hazır olda söylenir.
! Kendi kendine ritim: diz, diz, alkış, sus. Sekiz kez tekrarla.
* İçine pirinç koyduğun şişeyle ritim çalgısı yap.
* Yörene ait bir türküyü öğren ve ailenle söyle.
* İstiklal Marşı'nın ilk iki kıtasını ezbere yaz, kontrol et.
e davul=vurmalı; bağlama=telli; keman=yaylı; flüt=üflemeli
b Notaların yazıldığı beş çizgiye ___ denir. | porte/dizek
? İstiklal Marşı'nın bestecisi kimdir? | Osman Zeki Üngör | Mehmet Âkif Ersoy | Âşık Veysel | Barış Manço = Şairi Mehmet Âkif Ersoy, bestecisi Osman Zeki Üngör'dür.
? "Do, re, mi, ..." sırasında sonraki nota nedir? | fa | sol | la | si = Sıra: do, re, mi, fa, sol, la, si.
? Hangisi vurmalı çalgıdır? | darbuka | ney | keman | bağlama = Darbukaya elle vurularak ses çıkarılır.
? İstiklal Marşı nasıl söylenir? | ayakta, hazır olda | oturarak | yürüyerek | gülerek = Marşımıza ve bayrağımıza saygımızı böyle gösteririz.
? "Forte" ne demektir? | kuvvetli | hafif | yavaş | kısa = "Forte" kuvvetli, "piano" hafif demektir.
# Beden eğitimi ve oyun
## sn-beden | Hareket, oyun ve sağlıklı yaşam
- Etkinlikten önce ısınılır, sonra soğuma ve esneme yapılır. Isınma sakatlanmayı azaltır.
- Yer değiştirme: koşma, sekme, atlama. Dengeleme: tek ayak durma. Nesne kontrolü: atma, tutma, vurma.
- Çocuklar için günde en az 60 dakika hareket önerilir.
- Adil oyun (fair play): kurala uymak, rakibe saygı, kazananı kutlamak.
- Hareket sırasında su içilir, uygun ayakkabı giyilir.
! 5 dakikalık ısınma: 1 dakika hafif koşu, kol çevirme, bel çevirme, diz çekme, esneme.
* Evde parkur kur: ip üstünde yürü, 10 kez zıpla, topu duvara 10 kez at. Süreni ölç.
* Mendil kapmaca, istop veya yakan top oyna.
e koşma=yer değiştirme; tek ayak durma=dengeleme; topu tutma=nesne kontrolü; rakibi kutlama=adil oyun
d Isınmadan hızlı koşmak sakatlığa yol açabilir. | D
? Spordan önce ne yapılır? | ısınma | çok yemek | uyku | soğuk duş = Isınma kasları hazırlar ve sakatlanmayı önler.
? Hangisi dengeleme hareketidir? | tek ayak üstünde durmak | topa vurmak | koşmak | ip çekmek = Tek ayakta durmak vücudu düşmeden tutmayı gerektirir.
? Adil oyun hangisidir? | rakibi tebrik etmek | hile yapmak | hakeme bağırmak | faul yapmak = Adil oyunda kazanmak kadar rakibe saygı da önemlidir.
? Çocuklara günde en az kaç dakika hareket önerilir? | 60 | 5 | 10 | 300 = Günde en az 60 dakika hareket, kemik ve kasları güçlendirir.
? Oyunda sakatlanan arkadaşın için ne yaparsın? | oyunu durdurup öğretmene söylerim | oynamaya devam ederim | gülerim | onu çekiştiririm = Arkadaşımızın sağlığı oyundan önemlidir; yetişkin yardım eder.
`),ek(`
## tr-es-zit
r yan | Zıt anlamlılar | elephant:büyük; ant:küçük; sun:gündüz; crescent-moon:gece
r yan | Eş anlamlılar | red-heart:kalp = yürek; house:ev = konut; school:okul = mektep
? "Konuk" sözcüğünün eş anlamlısı hangisidir? | misafir | komşu | yolcu | arkadaş = Konuk ve misafir, bir yere ziyarete gelen kişidir.
? "Cimri" sözcüğünün zıt anlamlısı hangisidir? | cömert | zengin | tutumlu | güçlü = Cimri harcamayı ve vermeyi sevmez, cömert ise bol bol verir.
? "Dedem bana eski bir anısını anlattı." cümlesinde "anı" yerine hangisi gelir? | hatıra | masal | haber | rüya = Anı ve hatıra, yaşanıp akılda kalan olaydır.
? Hangi cümlede zıt anlamlı sözcükler birlikte kullanılmıştır? | Az konuş, çok dinle. | Hızlı ve çabuk koştu. | Uzun bir yol yürüdük. | Güzel, hoş bir gündü. = "Az" ile "çok" zıt anlamlıdır.
? "Barış" sözcüğünün zıttı hangisidir? | savaş | sevgi | huzur | dostluk = Barışta anlaşma, savaşta çatışma vardır.
## tr-es-sesli
r yan | Bir sözcük, iki anlam | keycap-10:yüz (sayı yazmak); grinning-face:yüz (surat); person-swimming:yüz (suda)
r yan | Çay | hot-beverage:çay (içecek); national-park:çay (küçük akarsu)
? "Saç" sözcüğü hangi cümlede "dağıtmak, serpmek" anlamındadır? | Tohumları tarlaya saç. | Saçını taradı. | Saçı çok uzamış. | Saç tokasını buldu. = Tohum tarlaya serpilir; bu cümlede "saç" bir eylemdir.
? "Dal" sözcüğü hangi cümlede eylemdir? | Denize dal ve inciyi çıkar. | Kuş ince dala kondu. | Ağacın dalı kırıldı. | Dalda üç elma var. = "Dalmak" suyun altına girmektir; öteki cümlelerde ağacın dalıdır.
? "Kır çiçekleri topladık." cümlesindeki "kır" ne demektir? | şehir dışındaki açıklık | parçalamak | beyaza çalan renk | sayı = Kır çiçekleri şehir dışındaki açık alanlarda yetişir.
? Hangi sözcük eş sesli değildir? | pencere | yaz | gül | at = "Pencere"nin tek anlamı vardır; ötekilerin birbirinden ayrı iki anlamı bulunur.
? "Bin" sözcüğü hangi cümlede sayıdır? | Bin kitaplık bir kütüphane kurduk. | Otobüse hemen bin. | Ata nasıl binilir? | Bisiklete binmeyi öğrendi. = "Kaç kitap?" sorusunun cevabı "bin"dir; binmek eylemi değildir.
## tr-gercek-mecaz
r yan | Gerçek anlam | hot-beverage:sıcak çay; brick:ağır tuğla; honey-pot:tatlı bal
r yan | Mecaz anlam | hugging-face:sıcak karşılama; pensive-face:ağır söz; smiling-face-with-smiling-eyes:tatlı dil
? "Tatlı" hangi cümlede mecaz anlamdadır? | Tatlı bir uykuya daldı. | Baklava çok tatlıydı. | Bu karpuz tatlı çıktı. | Tatlı elmaları seçti. = Uykunun tadına bakılamaz; "tatlı" burada hoş, rahat demektir.
? "Aklım bu işe ermiyor." sözü ne anlatır? | anlayamamayı | kaçmayı | büyümeyi | üşümeyi = "Aklı ermemek", bir işi kavrayamamak demektir.
? "Kara" hangi cümlede "kötü" anlamındadır? | O kara günleri unuttuk. | Kara kedi damda uyudu. | Kara kalemini verdi. | Saçları kara idi. = "Kara günler" sıkıntılı, kötü günlerdir; renk anlatmaz.
? "Onun kalbi taş gibi." sözüyle ne anlatılır? | acımasız olduğu | kalbinin hasta olduğu | çok güçlü olduğu | taş topladığı = Taş sert ve duygusuzdur; benzetme merhametsiz kişiyi anlatır.
? Hangi cümlede "düşmek" gerçek anlamdadır? | Çocuk merdivenden düştü. | Aklıma bir fikir düştü. | Fiyatlar düştü. | Yollara düştük. = Çocuk gerçekten yere düşmüştür.
## tr-deyim
r yan | Deyimler, gülümseten resimler | ear:kulak kesilmek; fire:ateş püskürmek; eyes:göz kulak olmak
r akis | Damlaya damlaya göl olur | droplet:bir damla; sweat-droplets:çok damla; water-wave:göl
? "Kulak kabartmak" ne demektir? | belli etmeden dinlemek | kulağı ağrımak | yüksek sesle konuşmak | duymamak = Kulak kabartan kişi, fark ettirmeden dikkatle dinler.
? "Gözden düşmek" deyimi ne anlatır? | değerini yitirmek | ağlamak | iyi görememek | uykusu gelmek = Gözden düşen kişi eski sevgi ve değeri görmez.
? "Rüzgâr eken fırtına biçer." atasözü ne anlatır? | Kötülük yapan daha büyüğünü görür. | Fırtınada tarlaya gidilmez. | Rüzgâr ekine yararlıdır. | Çiftçilik zordur. = Rüzgâr kötülüğü, fırtına daha büyük karşılığını anlatır.
? "Bin bilsen de bir bilene ..." atasözü nasıl tamamlanır? | danış | güven | koş | anlat = Ne kadar bilirsek bilelim, bilen birine sormak yararlıdır.
? Çok heyecanlanan kişi için hangi deyim kullanılır? | yüreği ağzına gelmek | ağzı kulaklarına varmak | eli açık olmak | başı göğe ermek = Çok heyecanlanınca ya da korkunca kalbimiz hızla çarpar.
## tr-neden-sonuc
r akis | Neden ve sonuç | cloud-with-rain:Yağmur yağdı; umbrella-with-rain-drops:Şemsiyemi açtım
r akis | Neden ve sonuç | sleeping-face:Geç uyudum; yawning-face:Derste esnedim
? "Karnı acıktığından yemek yedi." cümlesinde sonuç nedir? | yemek yemesi | acıkması | karnının ağrıması | yemeğin soğuması = Neden acıkmak, sonuç ise yemek yemektir.
? Hangi sözcük neden bildirir? | çünkü | ama | belki | daha = "Çünkü"den sonra bir olayın nedeni gelir.
? "Aslı, sınıfın en uzun öğrencisidir." cümlesinde ne vardır? | karşılaştırma | koşul | neden | soru = "En" sözcüğü Aslı'yı sınıftaki herkesle kıyaslar.
? "Kitabını getirirsen okuruz." cümlesinde okumanın koşulu nedir? | kitabın getirilmesi | okulun açılması | havanın güzel olması | kitabın bitmesi = "-irsen" eki koşul bildirir: Kitap gelirse okunacak.
? "Sınava hazırlanmak için erken kalktı." cümlesinde hangi bilgi vardır? | erken kalkmanın amacı | iki kişinin farkı | bir hayal | bir soru = "Hangi amaçla kalktı?" sorusunun cevabı sınava hazırlanmaktır.
## tr-gercek-hayal
r yan | Gerçek mi, hayal mi? | dog-face:Köpek havladı (gerçek); dragon-face:Ejderha çay içti (hayal)
r yan | Nesnel mi, öznel mi? | straight-ruler:Cetvel 30 cm (nesnel); smiling-face-with-heart-eyes:Bu renk çok güzel (öznel)
? Hangisi hayal ürünü bir varlıktır? | peri | penguen | astronot | deve = Periler yalnız masallarda bulunur.
? "Van Gölü Türkiye'nin en büyük gölüdür." cümlesi nasıldır? | nesneldir | özneldir | hayalîdir | mecazdır = Gölün büyüklüğü ölçülebilir, kanıtlanabilir.
? Hangi sözcük cümleyi öznel yapar? | muhteşem | on kilo | kare | salı = "Muhteşem" kişisel beğeni bildirir.
? Hangisi kanıtlanabilir bir cümledir? | Bu masa ahşaptır. | Bu masa sevimlidir. | Bu masa çok hoş. | Keşke masam olsa. = Masanın ahşap olup olmadığına bakarak anlayabiliriz.
? "Kediler köpeklerden daha tatlıdır." cümlesi niçin özneldir? | kişiye göre değiştiği için | ölçülebildiği için | herkes aynı düşündüğü için | soru olduğu için = Kimisi köpekleri daha tatlı bulabilir.
## tr-ana-fikir
r akis | Ana fikri bulma | open-book:Metni oku; thinking-face:Ne anlatıyor? (konu); light-bulb:Ne öğretiyor? (ana fikir)
? "Deniz, bulduğu cüzdanı sahibine verdi. Yaşlı adam gözleri dolarak teşekkür etti." Metnin ana fikri nedir? | Dürüstlük insanı mutlu eder. | Cüzdan taşımak zordur. | Yaşlılar unutkandır. | Sokaklar kalabalıktır. = Deniz dürüst davranmış, bu davranış mutluluk getirmiştir.
? "Deniz, yolda bulduğu cüzdanı sahibine verdi. Yaşlı adam ona teşekkür etti." Metnin konusu nedir? | bulunan bir cüzdanın geri verilmesi | alışveriş yapmak | yaşlıların sağlığı | para biriktirmek = Metinde olan olay, bulunan cüzdanın sahibine verilmesidir.
? "Su olmadan ne insan ne ağaç yaşar. Bir damlası bile değerlidir." Uygun başlık hangisidir? | Suyun Değeri | Büyük Ağaç | Yaz Tatili | Deniz Kenarı = Metin baştan sona suyun ne kadar değerli olduğunu anlatır.
? Ana fikri destekleyen düşüncelere ne denir? | yardımcı fikir | başlık | dize | kahraman = Yardımcı fikirler ana fikri örnek ve ayrıntılarla güçlendirir.
? Başlık nasıl olmalıdır? | konuyla ilgili ve kısa | konudan uzak | çok uzun | anlamsız = İyi başlık, metnin ne anlattığını birkaç sözcükle sezdirir.
## tr-hikaye
r yan | Hikâyenin dört unsuru | busts-in-silhouette:Kişiler; round-pushpin:Yer; mantelpiece-clock:Zaman; clapper-board:Olay
r akis | Hikâyenin bölümleri | seedling:Serim; knot:Düğüm; party-popper:Çözüm
? "Kar yağıyordu. Ela dağ evinde tek başına kitap okuyordu." Olayın yeri neresidir? | dağ evi | okul | deniz kıyısı | otobüs = "Nerede?" sorusunun cevabı "dağ evinde"dir.
? "Kar yağıyordu. Ela dağ evinde tek başına kitap okuyordu." Metindeki kahraman kimdir? | Ela | kar | kitap | dağ = Olayı yaşayan kişi, yani kitap okuyan Ela'dır.
? Hangi soru zamanı buldurur? | Ne zaman? | Kim? | Niçin? | Nerede? = "Ne zaman?" sorusunun cevabı dün, sabah, kışın gibi zaman bildirir.
? "Kapı gıcırdadı, ışık söndü. Acaba kim gelmişti?" Bu bölüm hikâyenin neresi olabilir? | düğüm | serim | başlık | çözüm = Düğümde merak artar ve "Ne olacak?" diye düşünürüz.
? "Nasıl gitti?" sorusunun cevabı hangisidir? | koşarak | dün | parka | annesi = "Koşarak" gitme işinin nasıl yapıldığını anlatır.
## tr-metin-turleri
r yan | Metin türleri | crown:masal; fox:fabl; newspaper:haber; scroll:şiir; memo:günlük
? Günlük yaşadıklarımızı tarih atarak yazdığımız tür hangisidir? | günlük | fabl | masal | haber = Günlük her gün, tarih atılarak yazılır.
? Dört dizeden oluşan şiir bölümüne ne denir? | dörtlük | paragraf | sayfa | cümle = "Dört" sayısından gelir: dört dize bir dörtlük eder.
? Hangisi bilgilendirici metindir? | "Penguenler Nasıl Yaşar?" | "Konuşan Penguen" | "Pamuk Prenses" | "Sihirli Halı" = Penguenler hakkında gerçek bilgiler verir.
? Bir haber metninde hangi soruların cevabı bulunmalıdır? | ne, nerede, ne zaman, kim | yalnız kaç | yalnız hangi renk | yalnız niçin = Haber, olayı bütün yönleriyle duyurmalıdır.
? Ada 12, Can 8, Efe 15 sayfa okudu. En çok okuyan en az okuyandan kaç sayfa fazla okudu? | 7 | 3 | 4 | 23 = En çok 15, en az 8: 15 - 8 = 7.
## tr-hece-ek
r akis | Kökten türeyen sözcükler | eye:göz; glasses:gözlük; person-standing:gözlükçü
r yan | Heceler | =ke-le-bek:3 hece; =el-ma:2 hece; =kuş:1 hece
? "Uçurtma" sözcüğü kaç hecelidir? | 3 | 2 | 4 | 5 = U-çurt-ma. Üç ünlü harf, üç hece demektir.
? "Sütçü" sözcüğünün kökü hangisidir? | süt | sü | sütç | çü = "-çü" ekini çıkarınca "süt" kalır.
? "Meslek" bildiren sözcük yapan ek hangisidir? | -cı / -ci | -lar / -ler | -da / -de | -ın / -in = Örnek: gözlükçü, simitçi, kapıcı.
? Hangi sözcük "tuz" kökünden türemiştir? | tuzlu | tuzak | tura | uz = Tuz + lu: içinde tuz olan.
? "Bilgisayar" sözcüğünde kaç ünlü harf vardır? | 4 | 3 | 5 | 6 = Ünlüler i, i, a, a: bil-gi-sa-yar.
## tr-ad-sifat
r yan | Sözcük türleri | cat-face:kedi (ad); red-apple:kırmızı elma (ön ad); index-pointing-up:ben, sen, o (adıl); person-running:koşmak (eylem)
? "Üç küçük kedi uyudu." cümlesinde kaç ön ad vardır? | 2 | 1 | 3 | 0 = "Üç" kedinin sayısını, "küçük" özelliğini bildirir.
? Hangi sözcük çoğuldur? | çiçekler | kiler | mutfak | tekerlek = "-ler" eki birden çok çiçek olduğunu gösterir.
? "Biz yarın geleceğiz." cümlesindeki adıl hangisidir? | biz | yarın | geleceğiz | yok = "Biz", kişilerin adı yerine kullanılmıştır.
? "Pamuk" hangi cümlede özel addır? | Kedim Pamuk uyuyor. | Tarlada pamuk topladık. | Pamuk çok yumuşak. | Yastığa pamuk doldurdu. = Burada Pamuk kedinin adıdır; ötekilerde pamuk bitkisidir.
? "Yağmur yağacak." cümlesindeki eylem hangi zamandadır? | gelecek | geçmiş | şimdiki | zamansız = "-acak" eki işin sonra yapılacağını gösterir.
## tr-buyuk-harf
r yan | Büyük harfle başlar | boy:Ali; flag-turkey:Türkiye; world-map:Van; closed-book:Nutuk
r yan | Küçük harfle başlar | person-standing:insan; mountain:dağ; dog-face:köpek
? Hangisinin yazımı doğrudur? | Ağrı Dağı'na | ağrı dağı'na | Ağrı dağına | ağrı Dağına = Dağ adının iki sözcüğü de büyük başlar, ek kesmeyle ayrılır.
? 375 sayısının yazıyla yazılışı hangisidir? | üç yüz yetmiş beş | üçyüz yetmişbeş | üç yüz yetmişbeş | üçyüzyetmişbeş = Yazıyla yazılan sayılarda her sözcük ayrı yazılır.
? "Ayşe hanım" ifadesinin doğru yazımı hangisidir? | Ayşe Hanım | ayşe Hanım | Ayşe hanım | ayşe hanım = Addan sonra gelen "Hanım, Bey" gibi unvanlar büyük harfle başlar.
? Hangi cümlede kesme işareti doğru kullanılmıştır? | Bursa'dan geldik. | Okul'dan geldik. | Bursadan' geldik. | Ağaç'tan indi. = Bursa özel addır; "-dan" eki kesmeyle ayrılır.
? Kitap adlarında sözcükler nasıl başlar? | büyük harfle | küçük harfle | rakamla | noktayla = Kitap adı özel addır: Küçük Kara Balık gibi.
## tr-yazim
r yan | Ayrı mı, bitişik mi? | =de:dahi anlamında ayrı; =-de:bulunma anlamında bitişik; =mi?:her zaman ayrı
? "Kardeşim ___ geldi." boşluğa ne gelmelidir? | de (ayrı) | -de (bitişik) | ki | mi = "Kardeşim dahi geldi" anlamındadır, bu yüzden ayrı yazılır.
? Hangi yazım doğrudur? | Sokakta kaldı. | Sokak ta kaldı. | Sokakda kaldı. | Sokak-ta kaldı. = Buradaki "-ta" yer bildiren ektir, bitişik yazılır.
? "Güzel mi güzel bir ev" ifadesinde "mi" nasıl yazılır? | ayrı | bitişik | büyük harfle | kesmeyle = "mi" pekiştirme için kullanılsa da ayrı yazılır.
? "Bahçedeki" sözcüğünde "-ki" nasıl yazılmıştır? | bitişik ve doğru | ayrı ve doğru | bitişik ve yanlış | kesmeyle = "-ki" burada ektir: Hangi ağaç? Bahçedeki ağaç.
? "Duydum ki gelmişsin." cümlesinde "ki" niçin ayrı yazılmıştır? | bağlaç olduğu için | ek olduğu için | soru eki olduğu için | özel ad olduğu için = "Ki" iki cümleyi birbirine bağlamıştır.
## tr-noktalama
r yan | İşaretleri tanı | =.:nokta; =,:virgül; =?:soru işareti; =!:ünlem; =;:noktalı virgül; =...:üç nokta
? "Sevgili Anneciğim ( )" boşluğa hangi işaret gelir? | virgül | nokta | soru işareti | üç nokta = Mektupta seslenme sözünden sonra virgül konur.
? "Kapıyı açtım, bir de ne göreyim ( )" tamamlanmayan söz için hangisi uygundur? | üç nokta | virgül | iki nokta | kesme işareti = Söz yarım bırakılmıştır; gerisini okur tamamlar.
? "Dr ( ) Mehmet Bey geldi." boşluğa ne gelir? | nokta | virgül | ünlem | tırnak = "Dr." doktor sözcüğünün kısaltmasıdır.
? Birinin sözünü aynen aktarırken hangi işaret kullanılır? | tırnak işareti | ünlem | kısa çizgi | üç nokta = Örnek: Annem "Geç kalma." dedi.
? Konuşma satırlarının başına ne konur? | uzun çizgi | nokta | virgül | iki nokta = Uzun çizgi, konuşan kişinin değiştiğini gösterir.
## tr-yazma
r akis | Yazma basamakları | thinking-face:Düşün; clipboard:Planla; pencil:Yaz; magnifying-glass-tilted-left:Kontrol et; envelope:Paylaş
? Mektubun sonunda ne bulunur? | ad ve imza | başlık | içindekiler | fiyat = Okuyan, mektubu kimin yazdığını sondaki ad ve imzadan anlar.
? Yazının giriş bölümünde ne yapılır? | konu tanıtılır | olay sonuca bağlanır | teşekkür edilir | kaynak silinir = Giriş, okura neyin anlatılacağını sezdirir.
? Hangisi davetiye cümlesidir? | Sizi de aramızda görmek isteriz. | Bir varmış bir yokmuş. | Penguenler uçamaz. | Hava bugün 12 derece. = Davetiye, birini nazikçe çağırmak için yazılır.
? Sınıfta konuşma yaparken hangisi doğrudur? | duyulur sesle ve göz temasıyla | çok hızlı ve fısıltıyla | arkamızı dönerek | yere bakarak = Böylece herkes duyar ve dinleyenlerin ilgisi dağılmaz.
? Yazıyı bitirdikten sonra ne yapmalıyız? | okuyup düzeltmeliyiz | hemen atmalıyız | bir daha bakmamalıyız | başlığını silmeliyiz = Okuyunca yazım ve noktalama yanlışlarımızı fark ederiz.
`),ek(`
## mat-okuma
r yan | 345.678 sayısının basamakları | =3:yüz binler; =4:on binler; =5:binler; =6:yüzler; =7:onlar; =8:birler
## mat-siralama
r yan | Büyüktür, küçüktür | elephant:büyük; =>:büyüktür; ant:küçük
r akis | Onluğa yuvarla | =3.467:7, 5'ten büyük; up-arrow:yukarı; =3.470:sonuç
## mat-toplama
r akis | 25 + 18 | keycap-5:5 + 8 = 13, 3 yaz; keycap-1:elde 1; keycap-4:2 + 1 + 1 = 4; =43:sonuç
## mat-cikarma
r akis | Paran ne kadar kaldı? | money-bag:100 TL; shopping-bags:35 TL harcadın; coin:65 TL kaldı
## mat-carpma
r yan | 3 × 4 = 12 | egg:4 yumurta; egg:4 yumurta; egg:4 yumurta
[[alan 4 3]]
## mat-bolme
r akis | 12 kurabiyeyi 3 kişiye paylaştır | cookie:12 kurabiye; busts-in-silhouette:3 kişi; cookie:kişi başı 4
## mat-problem
r akis | Dört adımda çözüm | magnifying-glass-tilted-left:Anla; clipboard:Planla; pencil:Uygula; check-mark-button:Kontrol et
## mat-kesir
r yan | Kesir günlük hayatta | pizza:bir dilim; chocolate-bar:bir parça; =1/2:yarım; =1/4:çeyrek
## mat-kesir-islem
r akis | 24 balonun 3/4'ü | balloon:24 balon; divide:24 ÷ 4 = 6; multiply:6 × 3 = 18
## mat-zaman
r akis | Zaman birimleri | stopwatch:60 saniye = 1 dakika; mantelpiece-clock:60 dakika = 1 saat; sun:24 saat = 1 gün; spiral-calendar:7 gün = 1 hafta
## mat-uzunluk
r yan | Neyi neyle ölçeriz? | coin:kalınlık: mm; pencil:kalem: cm; school:bina: m; motorway:yol: km
## mat-cevre
r yan | Çevre nerede işe yarar? | house-with-garden:bahçe çiti; framed-picture:çerçeve; stadium:koşu pisti
## mat-alan
r yan | Alan nerede işe yarar? | brick:zemin döşeme; seedling:tarla; paintbrush:duvar boyama
## mat-tartma
r yan | Hangi birim? | pill:ilaç: mg; strawberry:çilek: g; watermelon:karpuz: kg; elephant:fil: ton
## mat-sivi
r yan | Hangi birim? | spoon:kaşık: mL; tumbler-glass:bardak: 200 mL; bucket:kova: L; bathtub:küvet: L
## mat-sekil
r yan | Çevremizdeki şekiller | game-die:küp; pizza:üçgen; door:dikdörtgen; ice:küp
## mat-aci
r yan | Çevremizdeki açılar | triangular-ruler:gönyede dik açı; pizza:dilimde dar açı; laptop:açık dizüstünde geniş açı
[[aci 40]]
[[aci 120]]
## mat-simetri
r yan | Doğada simetri | butterfly:kelebek; snowflake:kar tanesi; maple-leaf:yaprak; lady-beetle:uğur böceği
? Eşkenar üçgenin kaç simetri doğrusu vardır? | 3 | 1 | 2 | 6 = Üç kenarı eşittir; her köşeden karşı kenarın ortasına bir doğru çizilir.
? Hangi harfin simetri doğrusu yoktur? | N | A | T | M = N katlanınca iki parçası üst üste gelmez.
? "8" rakamının kaç simetri doğrusu olabilir? | 2 | 0 | 5 | 8 = 8 hem dikey hem yatay ortadan katlanabilir.
? Bir şeklin yarısı 6 birim kare ise simetriğiyle birlikte alanı kaç birim karedir? | 12 | 6 | 3 | 36 = İki yarı eştir: 6 + 6 = 12.
? Simetri doğrusundan katlanan şekilde ne olur? | Parçalar üst üste gelir. | Şekil büyür. | Kenarlar kaybolur. | Şekil üçe bölünür. = İki parça eş olduğu için tam örtüşür.
## mat-veri
r akis | Verinin yolculuğu | raised-hand:Sor; clipboard:Tabloya yaz; bar-chart:Grafik çiz; light-bulb:Yorumla
`),ek(`
## mat-okuma
? 655.843 sayısında soldan 4. rakamın (8) basamak değeri kaçtır? | 800 | 790 | 810 | 900 = 8, yüzler basamağındadır: 8 × 100 = 800.
? Rakamla yaz: dokuz yüz doksan beş bin sekiz yüz seksen dokuz | 995.889 | 995.789 | 995.879 | 995.899 = Binler bölüğü 995, birler bölüğü 889 olarak yazılır.
? 673.777 sayısında soldan 6. rakamın (7) basamak değeri kaçtır? | 7 | 17 | 5 | 8 = 7, birler basamağındadır: 7 × 1 = 7.
? Rakamla yaz: yedi yüz yedi bin sekiz yüz elli dokuz | 707.859 | 707.759 | 707.869 | 707.949 = Binler bölüğü 707, birler bölüğü 859 olarak yazılır.
? 739.940 sayısında soldan 5. rakamın (4) basamak değeri kaçtır? | 40 | 38 | 43 | 41 = 4, onlar basamağındadır: 4 × 10 = 40.
? Rakamla yaz: yüz doksan üç bin sekiz yüz yirmi beş | 193.825 | 193.915 | 193.835 | 193.925 = Binler bölüğü 193, birler bölüğü 825 olarak yazılır.
? 235.294 sayısında soldan 5. rakamın (9) basamak değeri kaçtır? | 90 | 100 | 88 | 92 = 9, onlar basamağındadır: 9 × 10 = 90.
? Rakamla yaz: sekiz yüz yetmiş bir bin beş yüz altmış üç | 871.563 | 871.463 | 872.563 | 871.553 = Binler bölüğü 871, birler bölüğü 563 olarak yazılır.
? 113.115 sayısında soldan 5. rakamın (1) basamak değeri kaçtır? | 10 | 13 | 11 | 20 = 1, onlar basamağındadır: 1 × 10 = 10.
? 367.281 sayısında soldan 3. rakamın (7) basamak değeri kaçtır? | 7.000 | 8.000 | 7.100 | 6.900 = 7, binler basamağındadır: 7 × 1.000 = 7.000.
? Rakamla yaz: dokuz yüz on sekiz bin sekiz yüz seksen altı | 918.886 | 919.886 | 918.896 | 918.876 = Binler bölüğü 918, birler bölüğü 886 olarak yazılır.
? 420.430 sayısında soldan 5. rakamın (3) basamak değeri kaçtır? | 30 | 31 | 29 | 33 = 3, onlar basamağındadır: 3 × 10 = 30.
? 174.381 sayısında soldan 2. rakamın (7) basamak değeri kaçtır? | 70.000 | 70.100 | 70.090 | 69.900 = 7, on binler basamağındadır: 7 × 10.000 = 70.000.
? Rakamla yaz: üç yüz yetmiş sekiz bin iki yüz yirmi dört | 378.224 | 378.214 | 379.224 | 378.324 = Binler bölüğü 378, birler bölüğü 224 olarak yazılır.
? 973.028 sayısında soldan 5. rakamın (2) basamak değeri kaçtır? | 20 | 19 | 30 | 21 = 2, onlar basamağındadır: 2 × 10 = 20.
? 226.850 sayısında soldan 6. rakamın (0) basamak değeri kaçtır? | 0 | 2 | 3 | 10 = 0, birler basamağındadır: 0 × 1 = 0.
? 819.298 sayısında soldan 4. rakamın (2) basamak değeri kaçtır? | 200 | 180 | 201 | 190 = 2, yüzler basamağındadır: 2 × 100 = 200.
? Rakamla yaz: sekiz yüz kırk altı bin sekiz yüz yetmiş sekiz | 846.878 | 846.778 | 846.968 | 846.868 = Binler bölüğü 846, birler bölüğü 878 olarak yazılır.
## mat-siralama
? 6.244 sayısını en yakın onluğa yuvarla. | 6.240 | 6.250 | 6.340 | 6.330 = Birler basamağı 4.
? 7.149 sayısını en yakın onluğa yuvarla. | 7.150 | 7.240 | 7.160 | 7.050 = Birler basamağı 9.
? 7.226 sayısını en yakın yüzlüğe yuvarla. | 7.200 | 8.200 | 7.300 | 7.190 = Onlar basamağı 2.
? 4.402 sayısını en yakın onluğa yuvarla. | 4.400 | 4.500 | 4.410 | 4.490 = Birler basamağı 2.
? 4.721 sayısını en yakın yüzlüğe yuvarla. | 4.700 | 5.700 | 4.800 | 4.790 = Onlar basamağı 2.
? 16, 19, 22, 25, ... Sıradaki sayı kaç? | 28 | 30 | 31 | 27 = Kural: 3 ekle.
? 6.935 sayısını en yakın onluğa yuvarla. | 6.940 | 6.840 | 7.040 | 6.930 = Birler basamağı 5.
? 3.547 sayısını en yakın onluğa yuvarla. | 3.550 | 3.560 | 4.550 | 3.650 = Birler basamağı 7.
? 4.718 sayısını en yakın onluğa yuvarla. | 4.720 | 4.810 | 4.730 | 4.820 = Birler basamağı 8.
? 8.149 sayısını en yakın onluğa yuvarla. | 8.150 | 8.050 | 8.240 | 8.160 = Birler basamağı 9.
? 5.790 sayısını en yakın yüzlüğe yuvarla. | 5.800 | 6.800 | 5.890 | 5.790 = Onlar basamağı 9.
? 2, 21, 40, 59, ... Sıradaki sayı kaç? | 78 | 76 | 88 | 77 = Kural: 19 ekle.
? 4.993 sayısını en yakın yüzlüğe yuvarla. | 5.000 | 5.100 | 6.000 | 4.990 = Onlar basamağı 9.
? 6.906 sayısını en yakın yüzlüğe yuvarla. | 6.900 | 7.900 | 6.890 | 6.910 = Onlar basamağı 0.
? 5.343 sayısını en yakın onluğa yuvarla. | 5.340 | 5.240 | 6.340 | 5.330 = Birler basamağı 3.
? 55, 69, 83, 97, ... Sıradaki sayı kaç? | 111 | 131 | 91 | 121 = Kural: 14 ekle.
? 1.126 sayısını en yakın yüzlüğe yuvarla. | 1.100 | 1.090 | 2.100 | 1.110 = Onlar basamağı 2.
? 6.775 sayısını en yakın yüzlüğe yuvarla. | 6.800 | 6.890 | 6.810 | 6.790 = Onlar basamağı 7.
## mat-toplama
? 2.995 + 3.257 = ? | 6.252 | 7.252 | 6.352 | 6.262 = Sağlama: 6.252 - 3.257 = 2.995.
? 4.427 + 1.274 = ? | 5.701 | 6.701 | 5.801 | 5.791 = Sağlama: 5.701 - 1.274 = 4.427.
? 4.963 + 3.982 = ? | 8.945 | 9.045 | 8.935 | 9.945 = Sağlama: 8.945 - 3.982 = 4.963.
? 3.464 + 923 = ? | 4.387 | 4.287 | 5.387 | 4.477 = Sağlama: 4.387 - 923 = 3.464.
? 3.844 + 2.757 = ? | 6.601 | 6.701 | 7.601 | 6.691 = Sağlama: 6.601 - 2.757 = 3.844.
? 5.311 + 2.374 = ? | 7.685 | 7.675 | 7.695 | 7.775 = Sağlama: 7.685 - 2.374 = 5.311.
? 4.465 + 527 = ? | 4.992 | 5.092 | 4.892 | 4.982 = Sağlama: 4.992 - 527 = 4.465.
? 5.670 + 532 = ? | 6.202 | 6.192 | 6.102 | 7.202 = Sağlama: 6.202 - 532 = 5.670.
? 2.216 + 1.922 = ? | 4.138 | 5.138 | 4.128 | 4.148 = Sağlama: 4.138 - 1.922 = 2.216.
? 5.021 + 1.377 = ? | 6.398 | 6.408 | 7.398 | 6.488 = Sağlama: 6.398 - 1.377 = 5.021.
? 5.304 + 1.091 = ? | 6.395 | 7.395 | 6.295 | 6.485 = Sağlama: 6.395 - 1.091 = 5.304.
? 5.023 + 1.754 = ? | 6.777 | 6.767 | 6.867 | 6.787 = Sağlama: 6.777 - 1.754 = 5.023.
? 3.151 + 234 = ? | 3.385 | 3.475 | 3.395 | 3.285 = Sağlama: 3.385 - 234 = 3.151.
? 2.612 + 2.891 = ? | 5.503 | 5.493 | 5.403 | 5.603 = Sağlama: 5.503 - 2.891 = 2.612.
? 5.131 + 3.218 = ? | 8.349 | 8.449 | 8.439 | 8.359 = Sağlama: 8.349 - 3.218 = 5.131.
? 5.986 + 2.447 = ? | 8.433 | 8.443 | 9.433 | 8.423 = Sağlama: 8.433 - 2.447 = 5.986.
? 5.299 + 1.367 = ? | 6.666 | 6.566 | 7.666 | 6.766 = Sağlama: 6.666 - 1.367 = 5.299.
? 1.028 + 1.165 = ? | 2.193 | 2.093 | 2.283 | 2.183 = Sağlama: 2.193 - 1.165 = 1.028.
## mat-cikarma
? 6.699 - 2.011 = ? | 4.688 | 4.778 | 4.698 | 4.788 = Sağlama: 4.688 + 2.011 = 6.699.
? 7.799 - 2.081 = ? | 5.718 | 5.728 | 5.808 | 5.818 = Sağlama: 5.718 + 2.081 = 7.799.
? 6.416 - 2.036 = ? | 4.380 | 4.280 | 4.470 | 5.380 = Sağlama: 4.380 + 2.036 = 6.416.
? 9.427 - 2.110 = ? | 7.317 | 7.407 | 7.417 | 7.307 = Sağlama: 7.317 + 2.110 = 9.427.
? 3.912 - 1.795 = ? | 2.117 | 2.017 | 3.117 | 2.107 = Sağlama: 2.117 + 1.795 = 3.912.
? 4.490 - 2.093 = ? | 2.397 | 2.387 | 2.487 | 2.297 = Sağlama: 2.397 + 2.093 = 4.490.
? 6.097 - 1.098 = ? | 4.999 | 4.899 | 5.999 | 5.099 = Sağlama: 4.999 + 1.098 = 6.097.
? 7.795 - 1.195 = ? | 6.600 | 6.700 | 6.500 | 6.590 = Sağlama: 6.600 + 1.195 = 7.795.
? 5.634 - 887 = ? | 4.747 | 4.757 | 4.837 | 4.737 = Sağlama: 4.747 + 887 = 5.634.
? 5.318 - 532 = ? | 4.786 | 5.786 | 4.796 | 4.776 = Sağlama: 4.786 + 532 = 5.318.
? 6.802 - 2.914 = ? | 3.888 | 3.988 | 3.788 | 4.888 = Sağlama: 3.888 + 2.914 = 6.802.
? 7.904 - 1.650 = ? | 6.254 | 7.254 | 6.344 | 6.244 = Sağlama: 6.254 + 1.650 = 7.904.
? 8.782 - 2.440 = ? | 6.342 | 6.432 | 6.242 | 6.442 = Sağlama: 6.342 + 2.440 = 8.782.
? 5.238 - 1.537 = ? | 3.701 | 3.601 | 3.791 | 3.801 = Sağlama: 3.701 + 1.537 = 5.238.
? 6.350 - 580 = ? | 5.770 | 5.860 | 5.870 | 6.770 = Sağlama: 5.770 + 580 = 6.350.
? 9.210 - 1.165 = ? | 8.045 | 8.055 | 8.145 | 7.945 = Sağlama: 8.045 + 1.165 = 9.210.
? 3.055 - 1.904 = ? | 1.151 | 1.161 | 1.051 | 2.151 = Sağlama: 1.151 + 1.904 = 3.055.
? 5.730 - 471 = ? | 5.259 | 5.159 | 5.359 | 5.249 = Sağlama: 5.259 + 471 = 5.730.
## mat-carpma
? 137 × 10 = ? | 1.370 | 1.380 | 1.360 | 1.470 = 10 ile çarpınca sayının sağına bir sıfır eklenir.
? 43 × 100 = ? | 4.300 | 4.290 | 5.300 | 4.390 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 129 × 100 = ? | 12.900 | 12.890 | 12.800 | 13.900 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 175 × 48 = ? | 8.400 | 8.410 | 9.400 | 8.390 = 175 × 40 = 7.000, 175 × 8 = 1.400; toplam 8.400.
? 38 × 10 = ? | 380 | 370 | 390 | 360 = 10 ile çarpınca sayının sağına bir sıfır eklenir.
? 58 × 37 = ? | 2.146 | 2.136 | 2.236 | 3.146 = 58 × 30 = 1.740, 58 × 7 = 406; toplam 2.146.
? 331 × 16 = ? | 5.296 | 5.286 | 5.386 | 5.196 = 331 × 10 = 3.310, 331 × 6 = 1.986; toplam 5.296.
? 210 × 10 = ? | 2.100 | 2.110 | 2.090 | 2.200 = 10 ile çarpınca sayının sağına bir sıfır eklenir.
? 230 × 34 = ? | 7.820 | 7.720 | 7.910 | 7.810 = 230 × 30 = 6.900, 230 × 4 = 920; toplam 7.820.
? 93 × 100 = ? | 9.300 | 9.310 | 10.300 | 9.200 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 113 × 100 = ? | 11.300 | 11.400 | 11.200 | 11.290 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 14 × 5 = ? | 70 | 72 | 69 | 80 = 10 × 5 = 50, 4 × 5 = 20; toplam 70.
? 37 × 100 = ? | 3.700 | 3.710 | 3.600 | 4.700 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 53 × 45 = ? | 2.385 | 3.385 | 2.485 | 2.285 = 53 × 40 = 2.120, 53 × 5 = 265; toplam 2.385.
? 64 × 7 = ? | 448 | 449 | 438 | 548 = 60 × 7 = 420, 4 × 7 = 28; toplam 448.
? 77 × 36 = ? | 2.772 | 2.782 | 3.772 | 2.672 = 77 × 30 = 2.310, 77 × 6 = 462; toplam 2.772.
? 76 × 100 = ? | 7.600 | 7.700 | 8.600 | 7.500 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 137 × 100 = ? | 13.700 | 13.710 | 13.800 | 13.690 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
## mat-bolme
? 1.316 ÷ 15 işleminde bölüm kaçtır? | 87 | 89 | 85 | 88 = 15 × 87 + 11 = 1.316.
? 343 ÷ 4 işleminde bölüm kaçtır? | 85 | 87 | 88 | 86 = 4 × 85 + 3 = 343.
? 250 ÷ 13 işleminde kalan kaçtır? | 3 | 4 | 13 | 5 = 13 × 19 + 3 = 250.
? 311 ÷ 18 işleminde bölüm kaçtır? | 17 | 15 | 27 | 20 = 18 × 17 + 5 = 311.
? 61 ÷ 4 işleminde bölüm kaçtır? | 15 | 25 | 18 | 16 = 4 × 15 + 1 = 61.
? 1.242 ÷ 20 işleminde bölüm kaçtır? | 62 | 63 | 65 | 64 = 20 × 62 + 2 = 1.242.
? 1.326 ÷ 20 işleminde kalan kaçtır? | 6 | 7 | 16 | 9 = 20 × 66 + 6 = 1.326.
? 482 ÷ 6 işleminde kalan kaçtır? | 2 | 5 | 1 | 4 = 6 × 80 + 2 = 482.
? 657 ÷ 8 işleminde kalan kaçtır? | 1 | 11 | 2 | 4 = 8 × 82 + 1 = 657.
? 427 ÷ 9 işleminde bölüm kaçtır? | 47 | 48 | 45 | 57 = 9 × 47 + 4 = 427.
? 435 ÷ 6 işleminde bölüm kaçtır? | 72 | 82 | 70 | 74 = 6 × 72 + 3 = 435.
? 298 ÷ 8 işleminde kalan kaçtır? | 2 | 1 | 3 | 12 = 8 × 37 + 2 = 298.
? 1.272 ÷ 23 işleminde kalan kaçtır? | 7 | 8 | 17 | 5 = 23 × 55 + 7 = 1.272.
? 2.064 ÷ 25 işleminde bölüm kaçtır? | 82 | 81 | 83 | 92 = 25 × 82 + 14 = 2.064.
? 687 ÷ 8 işleminde bölüm kaçtır? | 85 | 86 | 88 | 95 = 8 × 85 + 7 = 687.
? 244 ÷ 3 işleminde bölüm kaçtır? | 81 | 84 | 83 | 79 = 3 × 81 + 1 = 244.
? 1.248 ÷ 24 işleminde bölüm kaçtır? | 52 | 51 | 50 | 54 = 24 × 52 + 0 = 1.248.
? 1.292 ÷ 13 işleminde kalan kaçtır? | 5 | 4 | 7 | 6 = 13 × 99 + 5 = 1.292.
## mat-problem
? 6 defter 132 TL ise 10 defter kaç TL'dir? | 220 | 240 | 230 | 200 = Bir defter 22 TL.
? Ece'nin 51 boncuğu var. Ela'nın boncukları ondan 25 fazla. İkisinin toplam kaç boncuğu var? | 127 | 227 | 128 | 147 = Ela'nın 76 boncuğu var.
? 4 kasanın her birinde 49 elma var. 5 elma çürük çıktı. Kaç sağlam elma vardır? | 191 | 201 | 171 | 192 = 4 × 49 = 196.
? 6 defter 126 TL ise 12 defter kaç TL'dir? | 252 | 272 | 352 | 262 = Bir defter 21 TL.
? 4 kasanın her birinde 26 elma var. 6 elma çürük çıktı. Kaç sağlam elma vardır? | 98 | 108 | 101 | 96 = 4 × 26 = 104.
? 6 kasanın her birinde 47 elma var. 6 elma çürük çıktı. Kaç sağlam elma vardır? | 276 | 376 | 296 | 256 = 6 × 47 = 282.
? 3 defter 33 TL ise 8 defter kaç TL'dir? | 88 | 98 | 89 | 90 = Bir defter 11 TL.
? 3 defter 105 TL ise 7 defter kaç TL'dir? | 245 | 345 | 265 | 246 = Bir defter 35 TL.
? 9 kasanın her birinde 22 elma var. 15 elma çürük çıktı. Kaç sağlam elma vardır? | 183 | 163 | 193 | 203 = 9 × 22 = 198.
? Ece'nin 33 boncuğu var. Ela'nın boncukları ondan 5 fazla. İkisinin toplam kaç boncuğu var? | 71 | 74 | 70 | 72 = Ela'nın 38 boncuğu var.
? 2 defter 62 TL ise 11 defter kaç TL'dir? | 341 | 342 | 351 | 331 = Bir defter 31 TL.
? 4 kasanın her birinde 39 elma var. 8 elma çürük çıktı. Kaç sağlam elma vardır? | 148 | 158 | 149 | 248 = 4 × 39 = 156.
? Ece'nin 15 boncuğu var. Ela'nın boncukları ondan 12 fazla. İkisinin toplam kaç boncuğu var? | 42 | 40 | 43 | 41 = Ela'nın 27 boncuğu var.
? 3 defter 63 TL ise 9 defter kaç TL'dir? | 189 | 179 | 190 | 199 = Bir defter 21 TL.
? 2 defter 74 TL ise 7 defter kaç TL'dir? | 259 | 269 | 260 | 279 = Bir defter 37 TL.
? 9 kasanın her birinde 52 elma var. 7 elma çürük çıktı. Kaç sağlam elma vardır? | 461 | 462 | 471 | 451 = 9 × 52 = 468.
? 3 defter 114 TL ise 11 defter kaç TL'dir? | 418 | 428 | 438 | 518 = Bir defter 38 TL.
? 9 kasanın her birinde 32 elma var. 6 elma çürük çıktı. Kaç sağlam elma vardır? | 282 | 382 | 262 | 272 = 9 × 32 = 288.
## mat-kesir
? 4 tam 6/7 kesrini bileşik kesir olarak yaz. | 34/7 | 7/34 | 36/7 | 34/9 = 4 × 7 + 6 = 34.
? [[kesir 2 5]]Boyalı kısmı kesir olarak yaz. | 2/5 | 1/5 | 5/2 | 2/6 = Bütün 5 eş parçaya bölünmüş, 2 parçası boyanmıştır.
? 4 tam 3/6 kesrini bileşik kesir olarak yaz. | 27/6 | 26/6 | 29/6 | 28/6 = 4 × 6 + 3 = 27.
? 2 tam 2/3 kesrini bileşik kesir olarak yaz. | 8/3 | 10/3 | 9/3 | 7/3 = 2 × 3 + 2 = 8.
? 2 tam 1/6 kesrini bileşik kesir olarak yaz. | 13/6 | 15/6 | 12/6 | 14/6 = 2 × 6 + 1 = 13.
? 1 tam 1/3 kesrini bileşik kesir olarak yaz. | 4/3 | 3/4 | 6/3 | 4/4 = 1 × 3 + 1 = 4.
? [[kesir 2 3]]Boyalı kısmı kesir olarak yaz. | 2/3 | 3/3 | 1/3 | 3/2 = Bütün 3 eş parçaya bölünmüş, 2 parçası boyanmıştır.
? 2 tam 2/10 kesrini bileşik kesir olarak yaz. | 22/10 | 24/10 | 22/12 | 23/10 = 2 × 10 + 2 = 22.
? [[kesir 2 4]]Boyalı kısmı kesir olarak yaz. | 2/4 | 2/5 | 2/6 | 3/4 = Bütün 4 eş parçaya bölünmüş, 2 parçası boyanmıştır.
? 4 tam 5/8 kesrini bileşik kesir olarak yaz. | 37/8 | 39/8 | 8/37 | 37/9 = 4 × 8 + 5 = 37.
? [[kesir 3 5]]Boyalı kısmı kesir olarak yaz. | 3/5 | 5/5 | 2/5 | 5/3 = Bütün 5 eş parçaya bölünmüş, 3 parçası boyanmıştır.
? 4 tam 5/10 kesrini bileşik kesir olarak yaz. | 45/10 | 46/10 | 45/11 | 44/10 = 4 × 10 + 5 = 45.
? [[kesir 2 10]]Boyalı kısmı kesir olarak yaz. | 2/10 | 2/11 | 2/12 | 4/10 = Bütün 10 eş parçaya bölünmüş, 2 parçası boyanmıştır.
? [[kesir 2 6]]Boyalı kısmı kesir olarak yaz. | 2/6 | 6/2 | 1/6 | 4/6 = Bütün 6 eş parçaya bölünmüş, 2 parçası boyanmıştır.
? 1 tam 1/7 kesrini bileşik kesir olarak yaz. | 8/7 | 10/7 | 7/7 | 7/8 = 1 × 7 + 1 = 8.
? [[kesir 1 3]]Boyalı kısmı kesir olarak yaz. | 1/3 | 1/5 | 2/3 | 3/3 = Bütün 3 eş parçaya bölünmüş, 1 parçası boyanmıştır.
? 2 tam 6/10 kesrini bileşik kesir olarak yaz. | 26/10 | 27/10 | 28/10 | 26/12 = 2 × 10 + 6 = 26.
? 2 tam 1/10 kesrini bileşik kesir olarak yaz. | 21/10 | 21/12 | 21/11 | 22/10 = 2 × 10 + 1 = 21.
## mat-kesir-islem
? 5/7 - 4/7 = ? (Sadeleştirmeden yaz.) | 1/7 | 1/9 | 3/7 | 1/8 = Paydalar eşit, yalnız paylarla işlem yapılır: 5 - 4 = 1.
? 12 sayısının 3/6 kadarı kaçtır? | 6 | 5 | 4 | 16 = 12 ÷ 6 = 2, 2 × 3 = 6.
? 40 sayısının 2/4 kadarı kaçtır? | 20 | 22 | 19 | 30 = 40 ÷ 4 = 10, 10 × 2 = 20.
? 8/10 + 2/10 = ? (Sadeleştirmeden yaz.) | 10/10 | 10/12 | 10/11 | 11/10 = Paydalar eşit, yalnız paylarla işlem yapılır: 8 + 2 = 10. Bu kesir 1 bütündür.
? 3/5 + 2/5 = ? (Sadeleştirmeden yaz.) | 5/5 | 7/5 | 5/6 | 4/5 = Paydalar eşit, yalnız paylarla işlem yapılır: 3 + 2 = 5. Bu kesir 1 bütündür.
? 77 sayısının 2/7 kadarı kaçtır? | 22 | 21 | 23 | 20 = 77 ÷ 7 = 11, 11 × 2 = 22.
? 88 sayısının 1/8 kadarı kaçtır? | 11 | 14 | 9 | 21 = 88 ÷ 8 = 11, 11 × 1 = 11.
? 4/11 + 1/11 = ? (Sadeleştirmeden yaz.) | 5/11 | 5/13 | 6/11 | 11/5 = Paydalar eşit, yalnız paylarla işlem yapılır: 4 + 1 = 5.
? 20 sayısının 3/5 kadarı kaçtır? | 12 | 22 | 10 | 14 = 20 ÷ 5 = 4, 4 × 3 = 12.
? 24 sayısının 3/6 kadarı kaçtır? | 12 | 14 | 13 | 15 = 24 ÷ 6 = 4, 4 × 3 = 12.
? 33 sayısının 2/3 kadarı kaçtır? | 22 | 21 | 25 | 32 = 33 ÷ 3 = 11, 11 × 2 = 22.
? 2/10 - 1/10 = ? (Sadeleştirmeden yaz.) | 1/10 | 10/1 | 3/10 | 1/12 = Paydalar eşit, yalnız paylarla işlem yapılır: 2 - 1 = 1.
? 10/12 - 8/12 = ? (Sadeleştirmeden yaz.) | 2/12 | 12/2 | 3/12 | 4/12 = Paydalar eşit, yalnız paylarla işlem yapılır: 10 - 8 = 2.
? 108 sayısının 8/9 kadarı kaçtır? | 96 | 95 | 97 | 106 = 108 ÷ 9 = 12, 12 × 8 = 96.
? 72 sayısının 7/8 kadarı kaçtır? | 63 | 64 | 62 | 66 = 72 ÷ 8 = 9, 9 × 7 = 63.
? 6/7 - 4/7 = ? (Sadeleştirmeden yaz.) | 2/7 | 2/8 | 7/2 | 2/9 = Paydalar eşit, yalnız paylarla işlem yapılır: 6 - 4 = 2.
? 3/10 + 1/10 = ? (Sadeleştirmeden yaz.) | 4/10 | 4/12 | 4/11 | 6/10 = Paydalar eşit, yalnız paylarla işlem yapılır: 3 + 1 = 4.
? 8/12 + 3/12 = ? (Sadeleştirmeden yaz.) | 11/12 | 10/12 | 13/12 | 12/11 = Paydalar eşit, yalnız paylarla işlem yapılır: 8 + 3 = 11.
## mat-zaman
? 9 dakika 50 saniye kaç saniyedir? | 590 | 690 | 610 | 570 = 9 × 60 = 540.
? [[saat 11 40]]Sabah saat kaç? | 11.40 | 01.40 | 11.45 | 11.55 = Yelkovan 8 sayısını gösteriyor: 8 × 5 = 40 dakika.
? 5 dakika 11 saniye kaç saniyedir? | 311 | 291 | 301 | 331 = 5 × 60 = 300.
? [[saat 3 45]]Sabah saat kaç? | 03.45 | 04.45 | 03.50 | 04.55 = Yelkovan 9 sayısını gösteriyor: 9 × 5 = 45 dakika.
? [[saat 7 35]]Sabah saat kaç? | 07.35 | 08.35 | 08.45 | 07.40 = Yelkovan 7 sayısını gösteriyor: 7 × 5 = 35 dakika.
? 2 dakika 31 saniye kaç saniyedir? | 151 | 161 | 131 | 141 = 2 × 60 = 120.
? 4 dakika 15 saniye kaç saniyedir? | 255 | 245 | 275 | 355 = 4 × 60 = 240.
? 9 dakika 7 saniye kaç saniyedir? | 547 | 548 | 567 | 647 = 9 × 60 = 540.
? [[saat 8 55]]Sabah saat kaç? | 08.55 | 09.55 | 08.10 | 08.00 = Yelkovan 11 sayısını gösteriyor: 11 × 5 = 55 dakika.
? [[saat 4 25]]Sabah saat kaç? | 04.25 | 05.25 | 04.40 | 05.35 = Yelkovan 5 sayısını gösteriyor: 5 × 5 = 25 dakika.
? 5 dakika 47 saniye kaç saniyedir? | 347 | 337 | 357 | 327 = 5 × 60 = 300.
? 9 saat 16 dakika kaç dakikadır? | 556 | 566 | 576 | 536 = 9 × 60 = 540.
? [[saat 9 30]]Sabah saat kaç? | 09.30 | 09.35 | 10.30 | 10.40 = Yelkovan 6 sayısını gösteriyor: 6 × 5 = 30 dakika.
? [[saat 3 5]]Sabah saat kaç? | 03.05 | 04.15 | 03.10 | 04.05 = Yelkovan 1 sayısını gösteriyor: 1 × 5 = 5 dakika.
? 3 saat 45 dakika kaç dakikadır? | 225 | 235 | 215 | 325 = 3 × 60 = 180.
? 7 saat 23 dakika kaç dakikadır? | 443 | 423 | 453 | 433 = 7 × 60 = 420.
? 4 dakika 42 saniye kaç saniyedir? | 282 | 292 | 272 | 262 = 4 × 60 = 240.
? 9 dakika 16 saniye kaç saniyedir? | 556 | 656 | 566 | 576 = 9 × 60 = 540.
## mat-uzunluk
? 5 m 23 cm kaç cm eder? | 523 | 503 | 524 | 533 = 1 m = 100 cm.
? 9 km 682 m kaç m eder? | 9.682 | 9.772 | 10.682 | 9.582 = 1 km = 1.000 m.
? 5 cm 9 mm kaç mm eder? | 59 | 62 | 58 | 60 = 1 cm = 10 mm.
? 9 cm 7 mm kaç mm eder? | 97 | 99 | 100 | 95 = 1 cm = 10 mm.
? 9 m 68 cm kaç cm eder? | 968 | 988 | 948 | 978 = 1 m = 100 cm.
? 9 cm 1 mm kaç mm eder? | 91 | 90 | 94 | 93 = 1 cm = 10 mm.
? 5 km 468 m kaç m eder? | 5.468 | 6.468 | 5.568 | 5.458 = 1 km = 1.000 m.
? 6 km 219 m kaç m eder? | 6.219 | 6.209 | 7.219 | 6.229 = 1 km = 1.000 m.
? 8 km 262 m kaç m eder? | 8.262 | 8.252 | 8.362 | 9.262 = 1 km = 1.000 m.
? 2 cm 5 mm kaç mm eder? | 25 | 23 | 24 | 27 = 1 cm = 10 mm.
? 3 m 40 cm kaç cm eder? | 340 | 350 | 360 | 440 = 1 m = 100 cm.
? 2 cm 3 mm kaç mm eder? | 23 | 33 | 22 | 26 = 1 cm = 10 mm.
? 4 m 50 cm kaç cm eder? | 450 | 430 | 451 | 550 = 1 m = 100 cm.
? 6 cm 2 mm kaç mm eder? | 62 | 61 | 72 | 64 = 1 cm = 10 mm.
? 6 km 566 m kaç m eder? | 6.566 | 6.466 | 6.556 | 6.656 = 1 km = 1.000 m.
? 4 m 28 cm kaç cm eder? | 428 | 438 | 408 | 448 = 1 m = 100 cm.
? 6 km 840 m kaç m eder? | 6.840 | 7.840 | 6.850 | 6.930 = 1 km = 1.000 m.
? 6 km 890 m kaç m eder? | 6.890 | 6.990 | 6.790 | 6.880 = 1 km = 1.000 m.
## mat-cevre
? Bir kenarı 14 cm olan karenin çevresi kaç cm'dir? | 56 | 66 | 59 | 55 = 4 × 14.
? [[dik 13 2]]Çevresi kaç cm'dir? | 30 | 32 | 40 | 33 = 2 × (13 + 2).
? Bir kenarı 7 cm olan karenin çevresi kaç cm'dir? | 28 | 38 | 26 | 30 = 4 × 7.
? Bir kenarı 19 cm olan karenin çevresi kaç cm'dir? | 76 | 75 | 77 | 78 = 4 × 19.
? [[dik 16 2]]Çevresi kaç cm'dir? | 36 | 37 | 46 | 39 = 2 × (16 + 2).
? [[dik 17 4]]Çevresi kaç cm'dir? | 42 | 52 | 41 | 43 = 2 × (17 + 4).
? [[dik 14 2]]Çevresi kaç cm'dir? | 32 | 33 | 30 | 34 = 2 × (14 + 2).
? [[dik 13 11]]Çevresi kaç cm'dir? | 48 | 46 | 51 | 58 = 2 × (13 + 11).
? Bir kenarı 8 cm olan karenin çevresi kaç cm'dir? | 32 | 33 | 30 | 31 = 4 × 8.
? [[dik 18 4]]Çevresi kaç cm'dir? | 44 | 43 | 45 | 54 = 2 × (18 + 4).
? [[dik 16 11]]Çevresi kaç cm'dir? | 54 | 55 | 64 | 56 = 2 × (16 + 11).
? [[dik 17 15]]Çevresi kaç cm'dir? | 64 | 65 | 67 | 66 = 2 × (17 + 15).
? Bir kenarı 6 cm olan karenin çevresi kaç cm'dir? | 24 | 25 | 26 | 22 = 4 × 6.
? [[dik 14 7]]Çevresi kaç cm'dir? | 42 | 52 | 44 | 45 = 2 × (14 + 7).
? [[dik 18 9]]Çevresi kaç cm'dir? | 54 | 53 | 52 | 56 = 2 × (18 + 9).
? [[dik 9 2]]Çevresi kaç cm'dir? | 22 | 25 | 32 | 20 = 2 × (9 + 2).
? Bir kenarı 17 cm olan karenin çevresi kaç cm'dir? | 68 | 67 | 70 | 78 = 4 × 17.
? [[dik 12 8]]Çevresi kaç cm'dir? | 40 | 43 | 41 | 50 = 2 × (12 + 8).
## mat-alan
? [[alan 5 6]]Alanı kaç birim karedir? | 30 | 28 | 29 | 33 = 5 × 6.
? [[alan 9 2]]Alanı kaç birim karedir? | 18 | 11 | 22 | 16 = 9 × 2.
? [[alan 4 2]]Alanı kaç birim karedir? | 8 | 6 | 11 | 9 = 4 × 2.
? [[alan 6 4]]Alanı kaç birim karedir? | 24 | 27 | 22 | 34 = 6 × 4.
? [[alan 3 5]]Alanı kaç birim karedir? | 15 | 25 | 18 | 17 = 3 × 5.
? [[alan 9 3]]Alanı kaç birim karedir? | 27 | 37 | 26 | 30 = 9 × 3.
? [[alan 6 6]]Alanı kaç birim karedir? | 36 | 46 | 39 | 37 = 6 × 6.
? [[alan 5 3]]Alanı kaç birim karedir? | 15 | 16 | 18 | 13 = 5 × 3.
? [[alan 8 3]]Alanı kaç birim karedir? | 24 | 25 | 26 | 27 = 8 × 3.
? [[alan 7 3]]Alanı kaç birim karedir? | 21 | 31 | 22 | 20 = 7 × 3.
? [[alan 7 2]]Alanı kaç birim karedir? | 14 | 12 | 13 | 24 = 7 × 2.
? [[alan 7 6]]Alanı kaç birim karedir? | 42 | 44 | 52 | 41 = 7 × 6.
? [[alan 3 4]]Alanı kaç birim karedir? | 12 | 10 | 15 | 13 = 3 × 4.
? [[alan 8 6]]Alanı kaç birim karedir? | 48 | 47 | 46 | 58 = 8 × 6.
? [[alan 5 2]]Alanı kaç birim karedir? | 10 | 20 | 13 | 12 = 5 × 2.
? [[alan 4 5]]Alanı kaç birim karedir? | 20 | 30 | 21 | 22 = 4 × 5.
? [[alan 9 6]]Alanı kaç birim karedir? | 54 | 55 | 56 | 53 = 9 × 6.
? [[alan 7 4]]Alanı kaç birim karedir? | 28 | 29 | 30 | 27 = 7 × 4.
## mat-tartma
? 7 g 50 mg kaç mg eder? | 7.050 | 7.040 | 7.150 | 8.050 = 1 g = 1.000 mg.
? 8 ton 600 kg kaç kg eder? | 8.600 | 8.700 | 8.610 | 8.590 = 1 ton = 1.000 kg.
? 9 ton 300 kg kaç kg eder? | 9.300 | 9.400 | 9.200 | 9.390 = 1 ton = 1.000 kg.
? 2 kg 50 g kaç g eder? | 2.050 | 2.140 | 1.950 | 2.040 = 1 kg = 1.000 g.
? 2 g 750 mg kaç mg eder? | 2.750 | 2.850 | 2.740 | 3.750 = 1 g = 1.000 mg.
? 9 ton 600 kg kaç kg eder? | 9.600 | 9.690 | 9.590 | 9.610 = 1 ton = 1.000 kg.
? 1 ton 150 kg kaç kg eder? | 1.150 | 1.240 | 1.050 | 1.140 = 1 ton = 1.000 kg.
? 2 kg 150 g kaç g eder? | 2.150 | 2.240 | 2.140 | 2.050 = 1 kg = 1.000 g.
? 4 ton 350 kg kaç kg eder? | 4.350 | 4.340 | 5.350 | 4.360 = 1 ton = 1.000 kg.
? 3 g 650 mg kaç mg eder? | 3.650 | 3.750 | 3.660 | 3.550 = 1 g = 1.000 mg.
? 2 ton 100 kg kaç kg eder? | 2.100 | 2.110 | 2.090 | 2.000 = 1 ton = 1.000 kg.
? 5 kg 100 g kaç g eder? | 5.100 | 5.000 | 5.090 | 5.110 = 1 kg = 1.000 g.
? 3 g 850 mg kaç mg eder? | 3.850 | 3.950 | 3.940 | 3.750 = 1 g = 1.000 mg.
? 1 kg 850 g kaç g eder? | 1.850 | 1.940 | 1.750 | 1.840 = 1 kg = 1.000 g.
? 4 ton 250 kg kaç kg eder? | 4.250 | 4.350 | 5.250 | 4.240 = 1 ton = 1.000 kg.
? 8 g 950 mg kaç mg eder? | 8.950 | 9.040 | 8.960 | 8.940 = 1 g = 1.000 mg.
? 6 g 900 mg kaç mg eder? | 6.900 | 6.890 | 6.990 | 6.910 = 1 g = 1.000 mg.
? 8 g 750 mg kaç mg eder? | 8.750 | 9.750 | 8.650 | 8.740 = 1 g = 1.000 mg.
## mat-sivi
? 1 L suyla 250 mL'lik kaç bardak dolar? | 4 | 7 | 6 | 14 = 1.000 ÷ 250.
? 6 L 300 mL kaç mL eder? | 6.300 | 6.290 | 6.200 | 6.390 = 1 L = 1.000 mL.
? 2 L 550 mL kaç mL eder? | 2.550 | 2.540 | 2.650 | 3.550 = 1 L = 1.000 mL.
? 7 L 900 mL kaç mL eder? | 7.900 | 7.910 | 7.990 | 8.900 = 1 L = 1.000 mL.
? 3 L suyla 250 mL'lik kaç bardak dolar? | 12 | 14 | 15 | 13 = 3.000 ÷ 250.
? 2 L suyla 100 mL'lik kaç bardak dolar? | 20 | 18 | 23 | 19 = 2.000 ÷ 100.
? 6 L 50 mL kaç mL eder? | 6.050 | 6.140 | 7.050 | 5.950 = 1 L = 1.000 mL.
? 2 L 950 mL kaç mL eder? | 2.950 | 2.960 | 3.950 | 3.050 = 1 L = 1.000 mL.
? 6 L 100 mL kaç mL eder? | 6.100 | 6.200 | 6.000 | 6.110 = 1 L = 1.000 mL.
? 9 L 100 mL kaç mL eder? | 9.100 | 9.000 | 9.090 | 9.200 = 1 L = 1.000 mL.
? 3 L suyla 200 mL'lik kaç bardak dolar? | 15 | 14 | 17 | 16 = 3.000 ÷ 200.
? 1 L suyla 500 mL'lik kaç bardak dolar? | 2 | 4 | 3 | 5 = 1.000 ÷ 500.
? 6 L 500 mL kaç mL eder? | 6.500 | 6.490 | 6.600 | 7.500 = 1 L = 1.000 mL.
? 3 L suyla 500 mL'lik kaç bardak dolar? | 6 | 5 | 4 | 8 = 3.000 ÷ 500.
? 2 L suyla 125 mL'lik kaç bardak dolar? | 16 | 19 | 14 | 15 = 2.000 ÷ 125.
? 6 L 900 mL kaç mL eder? | 6.900 | 7.900 | 6.890 | 6.910 = 1 L = 1.000 mL.
? 4 L suyla 250 mL'lik kaç bardak dolar? | 16 | 15 | 19 | 14 = 4.000 ÷ 250.
? 4 L suyla 100 mL'lik kaç bardak dolar? | 40 | 42 | 41 | 43 = 4.000 ÷ 100.
## mat-sekil
? Kenarları 7 cm, 7 cm, 7 cm olan üçgen kenarlarına göre hangi türdür? | eşkenar | ikizkenar | çeşitkenar = Üç kenarının uzunluğu da eşittir.
? Kenarları 9 cm, 9 cm, 9 cm olan üçgen kenarlarına göre hangi türdür? | eşkenar | ikizkenar | çeşitkenar = Üç kenarının uzunluğu da eşittir.
? Kenarları 11 cm, 11 cm, 13 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 11 cm.
? Kenarları 6 cm, 6 cm, 9 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 6 cm.
? Kenarları 9 cm, 11 cm, 12 cm olan üçgen kenarlarına göre hangi türdür? | çeşitkenar | eşkenar | ikizkenar = Üç kenarının uzunluğu da birbirinden farklıdır.
? Kenarları 9 cm, 10 cm, 11 cm olan üçgen kenarlarına göre hangi türdür? | çeşitkenar | eşkenar | ikizkenar = Üç kenarının uzunluğu da birbirinden farklıdır.
? Kenarları 6 cm, 6 cm, 6 cm olan üçgen kenarlarına göre hangi türdür? | eşkenar | ikizkenar | çeşitkenar = Üç kenarının uzunluğu da eşittir.
? Kenarları 12 cm, 12 cm, 13 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 12 cm.
? Kenarları 4 cm, 5 cm, 6 cm olan üçgen kenarlarına göre hangi türdür? | çeşitkenar | eşkenar | ikizkenar = Üç kenarının uzunluğu da birbirinden farklıdır.
? Kenarları 4 cm, 6 cm, 7 cm olan üçgen kenarlarına göre hangi türdür? | çeşitkenar | eşkenar | ikizkenar = Üç kenarının uzunluğu da birbirinden farklıdır.
? Kenarları 11 cm, 13 cm, 14 cm olan üçgen kenarlarına göre hangi türdür? | çeşitkenar | eşkenar | ikizkenar = Üç kenarının uzunluğu da birbirinden farklıdır.
? Kenarları 5 cm, 5 cm, 8 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 5 cm.
? Kenarları 5 cm, 7 cm, 8 cm olan üçgen kenarlarına göre hangi türdür? | çeşitkenar | eşkenar | ikizkenar = Üç kenarının uzunluğu da birbirinden farklıdır.
? Kenarları 4 cm, 4 cm, 4 cm olan üçgen kenarlarına göre hangi türdür? | eşkenar | ikizkenar | çeşitkenar = Üç kenarının uzunluğu da eşittir.
? Kenarları 11 cm, 11 cm, 14 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 11 cm.
? Kenarları 4 cm, 4 cm, 5 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 4 cm.
? Kenarları 10 cm, 10 cm, 10 cm olan üçgen kenarlarına göre hangi türdür? | eşkenar | ikizkenar | çeşitkenar = Üç kenarının uzunluğu da eşittir.
? Kenarları 4 cm, 4 cm, 7 cm olan üçgen kenarlarına göre hangi türdür? | ikizkenar | eşkenar | çeşitkenar = İki kenarı eşittir: ikisi de 4 cm.
## mat-aci
? [[aci 30]]30 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 30 derece 90 dereceden küçüktür.
? [[aci 90]]90 derecelik bu açının türü nedir? | dik açı | dar açı | geniş açı | doğru açı = 90 derecelik açı dik açıdır, defterin köşesi gibi.
? [[aci 180]]180 derecelik bu açının türü nedir? | doğru açı | dar açı | dik açı | geniş açı = Açının kolları düz bir çizgi oluşturur.
? [[aci 170]]170 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 170 derece, 90 ile 180 derece arasındadır.
? [[aci 40]]40 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 40 derece 90 dereceden küçüktür.
? [[aci 140]]140 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 140 derece, 90 ile 180 derece arasındadır.
? [[aci 60]]60 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 60 derece 90 dereceden küçüktür.
? [[aci 75]]75 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 75 derece 90 dereceden küçüktür.
? [[aci 160]]160 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 160 derece, 90 ile 180 derece arasındadır.
? [[aci 20]]20 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 20 derece 90 dereceden küçüktür.
? [[aci 120]]120 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 120 derece, 90 ile 180 derece arasındadır.
? [[aci 25]]25 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 25 derece 90 dereceden küçüktür.
? [[aci 80]]80 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 80 derece 90 dereceden küçüktür.
? [[aci 150]]150 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 150 derece, 90 ile 180 derece arasındadır.
? [[aci 110]]110 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 110 derece, 90 ile 180 derece arasındadır.
? [[aci 15]]15 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 15 derece 90 dereceden küçüktür.
? [[aci 55]]55 derecelik bu açının türü nedir? | dar açı | dik açı | geniş açı | doğru açı = 55 derece 90 dereceden küçüktür.
? [[aci 100]]100 derecelik bu açının türü nedir? | geniş açı | dar açı | dik açı | doğru açı = 100 derece, 90 ile 180 derece arasındadır.
## mat-veri
? [[grafik 3 6 3 2]]üzüm ile muz seçenlerin sayısı arasındaki fark kaçtır? | 3 | 1 | 5 | 6 = Üzüm 3, muz 6: 6 - 3 = 3.
? [[grafik 3 10 9 2]]Toplam kaç kişi seçim yapmıştır? | 24 | 25 | 27 | 23 = 3 + 10 + 9 + 2 = 24.
? [[grafik 3 2 7 2]]Toplam kaç kişi seçim yapmıştır? | 14 | 15 | 24 | 13 = 3 + 2 + 7 + 2 = 14.
? [[grafik 5 2 10 2]]elma ile muz seçenlerin sayısı arasındaki fark kaçtır? | 3 | 2 | 13 | 6 = Elma 5, muz 2: 5 - 2 = 3.
? [[grafik 10 9 8 6]]muz ile kiraz seçenlerin sayısı arasındaki fark kaçtır? | 3 | 4 | 13 | 6 = Muz 9, kiraz 6: 9 - 6 = 3.
? [[grafik 7 2 3 6]]elma ile muz seçenlerin sayısı arasındaki fark kaçtır? | 5 | 7 | 15 | 8 = Elma 7, muz 2: 7 - 2 = 5.
? [[grafik 5 6 3 6]]Toplam kaç kişi seçim yapmıştır? | 20 | 21 | 19 | 23 = 5 + 6 + 3 + 6 = 20.
? [[grafik 3 9 2 9]]Toplam kaç kişi seçim yapmıştır? | 23 | 22 | 26 | 25 = 3 + 9 + 2 + 9 = 23.
? [[grafik 4 9 4 8]]elma ile kiraz seçenlerin sayısı arasındaki fark kaçtır? | 4 | 3 | 14 | 7 = Elma 4, kiraz 8: 8 - 4 = 4.
? [[grafik 10 6 10 9]]elma ile muz seçenlerin sayısı arasındaki fark kaçtır? | 4 | 6 | 14 | 7 = Elma 10, muz 6: 10 - 6 = 4.
? [[grafik 10 9 8 2]]Toplam kaç kişi seçim yapmıştır? | 29 | 32 | 39 | 30 = 10 + 9 + 8 + 2 = 29.
? [[grafik 5 4 10 10]]Toplam kaç kişi seçim yapmıştır? | 29 | 28 | 32 | 30 = 5 + 4 + 10 + 10 = 29.
? [[grafik 10 8 8 4]]kiraz ile elma seçenlerin sayısı arasındaki fark kaçtır? | 6 | 5 | 7 | 9 = Kiraz 4, elma 10: 10 - 4 = 6.
? [[grafik 6 3 6 6]]üzüm ile kiraz seçenlerin sayısı arasındaki fark kaçtır? | 0 | 10 | 2 | 1 = Üzüm 6, kiraz 6: 6 - 6 = 0.
? [[grafik 8 4 7 5]]üzüm ile elma seçenlerin sayısı arasındaki fark kaçtır? | 1 | 4 | 11 | 2 = Üzüm 7, elma 8: 8 - 7 = 1.
? [[grafik 7 5 2 5]]üzüm ile muz seçenlerin sayısı arasındaki fark kaçtır? | 3 | 2 | 1 | 6 = Üzüm 2, muz 5: 5 - 2 = 3.
? [[grafik 3 3 8 6]]Toplam kaç kişi seçim yapmıştır? | 20 | 22 | 21 | 19 = 3 + 3 + 8 + 6 = 20.
? [[grafik 5 3 9 2]]kiraz ile elma seçenlerin sayısı arasındaki fark kaçtır? | 3 | 6 | 13 | 5 = Kiraz 2, elma 5: 5 - 2 = 3.
`),ek(`
## fen-kayac
r akis | Kayaçlar ufalanır | mountain:kaya; rock:taş; hole:çakıl ve kum; seedling:toprak
r akis | Fosil nasıl oluşur? | fish:canlı ölür; brown-square:çamurla örtülür; hourglass-done:milyonlarca yıl geçer; spiral-shell:fosil olur
? Toprak nasıl oluşur? | Kayaçların ufalanması ve canlı kalıntılarının karışmasıyla | Bir gecede yağmurla | Buzun erimesiyle | Fabrikada = Rüzgâr, su ve sıcaklık kayaçları ufalar; çürüyen bitki ve hayvan kalıntıları karışır.
? Kalem ucu ve pillerde kullanılan maden hangisidir? | grafit | altın | mermer | tuz = Grafit yumuşaktır, kâğıda sürtününce iz bırakır.
? Fosil en çok nerede bulunur? | kayaç katmanlarının arasında | bulutlarda | ağaç dallarında | nehrin yüzeyinde = Üst üste biriken katmanlar canlı kalıntısını örtüp korur.
? Dağda deniz kabuğu fosili bulunması neyi gösterir? | Orası geçmişte denizle kaplıydı. | Dağa balık götürüldü. | Fosil yenidir. | Deniz dağdan yüksektir. = Deniz canlısı denizde yaşar; demek ki orası eskiden denizin altındaydı.
? Türkiye hangi madende dünyanın en zengin ülkelerindendir? | bor | elmas | petrol | platin = Dünyadaki bor kaynaklarının büyük bölümü Türkiye'dedir.
## fen-dunya
r yan | İki hareket | globe-showing-europe-africa:Dönme: 24 saat, gece ve gündüz; sun-with-face:Dolanma: 365 gün 6 saat, 1 yıl
? Dünya 2 yılda Güneş'in etrafında kaç kez dolanır? | 2 | 24 | 365 | 1 = Bir dolanma 1 yıl sürer; 2 yılda 2 kez dolanır.
? Türkiye'de sabahken daha doğudaki Japonya'da saat nasıldır? | daha ileridir | daha geridir | aynıdır | saat yoktur = Dünya batıdan doğuya döner; doğudaki ülkeler Güneş'i daha önce görür.
? Dünya'nın içinden geçtiği düşünülen hayalî çizgiye ne denir? | eksen | ekvator | kutup | yörünge = Dünya bu çizginin etrafında döner.
? Dünya'nın Güneş etrafında izlediği yola ne denir? | yörünge | eksen | gölge | ufuk = Dünya yörüngesindeki bir turu 1 yılda tamamlar.
? 4 yılda bir şubat ayının 29 gün olmasının nedeni nedir? | her yıl artan 6 saatler | Ay'ın büyümesi | kışın uzaması | gecelerin kısalması = 4 × 6 = 24 saat, yani bir gün eder.
## fen-besin
r yan | Besin içerikleri | bread:karbonhidrat; egg:protein; olive:yağ; tangerine:vitamin; droplet:su ve mineral
? Yaralanan birinin dokularını onarmak için hangi içerik önemlidir? | protein | yağ | şeker | su = Protein yeni dokuların yapılmasını sağlar, yapıcı onarıcıdır.
? Hangi besin grubu karbonhidrat bakımından zengindir? | ekmek, pilav, patates | et, balık, yumurta | zeytinyağı, ceviz | salatalık, marul = Karbonhidratlar vücudumuza enerji verir.
? Kuru fasulye ve mercimek hangi içerik bakımından zengindir? | protein | vitamin | yağ | tuz = Baklagiller etten sonra en iyi protein kaynaklarındandır.
? Kış aylarında portakal ve mandalina yemek neyi sağlar? | C vitamini almamızı | yağ almamızı | uykumuzu kaçırmayı | kilo almamızı = C vitamini vücudun hastalıklara karşı direncini artırır.
? Vücudumuzdaki atıkların atılmasına en çok ne yardım eder? | su | şeker | ekmek | tereyağı = Atıklar suyla birlikte idrar ve terle dışarı atılır.
## fen-beslenme
r yan | Sağlıklı tabak | broccoli:sebze ve meyve; rice-ball:tahıl; fish:et, balık, baklagil; glass-of-milk:süt ürünleri
r yan | Uzak dur | cigarette:akciğere zarar; doughnut:fazla şeker; french-fries:fazla yağ
? Konserve kutusu şişmişse ne yapılır? | yenmez, atılır | hemen yenir | kaynatılıp içilir | arkadaşa verilir = Şişkinlik, içinde zararlı mikropların ürediğini gösterir.
? Günde kaç kez ana öğün yemek önerilir? | 3 | 1 | 6 | 10 = Kahvaltı, öğle ve akşam yemeği ana öğünlerdir.
? Alkol en çok hangi organa zarar verir? | karaciğer | kulak | saç | tırnak = Karaciğer vücuttaki zararlı maddeleri temizler; alkol onu yorar.
? Sigara içilen odada oturan kişiye ne ad verilir? | pasif içici | sporcu | bilinçli tüketici | aşçı = Kendisi içmese de dumanı solur ve zarar görür.
? Eti uzun süre saklamak için hangisi uygundur? | dondurmak | güneşte bekletmek | ıslatmak | masada bırakmak = Dondurucunun soğuğunda mikroplar çoğalamaz.
## fen-kuvvet
r yan | Kuvvet ne yapar? | soccer-ball:hareket ettirir; stop-sign:durdurur; ping-pong:yön değiştirir; sponge:şekil değiştirir
? Bisiklette frene basmak ne yapar? | yavaşlatır | hızlandırır | yükseltir | boyar = Fren, tekerleğe sürtünerek harekete karşı kuvvet uygular.
? Hangisi itme örneğidir? | bebek arabasını sürmek | ip çekmek | çekmeceyi açmak | balık oltasını sarmak = Araba bizden uzağa gidiyorsa itme kuvveti uyguluyoruz demektir.
? Hareket eden topa aynı yönde vurulursa ne olur? | hızlanır | durur | küçülür | erir = Hareketle aynı yöndeki kuvvet cismi hızlandırır.
? Hangisi kuvvet uygulanınca kalıcı şekil değiştirir? | oyun hamuru | yay | sünger | paket lastiği = Hamur esnek değildir, bırakınca eski hâline dönmez.
? Tenis raketi topa çarpınca topta ne değişir? | hızı ve yönü | rengi | kütlesi | adı = Raketin kuvveti topu geri gönderir ve hızını değiştirir.
## fen-miknatis
r yan | Mıknatıs çeker | paperclip:ataş; nut-and-bolt:demir vida; key:demir anahtar
r yan | Mıknatıs çekmez | wood:tahta; page-facing-up:kâğıt; jar:cam
? Bir mıknatıs ortadan kırılırsa ne olur? | her parçanın yine iki kutbu olur | mıknatıslığı biter | tek kutuplu olur | plastik olur = Tek kutuplu mıknatıs olmaz; her parçada N ve S bulunur.
? Mıknatısın çekim gücü en çok nerededir? | uçlarında (kutuplarda) | tam ortasında | her yerde eşit | gölgesinde = Ataşlar en çok uçlara yapışır, ortada çekim azdır.
? Hurdalıkta demir parçaları kaldıran vinçte ne bulunur? | güçlü mıknatıs | sünger | cam | ip = Mıknatıs demiri çeker, böylece ağır parçalar kolayca taşınır.
? S kutbuna yaklaştırılan N kutbu ne yapar? | çeker | iter | hiçbir şey yapmaz | kırılır = N ile S zıt kutuplardır, zıt kutuplar birbirini çeker.
? Kâğıdın altındaki mıknatıs üstteki ataşı hareket ettirir. Bu neyi gösterir? | Mıknatıs temas etmeden de etkiler. | Kâğıt mıknatıstır. | Ataş canlıdır. | Kâğıt demirdir. = Araya kâğıt girse de çekim gücü ataşa ulaşır.
## fen-madde-ozellik
r yan | Maddelerin özellikleri | rock:sert; teddy-bear:yumuşak; wine-glass:kırılgan; balloon:esnek
r yan | Yüzer mi, batar mı? | wood:tahta yüzer; duck:plastik ördek yüzer; coin:para batar; rock:taş batar
? Hangisi suyu çekmez? | naylon | havlu | peçete | pamuk = Naylon suyu içine almaz; bu yüzden şemsiye ve yağmurluk yapılır.
? Pencere camının görmemizi sağlayan özelliği nedir? | saydam olması | sert olması | soğuk olması | ağır olması = Saydam maddeler ışığı geçirir, arkasındakiler görünür.
? Hangi madde kırılgandır? | porselen tabak | lastik | kumaş | sünger = Porselen sert ama kırılgandır, düşünce parçalanır.
? Yağmurluk için hangi özellik aranır? | suyu çekmemesi | suyu emmesi | kırılgan olması | mıknatısla çekilmesi = Su geçirmeyen kumaş bizi kuru tutar.
? Can simidi neden suda işe yarar? | suda yüzdüğü için | battığı için | suyu emdiği için | ağır olduğu için = İçi hava dolu ya da hafif olduğu için batmaz, insanı da taşır.
## fen-kutle
r yan | Ölçme araçları | balance-scale:kütle: terazi; test-tube:sıvı hacmi: dereceli kap; thermometer:sıcaklık: termometre
? Kolide 24 kg elma var, boş koli 1 kg. Dolu koli kaç kg'dır? | 25 | 23 | 24 | 26 = 24 + 1 = 25 kg.
? Kütlenin birimi hangisidir? | gram | metre | litre | saat = Gram ve kilogram kütle birimidir; metre uzunluk, litre sıvı ölçer.
? Eşit kollu terazide kefeler dengedeyse ne söylenir? | iki kefedeki kütleler eşittir | biri daha ağırdır | terazi bozuktur | kefeler boştur = Bir kefe ağır olsaydı aşağı inerdi.
? Hangisinin hacmi en büyüktür? | kova dolusu su | bir çay kaşığı su | bir bardak su | bir damla su = Hacim kaplanan yerdir; en çok yeri kova dolusu su kaplar.
? Balon şişince kütlesi neden biraz artar? | içine hava girdiği için | rengi açıldığı için | ses çıkardığı için | ışık aldığı için = Hava da maddedir ve kütlesi vardır.
## fen-hal
r akis | Suyun üç hâli | ice:katı: buz; droplet:sıvı: su; dashing-away:gaz: su buharı
r akis | Isı alınca | snowman:kardan adam; sun:Güneş ısıtır; sweat-droplets:eriyip su olur
? Sabah çimenlerdeki su birikintisi öğlene kadar kayboldu. Hangi olay gerçekleşti? | buharlaşma | donma | erime | yanma = Su, Güneş'in ısısıyla gaz hâline geçti.
? Mumun ısınınca akmasına ne denir? | erime | donma | buharlaşma | soğuma = Mum ısı alınca katıdan sıvıya geçer.
? Sıcak çay odada bekleyince neden soğur? | çevreye ısı verdiği için | ısı aldığı için | içine hava girdiği için | rengi değiştiği için = Isı, sıcak maddeden soğuk olan çevreye geçer.
? Hangisinin belirli bir şekli vardır? | anahtar | süt | hava | su buharı = Anahtar katıdır; sıvı ve gazlar bulunduğu kabın şeklini alır.
? Parfüm kokusunun odaya yayılması hangi hâlin özelliğidir? | gaz | katı | sıvı | hiçbiri = Gaz tanecikleri serbestçe dolaşır ve her yere yayılır.
## fen-karisim
r yan | Ayırma yöntemleri | spaghetti:süzme: makarna ve su; bread:eleme: un ve kepek; magnet:mıknatıs: demir ve kum
r yan | Karışımlar | green-salad:salata; pot-of-food:çorba; cup-with-straw:limonata
? Hava saf madde midir? | Hayır, gazların karışımıdır. | Evet, saf maddedir. | Hayır, katıdır. | Evet, sıvıdır. = Havada azot, oksijen ve başka gazlar birlikte bulunur.
? Nohut ile pirinç hangi yöntemle kolayca ayrılır? | eleme | mıknatıs | dondurma | buharlaştırma = Tane boyutları farklıdır; pirinç elekten geçer, nohut kalır.
? Tuzlu suyun suyu buharlaşınca kapta ne kalır? | tuz | şeker | kum | hiçbir şey = Su buharlaşıp uçar, tuz buharlaşmaz.
? Demir tozu, kum ve su karışımında önce mıknatıs ne ayırır? | demir tozunu | kumu | suyu | hepsini = Mıknatıs demiri çeker, kum ile su kapta kalır.
? Çöpleri ayrı toplamanın ekonomiye katkısı nedir? | ham madde tasarrufu | daha çok harcama | daha çok çöp | hiçbiri = Atıklar yeniden işlenince daha az yeni ham madde gerekir.
## fen-isik
r akis | Aydınlatmanın yolculuğu | fire:ateş; candle:mum; diya-lamp:kandil; light-bulb:ampul; flashlight:LED fener
? Hangisi doğal ışık kaynağıdır? | Güneş | mum | ampul | el feneri = Güneş ışığını kendisi üretir; insan yapımı değildir.
? Işığın yere yönelmesi için sokak lambasının neresi kapalı olmalıdır? | üstü | altı | direği | hiçbir yeri = Üstü kapalı lamba ışığı gökyüzüne kaçırmaz.
? Gündüz ders çalışırken en uygun aydınlatma hangisidir? | gün ışığı | renkli disko ışığı | mum | televizyon ışığı = Gün ışığı göze uygundur ve elektrik harcatmaz.
? Işık kirliliğinin zararı hangisidir? | Göçmen kuşlar yolunu şaşırır. | Yıldızlar daha iyi görünür. | Elektrik artar, para kazanılır. | Uyku kalitesi yükselir. = Geceleri yıldızlara göre yön bulan kuşlar parlak ışıklarla şaşırır.
? Aydınlatma teknolojisi gelişince ne değişti? | Gece de çalışmak kolaylaştı. | Güneş söndü. | Geceler kısaldı. | Kitaplar azaldı. = Elektrikli lambalardan önce karanlıkta iş yapmak çok zordu.
## fen-ses
r yan | Ses teknolojileri | studio-microphone:mikrofon; megaphone:megafon; ear-with-hearing-aid:işitme cihazı; headphone:kulaklık
r yan | Ses kirliliği | construction:inşaat; automobile:korna; loudspeaker:yüksek müzik
? Hastane çevresinde niçin korna çalınmaz? | hastalar rahatsız olmasın diye | korna bozulduğu için | yol dar olduğu için | gece olduğu için = Hastaların iyileşmek için sessizliğe ve dinlenmeye ihtiyacı vardır.
? Kulaklık sesini nasıl ayarlamalıyız? | orta düzeyde | en yüksekte | hep açık bırakarak | uykuda da yüksek = Uzun süre yüksek ses dinlemek işitme kaybına yol açabilir.
? Pencerelerde çift cam kullanmak neyi azaltır? | gürültüyü | ışığı | suyu | rengi = İki cam arasındaki boşluk sesin geçmesini azaltır.
? Hangisi ses kaydeder? | telefon uygulaması | megafon | stetoskop | zil = Telefondaki ses kayıt uygulaması sesi saklar, sonra dinletir.
? Yol kenarına ağaç dikmenin sesle ilgili yararı nedir? | gürültüyü azaltması | sesi artırması | korna çalması | yankı yapması = Ağaçların dal ve yaprakları sesin bir bölümünü tutar.
## fen-cevre
r yan | Doğru kutu | newspaper:kâğıt; wine-glass:cam; canned-food:metal; lotion-bottle:plastik; battery:atık pil
r akis | Üç adım | down-arrow:Azalt; repeat-button:Yeniden kullan; recycling-symbol:Geri dönüştür
? A sınıfı enerji etiketi neyi anlatır? | az enerji harcadığını | çok enerji harcadığını | eski olduğunu | pahalı olduğunu = Etikette A en verimli sınıfı gösterir.
? Hangi davranış elektrik tasarrufudur? | gün ışığından yararlanmak | televizyonu açık bırakmak | buzdolabını açık tutmak | boş odayı aydınlatmak = Gündüz perdeyi açmak lamba yakmaya gerek bırakmaz.
? Bayat ekmeği nasıl değerlendirebiliriz? | köfte veya tatlı yaparak | çöpe atarak | yola bırakarak | ıslatıp bekleterek = Böylece ekmek çöpe gitmez, israf önlenir.
? Kâğıdı geri dönüştürmek en çok neyi korur? | ormanları | denizaltıları | bulutları | taşları = Kâğıt ağaçtan yapılır; geri dönüşünce daha az ağaç kesilir.
? Alışverişe bez çanta götürmek neyi azaltır? | plastik poşet atığını | sebze yemeyi | yürüyüşü | parayı = Bez çanta defalarca kullanılır, plastik poşet ise doğada çok uzun kalır.
## fen-elektrik
r yan | Devre elemanları | battery:pil: enerji verir; light-bulb:ampul: ışık verir; electric-plug:kablo: iletir; control-knobs:anahtar: açar, kapatır
? Ampulün takıldığı parçaya ne denir? | duy | pil yatağı | anahtar | priz = Ampul duya vidalanır, elektrik ampule oradan ulaşır.
? Devrede pil sayısı artarsa ampul nasıl yanar? | daha parlak | daha sönük | hiç yanmaz | aynı = Çok pil devreye daha çok enerji verir.
? Pilin iki ucunda hangi işaretler bulunur? | + ve - | × ve ÷ | A ve B | N ve S = Pilin + ve - uçları kabloya doğru bağlanmalıdır.
? Oda ışığını açıp kapatan düğme devrenin hangi elemanıdır? | anahtar | pil | ampul | duy = Düğme devreyi tamamlar ya da keser.
? Yerde kopuk elektrik teli görürsen ne yaparsın? | uzak durur, büyüklere haber veririm | elimle kaldırırım | sopayla oynarım | üstüne su dökerim = Kopuk telde elektrik olabilir, dokunan kişi çarpılır.
`),ek(`
## sos-kimlik
r yan | Belgeler | identification-card:kimlik kartı; passport-control:pasaport; automobile:sürücü belgesi; graduation-cap:diploma
r akis | Yaşam sırası | baby:bebeklik; child:çocukluk; person-standing:yetişkinlik; older-person:yaşlılık
? 2017'de doğan bir çocuk 2027'de kaç yaşında olur? | 10 | 9 | 11 | 12 = 2027 - 2017 = 10.
? Kimlik kartını kaybedince nereye başvurulur? | nüfus müdürlüğüne | markete | postaneye | sinemaya = Kimlik kartını nüfus müdürlüğü verir ve yeniler.
? Zaman şeridinde olaylar nasıl dizilir? | eskiden yeniye | uzunluğuna göre | alfabeye göre | renklerine göre = En eski olay başta, en yeni olay sonda yer alır.
? Hangisi kişiye özeldir, başkasında aynı olmaz? | T.C. kimlik numarası | göz rengi | ad | doğum yeri = Aynı ad iki kişide olabilir ama bu numara tektir.
? Kimlik kartı hangi ülkenin vatandaşı olduğumuzu gösterir? | Türkiye Cumhuriyeti | Almanya | hiçbirinin | bütün dünyanın = Kartın üstünde "Türkiye Cumhuriyeti Kimlik Kartı" yazar.
## sos-farklilik
r yan | Herkesin yeteneği farklı | artist-palette:resim; soccer-ball:spor; musical-notes:müzik; puzzle-piece:bulmaca
? Arkadaşın yarışmayı kaybedip ağlıyor. Empati kuran ne der? | Üzüldüğünü anlıyorum. | Abartıyorsun. | Ben kazandım! | Ağlama, komik oluyorsun. = Bu söz arkadaşının duygusunu anladığını gösterir.
? Bir yeteneği geliştirmenin yolu nedir? | düzenli çalışmak | hiç denememek | vazgeçmek | başkasını taklit edip bırakmak = Yetenek, alıştırma yaptıkça gelişir.
? Farklı fikirlerin olması grup çalışmasına ne sağlar? | yeni çözümler | daha az bilgi | hep kavga | sessizlik = Herkes başka bir yol görür, birlikte daha iyi çözüm bulunur.
? Kendini tanıyan öğrenci neyi bilir? | güçlü ve geliştirmesi gereken yönlerini | herkesin sırrını | sınav sorularını | yalnız hatalarını = Kendimizi tanırsak neyi iyi yaptığımızı, neye çalışacağımızı biliriz.
? İşitme engelli arkadaşınla nasıl iletişim kurarsın? | yüzüne bakarak, tane tane ve işaretle | arkasından bağırarak | hiç konuşmayarak | başkasıyla konuşarak = Yüzümüzü görürse dudaklarımızı okuyabilir, işaretlerimizi anlayabilir.
## sos-kultur
r yan | Kültürümüzden | nazar-amulet:nazar boncuğu; teapot:Türk çayı; long-drum:davul; yarn:kilim dokuma; kite:uçurtma
? Hacivat ile Karagöz hangi geleneksel sanattır? | gölge oyunu | halk oyunu | el sanatı | spor = Deriden yapılan figürler ışıkla perdeye yansıtılır.
? Bayramda büyükleri ziyaret etmek neyi yaşatır? | kültürümüzü | israfı | tembelliği | yarışı = Bayram ziyareti nesilden nesle aktarılan bir geleneğimizdir.
? Horon hangi bölgemizin halk oyunudur? | Karadeniz | Ege | Güneydoğu Anadolu | Akdeniz = Horon, kemençe ya da tulum eşliğinde oynanır.
? Hangisi yazılı kaynaktır? | eski bir mektup | dedenin anlattığı anı | eski bir çanak | şarkı = Mektup, yazıldığı günler hakkında yazılı bilgi verir.
? Kına gecesi, asker uğurlama gibi törenler neye örnektir? | geleneğe | spora | buluşa | mesleğe = Gelenek, uzun yıllar boyunca sürdürülen alışkanlıklardır.
## sos-milli-mucadele
r akis | Kurtuluşa giden yol | ship:1919 Samsun; classical-building:1920 TBMM; military-medal:1922 Büyük Zafer; flag-turkey:1923 Cumhuriyet
? Cumhuriyetin ilk cumhurbaşkanı kimdir? | Mustafa Kemal Atatürk | İsmet İnönü | Kâzım Karabekir | Celâl Bayar = Atatürk, 29 Ekim 1923'te cumhurbaşkanı seçildi.
? 30 Ağustos'ta hangi bayramı kutlarız? | Zafer Bayramı | Cumhuriyet Bayramı | Çocuk Bayramı | Kurban Bayramı = 30 Ağustos 1922'de Büyük Taarruz zaferle sonuçlandı.
? Doğu Cephesi komutanı kimdir? | Kâzım Karabekir | Şahin Bey | Sütçü İmam | Ali Saip Bey = Kâzım Karabekir doğudaki orduyu yönetti.
? Kağnılarla cepheye mermi taşıyan kadınlar neyi gösterir? | halkın birlikte mücadele ettiğini | kağnının hızlı olduğunu | savaşın kolay olduğunu | yolların güzel olduğunu = Kadın, erkek, genç, yaşlı herkes vatan için çalıştı.
? Cumhuriyet kaç yılında ilan edildi? | 1923 | 1920 | 1919 | 1938 = Cumhuriyet 29 Ekim 1923'te ilan edildi.
## sos-yon
r yan | Yön bulma yolları | compass:pusula; sun:Güneş; star:Kutup Yıldızı; deciduous-tree:ağaçtaki yosun
? Güneş akşam hangi yönde batar? | batı | doğu | kuzey | güney = Güneş doğudan doğar, batıdan batar.
? Kuzey ile batı arasındaki yön hangisidir? | kuzeybatı | güneybatı | kuzeydoğu | güneydoğu = Ara yönün adı iki ana yönün adından oluşur.
? Yüzün güneye dönükse arkan hangi yöndür? | kuzey | doğu | batı | güneydoğu = Güneyin tam karşısı kuzeydir.
? Krokide hangisi gösterilmez? | binaların kesin ölçüsü | sokaklar | okul | park = Kroki yaklaşık çizilir; ölçülü çizime plan denir.
? Yüzünü doğuya dönen Ege'nin sağ eli hangi yönü gösterir? | güney | kuzey | batı | kuzeybatı = Doğuya bakarken sağımız güney, solumuz kuzeydir.
## sos-cevre
r yan | Doğal unsurlar | mountain:dağ; national-park:orman; water-wave:deniz; desert-island:ada
r yan | Beşerî unsurlar | bridge-at-night:köprü; motorway:yol; factory:fabrika; school:okul
? Üç tarafı denizle çevrili kara parçasına ne denir? | yarımada | ada | göl | ova = Adada dört taraf, yarımadada üç taraf denizle çevrilidir.
? Meteoroloji fırtına uyarısı yaptı. Balıkçı ne yapmalı? | denize açılmamalı | daha uzağa gitmeli | uyarıyı önemsememeli | ağları bırakmalı = Fırtınada dalgalar büyür, tekne batabilir.
? Hangisi hava olayıdır? | dolu | deprem | ova | baraj = Dolu, yağmur ve kar gibi bir yağış türüdür.
? "Bugün hava 8 derece ve yağmurlu." cümlesi neyi anlatır? | hava durumunu | iklimi | yer şeklini | mevsimin adını = "Bugün" gibi kısa süreyi anlatır; iklim ise uzun yılların ortalamasıdır.
? Türkiye'nin en büyük gölü hangisidir? | Van Gölü | Tuz Gölü | Beyşehir Gölü | Burdur Gölü = Van Gölü Doğu Anadolu'dadır ve suyu sodalıdır.
## sos-afet
r akis | Deprem anında | backhand-index-pointing-down:Çök; umbrella:Kapan; raised-fist:Tutun
r yan | Afet çantası | potable-water:su; canned-food:yiyecek; flashlight:el feneri; adhesive-bandage:ilk yardım; radio:radyo
? Sel sırasında ne yapılır? | yüksek yere çıkılır | dere yatağına inilir | arabayla suya girilir | bodruma inilir = Su alçak yerlere akar; yüksek yerler daha güvenlidir.
? Deprem sırasında dışarıdaysan nerede durmalısın? | binalardan uzak açık alanda | duvar dibinde | direğin yanında | köprü altında = Binalardan cam, kiremit gibi parçalar düşebilir.
? Afet çantası nerede durmalıdır? | kolay ulaşılan bir yerde, çıkışa yakın | kilitli depoda | çatıda | komşuda = Acele çıkarken çantayı hemen alabilmeliyiz.
? Afetlerde arama kurtarma ve koordinasyon yapan kurum hangisidir? | AFAD | TRT | PTT | TÜİK = AFAD, Afet ve Acil Durum Yönetimi Başkanlığının kısaltmasıdır.
? Heyelan hangi bölgemizde daha sık görülür? | Karadeniz | İç Anadolu | Güneydoğu Anadolu | Akdeniz'in ovaları = Karadeniz çok yağış alır ve arazisi diktir, toprak kolay kayar.
## sos-teknoloji
r akis | İletişim gelişiyor | envelope:mektup; telephone:telefon; mobile-phone:cep telefonu; laptop:görüntülü görüşme
? Tekerleğin icadı en çok neyi kolaylaştırdı? | taşımayı | yazmayı | aydınlatmayı | yemek yemeyi = Tekerlekli arabalarla ağır yükler az güçle taşınır.
? Güçlü bir şifre nasıl olur? | harf, rakam ve işaret içerir | 1234 olur | adımız olur | herkesçe bilinir = Karışık şifreyi başkalarının tahmin etmesi zordur.
? İnternette seni üzen bir mesaj aldın. Ne yaparsın? | güvendiğim yetişkine gösteririm | aynısını yazarım | saklar üzülürüm | adresimi veririm = Yalnız kalmadan bir büyükle paylaşmak en güvenli yoldur.
? Türkiye'nin insansız hava aracı üretmesi hangi alandaki gelişmeyi gösterir? | teknoloji | tarım | müzik | spor = Bu araçları tasarlamak bilim ve teknoloji bilgisi ister.
? Hangisi teknolojinin yanlış kullanımına örnektir? | derste gizlice telefonla oynamak | ödev için araştırma yapmak | dedeyle görüntülü konuşmak | haritadan yol bulmak = Ders sırasında oyun oynamak öğrenmemizi engeller.
## sos-ekonomi
r yan | İhtiyaç | bread:beslenme; house:barınma; coat:giyinme
r yan | İstek | video-game:oyun; lollipop:şeker; skateboard:kaykay
r akis | Ekmeğin yolculuğu | sheaf-of-rice:buğday; factory:un; delivery-truck:dağıtım; bread:sofra
? Kumbaraya her hafta 25 TL atan çocuk 6 haftada kaç TL biriktirir? | 150 | 125 | 31 | 175 = 6 × 25 = 150.
? TSE işareti neyi gösterir? | standartlara uygunluğu | indirim olduğunu | rengini | fiyatını = TSE, Türk Standardları Enstitüsünün kısaltmasıdır.
? Bozuk çıkan ürünü değiştirmek için ne gerekir? | fiş veya fatura | poşet | reklam | kimsenin görmemesi = Fiş ya da fatura ürünü o yerden aldığımızı kanıtlar.
? Gideri gelirinden çok olan aile ne yapmalıdır? | harcamaları azaltmalı | daha çok harcamalı | bütçeyi bırakmalı | borç alıp gezmeli = Gider gelirden çok olursa borç oluşur.
? Fabrikada süt kutulanması hangi aşamadır? | üretim | dağıtım | tüketim | israf = Kullanıma hazır ürün yapılıyor; bu üretimdir.
## sos-meslek
r yan | Meslekler | farmer:çiftçi; health-worker:sağlıkçı; teacher:öğretmen; firefighter:itfaiyeci; cook:aşçı; pilot:pilot
? Fındık en çok hangi ilimizle tanınır? | Giresun | Konya | Mersin | Van = Giresun ve Ordu, Türkiye'nin fındık merkezlerindendir.
? Buğday en çok nerede yetişir? | Konya Ovası | Rize yamaçları | Uludağ'ın zirvesi | Van Gölü'nün içi = Buğday düz arazi ve kurak yaz ister, Konya Ovası buna uygundur.
? Yangını söndüren meslek hangisidir? | itfaiyecilik | aşçılık | terzilik | marangozluk = İtfaiyeciler yangın dışında kurtarma işleri de yapar.
? Koyun ve inek yetiştirmek hangi faaliyettir? | hayvancılık | madencilik | turizm | sanayi = Hayvancılıktan et, süt ve yün elde edilir.
? Mandalina ve portakal hangi bölgemizde çok yetişir? | Akdeniz | Doğu Anadolu | İç Anadolu | Karadeniz'in dağları = Turunçgiller ılık kış ister; Akdeniz'de kışlar ılık geçer.
## sos-vatandas
r yan | Çocuk hakları | open-book:eğitim; hospital:sağlık; playground-slide:oyun; shield:korunma; speech-balloon:düşünceni söyleme
? Çocuk hakları sözleşmesine göre kaç yaşına kadar çocuk sayılırız? | 18 | 12 | 15 | 21 = 18 yaşını doldurmamış herkes çocuktur.
? Hangi eğitsel kol kitaplığı düzenler? | Kütüphanecilik Kulübü | Spor Kulübü | Gezi Kulübü | Müzik Kulübü = Kulübün öğrencileri kitapları sıralar ve ödünç vermeye yardım eder.
? İstiklal Marşı çalınırken yolda yürüyorsun. Ne yaparsın? | durur, hazır olda beklerim | koşarım | telefonla konuşurum | otururum = Marşımıza her yerde saygı gösteririz.
? Hangisi evdeki sorumluluğundur? | yatağımı toplamak | elektrik faturasını ödemek | araba kullanmak | işe gitmek = Kendi eşyalarımızı toplamak bizim görevimizdir.
? Bayrağımızda hangi şekiller vardır? | ay ve yıldız | güneş ve ay | iki yıldız | yaprak = Kırmızı zemin üzerinde beyaz ay ve yıldız vardır.
## sos-dunya
r yan | Komşularımız | flag-greece:Yunanistan; flag-bulgaria:Bulgaristan; flag-georgia:Gürcistan; flag-iran:İran; flag-iraq:Irak; flag-syria:Suriye
r yan | Türk cumhuriyetleri | flag-azerbaijan:Azerbaycan; flag-kazakhstan:Kazakistan; flag-kyrgyzstan:Kırgızistan; flag-uzbekistan:Özbekistan; flag-turkmenistan:Türkmenistan
? Türkiye'nin güneyindeki kara komşuları hangileridir? | Suriye ve Irak | Bulgaristan ve Yunanistan | Gürcistan ve Ermenistan | İran ve Gürcistan = Haritada güney sınırımızda Suriye ve Irak görülür.
? Pizza ve makarnasıyla tanınan ülke hangisidir? | İtalya | Japonya | Hindistan | Mısır = Pizza ve makarna İtalyan mutfağının ünlü yemekleridir.
? Piramitler hangi ülkededir? | Mısır | Fransa | Çin | Brezilya = Piramitler eski Mısır krallarının mezarlarıdır.
? Eyfel Kulesi hangi ülkededir? | Fransa | İtalya | İngiltere | İspanya = Eyfel Kulesi, Fransa'nın başkenti Paris'tedir.
? Kuzey Kıbrıs Türk Cumhuriyeti'nin başkenti neresidir? | Lefkoşa | Girne | Bakü | Atina = Lefkoşa, Kıbrıs adasının iç kesimindedir.
`),ek(`
## ing-rules
r yan | Classroom rules | shushing-face:Be quiet.; raised-hand:Raise your hand.; door:Close the door.; open-book:Open your book.
? "Sit down." ne demektir? | Otur. | Ayağa kalk. | Dışarı çık. | Dinle. = "Sit" oturmak demektir; "Stand up" ise ayağa kalk demektir.
? Su içmek için nasıl izin istersin? | May I drink water? | May I open the door? | May I sit down? | May I clean the board? = İzin isterken "May I" kullanılır; "drink" içmek, "water" sudur.
? "Clean the board" ne ister? | tahtayı silmeni | kapıyı açmanı | kitabı kapatmanı | sınıftan çıkmanı = "Clean" temizlemek, "board" tahta demektir.
? "Koridorda koşma!" nasıl söylenir? | Don't run in the corridor! | Run in the corridor! | Can you run? | I like running. = Olumsuz emir "Don't" ile kurulur; "corridor" koridordur.
? "Turn on the lights" ne demektir? | Işıkları aç. | Işıkları kapat. | Lambayı kır. | Sıranı bekle. = "Turn on" açmak, "turn off" kapatmak demektir.
## ing-nation
r yan | Countries | flag-turkey:Türkiye, Turkish; flag-germany:Germany, German; flag-france:France, French; flag-italy:Italy, Italian; flag-japan:Japan, Japanese
? I'm from Germany. I'm ___. | German | Germany | Turkish | French = "from"dan sonra ülke, "I'm"den sonra millet gelir.
? "Where is she from?" sorusuna yanıt hangisidir? | She is from France. | He is from France. | I'm from France. | She is ten. = "Where" ülkeyi sorar, cevap "She is from..." ile verilir.
? Hangisi millet adıdır? | Russian | Russia | Türkiye | Japan = "Russian" Rus demektir; ülkenin adı Russia'dır.
? "Ben Türküm." nasıl söylenir? | I'm Turkish. | I'm Türkiye. | He is Turkish. | I'm from Turkish. = "Turkish" Türk demektir ve büyük harfle yazılır.
? Are you British? | No, I'm Turkish. | No, it's a bag. | Yes, she is. | I'm nine. = "British" İngiliz demektir; kişi Türk olduğunu söylüyor.
## ing-can
r yan | Can | bird:A bird can fly.; fish:A fish can swim.; monkey:A monkey can climb.; person-running:I can run.
? A rabbit ___ fly. | can't | can | is | has = Tavşan uçamaz; "can't" yapamaz demektir.
? "Can" sözcüğünden sonra eylem nasıl gelir? | yalın hâlde: can jump | -s ile: can jumps | -ing ile: can jumping | -ed ile: can jumped = "Can"den sonra "to", "-s" ya da "-ing" gelmez.
? "O (erkek) bisiklete binebilir." hangisidir? | He can ride a bike. | She can ride a bike. | He can't ride a bike. | He can a bike. = "He" erkek için kullanılır; "can"den sonra eylem ek almaz.
? This is Ali. ___ bag is black. | His | Her | She | He = Ali erkektir; erkekler için "his" (onun) kullanılır.
? Can a turtle run fast? | No, it can't. | Yes, she can. | No, I'm not. | Yes, it is. = "Turtle" kaplumbağadır ve hızlı koşamaz.
## ing-free
r yan | Free time | open-book:reading books; chess-pawn:playing chess; television:watching TV; person-biking:riding a bike; artist-palette:painting
? "I don't like fishing" ne demektir? | Balık tutmayı sevmem. | Balık yemem. | Balığım yok. | Balık tutabilirim. = "Don't like" sevmem, "fishing" balık tutmak demektir.
? Do you like singing? | Yes, I do. | Yes, I am. | Yes, I can't. | Yes, she is. = "Do you" ile sorulan soruya "I do" ile olumlu cevap verilir.
? "Resim yapmaktan hoşlanırım." hangisidir? | I like painting. | I can paint. | I like paints book. | I'm a painter. = "Painting" resim yapmak demektir.
? She ___ playing chess. | likes | like | is like | liking = He, she, it ile eylem "-s" alır.
? "Playing football" ne demektir? | futbol oynamak | film izlemek | yüzmek | dans etmek = "Play" oynamak, "football" futbol demektir.
## ing-day
r akis | My day | alarm-clock:get up; fork-and-knife-with-plate:have breakfast; school:go to school; pencil:do homework; bed:go to bed
? "Half past six" saat kaçtır? | 06.30 | 06.00 | 05.30 | 07.30 = "Half past" buçuk demektir.
? I have breakfast in the ___. | morning | night | evening | Sunday = "Breakfast" kahvaltıdır, sabah yapılır.
? Öğle yemeği İngilizcede nedir? | lunch | dinner | breakfast | supper time = Kahvaltı "breakfast", öğle yemeği "lunch", akşam yemeği "dinner"dır.
? [[saat 10 0]]What time is it? | It's ten o'clock. | It's two o'clock. | It's half past ten. | It's twelve o'clock. = Akrep 10'da, yelkovan 12'dedir; "ten" on demektir.
? "Then" ne demektir? | sonra | önce | asla | dün = "First" önce, "then" sonra demektir.
## ing-science
r yan | Science tools | scissors:scissors; magnet:magnet; magnifying-glass-tilted-left:magnifying glass; test-tube:test tube; thermometer:thermometer
? The ball is ___ the box. (yanında) | next to | in | under | on = "Next to" yanında, "under" altında, "on" üstünde demektir.
? "Cut the paper." ne ister? | kâğıdı kesmeni | kâğıdı yapıştırmanı | kâğıdı boyamanı | kâğıdı atmanı = "Cut" kesmek, "paper" kâğıt demektir.
? "Behind" sözcüğünün zıttı hangisidir? | in front of | next to | in | on = "Behind" arkasında, "in front of" önünde demektir.
? "Water becomes ice." hangi olaydır? | freezing | melting | cutting | mixing = "Freezing" donma demektir.
? "Kitap çantanın içinde." hangisidir? | The book is in the bag. | The book is on the bag. | The bag is in the book. | The book is under the bag. = "In" içinde, "bag" çanta demektir.
## ing-jobs
r yan | Jobs | health-worker:doctor; teacher:teacher; farmer:farmer; cook:chef; pilot:pilot; firefighter:firefighter
? He cooks food. He is a ___. | chef | pilot | teacher | vet = "Chef" aşçı demektir; "cook" yemek pişirmektir.
? "Çiftçi" İngilizcede nedir? | farmer | driver | singer | dentist = "Farm" çiftlik, "farmer" çiftçi demektir.
? Where does a doctor work? | in a hospital | on a farm | in a restaurant | at a cinema = "Hospital" hastane demektir.
? She flies planes. She is a ___. | pilot | nurse | farmer | waiter = "Fly planes" uçak uçurmak demektir.
? "What does she do?" ne sorar? | mesleğini | yaşını | nereli olduğunu | nasıl olduğunu = Bu soru meslek öğrenmek için sorulur: "She is a nurse." gibi.
## ing-clothes
r yan | Clothes | coat:coat; scarf:scarf; gloves:gloves; t-shirt:T-shirt; jeans:jeans; dress:dress
r yan | Weather | sun:sunny; cloud-with-rain:rainy; cloud-with-snow:snowy; wind-face:windy
? "What is the weather like?" ne sorar? | havanın nasıl olduğunu | saatin kaç olduğunu | ne giydiğini | nerede olduğunu = "Weather" hava durumu demektir.
? It's hot. Take off your ___. | jacket | hot | sun | rain = Hava sıcaksa ceket çıkarılır; "jacket" cekettir.
? "Put on your boots" ne demektir? | Botlarını giy. | Botlarını çıkar. | Botlarını sil. | Botlarını ver. = "Put on" giymek, "boots" bot demektir.
? "Etek" İngilizcede nedir? | skirt | shirt | shorts | scarf = "Skirt" etek, "shirt" gömlektir; karıştırma.
? "Can I borrow your pen?" sorusuna uygun yanıt hangisidir? | Sure, here you are. | It's sunny. | I'm Turkish. | It's a pen. = "Here you are" buyur, işte demektir.
## ing-friends
r yan | People | older-person:old; baby:young; person-curly-hair:curly hair; person-blonde-hair:blonde hair; person-beard:beard
? He ___ got a brown dog. | has | have | is | can = He, she, it ile "has got" kullanılır.
? "Kısa saç" nasıl söylenir? | short hair | long hair | curly hair | tall hair = "Short" kısa, "hair" saç demektir.
? "What does he look like?" ne sorar? | dış görünüşünü | neyi sevdiğini | mesleğini | saatini = "Look like" nasıl göründüğünü anlatır.
? "Slim" ne demektir? | ince | uzun | yaşlı | sarışın = "Slim" ince, zayıf demektir.
? Have you got blue eyes? | No, I haven't. | No, he hasn't. | Yes, I am. | Yes, it has. = "Have you got" sorusuna "have" ya da "haven't" ile cevap verilir.
## ing-food
r yan | Food and drinks | bread:bread; cheese-wedge:cheese; glass-of-milk:milk; egg:egg; steaming-bowl:soup; fish:fish
? "Peynir" İngilizcede nedir? | cheese | bread | butter | milk = "Cheese" peynir, "milk" süttür.
? "Teşekkürler, almayayım." hangisidir? | No, thanks. | Yes, please. | I'm hungry. | Here you are. = Nazikçe geri çevirmek için "No, thanks." denir.
? Would you like some tea? | Yes, please. | Yes, I can. | It's tea. | I'm nine. = "Would you like" ister misin demektir; kabul için "Yes, please." denir.
? Hangisi yiyecektir? | chicken | water | milk | orange juice = "Chicken" tavuktur.
? "I'm hungry. I want a ___." | sandwich | glass | table | pencil = "Hungry" aç demektir; aç olan yiyecek ister.
`),ek(`
## din-ifade
r yan | Ne zaman, ne deriz? | fork-and-knife-with-plate:yemeğe başlarken: besmele; smiling-face-with-smiling-eyes:şükrederken: elhamdülillah; spiral-calendar:gelecek için: inşallah; baby:beğenince: maşallah
? "Maşallah" ne zaman söylenir? | güzel bir şey görünce | hata yapınca | kapı çalınca | uyurken = "Maşallah", "Allah'ın istediği gibi olmuş" demektir; beğeni bildirir.
? "Allah rahatlık versin" ne zaman söylenir? | yatarken | yemekte | sınavda | yolda = İyi geceler dilemek için söylenir.
? Hasta birine ne deriz? | Allah şifa versin. | Hayırlı işler. | Allah kabul etsin. | Güle güle giy. = "Şifa" iyileşme demektir.
? "Rahman ve Rahim olan Allah'ın adıyla" hangi ifadenin anlamıdır? | besmelenin | tekbirin | selamın | ezanın = Besmele "Bismillâhirrahmânirrahîm"dir.
? Yanlış bir davranıştan pişman olan ne söyler? | estağfirullah | maşallah | inşallah | aleyküm selam = "Estağfirullah", Allah'tan bağışlanma dilerim demektir.
## din-islam
r yan | İslam'ın beş şartı | speech-balloon:kelime-i şehadet; mosque:namaz; crescent-moon:oruç; coin:zekât; kaaba:hac
? Hac ibadeti nerede yapılır? | Mekke'de | Ankara'da | Kudüs'te | Bağdat'ta = Hac, Mekke'deki Kâbe'yi ziyaret ederek yapılır.
? Bir günde kaç vakit namaz kılınır? | 5 | 3 | 6 | 1 = Sabah, öğle, ikindi, akşam ve yatsı.
? Hangisi inanç esaslarından değildir? | oruç tutmak | ahirete inanmak | peygamberlere inanmak | kitaplara inanmak = Oruç inanç esası değil, bir ibadettir.
? Ramazan ayının sonunda hangi bayram kutlanır? | Ramazan Bayramı | Kurban Bayramı | Zafer Bayramı | Cumhuriyet Bayramı = Oruç ayı bitince üç gün Ramazan Bayramı kutlanır.
? Müslümanların günde beş kez namaza çağrıldığı sesleniş hangisidir? | ezan | ilahi | mani | türkü = Ezanı müezzin okur.
## din-kuran
r akis | Büyükten küçüğe | open-book:Kur'an; bookmark-tabs:cüz (30); page-with-curl:sure (114); memo:ayet
? En uzun sure hangisidir? | Bakara | Kevser | Fâtiha | Nâs = Bakara suresi 286 ayettir.
? Vahiy meleği kimdir? | Cebrail | Mikail | İsrafil | Azrail = Cebrail, Allah'ın sözlerini peygamberlere iletmiştir.
? Kur'an'ın son sırasındaki sure hangisidir? | Nâs | Fâtiha | Bakara | Kevser = Kur'an Fâtiha ile başlar, Nâs ile biter.
? Kur'an'ın Türkçe anlamını veren kitaba ne denir? | meal | cüz | hafız | mushaf = Kur'an Arapçadır; meal anlamını Türkçe verir.
? Kur'an yaklaşık kaç yılda indirilmiştir? | 23 | 30 | 114 | 7 = 610'da başladı, 632'de tamamlandı.
## din-ahlak
r yan | Güzel davranışlar | handshake:sözünde durmak; wrapped-gift:paylaşmak; folded-hands:teşekkür etmek; older-person:büyüklere saygı
? Arkadaşının sırrını başkasına anlatmak nedir? | güveni bozmak | dürüstlük | cömertlik | sabır = Sır da bir emanettir; saklamak gerekir.
? Emanet nedir? | korunması için bırakılan şey | satın alınan eşya | kaybolan eşya | hediye = Emaneti özenle koruyup geri vermek gerekir.
? Hangi söz ilişkileri güçlendirir? | Lütfen ve teşekkür ederim | Sana ne | Beni ilgilendirmez | Git başımdan = Nazik sözler karşımızdakine değer verdiğimizi gösterir.
? Küçük kardeşine nasıl davranmalısın? | sevgi ve şefkatle | bağırarak | oyuncağını alarak | görmezden gelerek = Küçükler büyüklerinden sevgi ve ilgi bekler.
? Kantinde fazla para üstü aldın. Ne yaparsın? | geri veririm | saklarım | harcarım | arkadaşımla bölüşürüm = O para bizim değildir; geri vermek dürüstlüktür.
## din-peygamber
r akis | Hayatından tarihler | baby-symbol:571 Mekke'de doğum; mountain:610 ilk vahiy; two-hump-camel:622 hicret; mosque:632 vefat
? Hz. Muhammed'in babasının adı nedir? | Abdullah | Ebu Talib | Abdülmuttalib | Hamza = Babası Abdullah, o doğmadan vefat etti.
? Dedesinin adı nedir? | Abdülmuttalib | Abdullah | Ebu Talib | Ömer = Annesinden sonra onu bir süre dedesi büyüttü.
? Annesini kaç yaşındayken kaybetti? | 6 | 25 | 40 | 12 = Annesi Âmine vefat ettiğinde 6 yaşındaydı.
? İlk eşi kimdir? | Hz. Hatice | Hz. Âmine | Hz. Halime | Hz. Fatıma = 25 yaşındayken Hz. Hatice ile evlendi.
? Kabri hangi şehirdedir? | Medine | Mekke | Kudüs | Şam = Kabri Medine'deki Mescid-i Nebi'dedir.
## din-temizlik
r yan | Temizlik | soap:elleri yıkamak; toothbrush:diş fırçalamak; shower:yıkanmak; litter-in-bin-sign:çevreyi temiz tutmak
? Bütün vücudun yıkanmasına ne denir? | gusül | abdest | teyemmüm | mesh = Gusülde ağız ve burun da yıkanır.
? Abdestte hangi organ yıkanır? | yüz | sırt | diz | karın = Yüz, kollar ve ayaklar yıkanır; baş meshedilir.
? "Temizlik imanın yarısıdır." sözü neyi vurgular? | temizliğin önemini | suyun azlığını | uykuyu | yemeği = Bu söz, temizliğin dinimizde önemli bir yeri olduğunu anlatır.
? Tuvaletten sonra ne yapılmalıdır? | eller sabunla yıkanmalı | hemen yemek yenmeli | hiçbir şey | eller elbiseye silinmeli = Sabun mikropları uzaklaştırır.
? Piknikten kalkarken ne yaparız? | çöplerimizi toplarız | çöpleri gömeriz | olduğu gibi bırakırız | suya atarız = Doğayı bulduğumuz gibi temiz bırakırız.
`),ek(`
## ih-insan
r yan | İnsanı insan yapan | thinking-face:düşünmek; speech-balloon:konuşmak; balance-scale:doğruyu seçmek; red-heart:sevmek
? Hangisi doğuştan gelen bir haktır? | yaşama hakkı | sürücü belgesi | takım kaptanlığı | yarışma ödülü = Yaşama hakkı bütün hakların temelidir.
? İnsan hakları için hangisi doğrudur? | Kimse elinden alamaz. | Parayla satılır. | Yalnız başarılılara verilir. | Kiralanabilir. = İnsan hakları devredilemez, vazgeçilemez.
? Çocukla yetişkin arasındaki fark hangisidir? | Çocuk büyürken özel korunmaya ihtiyaç duyar. | Çocuğun hakkı yoktur. | Yetişkin oyun oynayamaz. | Çocuk değersizdir. = Çocuklar henüz kendilerini tam koruyamaz.
? Her insana değer vermek nasıl gösterilir? | saygılı davranarak | alay ederek | görmezden gelerek | ayırarak = Saygı, karşımızdakini önemsediğimizi gösterir.
? Evrensel Beyanname'deki "evrensel" ne demektir? | bütün dünyada geçerli | yalnız bir ülkede geçerli | yalnız uzayda geçerli | geçici = Beyanname bütün ülkelerdeki insanlar için hazırlanmıştır.
## ih-hak
r yan | Hak ve sorumluluk | graduation-cap:eğitim hakkı; books:ders çalışma sorumluluğu; national-park:temiz çevre hakkı; wastebasket:çöpü kutuya atma sorumluluğu
? Hangisi özgürlüğün yanlış kullanımıdır? | apartmanda gece davul çalmak | sevdiği kitabı seçmek | fikrini söylemek | arkadaş seçmek = Gürültü komşuların dinlenme hakkını çiğner.
? Parkta salıncakta çok uzun süre kalmak neyi engeller? | başkalarının oyun hakkını | kendi eğitim hakkını | sağlık hakkını | seçme hakkını = Sırada bekleyenler de oynamak ister.
? Fikrini söyleme özgürlüğünü kullanırken neye dikkat edilir? | hakaret etmemeye | bağırmaya | susmamaya | tek konuşan olmaya = Fikrimizi söylerken kimseyi incitmemeliyiz.
? Tatil, dinlenme ve oyun çocuk için nedir? | hak | suç | ceza | ödül = Dinlenmek ve oynamak çocuk haklarındandır.
? Biri çantanı izinsiz açtı. Hangi hakkın çiğnendi? | özel yaşam hakkı | oyun hakkı | seçme hakkı | sağlık hakkı = Eşyalarımız ve özel yaşamımız iznimiz olmadan karıştırılamaz.
## ih-adalet
r yan | Adalet için destek | wheelchair-symbol:rampa; white-cane:kabartmalı yol; ear-with-hearing-aid:işaret dili; balance-scale:adil karar
? Görme engellilerin okuduğu kabartma yazı hangisidir? | Braille | el yazısı | çivi yazısı | hiyeroglif = Braille alfabesinde harfler kabartma noktalarla yazılır, parmakla okunur.
? Pastayı kardeşler arasında adil bölmenin yolu hangisidir? | biri keser, diğeri önce seçer | büyük olan hepsini alır | en hızlı olan alır | kimse yemez = Kesen, parçaları eşit yapmaya çalışır çünkü ilk seçen o olmayacak.
? Hangisi adaletsizliktir? | suçsuz öğrenciye ceza verilmesi | sıraya uyulması | herkese söz verilmesi | kuralın açıklanması = Ceza yalnız suçu işleyene verilir.
? Kız ve erkek öğrencilerin aynı eğitimi alması neyi gösterir? | eşitliği | ayrımcılığı | rekabeti | haksızlığı = Eğitim hakkı kız erkek ayrımı olmadan herkesindir.
? Yeni gelen yabancı öğrenciyi oyuna almamak nedir? | ayrımcılık | adalet | uzlaşı | sorumluluk = Birini farklı olduğu için dışlamak ayrımcılıktır.
## ih-uzlasi
r akis | Uzlaşının adımları | relieved-face:Sakinleş; ear:Dinle; speech-balloon:Duygunu söyle; light-bulb:Çözüm öner; handshake:Anlaş
? Tartışma sırasında hangi davranış yararlıdır? | karşıdakinin sözünü bitirmesini beklemek | sesini yükseltmek | sırtını dönmek | lakap takmak = Dinleyince karşımızdakinin ne istediğini anlarız.
? "Sen hiç paylaşmıyorsun!" cümlesi hangi dildir? | sen dili | ben dili | beden dili | işaret dili = Sen dili karşıdakini suçlar ve kavgayı büyütür.
? Bunu ben diline çeviren hangisidir? | Paylaşmayınca kendimi dışlanmış hissediyorum. | Çok bencilsin. | Hep aynısını yapıyorsun. | Seninle oynamam. = Ben dili kendi duygumuzu anlatır, suçlamaz.
? Uzlaşılamazsa ne yapılabilir? | bir büyükten yardım istenir | kavga edilir | eşya kırılır | herkes suçlanır = Büyükler tarafsız kalıp çözüm bulmamıza yardım eder.
? Uzlaşı kültürü olan sınıfta ne görülür? | daha az kavga | daha çok küslük | sessiz korku | kuralsızlık = Sorunlar konuşularak çözüldüğü için kavga azalır.
## ih-kural
r akis | Demokratik seçim | raised-hand:Aday ol; ballot-box-with-ballot:Gizli oy ver; input-numbers:Açık say; clapping-hands:Sonuca saygı göster
? Yazılı olmayan, toplumun benimsediği kurala örnek hangisidir? | büyüklere yer vermek | kırmızıda durmak | vergi vermek | okula kayıt olmak = Buna görgü kuralı denir; yazılı değildir ama herkes bilir.
? Kırmızı ışıkta geçen sürücü neyi çiğnemiştir? | trafik kuralını | oyun kuralını | komşuluk kuralını | hiçbir şeyi = Kırmızı ışıkta durmak zorunludur.
? Demokraside kararlar nasıl alınır? | çoğunluğun oyuyla, azınlığın hakkı korunarak | en güçlünün isteğiyle | parası olanla | gizlice = Oy çokluğu karar verdirir ama azınlık yok sayılmaz.
? Sınıfta herkesin aynı anda konuşması hangi kurala uymaz? | söz isteyip sırayla konuşma | temiz olma | zamanında gelme | ödev yapma = Herkes birden konuşursa kimse anlaşılmaz.
? Türkiye'de yasaları kim yapar? | TBMM | belediye | okul müdürü | mahkeme = TBMM, Türkiye Büyük Millet Meclisidir.
## ih-birlik
r yan | Birlikte yaşam | handshake:dayanışma; ballot-box-with-ballot:oy vermek; seedling:çevreyi korumak; houses:komşuluk
? Askerlik, vergi ve oy vermek yurttaşın nesidir? | ödev ve sorumluluğu | oyunu | hobisi | tatili = Yurttaşın hakları olduğu gibi görevleri de vardır.
? Devletin görevi hangisidir? | güvenliği sağlamak | herkese oyuncak almak | ödevimizi yapmak | arkadaş seçmek = Devlet yurttaşların güvenlik, sağlık ve eğitimini sağlar.
? Hoşgörülü kişi ne yapar? | farklılıkları anlayışla karşılar | farklı olanı dışlar | hemen kızar | hep kendi haklıdır = Hoşgörü, farklı olanı kabul edip saygı duymaktır.
? Komşunun evi su bastı. Dayanışma hangisidir? | temizliğe yardım etmek | perdeden izlemek | gülmek | kapıyı kapatmak = Dayanışma, zor durumda olana elbirliğiyle yardım etmektir.
? Belediyeden parka lamba istemek için ne yazılır? | dilekçe | masal | günlük | şiir = Dilekçe, resmî kurumlara istek ya da şikâyet bildiren yazıdır.
`),ek(`
## tf-yaya
r akis | Karşıya geçiş | stop-sign:Dur; left-arrow:Sola bak; right-arrow:Sağa bak; left-arrow:Tekrar sola bak; person-walking:Koşmadan geç
r yan | Işıkların dili | red-circle:dur; yellow-circle:hazırlan; green-circle:geç
? Okul geçidi levhası hangisini bildirir? | çocukların geçebileceğini | park yasağını | hız sınırının bittiğini | hastaneyi = Bu levhayı gören sürücü yavaşlar.
? Top yola kaçtı. Ne yaparsın? | bir büyüğe haber veririm | arkasından koşarım | araçların arasından dalarım | yola oturup beklerim = Topun peşinden yola koşmak çok tehlikelidir.
? Yaya geçidi yoksa nereden geçilir? | yolun iki tarafının iyi görüldüğü yerden | virajdan | tepe üstünden | kamyonun arkasından = Hem biz araçları hem sürücüler bizi görebilmelidir.
? Kulaklıkla yüksek sesli müzik dinleyerek karşıya geçmek neden tehlikelidir? | araç sesini duyamayız | kulaklık düşer | müzik biter | hızlı yürürüz = Karşıya geçerken hem bakmak hem dinlemek gerekir.
? Taşıt yolunda oyun oynamak nasıl bir davranıştır? | tehlikeli | güvenli | eğlenceli ve doğru | zorunlu = Oyun için park ve bahçeler vardır.
## tf-yolcu
r yan | Bisiklet güvenliği | rescue-workers-helmet:kask; bell:zil; flashlight:ön ışık; safety-vest:reflektörlü yelek
? Emniyet kemeri ne zaman takılır? | her yolculukta | yalnız uzun yolda | yalnız gece | yalnız yağmurda = Kısa yolda da kaza olabilir.
? Otobüste ayaktaysan ne yaparsın? | tutunurum | zıplarım | kapıya yaslanırım | koşarım = Otobüs ani fren yaparsa düşmeyiz.
? Araçtan hangi taraftan inilir? | kaldırım tarafından | trafiğin aktığı taraftan | bagajdan | pencereden = Yol tarafında arkadan araç gelebilir.
? Bisikletle iki kişi yan yana gitmek neden yanlıştır? | yolu daraltıp kaza riski yaratır | bisiklet eskir | hızlı gidilir | yorulmayız = Bisikletliler tek sıra gitmelidir.
? Gece bisiklet sürerken ne gerekir? | ışık ve reflektör | güneş gözlüğü | şapka | şemsiye = Işık ve reflektör sayesinde sürücüler bizi görür.
## tf-ilkyardim
r akis | Kaza görünce | shield:Koru: güvende kal; telephone-receiver:Bildir: 112; ambulance:Kurtar: ekip gelir
? İlk yardımda "koru" adımı ne demektir? | önce kendi ve çevre güvenliğini sağlamak | yaralıyı taşımak | eşyaları toplamak | fotoğraf çekmek = Kendimiz yaralanırsak kimseye yardım edemeyiz.
? 112'yi şaka için aramak neden yanlıştır? | gerçekten ihtiyacı olana geç kalınır | telefon bozulur | para biter | kimse duymaz = Hat meşgul olur, ekip boşuna yola çıkar.
? Burnu kanayan arkadaşın için ilk olarak ne yaparsın? | öğretmene haber veririm | başını arkaya iterim | koştururum | yalnız bırakırım = Yetişkin ne yapılacağını bilir; başın öne eğilmesini sağlar.
? Yaralıyı bilinçsizce kaldırmak neye yol açabilir? | yarasının ağırlaşmasına | hemen iyileşmesine | uykusuna | hiçbir şeye = Kırık ya da omurga yarası hareketle kötüleşebilir.
? Hangisi kazayı önler? | hız sınırına uymak | uykusuz araç sürmek | mesaj yazarak sürmek | kırmızıda geçmek = Yavaş giden araç daha kısa mesafede durur.
## tf-cevre
r yan | Ulaşım türleri | bus:kara yolu; train:demir yolu; ferry:deniz yolu; airplane:hava yolu
? 40 kişinin 40 otomobil yerine bir otobüse binmesi neyi azaltır? | trafik ve hava kirliliğini | yolculuk sevincini | otobüs sayısını | yolu = Yolda 40 araç yerine 1 araç olur, duman da azalır.
? Engelli park yerine kim park edebilir? | engelli kartı olan araç | acelesi olan herkes | yeni araçlar | kimse = Bu yerler engellilerin girişe yakın park etmesi içindir.
? Metroda önce kime yol verilir? | inenlere | binenlere | koşanlara | en uzun kişiye = İçeridekiler inince binenlere yer açılır.
? Trafikte öfkelenen sürücüye ne önerilir? | sakin ve sabırlı olması | korna çalması | hızlanması | yarışması = Öfke dikkati dağıtır ve hatalı sürüşe yol açar.
? Araçtan dışarı çöp atmak neden yanlıştır? | çevreyi kirletir ve kazaya yol açabilir | araç hafifler | cam temizlenir | yasak değildir = Atılan çöp arkadaki sürücüyü şaşırtabilir.
`),ek(`
## sn-gorsel
r yan | Ana renkler | red-circle:kırmızı; yellow-circle:sarı; blue-circle:mavi
r yan | Ara renkler | orange-circle:kırmızı + sarı = turuncu; green-circle:sarı + mavi = yeşil; purple-circle:kırmızı + mavi = mor
? Mor elde etmek için hangi renkler karıştırılır? | kırmızı ve mavi | sarı ve mavi | kırmızı ve sarı | yeşil ve sarı = Kırmızı ile mavi ana renktir; karışınca mor ara rengi oluşur.
? Bir insanın yüzünü konu alan resme ne denir? | portre | peyzaj | natürmort | karikatür çerçevesi = Peyzaj doğayı, natürmort cansız nesneleri, portre insanı anlatır.
? Hangisi soğuk renktir? | mavi | sarı | kırmızı | turuncu = Mavi suyu ve buzu çağrıştırır, bu yüzden soğuk renktir.
? Meyve tabağı resmi hangi türdür? | natürmort | portre | peyzaj | afiş = Natürmort, meyve, vazo gibi cansız nesnelerin resmidir.
? Kil ve hamurla üç boyutlu biçim verme sanatı hangisidir? | heykel | ebru | hat | fotoğraf = Heykelin eni, boyu ve derinliği vardır.
## sn-muzik
r yan | Çalgılar | drum:vurmalı: davul; guitar:telli: gitar; violin:yaylı: keman; flute:üflemeli: flüt
? Bağlama hangi tür çalgıdır? | telli | yaylı | vurmalı | üflemeli = Sesi, tellerine tezeneyle vurularak çıkar.
? Hangi çalgı yayla çalınır? | keman | gitar | davul | flüt = Yay kemanın tellerine sürtülür.
? "Si" notasından önce hangi nota gelir? | la | do | sol | re = Sıra: fa, sol, la, si.
? Ninni genellikle nasıl söylenir? | hafif ve yavaş | çok gür ve hızlı | bağırarak | marş gibi = Ninni bebeği sakinleştirip uyutmak içindir.
? İstiklal Marşı okunurken nasıl durulur? | ayakta ve hareketsiz | oturarak | yürüyerek | konuşarak = Millî marşımıza saygımızı ayakta, hareketsiz durarak gösteririz.
## sn-beden
r akis | Doğru sıra | person-running:Isın; soccer-ball:Oyna; person-in-lotus-position:Esne ve soğu; potable-water:Su iç
? Spordan sonra ne yapılmalıdır? | soğuma ve esneme | hemen yatmak | çok hızlı koşmak | hiçbir şey = Soğuma, kalp atışını yavaş yavaş normale döndürür.
? Hangisi nesne kontrolü becerisidir? | topu yakalamak | tek ayakta durmak | takla atmak | yürümek = Atma, tutma ve vurma nesne kontrolü becerileridir.
? Takım oyununda önemli olan nedir? | iş birliği | tek başına oynamak | hile | küsmek = Takım arkadaşları birbirine yardım ederse başarı gelir.
? Hangi oyun gelenekseldir? | mendil kapmaca | bilgisayar oyunu | konsol futbolu | tablet yarışı = Mendil kapmaca çok eskiden beri iki takımla oynanır.
? Oyunu kaybedince ne yaparsın? | rakibimi kutlarım | topu patlatırım | hakemi suçlarım | bir daha oynamam = Yenilgiyi kabul edip kazananı kutlamak sportmenliktir.
`),ek(`
## tr-es-zit
- Bir sözcüğün olumsuzu zıt anlamlısı değildir. "Gelmek" sözcüğünün zıttı "gitmek"tir, "gelmemek" değildir.
- Eş anlamlı sözcükler cümlede birbirinin yerine kullanılabilir: "Okula yeni bir talebe geldi." cümlesinde talebe yerine öğrenci yazılabilir.
? "Cevap" sözcüğünün eş anlamlısı hangisidir? | yanıt | soru | sözcük | cümle = İkisi de soruya verilen karşılıktır.
? "Zengin" sözcüğünün zıt anlamlısı hangisidir? | yoksul | varlıklı | cömert | tutumlu = Zengin çok parası olan, yoksul az parası olandır.
? "Hediye" ile eş anlamlı sözcük hangisidir? | armağan | paket | süs | kutu = İkisi de birine sevindirmek için verilen şeydir.
? "Siyah" sözcüğünün eş anlamlısı hangisidir? | kara | beyaz | gri | koyu = İkisi de aynı rengi anlatır: kara tahta, siyah tahta.
## tr-es-sesli
- Eş sesli sözcüğün anlamını cümlenin gelişinden anlarız.
- "Yüz" sözcüğü hem sayı, hem surat, hem de yüzmek eylemi olabilir.
? "Yaz aylarında çok kitap okurum." cümlesindeki "yaz" ne anlamdadır? | mevsim | yazı yazmak | kâğıt | kalem = "Aylarında" sözcüğü mevsimden söz edildiğini gösterir.
? "Çay" sözcüğü hangi cümlede "küçük akarsu" anlamındadır? | Köyün yanından bir çay akar. | Bir bardak çay içtim. | Annem çay demledi. | Çay çok sıcaktı. = "Akar" sözcüğü bunun bir akarsu olduğunu gösterir.
? "Kır" sözcüğü hangi cümlede "şehir dışındaki açık alan" anlamındadır? | Pazar günü kırda piknik yaptık. | Dalları kırma. | Saçlarına kır düşmüş. | Camı kimse kırmasın. = Piknik açık alanda yapılır; bu "kır", kırmak eylemi değildir.
? "Ocakta yemek pişiyor." ve "Ocak ayında kar yağdı." cümlelerindeki "ocak" sözcükleri için ne söylenir? | eş seslidir | eş anlamlıdır | zıt anlamlıdır | anlamları aynıdır = Biri yemek pişirilen yer, öteki yılın ilk ayıdır.
## tr-gercek-mecaz
- Gerçek anlam, sözcüğün akla ilk gelen anlamıdır.
- Mecaz anlamda sözcük, ilk anlamından uzaklaşır: "Sıcak bir gülümseme" sözünde sıcaklık ölçülmez, içtenlik anlatılır.
? Hangisinde "ağır" sözcüğü mecaz anlamdadır? | Bana çok ağır sözler söyledi. | Bu çanta çok ağır. | Ağır kutuyu iki kişi taşıdı. | Fil ağır bir hayvandır. = Söz tartılmaz; "ağır" burada kırıcı demektir.
? Hangisinde "tatlı" sözcüğü gerçek anlamdadır? | Bu karpuz çok tatlı. | Tatlı dilli bir kadındı. | Tatlı bir uykuya daldı. | Ne tatlı bir çocuk! = Karpuzun tadı dille anlaşılır, sözcük ilk anlamındadır.
? "İnce düşünceli bir arkadaşım var." cümlesinde "ince" ne demektir? | nazik ve anlayışlı | kalın olmayan | zayıf | küçük = Burada kalınlık değil, nezaket anlatılıyor.
? "Bizi sıcak karşıladılar." cümlesinde "sıcak" ne demektir? | içten | ısısı yüksek | aceleci | güneşli = Sıcak karşılamak, güler yüzle ve sevgiyle karşılamaktır.
## tr-deyim
- Deyimler genellikle mecaz anlamlıdır ve bir durumu kısaca anlatır.
- Atasözleri öğüt verir; kimin söylediği bilinmez.
? "Kulak misafiri olmak" ne demektir? | konuşulanları istemeden duymak | misafirliğe gitmek | kulağı ağrımak | yüksek sesle konuşmak = Yanımızdakiler konuşurken istemeden duyarsak bu deyimi kullanırız.
? "Etekleri zil çalmak" deyimi neyi anlatır? | çok sevinmeyi | çok korkmayı | acıkmayı | yorulmayı = Çok sevinen kişinin hâli anlatılır, gerçek zil yoktur.
? "Damlaya damlaya göl olur." atasözü neyi öğütler? | biriktirmeyi ve tutumlu olmayı | yağmuru sevmeyi | yüzmeyi | acele etmeyi = Azar azar biriktirilen, zamanla çoğalır.
? "Ağaç yaşken eğilir." atasözü neyi öğütler? | eğitimin küçük yaşta verilmesini | her yıl ağaç dikmeyi | fidanları sulamayı | ormanda dikkatli olmayı = Genç dal kolay eğilir; çocuk da küçükken kolay öğrenir.
## tr-neden-sonuc
- Neden-sonuç cümlesinde "çünkü, için, bu yüzden, -dığından" gibi sözler sık geçer.
- Karşılaştırma cümlesinde "daha, en, kadar, göre" sözcükleri kullanılır.
? "Susadığım için su içtim." cümlesinde neden hangisidir? | susamak | su içmek | bardak almak | uyumak = "Niçin su içtim?" sorusunun cevabı susamaktır.
? Hangi sözcük karşılaştırma yaparken kullanılır? | daha | çünkü | eğer | ve = Örnek: "Fil, attan daha büyüktür."
? "Çok çalıştı, bu yüzden başardı." cümlesinde sonuç hangisidir? | başarması | çalışması | yorulması | uyuması = Neden çok çalışmak, sonuç başarmaktır.
? "Trafik yoğundu, ... okula geç kaldık." boşluğuna ne gelmelidir? | bu yüzden | oysa | ama yine de | hâlbuki = "Bu yüzden" sözünden sonra sonuç gelir.
## tr-gercek-hayal
- Öznel yargı kişiden kişiye değişir: "Mavi en güzel renktir."
- Nesnel yargı herkese göre aynıdır ve kanıtlanabilir: "Bir haftada yedi gün vardır."
? Öznel cümle neyi anlatır? | kişinin duygu ve düşüncesini | herkes için aynı olan bilgiyi | ölçülebilen bir sonucu | kanıtlanmış bir olayı = Öznel yargı kişiden kişiye değişir.
? "Bana göre" sözüyle başlayan bir cümle genellikle nasıldır? | özneldir | nesneldir | soru cümlesidir | hayal ürünüdür = "Bana göre, bence" sözleri kişisel görüş bildirir.
? "Karınca, çantasını takıp okula gitti." cümlesi niçin hayal ürünüdür? | karıncalar okula gidemeyeceği için | karıncalar küçük olduğu için | okul uzak olduğu için | çanta ağır olduğu için = Çanta takmak ve okula gitmek insanlara özgüdür.
? Masallardaki olaylar için ne söylenir? | çoğu hayal ürünüdür | hepsi gerçektir | haber metnidir | deneydir = Devler, periler, konuşan hayvanlar gerçekte yoktur.
## tr-ana-fikir
- Konu "Metin neden söz ediyor?", ana fikir "Yazar bize ne anlatmak istiyor?" sorusunun cevabıdır.
- İyi bir başlık kısadır ve konuyu yansıtır.
? "Kitap okuyan çocukların sözcük dağarcığı gelişir, hayal gücü artar." cümlesinin ana fikri nedir? | Kitap okumak yararlıdır. | Çocuklar oyun oynamalıdır. | Kitaplar pahalıdır. | Hayal kurmak yorucudur. = Cümle, okumanın iki yararını sayıyor.
? Ağaç dikmeyi anlatan bir metne en uygun başlık hangisidir? | Geleceğe Bir Fidan | Deniz Macerası | Uzay Yolculuğu | Mutfakta Bir Gün = Bugün dikilen fidan ileride ağaç olur; başlık bunu sezdirir.
? Metnin konusunu bulmak için hangi soru sorulur? | Metin neden söz ediyor? | Metin kaç sayfa? | Yazar kaç yaşında? | Kitap kaç lira? = Konu neyin anlatıldığını, ana fikir ne öğretilmek istendiğini bildirir.
? Bir metnin konusu genellikle nasıl ifade edilir? | birkaç sözcükle | sayfalarca | yalnız sayıyla | resimle = Konu "arıların yaşamı" gibi kısa söylenir; ana fikir ise cümledir.
## tr-hikaye
- Hikâyenin dört temel unsuru olay, yer, zaman ve kişilerdir.
- 5N1K: ne, nerede, ne zaman, neden, nasıl, kim.
? "Kim?" sorusu hikâyenin hangi unsurunu buldurur? | kişileri | yeri | zamanı | nedeni = "Kim?" kişiyi, "Nerede?" yeri, "Ne zaman?" zamanı buldurur.
? "Elif, dün akşam bahçede kayıp kedisini buldu." cümlesinde zaman hangisidir? | dün akşam | bahçede | Elif | kedisini = "Ne zaman buldu?" sorusunun cevabı "dün akşam"dır.
? "Mert, sabah parkta eski arkadaşını gördü." cümlesinde yer hangisidir? | parkta | sabah | Mert | arkadaşını = "Nerede gördü?" sorusunun cevabı "parkta"dır.
? Hikâye genellikle hangi sırayla anlatılır? | giriş, gelişme, sonuç | sonuç, giriş, gelişme | gelişme, sonuç, giriş | yalnız sonuç = Önce tanıtım, sonra olay, en sonda çözüm gelir.
## tr-metin-turleri
- Hikâye edici metinde olay anlatılır, bilgilendirici metinde bilgi verilir, şiirde duygular dizelerle anlatılır.
- Tabloda bilgiyi bulmak için önce satır ve sütun başlıklarını oku.
? Arıların nasıl bal yaptığını anlatan metin hangi türdedir? | bilgilendirici | masal | şiir | fıkra = Metin duygu değil, bilgi vermek için yazılmıştır.
? Yazarın başından geçen bir olayı yıllar sonra anlattığı yazı türü nedir? | anı | fabl | haber | masal = Günlük olduğu gün yazılır, anı ise yıllar sonra yazılır.
? Dizelerin oluşturduğu kümeye ne denir? | kıta | sayfa | bölüm | sütun = Dört dizelik kıtaya dörtlük denir.
? Güldürürken düşündüren kısa anlatılara ne denir? | fıkra | ansiklopedi | dilekçe | tarif = Nasreddin Hoca fıkraları buna örnektir.
## tr-hece-ek
- Türkçede her hecede bir ünlü bulunur. Sözcükte kaç ünlü varsa o kadar hece vardır.
- Kök, sözcüğün anlamlı en küçük parçasıdır: "kitaplık" sözcüğünün kökü "kitap"tır.
? "Öğretmenlerimiz" sözcüğü kaç hecelidir? | 5 | 4 | 6 | 3 = Öğ-ret-men-le-ri-miz diye ayırıp tekrar sayalım.
? "Gözlük" sözcüğünün kökü hangisidir? | göz | gözlü | lük | gö = "-lük" ekini çıkarınca "göz" kalır.
? Hangisinde yapım eki alarak yeni anlam kazanmış bir sözcük vardır? | simitçi | evde | kalemi | okula = Simit yiyecektir; "-çi" ekiyle simit satan kişi olur.
? Satır sonunda "kelebek" sözcüğü hangisi gibi bölünemez? | keleb-ek | ke-lebek | kele-bek | ke-le-bek = Doğru heceleme ke-le-bek'tir; sözcük yalnız hece sonunda bölünür.
## tr-ad-sifat
- Ad varlıkları karşılar; ön ad adın özelliğini bildirir; adıl adın yerini tutar; eylem iş, oluş veya hareket bildirir.
- "Kırmızı elma" sözünde "kırmızı" ön ad, "elma" addır.
? "Küçük kedi uyudu." cümlesinde eylem hangisidir? | uyudu | küçük | kedi | cümlede yoktur = "Kedi ne yaptı?" sorusunun cevabı "uyudu"dur.
? "O, yarın gelecek." cümlesinde adıl hangisidir? | O | yarın | gelecek | cümlede yoktur = "O", gelecek kişinin adının yerini tutar.
? "Üç kalem aldım." cümlesinde "üç" sözcüğü nedir? | ön ad | eylem | adıl | özel ad = "Kaç kalem?" sorusunun cevabıdır, kalemin sayısını bildirir.
? "Küçük çocuk hızlıca koştu." cümlesinde ad hangisidir? | çocuk | küçük | hızlıca | koştu = "Koşan kim?" sorusunun cevabı "çocuk"tur; "küçük" onun özelliğidir.
## tr-buyuk-harf
- Cümleler, özel adlar, ülke, şehir, dil ve millet adları büyük harfle başlar.
- Özel ada gelen çekim ekleri kesme işaretiyle ayrılır: İzmir'e, Ali'nin.
? Şiirde dizelerin ilk harfi nasıl yazılır? | büyük | küçük | eğik | altı çizili = Her dize, yeni bir cümle gibi büyük harfle başlar.
? Dil adı hangisinde doğru yazılmıştır? | Türkçe | türkçe | TürkÇe | türKçe = Dil adları özel addır ve büyük harfle başlar.
? Sıra bildiren sayı hangisinde doğru yazılmıştır? | 4. sınıf | 4 üncü. sınıf | 4,sınıf | 4: sınıf = Sayıdan sonra konan nokta "dördüncü" diye okutur.
? "23 nisan" hangi biçimde yazılmalıdır? | 23 Nisan | 23 nisan | 23-nisan | 23'nisan = Kesin tarih bildiren ay adları büyük harfle başlar.
## tr-yazim
- "de" bağlacı "dahi" anlamı verir ve ayrı yazılır: "Ben de geldim." Yer bildiren ek bitişik yazılır: "Evde kaldım."
- Soru eki "mı, mi, mu, mü" her zaman ayrı yazılır.
? Bağlaç olan "de" hangisinde doğru yazılmıştır? | Sen de gel. | Sende gel. | Sen'de gel. | Sen-de gel. = "Sen dahi gel" anlamındadır; ayrı yazılır.
? Yer bildiren "-da" eki hangisinde doğru yazılmıştır? | Kalemim çantada. | Kalemim çanta da. | Kalemim çanta'da. | Kalemim çanta de. = "Nerede?" sorusunun cevabını veren "-da" bitişik yazılır.
? "Yarın bize geliyor ___ ?" cümlesi nasıl tamamlanır? | musun (ayrı) | musun (bitişik) | mu sun (ikiye bölünmüş) | muşsun (ayrı) = Soru eki ayrı yazılır, kişi eki ona bitişir: geliyor musun?
? "Öyle güzel ki!" cümlesinde "ki" nasıl yazılır? | ayrı | bitişik | kesme işaretiyle | büyük harfle = Bağlaç olan "ki" ayrı yazılır.
## tr-noktalama
- Soru cümlelerinin sonuna soru işareti, sevinç ve korku bildirenlerin sonuna ünlem konur.
- Eş görevli sözcükler virgülle ayrılır.
? "Ankara ( ) ya gittik." cümlesinde boşluğa hangi işaret gelir? | kesme işareti | virgül | nokta | kısa çizgi = Ankara özel addır, eki kesmeyle ayrılır: Ankara'ya.
? "Eyvah, geç kaldım" cümlesinin sonuna ne konur? | ünlem | soru işareti | virgül | kesme işareti = "Eyvah" telaş bildirir; duygu bildiren cümlenin sonuna ünlem konur.
? Konuşma çizgisi ne zaman kullanılır? | karşılıklı konuşmalarda satır başında | sayılardan sonra | adres yazarken | her cümle sonunda = Her konuşanın sözü yeni satırda çizgiyle başlar.
? Satır sonuna sığmayan sözcük bölünürken hangi işaret kullanılır? | kısa çizgi | uzun çizgi | virgül | iki nokta = Hecelerinden bölünür ve satır sonuna kısa çizgi konur.
## tr-yazma
- Mektupta tarih, hitap, asıl bölüm, selam ve imza bulunur.
- Davetiyede etkinliğin adı, günü, saati ve yeri mutlaka yazılır.
? Mektupta "Sevgili Dedeciğim," bölümüne ne denir? | hitap | imza | tarih | adres = Hitap, mektubun kime yazıldığını gösteren seslenmedir.
? Davetiyeyi okuyan kişi hangi soruların cevabını bulmalıdır? | ne, nerede, ne zaman | kaç yaşında, kaç kilo | hangi renk, hangi koku | niçin, kaç tane = Bu bilgiler yoksa davetli etkinliğe gelemez.
? Paragrafın ilk satırına nereden başlanır? | biraz içeriden | sayfanın ortasından | sağ kenardan | sayfanın altından = Bu boşluk yeni bir paragrafın başladığını gösterir.
? Zarfın üzerine ne yazılır? | alıcının ve gönderenin adresi | mektubun tamamı | yalnız tarih | bir şiir = Postacı mektubu alıcıya, bulunamazsa gönderene ulaştırır.
`),ek(`
## mat-okuma
- Sayılar sağdan başlayarak üçerli bölüklere ayrılır: birler bölüğü ve binler bölüğü.
- Basamak değeri, rakamın bulunduğu yere göre aldığı değerdir; sayı değeri rakamın kendisidir.
## mat-siralama
- Basamak sayısı çok olan doğal sayı daha büyüktür.
- En yakın onluğa yuvarlarken birler basamağı 5 veya daha büyükse yukarı yuvarlanır.
## mat-toplama
- Toplananların yeri değişse de toplam değişmez.
- Zihinden toplarken sayıyı parçala: 450 + 230 = 450 + 200 + 30.
## mat-cikarma
- Çıkarmanın sağlaması: fark + çıkan = eksilen.
- Onluk bozarken soldaki basamaktan 1 alınır, sağdaki basamağa 10 eklenir.
## mat-carpma
- Bir sayıyı 10, 100 veya 1000 ile çarparken sağına 1, 2 veya 3 sıfır eklenir.
- Çarpanların yeri değişse de çarpım değişmez.
## mat-bolme
- Bölmenin sağlaması: bölen × bölüm + kalan = bölünen.
- Kalan her zaman bölenden küçüktür.
## mat-problem
- Problemi çözerken sırayla ilerle: anla, plan yap, çöz, kontrol et.
- "Toplam" ve "kaç fazla" gibi sözlere dikkat et ama önce olayı gözünde canlandır.
## mat-kesir
- Payı paydasından küçük kesre basit kesir, payı paydasına eşit veya büyük kesre bileşik kesir denir.
- Payları eşit kesirlerden paydası küçük olan daha büyüktür.
## mat-kesir-islem
- Paydaları eşit kesirler toplanırken paylar toplanır, payda aynı kalır.
- Bir çokluğun kesrini bulmak için paydaya böl, payla çarp.
## mat-zaman
- 1 yıl 12 ay, 1 ay yaklaşık 30 gün, 1 hafta 7 gün, 1 gün 24 saattir.
- 1 saat 60 dakika, 1 dakika 60 saniyedir.
## mat-uzunluk
- 1 kilometre 1000 metre, 1 metre 100 santimetre, 1 santimetre 10 milimetredir.
- Uzun yolları kilometre, kalemin boyunu santimetre ile ölçeriz.
## mat-cevre
- Çevre, bir şeklin kenar uzunluklarının toplamıdır.
- Karenin çevresi bir kenarın 4 katıdır.
## mat-alan
- Alan, bir yüzeyin kaç birimkareyle kaplandığıdır.
- Dikdörtgende bir sıradaki kare sayısı ile sıra sayısı çarpılır.
## mat-tartma
- 1 kilogram 1000 gram, 1 gram 1000 miligramdır.
- Yarım kilogram 500 gram, çeyrek kilogram 250 gramdır.
## mat-sivi
- 1 litre 1000 mililitredir.
- Yarım litre 500 mililitre eder.
## mat-sekil
- Üçgenin 3, kare ve dikdörtgenin 4 kenarı ve 4 köşesi vardır.
- Küpün 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.
## mat-aci
- Dar açı 90 dereceden küçük, dik açı 90 derece, geniş açı 90 ile 180 derece arasındadır.
- Açı, açıölçerle ölçülür.
## mat-simetri
- Simetri doğrusu bir şekli, katlayınca üst üste gelen iki eş parçaya ayırır.
- Karenin 4, dikdörtgenin 2 simetri doğrusu vardır.
? Dairenin kaç simetri doğrusu vardır? | sayısız | 1 | 2 | 4 = Merkezden geçen her doğru daireyi iki eş parçaya ayırır.
? Hangi büyük harfin dikey simetri doğrusu vardır? | A | F | G | R = A ortadan yukarıdan aşağıya katlanınca iki yarısı örtüşür.
? Simetri doğrusu bir şekli ikiye ayırıyor. Bir parçanın uzunluğu 10 cm ise öteki parçanınki kaç cm'dir? | 10 | 5 | 20 | 15 = İki parça eş olduğu için uzunlukları da eşittir.
? Simetri doğrusundan 3 birim uzaktaki noktanın simetriği doğrudan kaç birim uzaktadır? | 3 | 6 | 1 | 0 = Nokta ve simetriği doğruya eşit uzaklıktadır.
## mat-veri
- Sütun grafiğinde sütunun yüksekliği sayıyı gösterir.
- Grafiğin başlığı ve eksen adları mutlaka yazılır.
`),ek(`
## fen-kayac
- Kayaçlar sertlik, renk ve parlaklık bakımından birbirinden farklıdır.
- Linyit, taş kömürü ve petrol yakıt olarak kullanılan yer altı kaynaklarıdır.
? Hangisi yakıt olarak kullanılır? | kömür | mermer | granit | tuz = Kömür yanınca ısı verir; ısınmada ve elektrik üretiminde kullanılır.
? Heykel yapımında sık kullanılan kayaç hangisidir? | mermer | kum | kömür | kil tozu = Mermer dayanıklıdır, yontulup parlatılabilir.
? Madenlerin çıkarıldığı yere ne denir? | maden ocağı | müze | liman | tarla = Bazı ocaklar yer altında, bazıları yer üstündedir.
? Fosil hangisi olamaz? | dün kırılan bir bardak | taşlaşmış yaprak izi | eski bir deniz kabuğu kalıntısı | taşlaşmış kemik = Fosil, çok eski zamanda yaşamış canlıların kalıntısıdır.
## fen-dunya
- Dünya'nın şekli küreye benzer.
- Dünya'nın Güneş çevresindeki dolanımı sırasında 6 saatlik fazlalıklar birikir ve 4 yılda bir gün eder.
? Güneş'in doğudan doğup batıdan batıyor gibi görünmesinin nedeni nedir? | Dünya'nın batıdan doğuya dönmesi | Güneş'in Dünya çevresinde dönmesi | Ay'ın Güneş'i çekmesi | bulutların hareket etmesi = Güneş'in kendisi yer değiştirmiyor; dönen Dünya'dır.
? Dünya kendi ekseni etrafındaki bir dönüşü ne kadar sürede tamamlar? | 24 saat | 12 saat | 1 hafta | 365 gün = 24 saat bir gün eder.
? Dünya'nın şekli hangisine benzer? | küre | küp | koni | silindir = Dünya yuvarlaktır, kutuplardan hafif basıktır.
? Artık yıl kaç gündür? | 366 | 365 | 360 | 367 = Artan 6 saatler 4 yılda bir gün eder, şubat 29 gün olur.
## fen-besin
- Proteinler büyüme ve onarımda, karbonhidrat ve yağlar enerji vermede görevlidir.
- Vitaminler ve mineraller vücudu hastalıklara karşı korur.
? Zeytinyağı ve tereyağı hangi içerik bakımından zengindir? | yağ | protein | vitamin | karbonhidrat = Yağlar enerji verir ama az miktarda yenmelidir.
? Kemik ve dişler için en gerekli mineral hangisidir? | kalsiyum | demir | iyot | sodyum = Süt, yoğurt ve peynirde bol kalsiyum vardır.
? Vitaminler en çok hangi besinlerde bulunur? | taze sebze ve meyvelerde | şekerlemelerde | cipslerde | gazlı içeceklerde = Bu yüzden her gün sebze ve meyve yemeliyiz.
? Vücudumuzun büyük bölümünü hangi madde oluşturur? | su | yağ | şeker | tuz = Vücudumuzun yarısından çoğu sudur.
## fen-beslenme
- Her besinden yeterli miktarda yemeye dengeli beslenme denir.
- Sigara ve alkol sağlığa zararlıdır; sigara dumanından da uzak durulmalıdır.
? Hangisi sağlıklı bir ara öğündür? | meyve | cips | gazlı içecek | şekerleme = Meyvede vitamin ve lif bulunur, cips ve şeker gibi zararlı değildir.
? Günlük su içmek neden önemlidir? | vücudun düzenli çalışması için | uykuyu kaçırmak için | acıkmak için | terlememek için = Su kanımızda dolaşır, besinleri taşır ve atıkları uzaklaştırır.
? Paketli gıda alırken neye bakılmalıdır? | son tüketim tarihine | paketin rengine | paketin büyüklüğüne | reklamına = Tarihi geçmiş besin hasta edebilir.
? Başkasının sigara dumanını solumaya ne denir? | pasif içicilik | dengeli beslenme | egzersiz | aşılama = Pasif içici, sigara içmediği hâlde dumandan zarar görür.
## fen-kuvvet
- Kuvvet, itme veya çekmedir.
- Kuvvet cismi hareket ettirebilir, durdurabilir, yönünü veya şeklini değiştirebilir.
? Topa vurunca yönünün değişmesi neyin etkisidir? | kuvvetin | ışığın | sesin | ısının = Kuvvet cismin hızını, yönünü ve şeklini değiştirebilir.
? Sürtünme kuvveti hangi yüzeyde daha büyüktür? | halıda | buzda | camda | cilalı parkede = Pürüzlü yüzeylerde sürtünme daha büyüktür.
? Hamuru sıkınca ne olur? | şekli değişir | kütlesi yok olur | ışık saçar | erir = Kuvvet cisimlerin şeklini değiştirebilir.
? Hareket eden bisikleti durduran nedir? | frenin uyguladığı kuvvet | güneş | zilin sesi | farın ışığı = Fren tekerleğe sürtünür ve onu yavaşlatıp durdurur.
## fen-miknatis
- Mıknatısın iki kutbu vardır: N ve S.
- Aynı kutuplar birbirini iter, zıt kutuplar birbirini çeker.
? İki mıknatısın N kutupları yaklaştırılırsa ne olur? | birbirini iter | birbirini çeker | yapışır | erir = İkisi de aynı kutuptur; aynı kutuplar iter.
? Mıknatıs hangisini çekmez? | bakır tel | demir toka | demir vida | çelik ataş = Bakır metaldir ama mıknatıs onu çekmez.
? Buzdolabı kapağının kapalı kalmasını ne sağlar? | kapaktaki mıknatıs | yapıştırıcı | kapaktaki pil | soğuk hava = Mıknatıs, kapının demir çerçevesine yapışır.
? Pusulanın iğnesi neden yön gösterir? | iğne mıknatıstır | iğne ağırdır | iğne boyalıdır | iğne plastiktir = Bu küçük mıknatısın bir ucu hep kuzeye döner.
## fen-madde-ozellik
- Maddeleri renk, koku, tat, sertlik, esneklik, pürüzlülük gibi özellikleriyle ayırt ederiz.
- Bilmediğimiz bir maddeyi asla tatmamalı ve doğrudan koklamamalıyız.
? Hangisi yumuşak bir maddedir? | pamuk | taş | cam | demir = Pamuk parmakla kolayca bastırılır; ötekiler serttir.
? Hangisi suda batar? | demir çivi | mantar tıpa | tahta kaşık | plastik top = Demir çivi suda dibe iner; tahta ve mantar yüzer.
? Bilinmeyen bir sıvı için doğru davranış hangisidir? | tatmamak ve büyüklere haber vermek | tadına bakmak | derin koklamak | ele dökmek = Sıvı zehirli ya da yakıcı olabilir.
? Hangi özellik dokunarak anlaşılır? | pürüzlülük | renk | parlaklık | şeffaflık = Renk gözle, koku burunla, pürüz dokunarak anlaşılır.
## fen-kutle
- Kütle terazi ile ölçülür; birimi gram veya kilogramdır.
- Hacim, maddenin boşlukta kapladığı yerdir.
? Sıvıların hacmi neyle ölçülür? | dereceli kap | terazi | cetvel | termometre = Kabın üzerindeki çizgiler kaç mililitre olduğunu gösterir.
? Kütleyi ölçmek için hangisi kullanılır? | terazi | metre | saat | pusula = Kütle terazi ile ölçülür, gram ya da kilogramla söylenir.
? Boş kabın kütlesine ne denir? | dara | net kütle | brüt kütle | hacim = Kap + ürün brüt, yalnız ürün net, yalnız kap daradır.
? Brüt kütle 500 g, dara 100 g ise net kütle kaç gramdır? | 400 | 600 | 500 | 100 = Net = brüt - dara: 500 - 100 = 400.
## fen-hal
- Madde katı, sıvı ve gaz hâlinde bulunabilir.
- Isı alan buz erir, ısı veren su donar, su ısınınca buharlaşır.
? Buzun suya dönüşmesine ne denir? | erime | donma | yoğuşma | buharlaşma = Erime, katının ısı alıp sıvı olmasıdır.
? Soğuk bardağın dışında su damlaları oluşmasına ne denir? | yoğuşma | erime | donma | buharlaşma = Havadaki su buharı soğuk bardağa değince suya dönüşür.
? Hangisi belirli bir şekle sahiptir? | katı | sıvı | gaz | buhar = Sıvı ve gazlar kabın şeklini alır, katı almaz.
? Çamaşırların güneşte kuruması hangi olaydır? | buharlaşma | donma | yoğuşma | erime = Çamaşırdaki su gaz hâline geçip havaya karışır.
## fen-karisim
- Tek tür maddeden oluşanlara saf madde denir.
- Karışımlar eleme, süzme ve mıknatısla ayırma gibi yöntemlerle ayrılabilir.
? Kum ile çakıl nasıl ayrılır? | eleme | mıknatısla çekme | dondurma | boyama = Kum elekten geçer, daha iri olan çakıl üstte kalır.
? Demir tozu ile kum nasıl ayrılır? | mıknatısla | eleyerek her zaman | suya boya katarak | ısıtıp dondurarak = Mıknatıs yalnız demir tozunu çeker.
? Karışımı oluşturan maddeler için hangisi doğrudur? | Kendi özelliklerini korurlar. | Hepsi yok olur. | Hepsi aynı maddeye dönüşür. | Hepsi renksiz olur. = Salatadaki domates yine domates, marul yine maruldur.
? Makarnayı suyundan ayırmak hangi yöntemdir? | süzme | eleme | mıknatısla ayırma | buharlaştırma = Süzgeç makarnayı tutar, su akar.
## fen-isik
- Gereğinden fazla ve yanlış yöne verilen ışık, ışık kirliliğine neden olur.
- Güneş doğal, ampul yapay ışık kaynağıdır.
? Hangisi ışık kaynağı değildir? | Ay | Güneş | yanan mum | yanan ampul = Ay ışık üretmez, Güneş'in ışığını yansıtır.
? Sokak lambalarının ışığı nereye yönelmelidir? | yere | gökyüzüne | evlerin içine | her yöne = Işık yola gerekir; gökyüzüne giden ışık boşa harcanır.
? Işık kirliliği neyi zorlaştırır? | yıldızları görmeyi | nefes almayı her zaman | su içmeyi | yürümeyi = Aydınlık gökyüzünde sönük yıldızlar seçilmez.
? Ampulü geliştirmesiyle tanınan mucit kimdir? | Edison | Newton | Pasteur | Graham Bell = Edison uzun süre yanan kullanışlı ampulü geliştirdi.
## fen-ses
- Ses, titreşimle oluşur.
- Yüksek ve rahatsız edici sesler gürültü kirliliğine yol açar.
? Ses hangi ortamda yayılamaz? | boşlukta | havada | suda | tahtada = Sesin yayılması için hava, su gibi bir madde gerekir.
? Kalabalığa seslenirken sesi yükselten araç hangisidir? | megafon | termometre | büyüteç | kulak tıkacı = Megafonun içinde sesi güçlendiren bir hoparlör vardır.
? Ses nasıl oluşur? | titreşimle | ışıkla | ısınmayla | mıknatısla = Gitar teli titreşince ses duyulur, durunca ses kesilir.
? Telefonu icat eden bilim insanı olarak kim bilinir? | Graham Bell | Edison | Einstein | Mendel = Graham Bell telefonu 1876'da tanıttı.
## fen-cevre
- İhtiyacımız kadar tüketmek kaynakları korur.
- Geri dönüşüm; kâğıt, cam, metal ve plastiğin yeniden kullanılmasını sağlar.
? Yeni alınan ürün bozulursa ücretsiz onarım için hangi belge gerekir? | garanti belgesi | kimlik kartı | karne | davetiye = Garanti süresinde üretici bozulan ürünü onarır ya da değiştirir.
? Paketli yiyecek alırken hangisi mutlaka kontrol edilmelidir? | son kullanma tarihi | paketin rengi | ürünün reklamı | raftaki yeri = Tarihi geçmiş yiyecek sağlığımıza zararlı olabilir.
? Atıkları azaltmanın üç adımı hangisidir? | azalt, yeniden kullan, geri dönüştür | al, kullan, at | topla, yak, göm | seç, sakla, unut = Önce az tüketmek, sonra yeniden kullanmak, en son dönüştürmek gerekir.
? Boş odada yanan lamba için ne yapmalıyız? | söndürmeliyiz | yakılı bırakmalıyız | üstünü örtmeliyiz | başka lamba yakmalıyız = Boşa yanan lamba elektriği israf eder.
## fen-elektrik
- Basit devrede pil, ampul, anahtar ve kablo bulunur.
- Devre açıksa ampul yanmaz, kapalıysa yanar. Prizle asla deney yapılmaz.
? Sağlam bir devrede anahtar kapatılınca ne olur? | akım geçer, ampul yanar | akım kesilir, ampul söner | pil dolar | kablo kısalır = Anahtar kapanınca yol tamamlanır ve elektrik dolaşır.
? Ampulün devredeki görevi nedir? | ışık vermek | enerji sağlamak | devreyi açıp kapatmak | kabloyu tutmak = Ampul elektrik enerjisini ışığa çevirir.
? Kablo kopuksa ampul ne olur? | yanmaz | daha parlak yanar | renk değiştirir | yanıp söner = Kopuk kabloda yol kesilir, elektrik ampule ulaşmaz.
? Pilin yerleştirildiği parçaya ne denir? | pil yatağı | duy | anahtar | priz = Yatak, pili sabit tutar ve uçlarını kabloya bağlar.
`),ek(`
## sos-kimlik
- Kimlik kartında ad, soyad, doğum tarihi ve kimlik numarası bulunur.
- Kronoloji, olayları oluş sırasına göre dizmektir.
? Hangisi resmî kimlik belgesidir? | kimlik kartı | sinema bileti | market fişi | davetiye = Kimlik kartını devlet verir ve her yerde geçerlidir.
? Olayları tarihleriyle bir çizgi üzerinde gösteren araç hangisidir? | zaman şeridi | kroki | pusula | sütun grafiği = Şeritte olaylar eskiden yeniye sıralanır.
? Araç kullanan kişinin hangi belgesi olmalıdır? | sürücü belgesi | pasaport | karne | kütüphane kartı = Sürücü belgesi 18 yaşından sonra sınavla alınır.
? Hangisi kimlik kartında yazar? | doğum tarihi | en sevdiği renk | boy sırası | arkadaş adı = Kartta ad, soyad, doğum tarihi ve T.C. kimlik numarası bulunur.
## sos-farklilik
- Her insanın ilgi ve yetenekleri farklıdır.
- Farklılıklara saygı duymak birlikte yaşamayı kolaylaştırır.
? Yapmaktan hoşlandığımız şeye ne denir? | ilgi | yetenek | görev | kural = İlgi hoşlanmak, yetenek ise iyi yapabilmektir.
? Üyelerinin yetenekleri farklı olan bir grupta iş nasıl paylaşılmalıdır? | herkes güçlü yanıyla katkı sağlamalı | bütün işi bir kişi yapmalı | kimse çalışmamalı | işi hep en küçük olan yapmalı = Herkes iyi yaptığı işi üstlenirse sonuç daha iyi olur.
? İlgi alanını keşfetmenin yolu hangisidir? | farklı etkinlikleri denemek | hiç denememek | yalnız izlemek | başkasını taklit etmek = Denemeden neyi seveceğimizi bilemeyiz.
? Empati ne demektir? | kendini başkasının yerine koymak | yarışmayı kazanmak | hızlı koşmak | ezberlemek = Empati kurunca arkadaşımızın ne hissettiğini anlarız.
## sos-kultur
- Millî kültürümüz; dilimiz, bayramlarımız, yemeklerimiz, oyunlarımız ve geleneklerimizdir.
- Aile büyükleri geçmiş hakkında önemli bilgiler verir.
? Hangisi millî bayramdır? | 29 Ekim Cumhuriyet Bayramı | yılbaşı | doğum günü | karne günü = 29 Ekim 1923'te Cumhuriyet ilan edildi; her yıl kutlarız.
? Aile tarihini öğrenmek için kimlerle konuşulur? | aile büyükleriyle | yabancılarla | yalnız bebeklerle | hiç kimseyle = Onlar geçmişi yaşamış, bizden önceki olayları görmüştür.
? Soy ağacı neyi gösterir? | ailedeki kuşakları | bahçedeki ağaçları | komşuları | okuldaki sınıfları = Dede, nine, anne, baba ve çocuklar soy ağacında sırayla gösterilir.
? 23 Nisan hangi bayramdır? | Ulusal Egemenlik ve Çocuk Bayramı | Zafer Bayramı | Cumhuriyet Bayramı | Gençlik ve Spor Bayramı = TBMM'nin açıldığı gün Atatürk tarafından çocuklara armağan edildi.
## sos-milli-mucadele
- Atatürk 19 Mayıs 1919'da Samsun'a çıktı.
- Türkiye Büyük Millet Meclisi 23 Nisan 1920'de Ankara'da açıldı.
? TBMM hangi yıl açıldı? | 1920 | 1919 | 1922 | 1923 = TBMM 23 Nisan 1920'de açıldı.
? TBMM hangi şehirde açıldı? | Ankara | İstanbul | Sivas | Erzurum = Ankara, 1923'te de başkent oldu.
? Büyük Taarruz hangi yıl zaferle sonuçlandı? | 1922 | 1919 | 1920 | 1923 = 30 Ağustos 1922'de zafer kazanıldı; bugün Zafer Bayramı'dır.
? Kahramanmaraş savunmasıyla anılan kahraman kimdir? | Sütçü İmam | Şahin Bey | Kâzım Karabekir | Şerife Bacı = Şahin Bey Gaziantep'te, Sütçü İmam Kahramanmaraş'ta mücadele etti.
## sos-yon
- Güneş doğudan doğar, batıdan batar.
- Krokide bir yer kuş bakışı, yaklaşık olarak çizilir.
? Güneş'in doğduğu yön hangisidir? | doğu | batı | kuzey | güney = Güneş sabah doğudan görünür.
? Yüzünü doğuya dönen kişinin arkasında hangi yön vardır? | batı | doğu | kuzey | güney = Doğunun tam karşısı batıdır.
? Ağaçların yosunlu tarafı genellikle hangi yönü gösterir? | kuzey | güney | doğu | batı = Kuzey yüz az güneş alır, nemli kalır ve yosun tutar.
? Bir yerin kuş bakışı basit çizimine ne denir? | kroki | tablo | grafik | afiş = Krokide yollar ve binalar yaklaşık yerleriyle gösterilir.
## sos-cevre
- Dağ, ova, plato ve vadi başlıca yer şekilleridir.
- Hava olayları kısa sürede değişir; iklim uzun yılların ortalamasıdır.
? Çevresine göre alçakta kalan geniş düzlüğe ne denir? | ova | dağ | tepe | vadi = Konya Ovası ve Çukurova buna örnektir.
? Akarsuyun açtığı uzun çukura ne denir? | vadi | plato | ada | yarımada = Akarsu toprağı uzun yıllar aşındırarak vadi açar.
? Hava olaylarını inceleyen bilim dalı hangisidir? | meteoroloji | arkeoloji | jeoloji | astronomi = Meteoroloji hava tahminlerini hazırlar.
? Dört tarafı suyla çevrili kara parçasına ne denir? | ada | yarımada | ova | vadi = Türkiye'nin en büyük adası Gökçeada'dır.
## sos-afet
- Deprem, sel, heyelan ve çığ doğal afetlerdendir.
- Deprem sırasında "çök, kapan, tutun" hareketi yapılır.
? Dağ yamacından kopan kar kütlesinin kaymasına ne denir? | çığ | sel | heyelan | erozyon = Çığ, dik ve çok karlı yamaçlarda görülür.
? Acil yardım için hangi numara aranır? | 112 | 100 yıl | 444 | 123 = Ambulans, itfaiye ve polise 112'den ulaşılır.
? Şimşek çakıp yıldırım düşerken nerede durmak tehlikelidir? | ağaç altında | evin içinde | okul binasında | alışveriş merkezinde = Yıldırım çoğunlukla yüksek ve sivri yerlere düşer.
? Aşırı yağıştan sonra suların taşmasına ne denir? | sel | çığ | deprem | kuraklık = Sel, evlere ve tarlalara zarar verebilir.
## sos-teknoloji
- Teknoloji hayatı kolaylaştırır; bilinçli kullanılmazsa zarar verebilir.
- Tekerlek, yazı, matbaa ve ampul önemli buluşlardandır.
? Kitapların hızla çoğaltılmasını sağlayan buluş hangisidir? | matbaa | pusula | teleskop | termometre = Matbaadan önce kitaplar elle yazılarak çoğaltılırdı.
? Telefonu icat etmesiyle tanınan mucit kimdir? | Graham Bell | Thomas Edison | Cezerî | Wright Kardeşler = Edison ampulü, Wright Kardeşler uçağı geliştirdi.
? Uzağı yakın gösteren alet hangisidir? | teleskop | mikroskop | pusula | barometre = Teleskopla gezegen ve yıldızlar incelenir.
? İnternette tanımadığın biri adresini isterse ne yaparsın? | vermem ve büyüğüme söylerim | hemen veririm | fotoğraf da yollarım | buluşmaya giderim = Adres, telefon ve okul adı gibi bilgiler gizli tutulmalıdır.
## sos-ekonomi
- İhtiyaç yaşamak için gereklidir, istek olmasa da yaşayabileceğimiz şeydir.
- Bütçe, gelir ve giderin planlanmasıdır.
? Gelir ile giderin planlanmasına ne denir? | bütçe | fatura | üretim | istek = Bütçe, paramızı neye harcayacağımızı önceden gösterir.
? Harcamayıp biriktirdiğimiz paraya ne denir? | birikim | borç | gider | fiyat = Birikim, ileride gereken bir şey için saklanır.
? 100 TL harçlığın 60 TL'sini harcayan kaç TL biriktirir? | 40 | 60 | 160 | 100 = 100 - 60 = 40.
? Alışverişe çıkmadan önce ne yapmak israfı azaltır? | ihtiyaç listesi hazırlamak | aç karnına gitmek | her indirimi almak | listesiz gezmek = Liste, gereksiz şeyler almamızı önler.
## sos-meslek
- Tarım, hayvancılık, sanayi, ticaret ve turizm ekonomik faaliyetlerdir.
- Her meslek toplum için değerlidir.
? Buğday yetiştirmek hangi ekonomik faaliyettir? | tarım | turizm | sanayi | ticaret = Tarım, toprağı işleyip ürün yetiştirmektir.
? Ham maddenin fabrikada ürüne dönüştürülmesi hangisidir? | sanayi | tarım | balıkçılık | ormancılık = Örnek: pamuktan kumaş, sütten peynir yapılması.
? Arı yetiştiriciliğine ne denir? | arıcılık | seracılık | bağcılık | dokumacılık = Arıcılar arılardan bal ve polen elde eder.
? Zonguldak en çok hangi madenle tanınır? | taş kömürü | altın | bor | mermer = Türkiye'de taş kömürü en çok Zonguldak'tan çıkarılır.
## sos-vatandas
- Haklarımız olduğu gibi sorumluluklarımız da vardır.
- Çocukların eğitim, sağlık, oyun ve korunma hakkı vardır.
? Çocuk Haklarına Dair Sözleşme hangi tarihte kabul edildi? | 20 Kasım 1989 | 23 Nisan 1920 | 29 Ekim 1923 | 19 Mayıs 1919 = Bu yüzden 20 Kasım Dünya Çocuk Hakları Günü'dür.
? Eğitim hakkına karşılık hangi sorumluluğumuz vardır? | derslerimize özen göstermek | okula oyuncak getirmek | vergi ödemek | oy kullanmak = Her hak yanında bir sorumluluk getirir.
? Bağımsızlığımızın simgesi hangisidir? | bayrağımız | okul çantası | futbol topu | takvim = Bayrak ve İstiklal Marşı bağımsızlığımızı gösterir.
? İstiklal Marşı'nın şairi kimdir? | Mehmet Akif Ersoy | Osman Zeki Üngör | Namık Kemal | Orhan Veli = Şiir 12 Mart 1921'de millî marş kabul edildi.
## sos-dunya
- Türkiye'nin komşuları: Yunanistan, Bulgaristan, Gürcistan, Ermenistan, Nahçıvan (Azerbaycan), İran, Irak ve Suriye.
- Her ülkenin kendine özgü kültürü vardır.
? Dünyada kaç kıta vardır? | 7 | 4 | 5 | 10 = Asya, Avrupa, Afrika, Kuzey Amerika, Güney Amerika, Okyanusya ve Antarktika.
? Başkenti Taşkent olan Türk cumhuriyeti hangisidir? | Özbekistan | Azerbaycan | Kazakistan | Kırgızistan = Azerbaycan'ın başkenti Bakü, Kazakistan'ınki Astana'dır.
? Türkiye'nin kuzeybatısındaki komşu hangisidir? | Bulgaristan | İran | Irak | Suriye = Bulgaristan'a Kapıkule sınır kapısından geçilir.
? Azerbaycan'ın başkenti hangisidir? | Bakü | Tiflis | Tahran | Atina = Bakü, Hazar Denizi kıyısındadır.
`),ek(`
## ing-rules
- "Be quiet, please." sessiz olun demektir.
- Olumsuz kural "Don't" ile başlar: Don't run in the classroom.
? "Stand up" ne demektir? | ayağa kalk | otur | sessiz ol | kapıyı kapat = "Sit down" otur, "stand up" ayağa kalk demektir.
? "Raise your hand" ne demektir? | elini kaldır | elini yıka | kapıyı aç | sus = "Raise" kaldırmak, "hand" el demektir.
? "Don't shout" ne demektir? | bağırma | bağır | koşma | gülme = "Shout" bağırmak; "Don't" yapma anlamı verir.
? "Open your book" ne demektir? | kitabını aç | kitabını kapat | kitabını ver | kitabını al = "Open" açmak, "book" kitap demektir.
## ing-nation
- "Where are you from?" nerelisin diye sorar.
- Ülke adı "Turkey", milliyet "Turkish" olur.
? She is from Spain. She is ___. | Spanish | Spain | Turkish | English = Ülke Spain, millet Spanish.
? İngilizcede millet adları nasıl yazılır? | büyük harfle başlar | küçük harfle başlar | tırnak içinde yazılır | kısaltılarak yazılır = Örnek: Turkish, Spanish, Japanese.
? "She is Italian." cümlesinde kişi nerelidir? | Italy | India | Iran | Iraq = "Italian" İtalyan demektir; İtalyanlar Italy'den gelir.
? "Where is he from?" ne sorar? | nereli olduğunu | kaç yaşında olduğunu | adının ne olduğunu | neyi sevdiğini = "Where ... from" nereli olduğunu sorar.
## ing-can
- "I can swim." yüzebilirim, "I can't swim." yüzemem demektir.
- Soru yaparken "Can" başa gelir: Can you cook?
? "I can ride a bike." ne demektir? | bisiklet sürebilirim | bisiklet sürmeyi severim | bisikletim var | bisiklet süremem = "Ride a bike" bisiklet sürmek demektir.
? "Can you jump?" sorusuna olumlu cevap hangisidir? | Yes, I can. | Yes, I am. | No, I can't. | Yes, I do. = "Can you" sorusuna "I can" ile cevap verilir.
? "He ___ play the piano." (çalamaz) | can't | can | is | does = "Can" yapabilir, "can't" yapamaz demektir.
? "draw" ne demektir? | resim çizmek | dans etmek | tırmanmak | pişirmek = Örnek: "I can draw a cat." Kedi çizebilirim.
## ing-free
- "I like reading." okumayı severim demektir.
- Hoşlanmadığımız şey için "I don't like" deriz.
? "playing chess" ne demektir? | satranç oynamak | top oynamak | ip atlamak | yüzmek = "Chess" satranç demektir.
? "Yüzmeyi severim." hangisidir? | I like swimming. | I don't like swimming. | Do you like swimming? | She likes swimming. = "Swimming" yüzmek demektir; "like"tan sonra "-ing" gelir.
? "What do you do in your free time?" ne sorar? | boş zamanında ne yaparsın | kaç yaşındasın | saat kaç | nerede yaşarsın = "Free time" boş zaman demektir.
? "listening to music" ne demektir? | müzik dinlemek | müzik aleti almak | şarkı yazmak | konsere gitmek = "Listen" dinlemek, "music" müzik demektir.
## ing-day
- "What time is it?" saat kaç demektir.
- Tam saatlerde "o'clock" kullanılır: It's seven o'clock.
? "I get up at seven." ne demektir? | saat yedide kalkarım | saat yedide yatarım | yedi yaşındayım | yedide okula giderim = "Get up" kalkmak, "at seven" saat yedide demektir.
? "have breakfast" ne demektir? | kahvaltı yapmak | öğle yemeği yemek | akşam yemeği yemek | uyumak = "Breakfast" kahvaltıdır; "have" ile kullanılır.
? "It's half past three." saat kaçtır? | 03.30 | 02.30 | 03.00 | 03.15 = "Half past three", üç buçuk demektir.
? "go to bed" ne demektir? | yatmak | uyanmak | yıkanmak | giyinmek = "Bed" yatak demektir.
## ing-science
- "Where is the ball?" top nerede diye sorar.
- in: içinde, on: üstünde, under: altında.
? "The book is on the table." kitap nerededir? | masanın üstünde | masanın altında | masanın içinde | masanın arkasında = "On" üstünde demektir.
? "under" ne demektir? | altında | üstünde | içinde | yanında = "Under the table" masanın altında demektir.
? "magnet" ne demektir? | mıknatıs | büyüteç | pil | balon = "Magnet" demiri çeken maddedir.
? "The cat is in the box." kedi nerededir? | kutunun içinde | kutunun üstünde | kutunun altında | kutunun önünde = "In" içinde, "box" kutu demektir.
## ing-jobs
- "What does your father do?" babanın mesleği ne diye sorar.
- Meslek söylerken "a / an" kullanılır: She is a doctor.
? "farmer" ne demektir? | çiftçi | itfaiyeci | aşçı | pilot = "Farm" çiftlik demektir.
? "A ___ teaches students." | teacher | pilot | farmer | dentist = "Teach" öğretmek, "teacher" öğretmen demektir.
? "dentist" ne demektir? | diş hekimi | hemşire | terzi | berber = Dentist dişlerimizi iyileştirir.
? "She is ___ engineer." | an | a | the two | many = "Engineer" ünlü sesle başlar, bu yüzden "an" gelir.
## ing-clothes
- "What are you wearing?" ne giyiyorsun demektir.
- Havayı sorarken "What's the weather like?" deriz.
? It's cold. Put on your ___. | coat | shorts | sunglasses | T-shirt = "Cold" soğuk, "coat" palto demektir.
? "coat" ne demektir? | palto | etek | çorap | şapka = Palto kışın giyilir: "Put on your coat."
? "It's snowy" ne demektir? | hava karlı | hava güneşli | hava rüzgârlı | hava yağmurlu = "Snow" kar demektir.
? "shoes" ne demektir? | ayakkabı | eldiven | atkı | gömlek = "Socks" çorap, "shoes" ayakkabıdır.
## ing-friends
- "He" erkek, "she" kız için kullanılır.
- "She has got brown eyes." onun kahverengi gözleri var demektir.
? "tall" ne demektir? | uzun boylu | kısa boylu | zayıf | genç = "Tall" uzun boylu, "short" kısa boylu demektir.
? "He has got curly hair." ne demektir? | kıvırcık saçı var | düz saçı var | kısa boylu | gözlüklü = "Curly" kıvırcık, "hair" saç demektir.
? "Ayşe is my friend. ___ is ten." | She | He | It | They = Ayşe kızdır; kızlar için "she", erkekler için "he" kullanılır.
? "straight hair" ne demektir? | düz saç | kıvırcık saç | kısa saç | sarı saç = "Straight" düz, "curly" kıvırcık demektir.
## ing-food
- "Would you like some juice?" meyve suyu ister misin demektir.
- "Yes, please." evet lütfen, "No, thanks." hayır teşekkürler demektir.
? "I'm hungry." ne demektir? | acıktım | susadım | yoruldum | üşüdüm = "Hungry" aç, "thirsty" susamış demektir.
? "I'm thirsty." diyen kişiye ne verilir? | water | bread | rice | meat = "Thirsty" susamış demektir; susayana su verilir.
? "cheese" ne demektir? | peynir | zeytin | yumurta | bal = "Cheese" kahvaltıda yediğimiz peynirdir.
? "Would you like some milk?" sorusuna nazik ret hangisidir? | No, thanks. | No! | Go away. | I can't swim. = "Thanks" eklemek cevabı nazik yapar.
`),ek(`
## din-ifade
- Bir işe başlarken "Bismillah" denir.
- Teşekkür ve şükür, güzel ahlakın parçasıdır.
? Yemek bitince şükür için ne denir? | Elhamdülillah | Günaydın | İyi geceler | Hoşça kal = Allah'a hamdolsun anlamına gelir.
? "Selamün aleyküm" sözüne ne karşılık verilir? | Aleyküm selam | Güle güle | Afiyet olsun | Geçmiş olsun = "Selam sizin de üzerinize olsun" demektir.
? Hasta birine ne denir? | Geçmiş olsun | Afiyet olsun | Güle güle kullan | Hayırlı yolculuklar = Bu söz hastalığın bir an önce geçmesini diler.
? Gelecekte yapılacak bir iş için ne söylenir? | İnşallah | Maşallah | Estağfurullah | Elveda = "Allah izin verirse" demektir.
## din-islam
- İslam; inanç, ibadet ve güzel ahlaktan oluşur.
- Allah'ın birliğine inanmak İslam'ın temelidir.
? Hangisi bir ibadettir? | namaz kılmak | top oynamak | resim yapmak | uyumak = İbadet, Allah'a kulluk için yapılan davranıştır.
? İmanın şartı kaçtır? | 6 | 5 | 4 | 3 = Allah'a, meleklere, kitaplara, peygamberlere, ahirete, kaza ve kadere inanmak.
? İslam'ın şartı kaçtır? | 5 | 6 | 4 | 3 = Kelime-i şehadet, namaz, oruç, zekât ve hac.
? Hangisi güzel ahlaka örnektir? | doğru sözlü olmak | yalan söylemek | alay etmek | hakkını yemek = Güzel ahlak; doğruluk, saygı ve yardımseverlik gibi davranışlardır.
## din-kuran
- Kur'an-ı Kerim Hz. Muhammed'e vahyedilmiştir.
- Kur'an surelerden, sureler ayetlerden oluşur.
? Kur'an-ı Kerim'in bölümlerine ne denir? | sure | ünite | bölüm başlığı | kıta = Sureler de ayetlerden oluşur.
? Surelerdeki cümlelere ne denir? | ayet | hadis | dua kitabı | dize = Ayetler bir araya gelerek sureleri oluşturur.
? Kur'an'da kaç sure vardır? | 114 | 30 | 23 | 99 = İlk sure Fâtiha, son sure Nâs'tır; cüz sayısı ise 30'dur.
? Hz. Muhammed'in sözlerine ne denir? | hadis | ayet | sure | cüz = Ayet Allah'ın sözü, hadis Hz. Muhammed'in sözüdür.
## din-ahlak
- Büyüklere saygı, küçüklere sevgi güzel ahlaktandır.
- Verdiğimiz sözü tutmak güven kazandırır.
? Arkadaşın düşerse ne yaparsın? | yardım ederim | gülerim | görmezden gelirim | fotoğrafını çekerim = Zor anda destek olmak iyi arkadaşlığın gereğidir.
? Hangisi dürüst davranıştır? | bulduğu parayı sahibine vermek | kopya çekmek | yalan söylemek | eşya saklamak = Bize ait olmayan şeyi sahibine vermek dürüstlüktür.
? Hata yapınca ne demek güzeldir? | özür dilerim | bana ne | sen yaptın | bilmiyorum = Özür dilemek hatamızı fark ettiğimizi gösterir.
? Komşumuza karşı nasıl davranmalıyız? | saygılı ve yardımsever | gürültücü | ilgisiz | kavgacı = Komşular birbirine en yakın yardım edebilecek kişilerdir.
## din-peygamber
- Hz. Muhammed 571 yılında Mekke'de doğdu.
- Güvenilirliği nedeniyle ona "el-Emin" denirdi.
? Hz. Muhammed hangi yıl doğdu? | 571 | 610 | 622 | 632 = 571'de Mekke'de doğdu, 610'da peygamber oldu.
? Hz. Muhammed'in Mekke'den Medine'ye göç etmesine ne denir? | hicret | hac | umre | miraç = Hicret 622 yılında gerçekleşti.
? Güvenilirliği nedeniyle Hz. Muhammed'e ne denirdi? | el-Emin | es-Sıddık | el-Faruk | Zinnureyn = "el-Emin" güvenilir kişi demektir.
? Ona sütannelik yapan kimdir? | Halime | Âmine | Hatice | Ayşe = Hz. Halime onu çocukken yanında büyüttü.
## din-temizlik
- Temizlik hem sağlığımız hem ibadetlerimiz için önemlidir.
- Abdest alırken eller, yüz ve kollar yıkanır, başa mesh edilir, ayaklar yıkanır.
? Abdest alırken suyu nasıl kullanmalıyız? | israf etmeden | bol bol akıtarak | hiç kullanmadan | musluğu açık unutarak = İbadet ederken bile suyu boşa harcamamak gerekir.
? Yemekten önce ve sonra ne yapılır? | eller yıkanır | koşulur | uyunur | top oynanır = Önce mikroplardan, sonra yemek artıklarından temizleniriz.
? Su bulunmadığında abdest yerine ne yapılır? | teyemmüm | gusül | oruç | dua = Teyemmüm temiz toprakla yapılır.
? Abdestte ayaklar nereye kadar yıkanır? | topuklarla birlikte | dizlere kadar | yalnız parmaklar | bele kadar = Ayakları topuklarla yıkamak abdestin farzlarındandır.
`),ek(`
## ih-insan
- Her insan değerlidir ve saygıyı hak eder.
- İnsan olmak; düşünmek, duygularını ifade etmek ve sorumluluk almaktır.
? İnsanların doğuştan sahip olduğu haklara ne denir? | insan hakları | okul kuralları | oyun hakları | trafik işaretleri = Yaşama, eğitim ve sağlık hakkı bunlardandır.
? Hangisi insana değer vermeyi gösterir? | dinlemek ve saygı duymak | alay etmek | dışlamak | ad takmak = Dinlemek, karşımızdakinin fikrini önemsediğimizi gösterir.
? İnsan haklarının "devredilemez" olması ne demektir? | başkasına verilemez | parayla satılabilir | yalnız yetişkinlere aittir | her yıl yenilenir = Hiç kimse yaşama hakkını satamaz ya da başkasına bırakamaz.
? Engelli bir arkadaşımıza nasıl davranmalıyız? | eşit ve saygılı | görmezden gelerek | acıyarak alay ederek | oyuna almayarak = Engeli olması onun haklarını azaltmaz.
## ih-hak
- Özgürlüğümüz başkasının hakkının başladığı yerde sınırlanır.
- Haklar herkes içindir.
? Geceleri yüksek sesle müzik dinlemek neyi ihlal eder? | başkalarının dinlenme hakkını | oy hakkını | miras hakkını | seyahat hakkını = Gece komşular uyur ve dinlenir.
? Hangisi temel haklardandır? | yaşama hakkı | sıra atlama hakkı | gürültü hakkı | kopya hakkı = Yaşama hakkı olmadan öteki haklar kullanılamaz.
? Düşünceni söylerken neye dikkat etmelisin? | kimseyi incitmemeye | en yüksek sesle bağırmaya | sözü kesmeye | alay etmeye = Eleştirirken hakaret etmemek gerekir.
? Sağlık hakkı ne demektir? | hasta olunca tedavi görebilmek | istediği ilacı tek başına almak | okula gitmemek | hiç aşı olmamak = Herkes doktora ve ilaca ulaşabilmelidir.
## ih-adalet
- Adalet, herkese hakkını vermektir.
- Eşitlik herkese aynı hakkın tanınmasıdır; adalet bazen ihtiyaca göre destek vermeyi gerektirir.
? Pastayı kişi sayısına göre eş dilimlemek neyi gözetir? | adaleti | gürültüyü | yarışı | tembelliği = Eş dilimlerde kimse az ya da çok almaz.
? Tekerlekli sandalye kullananlar için rampa yapılması neyi sağlar? | eşit erişim | ayrımcılık | cezayı | israfı = Merdiven çıkamayanlar da binaya girebilir.
? Oyunda kuralların herkese aynı uygulanması nedir? | adil davranış | kayırma | haksızlık | hile = Kimseye ayrıcalık tanınmaz.
? Haksızlığa uğrayınca ne yapmalıyız? | güvendiğimiz bir büyüğe anlatmalıyız | kavga etmeliyiz | susup küsmeliyiz | aynısını başkasına yapmalıyız = Büyüğümüz hakkımızı korumamıza yardım eder.
## ih-uzlasi
- Anlaşmazlıkta önce sakinleş, sonra karşındakini dinle.
- "Ben dili" suçlamadan duygunu anlatır: "Sözüm kesilince üzülüyorum."
? Hangisi "ben dili"dir? | Eşyam izinsiz alınınca üzülüyorum. | Sen hep böylesin! | Hırsız mısın? | Senin yüzünden! = Ben dili kendi duygumuzu anlatır, kimseyi suçlamaz.
? İki tarafın ortak bir çözümde buluşmasına ne denir? | uzlaşma | kavga | inat | küslük = Uzlaşmada iki taraf da karardan memnun olur.
? Kavga eden arkadaşlarını görünce ne yaparsın? | bir büyüğe haber veririm | kavgayı kızıştırırım | videoya çekerim | taraf tutup bağırırım = Araya girersek yaralanabiliriz; büyükler kavgayı güvenle durdurur.
? Çözüm ararken ilk adım hangisidir? | sorunu dinleyip anlamak | ceza vermek | bağırmak | kaçmak = Sorunu anlamadan doğru çözüm bulunamaz.
## ih-kural
- Kurallar birlikte yaşamayı düzenler.
- Demokraside kararlar seçim ve oylamayla alınır; azınlığın görüşüne de saygı duyulur.
? Sınıf başkanı nasıl belirlenir? | oylamayla | kurayla kavga ederek | en uzun olan seçilir | kimse seçmez = Her öğrencinin bir oyu vardır; en çok oy alan seçilir.
? Halkın kendi yöneticisini seçtiği yönetime ne denir? | demokrasi | krallık | korsanlık | tekel = Demokraside yönetme yetkisi halktan gelir.
? Kurallar olmazsa ne olur? | karışıklık çıkar | herkes daha güvende olur | sıra kendiliğinden oluşur | kazalar biter = Herkes istediğini yaparsa düzen ve güven kalmaz.
? Oy kullanırken doğru davranış hangisidir? | kendi düşüncesine göre gizlice oy vermek | başkasının yerine oy vermek | iki kez oy atmak | baskıyla oy istemek = Gizli oy, kimsenin baskı altında kalmamasını sağlar.
## ih-birlik
- Yurttaş, bir devlete bağlı olan ve haklarıyla sorumlulukları bulunan kişidir.
- Yardımlaşma toplumu güçlendirir.
? Hangisi iyi bir yurttaş davranışıdır? | ortak eşyaları korumak | park bankını kırmak | çöp atmak | sırayı bozmak = Park, otobüs ve okul eşyaları hepimizindir.
? Kızılay hangi alanda çalışır? | yardım ve kan bağışı | film yapımı | trafik cezası | spor yorumculuğu = Kızılay ihtiyacı olanlara çadır, yiyecek ve kan ulaştırır.
? Ağaçlandırma çalışmasına katılmak neye örnektir? | toplumsal sorumluluk | israf | ayrımcılık | kural ihlali = Çevremiz için gönüllü çalışmak topluma katkıdır.
? Ülkeyi yönetecek kişileri yurttaşlar nasıl belirler? | seçimde oy kullanarak | kura çekerek | yaşa bakarak | yarışma yaparak = Yurttaşlar milletvekillerini ve cumhurbaşkanını oylarıyla seçer.
## tf-yaya
- Karşıya geçmeden önce dur, sola, sağa, tekrar sola bak.
- Yaya geçidi, üst geçit ve alt geçit güvenli geçiş yerleridir.
? Yayalar için kırmızı ışık yanınca ne yapılır? | beklenir | koşarak geçilir | geçilir | geri geri yürünür = Yeşil yanınca yine iki yana bakıp geçeriz.
? Üçgen trafik levhaları genellikle neyi bildirir? | tehlikeyi | park yerini | yasağı | hastaneyi = Örnek: kaygan yol, okul geçidi, viraj levhaları.
? Park etmiş araçların arasından geçmek neden tehlikelidir? | sürücü seni göremeyebilir | araçlar sıcaktır | yol uzar | ışıklar söner = Boyumuz araçtan kısa kalır, birden yola çıkmış oluruz.
? "Dur" levhası hangi şekildedir? | sekizgen | üçgen | daire | kare = Kırmızı ve sekiz kenarlıdır, uzaktan kolayca tanınır.
## tf-yolcu
- Araçta her zaman emniyet kemeri takılır.
- Çocuklar arka koltukta oturur; bisiklete binerken kask takılır.
? Otomobilde küçük çocuklar için boyuna ve kilosuna uygun ne kullanılmalıdır? | çocuk koltuğu | yastık | tabure | battaniye = Kemer küçük çocuğa büyük gelir; çocuk koltuğu onu doğru tutar.
? Bisiklete binerken hangisi şarttır? | kask | parmak arası terlik | kulaklık | şemsiye = Kask, düşünce başımızı korur.
? Bisikletin önündeki ışık ne renk olmalıdır? | beyaz | kırmızı | yeşil | mavi = Önde beyaz, arkada kırmızı ışık bulunur.
? Bisiklet, bisiklet yolu olmayan yerde yolun neresinden sürülür? | sağından | solundan | ortasından | kaldırımdan = Türkiye'de araçlar gibi bisiklet de yolun sağından gider.
## tf-ilkyardim
- Kazada önce kendi güvenliğini sağla, sonra bir büyüğe haber ver ve 112'yi ara.
- Bilmeden yaralıyı hareket ettirmek zarar verebilir.
? Kaza görünce aranacak acil numara hangisidir? | 112 | 118 0 | 186 | 185 = Ambulans, polis ve itfaiyeye tek numaradan ulaşılır.
? 112 ararken önce ne söylenir? | olayın yeri ve ne olduğu | en sevdiğin yemek | okul numaran | hava durumu = Yeri bilinmezse ekip yardıma gelemez.
? Burnu kanayan kişi nasıl durmalıdır? | başını hafif öne eğmeli | başını arkaya atmalı | yüzüstü yatmalı | zıplamalı = Baş arkaya atılırsa kan boğaza kaçar.
? Küçük bir sıyrıkta ilk yapılacak nedir? | temiz suyla yıkamak | toprak sürmek | kirli bezle silmek | üstüne üflemek = Su, yaradaki kir ve mikropları uzaklaştırır.
## tf-cevre
- Toplu taşıma kullanmak trafik yoğunluğunu ve hava kirliliğini azaltır.
- Kara, hava, deniz ve demir yolu başlıca ulaşım türleridir.
? Tren hangi ulaşım türüne girer? | demir yolu | hava yolu | deniz yolu | boru hattı = Tren raylar üzerinde gider.
? Kaldırımdaki sarı kabartmalı yol kimler içindir? | görme engelliler | bisikletliler | sürücüler | satıcılar = Kabartmalar ayakla ve bastonla hissedilir, yönü gösterir.
? Hangisi toplu taşıma aracıdır? | metro | otomobil | motosiklet | bisiklet = Metro aynı anda yüzlerce kişiyi taşır.
? Uçak hangi ulaşım türüne girer? | hava yolu | kara yolu | deniz yolu | demir yolu = Uçak havaalanından kalkar, havada gider.
## sn-gorsel
- Ana renkler kırmızı, sarı ve mavidir.
- Müzelerde eserlere dokunulmaz.
? Desenli, sırlı ve fırında pişirilen duvar süsleme sanatımız hangisidir? | çini | ebru | hat | minyatür = İznik ve Kütahya çinileri çok ünlüdür.
? Kırmızı ile sarı karışınca hangi renk olur? | turuncu | yeşil | mor | pembe = Kırmızı + sarı turuncu, sarı + mavi yeşil, kırmızı + mavi mor olur.
? Dağ, deniz ve orman gibi doğa görünümlerini konu alan resme ne denir? | peyzaj | portre | natürmort | karikatür = Portre insanı, natürmort cansız nesneleri anlatır.
? Güzel yazı yazma sanatımıza ne denir? | hat | ebru | çini | tezhip = Hat sanatçısına hattat denir.
## sn-muzik
- Notalar: do, re, mi, fa, sol, la, si.
- İstiklal Marşı okunurken hazır ol duruşunda durulur.
? "Sol" notasından sonra hangisi gelir? | la | fa | si | do = Sıra: do, re, mi, fa, sol, la, si.
? Notaların yazıldığı beş çizgiye ne denir? | porte | beste | ritim | nakarat = Notalar porte çizgilerinin üstüne ve arasına yazılır.
? Hangisi üflemeli çalgıdır? | ney | davul | bağlama | keman = Ney üflenerek, bağlama telle, davul vurarak çalınır.
? "Piano" sesin gürlüğü için ne anlatır? | hafif | kuvvetli | hızlı | kalın = "Forte"nin tersidir.
## sn-beden
- Oyuna başlamadan önce ısınma hareketleri yapılır.
- Spor sonrası soğuma ve su içme unutulmamalıdır.
? Isınma hareketleri neyi azaltır? | sakatlanmayı | gücü | neşeyi | dikkati = Isınan kaslar daha esnek olur.
? Hareket ederken en uygun içecek hangisidir? | su | kola | kahve | enerji içeceği = Terleyince su kaybederiz; su bunu yerine koyar.
? Hangisi takım sporudur? | voleybol | halter | yüksek atlama | tek kişilik jimnastik = Voleybolda her takımda altı oyuncu oynar.
? Ata sporumuz sayılan güreş türü hangisidir? | yağlı güreş | masa tenisi | buz pateni | golf = Kırkpınar yağlı güreşleri her yıl Edirne'de yapılır.
`),yeniKonu("turkce",`
# Okuma ve Yazma Atölyesi
## tr-at-gercek | Gerçek ve Hayal Ürünü
r yan | Gerçek mi, hayal mi? | school:Okula giden çocuk; fox:Konuşan tilki
- Yaşanabilecek olaylar gerçek, yaşanması mümkün olmayanlar hayal ürünüdür.
- Masallarda ve fabllarda hayal ürünü ögeler çok bulunur: konuşan hayvanlar, uçan halılar gibi.
! "Ali okula yürüdü." gerçek; "Ali bulutların üstünde yürüdü." hayal ürünüdür.
? Masaldaki hangi cümle gerçek hayatta olamaz? | Tilki kargaya güzel sözler söyledi. | Karga ağaca kondu. | Tilki ormanda dolaştı. | Karganın ağzında peynir vardı. = Hayvanlar insan gibi konuşamaz, bu hayal ürünüdür.
? Hangisi gerçek olabilir? | Ayşe bahçeye fidan dikti. | Ağaç Ayşe'ye teşekkür etti. | Güneş gülerek el salladı. | Kalem kendi kendine yazdı. = Fidan dikmek herkesin yapabileceği bir iştir.
? Konuşan hayvanların olduğu, sonunda ders veren kısa öykülere ne denir? | fabl | anı | haber | mektup = "Ağustos Böceği ile Karınca" bir fabldır.
? Hangisi masal ögesidir? | sihirli değnek | otobüs durağı | okul çantası | sınıf tahtası = Gerçekte sihir yoktur, masallarda bulunur.
e gerçek=Yağmur yağdı; hayal=Yağmur şarkı söyledi; fabl=hayvanlı ders veren öykü
d Fabllarda hayvanlar insan gibi konuşabilir. | D
d "Kedim bana mektup yazdı." gerçek bir olaydır. | Y
b Yaşanması mümkün olmayan olaylar ___ ürünüdür. | hayal
## tr-at-baslik | Başlık, Konu ve Ana Fikir
r akis | Metni anlama | open-book:Oku; thinking-face:Konuyu bul; light-bulb:Ana fikri bul
- Konu, metinde neyden söz edildiğidir. Ana fikir, yazarın bize vermek istediği asıl düşüncedir.
- Başlık kısa olur ve konuyu sezdirir.
! Konuyu bulmak için "Ne anlatılıyor?", ana fikri bulmak için "Neden anlatılıyor?" diye sor.
? "Metinde ne anlatılıyor?" sorusunun cevabı nedir? | konu | ana fikir | başlık | yazar = Konu, metnin neden söz ettiğidir.
? Ağaçların havayı temizlediğini ve korunmaları gerektiğini anlatan metnin ana fikri hangisidir? | Ağaçları korumalıyız. | Ağaçlar yeşildir. | Ormanda yürünür. | Yapraklar dökülür. = Metin ağaçların yararını anlatıp korunmalarını istiyor.
? Diş fırçalamayı anlatan bir metne en uygun başlık hangisidir? | Sağlıklı Dişler | Uzay Yolculuğu | Kış Sporları | Eski Oyunlar = Başlık konuyla ilgili ve kısa olmalıdır.
? Yazarın okuyucuya vermek istediği asıl düşünceye ne denir? | ana fikir | başlık | paragraf | olay yeri = Konu anlatılan şey, ana fikir verilmek istenen düşüncedir.
d Başlık genellikle metnin en uzun cümlesidir. | Y
d Ana fikir, yazarın asıl mesajıdır. | D
b Metinde sözü edilen şeye ___ denir. | konu
## tr-at-sirala | Olayları Sıralama ve Neden Sonuç
r akis | Neden ve sonuç | cloud-with-rain:Yağmur yağdı; umbrella:Şemsiye açtık
- Bir öyküde olaylar giriş, gelişme ve sonuç bölümlerinde anlatılır.
- "Çünkü, için, bu yüzden, -dığından" sözleri neden sonuç ilişkisi kurar.
! "Yağmur yağdığı için maç ertelendi." Neden: yağmur. Sonuç: maçın ertelenmesi.
? Öyküde kişiler ve yer genellikle hangi bölümde tanıtılır? | giriş | gelişme | sonuç | başlık = Girişte okur kahramanlarla ve yerle tanışır.
? "Geç yattığı için sabah uyanamadı." cümlesinde neden hangisidir? | geç yatması | uyanamaması | sabah olması | okula gitmesi = "Niçin uyanamadı?" sorusunun cevabı geç yatmasıdır.
? Hangisinde neden sonuç ilişkisi vardır? | Hava soğuk olduğundan mont giydim. | Montum mavi renklidir. | Bahçede iki ağaç var. | Kardeşim resim yapıyor. = Soğuk hava neden, mont giymek sonuçtur.
? Doğru sıra hangisidir? | tohum ekildi - filiz çıktı - çiçek açtı | çiçek açtı - tohum ekildi - filiz çıktı | filiz çıktı - çiçek açtı - tohum ekildi | çiçek açtı - filiz çıktı - tohum ekildi = Bitki önce tohumdur, sonra filizlenir, en son çiçek açar.
e giriş=kişiler tanıtılır; gelişme=olaylar ilerler; sonuç=olay çözülür
b Susadım, ___ su içtim. | bu yüzden
d "Çünkü" sözcüğü bir neden bildirir. | D
`),yeniKonu("matematik",`
# Problem Çözme Atölyesi
## mt-at-adim | Problem Çözme Adımları
r akis | Çözüm yolu | eyes:Anla; memo:Planla; triangular-ruler:Çöz; check-mark-button:Kontrol et
- Önce problemi anla: Neler verilmiş, ne isteniyor?
- Sonra plan yap, işlemi uygula ve sonucu kontrol et.
! Ali'nin 45 lirası var. 18 liralık kitap alırsa 45 - 18 = 27 lirası kalır. Kontrol: 27 + 18 = 45.
? Problem çözerken ilk adım hangisidir? | problemi anlamak | sonucu yazmak | işlemi kontrol etmek | tahmin etmeden geçmek = Ne verildiğini ve ne istendiğini bilmeden işlem seçilemez.
? Bir sınıfta 14 kız, 17 erkek öğrenci var. Sınıf mevcudu kaçtır? | 31 | 3 | 30 | 32 = 14 + 17 = 31.
? 6 kutunun her birinde 8 kalem varsa toplam kaç kalem vardır? | 48 | 14 | 42 | 56 = 6 × 8 = 48.
? 72 fındık 9 çocuğa eşit paylaştırılırsa her birine kaç fındık düşer? | 8 | 9 | 7 | 63 = 72 ÷ 9 = 8.
? 250 sayfalık kitabın 95 sayfası okundu. Kaç sayfa kaldı? | 155 | 165 | 345 | 145 = 250 - 95 = 155.
? Tanesi 12 lira olan 4 defter alan Ece 50 lira verdi. Kaç lira para üstü alır? | 2 | 48 | 38 | 4 = 4 × 12 = 48; 50 - 48 = 2.
e toplama=hepsi kaç; çıkarma=kaç kaldı; bölme=eşit paylaşma
d Sonucu kontrol etmek gereksizdir. | Y
b Eşit grupların toplamını kısa yoldan bulmak için ___ yaparız. | çarpma
## mt-at-oruntu | Sayı Örüntüleri
r akis | 5 ekle | =5:beş; =10:on; =15:on beş; =20:yirmi
- Örüntüde sayılar belli bir kurala göre artar ya da azalır.
- Kuralı bulmak için yan yana iki sayının farkına bak.
! 5, 10, 15, 20: kural "5 ekle"dir. Sıradaki sayı 25 olur.
? 3, 7, 11, 15 örüntüsünde sıradaki sayı kaçtır? | 19 | 18 | 20 | 17 = Her adımda 4 artıyor: 15 + 4 = 19.
? 100, 90, 80, 70 örüntüsünün kuralı nedir? | 10 çıkar | 10 ekle | 20 çıkar | 5 çıkar = 100 - 10 = 90, 90 - 10 = 80.
? 2, 4, 8, 16 örüntüsünde sıradaki sayı kaçtır? | 32 | 18 | 24 | 20 = Her sayı öncekinin 2 katı: 16 × 2 = 32.
? 1250, 1500, 1750 örüntüsünde sıradaki sayı kaçtır? | 2000 | 1800 | 1850 | 2250 = Her adımda 250 artıyor: 1750 + 250 = 2000.
? 9, 18, 27, 36 örüntüsünde sıradaki sayı kaçtır? | 45 | 44 | 46 | 54 = 9'ar artıyor: 36 + 9 = 45.
e 2,4,6=2 ekle; 30,25,20=5 çıkar; 1,3,9=3 ile çarp
d 4, 8, 12, 16 örüntüsünde kural 4 eklemektir. | D
b 20, 17, 14, 11 örüntüsünde sıradaki sayı ___ olur. | 8
`),yeniKonu("fen",`
# Gözlem ve Deney
## fn-at-bilim | Bilim İnsanı Gibi Çalışalım
r akis | Deney basamakları | thinking-face:Merak et; speech-balloon:Tahmin et; test-tube:Dene; memo:Kaydet
- Bilimsel çalışma merak ve soruyla başlar; tahmin, deney, gözlem ve sonuçla sürer.
- Beş duyumuzla ya da araçlarla bilgi toplamaya gözlem denir.
! Deneyde yalnızca bir şeyi değiştirirsek sonucun nedenini anlayabiliriz.
? Deneyden önce yapılan "bence şöyle olacak" açıklamasına ne denir? | tahmin | sonuç | gözlem | kayıt = Deney, tahminimizin doğru olup olmadığını gösterir.
? Hangisi ölçüm yapan bir araçtır? | termometre | silgi | makas | fırça = Termometre sıcaklığı derece olarak ölçer.
? Sıcaklık hangi araçla ölçülür? | termometre | cetvel | terazi | kronometre = Terazi kütleyi, cetvel uzunluğu, termometre sıcaklığı ölçer.
? Güneş ışığının bitkiye etkisini araştıran biri neyi değiştirmelidir? | yalnız ışığı | ışığı ve suyu | toprağı ve suyu | bitkinin türünü ve saksıyı = Su ve toprak aynı kalmalı ki farkın ışıktan geldiği anlaşılsın.
e cetvel=uzunluk; terazi=kütle; kronometre=süre; termometre=sıcaklık
d Bilim insanları gözlemlerini kaydeder. | D
d Deneyde her şeyi aynı anda değiştirmek gerekir. | Y
b Duyularımızla bilgi toplamaya ___ denir. | gözlem
## fn-at-geridon | Geri Dönüşüm ve Tasarruf
r yan | Neler ayrılır? | newspaper:Kâğıt; jar:Cam; canned-food:Metal; lotion-bottle:Plastik
- Kâğıt, cam, plastik ve metal ayrı toplanırsa yeniden kullanılabilir.
- Suyu ve elektriği gereksiz kullanmamak kaynakları korur.
! Atık piller çöpe atılmaz; atık pil kutusuna bırakılır.
? Atık piller nereye atılmalıdır? | atık pil kutusuna | toprağa | dereye | mutfak çöpüne = Pildeki zararlı maddeler toprağı ve suyu kirletir.
? Hangisi geri dönüştürülebilir? | cam şişe | yemek artığı | ıslak mendil | kirli peçete = Cam, kâğıt, metal ve plastik geri dönüştürülür.
? Hangisi su tasarrufu sağlar? | Diş fırçalarken musluğu kapatmak | Musluğu açık bırakmak | Hortumla balkon yıkamak | Damlayan musluğu tamir etmemek = Boşa akan su, kullanılmadan gider.
? Ağaçların kesilmesini azaltmak için neyi geri dönüştürmeliyiz? | kâğıdı | camı | pili | taşı = Kâğıt ağaçtan elde edilir.
d Boş odanın lambasını kapatmak tasarruftur. | D
b Kullanılmış maddelerin yeniden işlenmesine geri ___ denir. | dönüşüm
`),yeniKonu("sosyal",`
# Para, Teknoloji ve Çevre
## sb-at-butce | Bütçe Planlayalım
r yan | İhtiyaç mı, istek mi? | bread:Besin; coat:Giysi; teddy-bear:Oyuncak; lollipop:Şeker
- İhtiyaç, yaşamak için gerekli olandır; istek, olmasa da yaşayabileceğimiz şeydir.
- Gelirimize göre harcamalarımızı planlamaya bütçe yapmak denir.
! Önce ihtiyaçları al, sonra para kalırsa istekleri düşün.
? Hangisi temel ihtiyaçtır? | besin | oyuncak araba | çıkartma | ikinci top = Yemeden yaşayamayız; oyuncak gibi şeyler istektir.
? Gelir ve giderleri planlamaya ne denir? | bütçe | reklam | ticaret | sayım = Bütçe yapan kişi parasını bilinçli kullanır.
? Harçlığının bir kısmını kumbaraya atan çocuk ne yapmış olur? | tasarruf | israf | alışveriş | bağış = Harcamayıp saklamak tasarruftur.
? Hangisi bilinçli tüketici davranışıdır? | Son kullanma tarihine bakmak | Reklamı görünce hemen almak | Fiş istememek | İhtiyacı olmayanı almak = Tarihi geçmiş ürün sağlığa zararlı olabilir.
e gelir=kazanılan para; gider=harcanan para; tasarruf=biriktirme
d Her istediğimiz şey ihtiyaçtır. | Y
b Gereksiz harcamaya ___ denir. | israf
## sb-at-teknoloji | Teknoloji ve Hayatımız
r yan | Teknoloji | telephone:Telefon; laptop:Bilgisayar; television:Televizyon; light-bulb:Ampul
- Teknoloji işlerimizi kolaylaştırır; bilinçsiz kullanılırsa sağlığımıza zarar verebilir.
- İcatlar ihtiyaçlardan doğar.
! İnternette tanımadığın kişilere ad, adres ve fotoğraf gönderme.
? İnternette tanımadığın biri adresini isterse ne yapmalısın? | vermeyip büyüğüne söylemek | adresi yazmak | fotoğraf göndermek | gizlice buluşmak = Kişisel bilgilerimizi yabancılara vermeyiz.
? Ampulü geliştirip yaygınlaştıran mucit olarak bilinen kimdir? | Edison | Newton | Mimar Sinan | Piri Reis = Edison'un ampulü uzun süre yanabildiği için yaygınlaştı.
? Uzun süre ekrana bakmanın en olası zararı hangisidir? | göz yorgunluğu | boyun uzaması | daha iyi uyku | güçlü kaslar = Ara verip uzağa bakmak gözleri dinlendirir.
? Hangisi iletişim aracıdır? | telefon | buzdolabı | ütü | fırın = İletişim araçları haberleşmemizi sağlar.
d Şifremizi arkadaşlarımızla paylaşmalıyız. | Y
d Teknolojik ürünler ihtiyaçlardan doğmuştur. | D
b Yeni bir araç ya da yöntem bulmaya ___ denir. | icat
`),yeniKonu("ingilizce",`
# More Words
## en-at-hava | Weather and Seasons (Hava ve Mevsimler)
r yan | Weather | sun:sunny; cloud-with-rain:rainy; cloud-with-snow:snowy; wind-face:windy
- Sunny: güneşli. Rainy: yağmurlu. Cloudy: bulutlu. Snowy: karlı. Windy: rüzgârlı.
- Spring: ilkbahar. Summer: yaz. Autumn: sonbahar. Winter: kış.
! "What's the weather like?" (Hava nasıl?) sorusuna "It's sunny." diye cevap verilir.
? "Rainy" ne demektir? | yağmurlu | güneşli | karlı | rüzgârlı = "Rain" yağmur demektir.
? "Kış" İngilizce nasıl söylenir? | winter | summer | spring | autumn = "Winter" kış, "summer" yaz, "spring" ilkbahar, "autumn" sonbahardır.
? "It's snowy." cümlesi ne anlama gelir? | Hava karlı. | Hava sıcak. | Hava bulutlu. | Hava rüzgârlı. = "Snow" kar, "snowy" karlı demektir.
? Yaz mevsimi hangisidir? | summer | winter | autumn | spring = "Summer" en sıcak mevsimdir.
e sunny=güneşli; cloudy=bulutlu; windy=rüzgârlı; snowy=karlı
d "Autumn" ilkbahar demektir. | Y
b It is ___ . (güneşli) | sunny
## en-at-gunluk | Daily Routines (Günlük İşler)
r akis | My day | alarm-clock:wake up; bread:breakfast; school:school; bed:go to bed
- Wake up: uyanmak. Have breakfast: kahvaltı yapmak. Go to school: okula gitmek.
- Do homework: ödev yapmak. Go to bed: yatmak.
! "I wake up at seven o'clock." (Saat yedide uyanırım.)
? "Wash my face" ne demektir? | yüzümü yıkamak | dişimi fırçalamak | saçımı taramak | elimi kurulamak = "Wash" yıkamak, "face" yüz demektir.
? "Ödev yapmak" İngilizce nasıl söylenir? | do homework | go to bed | wake up | play games = "Homework" ödev demektir.
? "I go to bed at nine." cümlesi ne anlatır? | Saat dokuzda yatarım. | Saat dokuzda uyanırım. | Saat dokuzda yemek yerim. | Saat dokuzda okula giderim. = "Go to bed" yatmak, "nine" dokuz demektir.
e wake up=uyanmak; go to school=okula gitmek; go to bed=yatmak
d "Wake up" yatmak demektir. | Y
b I ___ up at seven. (uyanırım) | wake
`),yeniKonu("din",`
# Güzel Davranışlar
## dk-at-nezaket | Selamlaşma ve Güzel Söz
r yan | Güzel sözler | waving-hand:Merhaba; folded-hands:Teşekkür ederim; handshake:Özür dilerim
- Selam vermek, teşekkür etmek ve özür dilemek insanları birbirine yaklaştırır.
- Güzel söz söylemek ve kimseyle alay etmemek güzel ahlaktandır.
? Bize yardım eden birine ne deriz? | Teşekkür ederim. | Bana ne. | Geç kaldın. | Git buradan. = Teşekkür, yapılan iyiliği fark ettiğimizi gösterir.
? Hangisi güzel bir davranıştır? | selam vermek | alay etmek | sözünü kesmek | lakap takmak = Selam, insanlar arasında yakınlık kurar.
? Arkadaşına yanlışlıkla çarpan biri ne yapmalıdır? | özür dilemeli | gülmeli | kaçmalı | onu suçlamalı = İstemeden olsa bile özür dilemek nezakettir.
e teşekkür=iyiliğe karşılık; özür=hatayı kabul; selam=karşılaşma sözü
d Kimseye kırıcı lakap takmamalıyız. | D
b Yanlış yapınca ___ dileriz. | özür
## dk-at-paylas | Paylaşma ve Yardımlaşma
r yan | Paylaşalım | books:Kitap; wrapped-gift:Hediye; bread:Yiyecek
- Sahip olduklarımızı ihtiyacı olanlarla paylaşmak sevgi ve dostluğu artırır.
- Yardım ederken karşımızdakini incitmemeye dikkat ederiz.
? Yardım ederken nelere dikkat etmeliyiz? | karşımızdakini incitmemeye | herkese duyurmaya | karşılık istemeye | başa kakmaya = Yardımı gösteriş yapmadan, nazikçe yapmalıyız.
? Hangisi yardımlaşma örneğidir? | Yaşlı komşunun poşetini taşımak | Sırayı bozmak | Oyuncağı saklamak | Çöpü yere atmak = Karşılık beklemeden destek olmak yardımlaşmadır.
? Kitaplarını ihtiyacı olan okula gönderen biri ne yapmış olur? | paylaşma | israf | yarışma | tartışma = Elindekini başkasıyla bölüşmek paylaşmadır.
d Yardımlaşma toplumdaki dostluğu güçlendirir. | D
b Sahip olduklarımızı başkalarıyla ___ güzel bir davranıştır. | paylaşmak
`),ek(`
## tr-at-gercek
? Masalların başında söylenen tekerlemeli sözlerden biri hangisidir? | Bir varmış, bir yokmuş. | Sayın müdürüm, | Özetle söylersek, | Hava durumuna göre, = Bu sözler masalın gerçek olmadığını sezdirir.
? "Uçan halıyla okula gittim." cümlesi için hangisi doğrudur? | Hayal ürünüdür. | Gerçektir. | Haber cümlesidir. | Deney sonucudur. = Halı gerçekte uçamaz.
? Hangi metin türünde olağanüstü olaylar en çok görülür? | masal | dilekçe | yemek tarifi | haber = Masallarda devler, periler ve sihirli eşyalar vardır.
? Hangisi yaşanmış bir olay olabilir? | Dedem köyde arı yetiştirdi. | Dedem bulutu cebine koydu. | Arı dedeme şiir okudu. | Kovan yürüyüp pazara gitti. = Arı yetiştirmek gerçekte yapılan bir iştir.
## tr-at-baslik
? Bir paragrafta yardımcı düşünceler neyi destekler? | ana fikri | yazarın adını | sayfa numarasını | resimleri = Örnek ve ayrıntılar ana fikri güçlendirir.
? Başlık yazarken hangisine dikkat edilir? | kısa olmasına ve konuyu sezdirmesine | çok uzun olmasına | sonucu tek tek anlatmasına | küçük harfle başlamasına = Uzun başlık akılda kalmaz, ilgisiz başlık okuru yanıltır.
? Arıların bal yapışını anlatan metnin konusu hangisidir? | arılar ve bal | denizler | trafik kuralları | uzay = Konu, metnin neden söz ettiğidir.
? Ana fikri bulmak için hangi soruyu sorarız? | Yazar bize ne söylemek istiyor? | Metin kaç satır? | Yazı ne renk? | Kitap kaç lira? = Cevabı, yazının vermek istediği düşüncedir.
## tr-at-sirala
? "Ödevimi bitirdiğim için parka gittim." cümlesinde sonuç hangisidir? | parka gitmek | ödevi bitirmek | okula gitmek | uyumak = Neden ödevin bitmesi, sonuç parka gitmektir.
? Olayın çözüme ulaştığı bölüm hangisidir? | sonuç | giriş | başlık | gelişme = Hikâye giriş, gelişme ve sonuçtan oluşur.
? Sabah yapılan işlerde doğru sıra hangisidir? | uyandım - kahvaltı yaptım - okula gittim | okula gittim - uyandım - kahvaltı yaptım | kahvaltı yaptım - okula gittim - uyandım | okula gittim - kahvaltı yaptım - uyandım = Önce uyanır, sonra yer, en son okula gideriz.
? Cümlede neden bildiren sözcük hangisidir? "Üşüdüm çünkü pencere açıktı." | çünkü | üşüdüm | pencere | açıktı = Pencerenin açık olması üşümenin nedenidir.
## mt-at-adim
? Bir otobüste 34 yolcu vardı; 12'si indi, 7'si bindi. Kaç yolcu oldu? | 29 | 39 | 22 | 53 = 34 - 12 = 22; 22 + 7 = 29.
? Günde 15 sayfa okuyan biri 1 haftada kaç sayfa okur? | 105 | 22 | 90 | 75 = 1 hafta 7 gündür: 7 × 15 = 105.
? 3 paket süt 60 liraysa 1 paket kaç liradır? | 20 | 180 | 63 | 30 = 60 ÷ 3 = 20.
? Bir bahçede 8 sıra, her sırada 7 fidan var. 6 fidan kurursa kaç fidan kalır? | 50 | 56 | 62 | 21 = 8 × 7 = 56; 56 - 6 = 50.
## mt-at-oruntu
? 500, 450, 400 örüntüsünde sıradaki sayı kaçtır? | 350 | 300 | 390 | 450 = Her adımda 50 azalıyor: 400 - 50 = 350.
? 1, 2, 4, 7, 11 örüntüsünde sıradaki sayı kaçtır? | 16 | 15 | 14 | 22 = Artış 1, 2, 3, 4 diye büyüyor; sıradaki artış 5: 11 + 5 = 16.
? 6, 12, 18, ___, 30 örüntüsünde boşluğa ne gelir? | 24 | 22 | 26 | 20 = 6'şar artıyor: 18 + 6 = 24.
? 64, 32, 16 örüntüsünde sıradaki sayı kaçtır? | 8 | 4 | 12 | 0 = Her sayı öncekinin yarısı: 16 ÷ 2 = 8.
## fn-at-bilim
? Kütle hangi araçla ölçülür? | terazi | cetvel | termometre | saat = Kütle gram ve kilogramla söylenir.
? Deney sonunda elde edilen bilgiye ne denir? | sonuç | soru | tahmin | merak = Sonuç, deneyin bize ne öğrettiğidir.
? Koku hangi duyu organımızla algılanır? | burun | göz | kulak | deri = Koku burun, tat dil, ses kulakla algılanır.
? Laboratuvarda hangisi güvenli bir davranıştır? | Bilmediğin maddeyi koklamamak ve tatmamak | Maddelerin tadına bakmak | Koşarak dolaşmak | Kırık camı elle toplamak = Bilmediğimiz madde zehirli olabilir.
## fn-at-geridon
? Geri dönüşüm sembolü nasıldır? | birbirini izleyen üç ok | kırmızı daire | sarı yıldız | mavi damla = Üç ok, maddenin dönüp yeniden kullanıldığını anlatır.
? Hangisi elektrik tasarrufu sağlar? | Kullanmadığın cihazı kapatmak | Buzdolabını açık bırakmak | Gündüz bütün lambaları yakmak | Televizyonu boş odada açık tutmak = Bekleme durumundaki cihazlar bile elektrik harcar.
? Plastik atıklar doğaya atılırsa ne olur? | Uzun yıllar yok olmaz. | Hemen çürür. | Toprağı zenginleştirir. | Suya karışınca kaybolur. = Plastik toprakta yüzlerce yıl kalabilir.
? Kullanmadığın sağlam oyuncaklar için en iyisi hangisidir? | ihtiyacı olana vermek | çöpe atmak | kırmak | yakmak = Eşya yeniden kullanılır, bir çocuk da sevinir.
## sb-at-butce
? 100 lirası olan biri 65 liralık harcama yaparsa kaç lirası kalır? | 35 | 45 | 165 | 25 = 100 - 65 = 35.
? İhtiyaç listesi ne işe yarar? | gereksiz alışverişi önler | fiyatları düşürür | parayı çoğaltır | reklam yapar = Listeye bağlı kalan kişi yalnız gerekeni alır, bütçesini korur.
? Satın alınan ürün için satıcıdan hangisi istenir? | fiş ya da fatura | kimlik | karne | davetiye = Bozuk ürünü geri verirken belge gerekir.
? Hangisi giderdir? | elektrik faturası | maaş | kira geliri | satıştan kazanılan para = Gider harcanan, gelir kazanılan paradır.
## sb-at-teknoloji
? Hangisi teknolojiyi bilinçli kullanmaktır? | Ekran süresini sınırlamak | Gece boyu oyun oynamak | Her bağlantıya tıklamak | Şifreyi herkese söylemek = Süre sınırı göz sağlığımızı ve derslerimizi korur.
? Eskiden haberleşmek için hangisi kullanılırdı? | mektup | tablet | görüntülü arama | e-posta = Mektup günler sonra ulaşırdı, telefon ise hemen ulaştırır.
? İnternette seni rahatsız eden bir mesaj alırsan ne yaparsın? | bir büyüğüme gösteririm | gizlerim | aynı şekilde cevap veririm | adresimi yazarım = Büyüğümüz mesajı engellememize ve çözüm bulmamıza yardım eder.
? Telefonu icat eden olarak bilinen kimdir? | Graham Bell | Edison | Newton | İbni Sina = Telefon, sesi uzağa iletmek için geliştirildi.
## en-at-hava
? "Spring" hangi mevsimdir? | ilkbahar | sonbahar | yaz | kış = İlkbaharda ağaçlar çiçek açar.
? "Hava bulutlu." hangisidir? | It's cloudy. | It's sunny. | It's windy. | It's rainy. = "Cloud" bulut, "cloudy" bulutlu demektir.
? "Windy" ne demektir? | rüzgârlı | karlı | sıcak | soğuk = "Wind" rüzgâr demektir.
? Yılda kaç mevsim vardır? (How many seasons?) | four | two | three | twelve = Spring, summer, autumn, winter: dört mevsim.
## en-at-gunluk
? "Go to school" ne demektir? | okula gitmek | eve dönmek | ders çalışmak | oyun oynamak = "Go" gitmek, "school" okul demektir.
? "Uyanmak" İngilizce hangisidir? | wake up | go to bed | have lunch | sit down = "Wake up" uyanmak, "go to bed" yatmak demektir.
? "I do my homework in the evening." ne anlatır? | Akşam ödevimi yaparım. | Sabah kahvaltı yaparım. | Akşam televizyon izlerim. | Öğlen uyurum. = "In the evening" akşamleyin demektir.
? "Seven o'clock" hangi saattir? | 7.00 | 6.00 | 11.00 | 17.30 = "Seven" yedi, "o'clock" tam saat demektir.
## dk-at-nezaket
? Sabah karşılaştığımız birine ne deriz? | Günaydın. | İyi geceler. | Hoşça kal. | Geçmiş olsun. = Sabah "Günaydın", gece "İyi geceler" denir.
? Hasta olan arkadaşımıza ne deriz? | Geçmiş olsun. | Güle güle kullan. | Afiyet olsun. | Hayırlı yolculuklar. = Bu söz hastaya iyi dileğimizi bildirir.
? Biri konuşurken ne yapmalıyız? | sözünü kesmeden dinlemeliyiz | bağırmalıyız | arkamızı dönmeliyiz | gülmeliyiz = Söz kesmek karşımızdakini üzer.
? Yemek yiyen birine ne denir? | Afiyet olsun. | Kolay gelsin. | Geçmiş olsun. | Tebrikler. = Yemeğin yarasın demektir.
? Çalışan birini görünce ne deriz? | Kolay gelsin. | İyi uykular. | Güle güle. | Afiyet olsun. = İşinin kolay geçmesini dileriz.
## dk-at-paylas
? Hangisi paylaşmaya örnektir? | Beslenmesini unutan arkadaşıyla yiyeceğini bölüşmek | Silgisini saklamak | Sıraya kaynak yapmak | Oyuncağı elinden almak = Kendi yiyeceğini bölüşmek paylaşmaktır.
? İhtiyaç sahiplerine yardım etmek toplumda neyi artırır? | dayanışmayı | kıskançlığı | kavgayı | israfı = Birlikte hareket eden toplum güçlenir.
? Kardeşine dersinde yardım eden çocuk hangi davranışı gösterir? | yardımseverlik | bencillik | cimrilik | kabalık = Karşılık beklemeden yapılan destek yardımseverliktir.
? Hayvanlar için kapı önüne su koymak neyi gösterir? | merhameti | israfı | tembelliği | kibri = Merhamet, canlılara acıyıp onları korumaktır.
? Hangisi yardım ederken yanlış bir tutumdur? | yaptığı iyiliği başa kakmak | gizlice yardım etmek | güler yüzlü olmak | karşılık beklememek = İyiliği sürekli hatırlatmak karşımızdakini incitir.
`),yeniKonu("turkce",`
# Dil Bilgisi Atölyesi
## tr-db-hece | Ses, Hece ve Satır Sonu
r yan | Ayıralım | =ki-tap:kitap; =o-kul:okul; =çi-çek:çiçek
- Türkçede her hecede yalnızca bir ünlü (sesli) harf bulunur. Sözcükte kaç ünlü varsa o kadar hece vardır.
- Ünlüler: a, e, ı, i, o, ö, u, ü. Öteki harfler ünsüzdür.
- Satır sonuna sığmayan sözcük hecelerinden ayrılır ve kısa çizgi konur.
! "Öğretmen" sözcüğünde ö, e, e olmak üzere üç ünlü vardır: öğ-ret-men.
? "Kelebek" sözcüğü kaç hecelidir? | 3 | 2 | 4 | 5 = Ke-le-bek: üç ünlü, üç hece.
? Türkçede kaç ünlü harf vardır? | 8 | 6 | 10 | 21 = a, e, ı, i, o, ö, u, ü.
? Hangisi doğru hecelenmiştir? | a-ra-ba | ar-ab-a | arab-a | a-rab-a = Her hecede yalnız bir ünlü bulunur.
? Hangisi ünlü harftir? | ü | k | m | t = Ünlü harfler tek başına okunabilir: a, e, ı, i, o, ö, u, ü.
? "Bilgisayar" sözcüğünde kaç hece vardır? | 4 | 3 | 5 | 2 = Bil-gi-sa-yar.
? Hangisi tek heceli bir sözcüktür? | süt | kedi | elma | masa = İçinde tek ünlü harf vardır: ü.
e kalem=2 hece; top=1 hece; kelebek=3 hece
d Her hecede bir ünlü harf bulunur. | D
b Ünlü olmayan harflere ___ harf denir. | ünsüz/sessiz
## tr-db-tur | Ad, Sıfat ve Eylem
r yan | Sözcük türleri | =ad:kedi; =sıfat:sarı; =eylem:koşmak
- Varlıkları ve kavramları karşılayan sözcükler addır (isim).
- Adları renk, biçim, sayı ya da durum yönünden belirten sözcükler sıfattır.
- İş, oluş ve hareket bildiren sözcükler eylemdir (fiil).
! "Küçük kız hızlı koştu." cümlesinde kız ad, küçük sıfat, koştu eylemdir.
? "Kırmızı balon uçtu." cümlesinde sıfat hangisidir? | kırmızı | balon | uçtu | hiçbiri = "Nasıl balon?" sorusunun cevabı "kırmızı"dır.
? Hangisi eylemdir? | okudu | kitap | mavi | okul = "Ne yaptı?" sorusunun cevabıdır, iş bildirir.
? Hangisi addır? | masa | büyük | güldü | üç = Masa bir eşyanın adıdır.
? "Üç elma aldım." cümlesinde sayı bildiren sözcük hangisidir? | üç | elma | aldım | cümlede yok = "Kaç elma?" sorusunun cevabı "üç"tür.
? Hangisi özel addır? | Ankara | şehir | nehir | çocuk = Özel ad tek bir varlığın adıdır ve büyük harfle başlar.
? Hangisinde özel ad doğru yazılmıştır? | Ayşe İzmir'de oturuyor. | ayşe İzmir'de oturuyor. | Ayşe izmir'de oturuyor. | Ayşe İzmirde oturuyor. = Kişi ve şehir adı büyük başlar, ek kesmeyle ayrılır.
e ad=varlık adı; sıfat=adı niteler; eylem=iş ve hareket
d Özel adlar büyük harfle başlar. | D
b İş ve hareket bildiren sözcüklere ___ denir. | eylem/fiil
`),yeniKonu("matematik",`
# Günlük Hayatta Matematik
## mt-gh-para | Paralarımız ve Alışveriş
r yan | Türk lirası | =1 TL:100 kuruş; =50 kr:yarım lira; =25 kr:çeyrek lira
- 1 Türk lirası 100 kuruştur.
- Para üstü, verilen paradan tutar çıkarılarak bulunur.
! 20 lira verip 13 lira 50 kuruşluk alışveriş yapan 6 lira 50 kuruş geri alır.
? 3 lira kaç kuruştur? | 300 | 30 | 3000 | 103 = 1 lira = 100 kuruş: 3 × 100 = 300.
? 250 kuruş kaç lira kaç kuruştur? | 2 lira 50 kuruş | 25 lira | 20 lira 50 kuruş | 2 lira 5 kuruş = 200 kuruş 2 liradır, geriye 50 kuruş kalır.
? Dört tane 25 kuruş kaç lira eder? | 1 | 4 | 25 | 100 = 4 × 25 = 100 kuruş, yani 1 lira.
? 50 lira veren biri 37 liralık alışverişte ne kadar para üstü alır? | 13 lira | 23 lira | 87 lira | 17 lira = 50 - 37 = 13.
? Tanesi 7 lira olan 5 kalem kaç lira eder? | 35 | 12 | 30 | 75 = 5 × 7 = 35.
? 100 lirayı 4 kardeş eşit paylaşırsa her birine kaç lira düşer? | 25 | 20 | 40 | 96 = 100 ÷ 4 = 25.
e 1 lira=100 kuruş; yarım lira=50 kuruş; çeyrek lira=25 kuruş
d 2 tane 50 kuruş 1 lira eder. | D
b 1 lira ___ kuruştur. | 100/yüz
## mt-gh-takvim | Zaman ve Takvim
r yan | Zaman birimleri | =1 sa:60 dk; =1 dk:60 sn; =1 yıl:12 ay
- 1 dakika 60 saniye, 1 saat 60 dakika, 1 gün 24 saattir.
- 1 hafta 7 gün, 1 yıl 12 ay ve genellikle 365 gündür. Artık yıl 366 gündür.
! Yarım saat 30 dakika, çeyrek saat 15 dakikadır.
? 2 saat kaç dakikadır? | 120 | 60 | 200 | 100 = 1 saat 60 dakikadır: 2 × 60 = 120.
? 3 hafta kaç gündür? | 21 | 14 | 30 | 37 = 1 hafta 7 gündür: 3 × 7 = 21.
? 1 yıl 6 ay kaç aydır? | 18 | 16 | 7 | 24 = 1 yıl 12 aydır: 12 + 6 = 18.
? 14.45'ten 15.15'e kaç dakika vardır? | 30 | 70 | 45 | 15 = 15.00'e 15 dakika, sonra 15 dakika daha: 30.
? Artık yıl kaç yılda bir gelir? | 4 | 2 | 10 | 7 = Dört yılda bir şubat 29 gün çeker, o yıl 366 gün olur.
? Şubat ayı hangi mevsimdedir? | kış | ilkbahar | yaz | sonbahar = Kış ayları aralık, ocak ve şubattır.
e 1 saat=60 dakika; 1 gün=24 saat; 1 yıl=12 ay
d Bir dakika 100 saniyedir. | Y
b Çeyrek saat ___ dakikadır. | 15
`),yeniKonu("fen",`
# Merak Köşesi
## fn-mk-uzay | Gök Cisimleri
r yan | Gökyüzü | sun:Güneş; globe-showing-europe-africa:Dünya; crescent-moon:Ay; star:Yıldız
- Güneş bir yıldızdır; ısı ve ışık kaynağımızdır.
- Dünya bir gezegendir. Kendi etrafında dönmesi gece ve gündüzü, Güneş çevresinde dolanması yılı oluşturur.
- Ay, Dünya'nın doğal uydusudur ve kendi ışığı yoktur.
! Güneş sisteminde 8 gezegen vardır: Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün.
? Güneş sisteminde kaç gezegen vardır? | 8 | 7 | 9 | 12 = Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün.
? Güneş'e en yakın gezegen hangisidir? | Merkür | Venüs | Mars | Dünya = Sıra Güneş'ten başlar: Merkür, Venüs, Dünya, Mars.
? Güneş sisteminin en büyük gezegeni hangisidir? | Jüpiter | Satürn | Dünya | Neptün = İçine bütün öteki gezegenler sığabilir.
? Ay nedir? | Dünya'nın uydusu | bir yıldız | bir gezegen | bir bulut = Uydu, bir gezegenin çevresinde dolanan gök cismidir.
? Dünya'nın Güneş'e dönük yüzünde ne yaşanır? | gündüz | gece | tutulma | deprem = Işık alan yüzde gündüz, ışık almayan yüzde gece olur.
? Kızıl gezegen olarak bilinen hangisidir? | Mars | Venüs | Satürn | Uranüs = Toprağındaki pas onu kırmızı gösterir.
e Güneş=yıldız; Dünya=gezegen; Ay=uydu
d Ay kendi ışığını üretir. | Y
b Güneş bir ___ . | yıldızdır
## fn-mk-bitki | Canlılar: Bitkiler ve Hayvanlar
r akis | Bitkinin yaşamı | seedling:Filizlen; deciduous-tree:Büyü; red-apple:Meyve ver
- Canlılar beslenir, solunum yapar, büyür, çoğalır ve ölür.
- Yeşil bitkiler Güneş ışığında kendi besinini yapar; buna fotosentez denir. Bu sırada havaya oksijen verirler.
- Omurgalı hayvanlar beş gruptur: memeliler, kuşlar, balıklar, sürüngenler ve kurbağalar.
! Kök bitkiyi toprağa bağlar ve suyu alır; yaprak besin yapar; çiçek üremeyi sağlar.
? Yeşil bitkilerin ışıkta besin yapmasına ne denir? | fotosentez | buharlaşma | erime | geri dönüşüm = Bitki ışık, su ve karbondioksitle kendi besinini yapar.
? Bitkiler fotosentezde havaya hangi gazı verir? | oksijen | duman | azot | buhar = Bu yüzden ormanlar havayı temizler.
? Bitkinin topraktan su alan bölümü hangisidir? | kök | yaprak | çiçek | meyve = Kök suyu alır, gövde taşır, yaprak besin yapar.
? Hangisi memeli hayvandır? | yarasa | kartal | hamsi | kaplumbağa = Yarasa uçar ama yavrusunu doğurur ve sütle besler.
? Hangisi sürüngendir? | yılan | kurbağa | serçe | kedi = Sürüngenlerin derisi pulludur; kertenkele ve kaplumbağa da öyledir.
? Hangisi canlı değildir? | taş | mantar | ağaç | arı = Taş beslenmez, büyümez ve çoğalmaz.
e kök=su alır; yaprak=besin yapar; çiçek=üremeyi sağlar
d Balinalar balıktır. | Y
b Yavrusunu sütle besleyen hayvanlara ___ denir. | memeli
`),yeniKonu("sosyal",`
# Ülkemizi Tanıyalım
## sb-ut-bolge | Bölgelerimiz ve Yer Şekilleri
r yan | Yer şekilleri | mountain:Dağ; national-park:Ova; water-wave:Deniz
- Türkiye'nin yedi coğrafi bölgesi vardır: Marmara, Ege, Akdeniz, İç Anadolu, Karadeniz, Doğu Anadolu, Güneydoğu Anadolu.
- Üç yanımız denizlerle çevrilidir: Karadeniz, Ege ve Akdeniz. Marmara Denizi iç denizimizdir.
! Başkentimiz Ankara İç Anadolu Bölgesi'ndedir.
? Türkiye'de kaç coğrafi bölge vardır? | 7 | 5 | 8 | 4 = Marmara, Ege, Akdeniz, İç Anadolu, Karadeniz, Doğu ve Güneydoğu Anadolu.
? Ankara hangi bölgededir? | İç Anadolu | Marmara | Ege | Karadeniz = Başkentimiz ülkenin iç kesimindedir, denize kıyısı yoktur.
? İstanbul'un büyük bölümü hangi bölgededir? | Marmara | Akdeniz | Ege | İç Anadolu = İstanbul, Marmara Denizi ile Karadeniz arasındadır.
? En çok yağış alan bölgemiz hangisidir? | Karadeniz | İç Anadolu | Güneydoğu Anadolu | Doğu Anadolu = Dağlar denizden gelen nemli havayı tutar, bol yağış olur.
? Ağrı Dağı hangi bölgemizdedir? | Doğu Anadolu | Ege | Marmara | Akdeniz = Ağrı Dağı, Doğu Anadolu Bölgesi'nde Ağrı ile Iğdır illeri arasındadır.
? En uzun kıyısı bakımından ülkemizin iç denizi hangisidir? | Marmara | Akdeniz | Ege | Karadeniz = Marmara Denizi'nin her yanı Türkiye topraklarıdır.
e Ege=İzmir; Akdeniz=Antalya; Karadeniz=Trabzon
d Türkiye'nin başkenti İstanbul'dur. | Y
b Başkentimiz ___ şehridir. | Ankara
## sb-ut-bayram | Millî Bayramlarımız
r yan | Bayramlar | flag-turkey:23 Nisan; flag-turkey:19 Mayıs; flag-turkey:30 Ağustos; flag-turkey:29 Ekim
- 23 Nisan: Ulusal Egemenlik ve Çocuk Bayramı.
- 19 Mayıs: Atatürk'ü Anma, Gençlik ve Spor Bayramı.
- 30 Ağustos: Zafer Bayramı. 29 Ekim: Cumhuriyet Bayramı.
! 10 Kasım bayram değil, Atatürk'ü anma günüdür.
? Çocuk Bayramı hangi gündür? | 23 Nisan | 19 Mayıs | 29 Ekim | 30 Ağustos = 23 Nisan 1920'de TBMM açıldı.
? Cumhuriyet Bayramı hangi gündür? | 29 Ekim | 23 Nisan | 10 Kasım | 30 Ağustos = 29 Ekim 1923'te Cumhuriyet ilan edildi.
? Atatürk Samsun'a hangi tarihte çıktı? | 19 Mayıs 1919 | 23 Nisan 1920 | 29 Ekim 1923 | 30 Ağustos 1922 = Bugün 19 Mayıs'ı Gençlik ve Spor Bayramı olarak kutluyoruz.
? Türkiye Büyük Millet Meclisi ne zaman açıldı? | 23 Nisan 1920 | 19 Mayıs 1919 | 29 Ekim 1923 | 10 Kasım 1938 = Meclis Ankara'da açıldı.
? Zafer Bayramı hangi ayda kutlanır? | ağustos | ekim | nisan | mayıs = 30 Ağustos'ta kutlanır.
e 23 Nisan=Çocuk Bayramı; 29 Ekim=Cumhuriyet; 30 Ağustos=Zafer
d 10 Kasım bir bayramdır. | Y
b Cumhuriyet ___ yılında ilan edildi. | 1923
`),yeniKonu("ingilizce",`
# Around Us
## en-ar-yer | Places in Town (Şehirde Yerler)
r yan | Places | school:school; hospital:hospital; house:house; national-park:park
- School: okul. Hospital: hastane. Library: kütüphane. Park: park.
- Market: market. Bakery: fırın. Museum: müze. Post office: postane.
! "Where is the library?" (Kütüphane nerede?)
? "Hospital" ne demektir? | hastane | okul | fırın | müze = Hastanede "doctor" ve "nurse" çalışır.
? "Kütüphane" İngilizce nasıl söylenir? | library | bakery | museum | market = "Library" kitap ödünç aldığımız yerdir.
? Where can you buy bread? | bakery | library | hospital | museum = "Bakery" fırın, "bread" ekmek demektir.
? "Where is the park?" ne demektir? | Park nerede? | Park güzel mi? | Parka gidelim. | Park kapalı. = "Where" nerede demektir.
? "Museum" ne demektir? | müze | postane | hastane | sinema = Müzede eski eserler sergilenir.
e school=okul; bakery=fırın; museum=müze
d "Post office" postane demektir. | D
b We read books in the ___ . | library
## en-ar-can | I Can (Yapabiliyorum)
r yan | Abilities | person-swimming:swim; person-running:run; artist-palette:draw
- "I can swim." Yüzebilirim. "I can't fly." Uçamam.
- "Can you ride a bike?" Bisiklete binebilir misin? Cevap: "Yes, I can." ya da "No, I can't."
? "I can draw." ne demektir? | Resim çizebilirim. | Yüzebilirim. | Koşamam. | Şarkı söylerim. = "Draw" çizmek demektir.
? "Can you swim?" sorusuna olumlu cevap hangisidir? | Yes, I can. | No, I can't. | Yes, I am. | No, it isn't. = "Can you" sorusuna "I can" ile cevap verilir.
? Bir balık için doğru olan hangisidir? | It can swim. | It can fly. | It can read. | It can't swim. = "Fish" balık, "swim" yüzmek demektir.
? "Zıplamak" İngilizce hangisidir? | jump | run | sing | read = "Jump" zıplamak, "run" koşmak demektir.
e swim=yüzmek; run=koşmak; sing=şarkı söylemek
d "I can't" yapabilirim demektir. | Y
b I ___ ride a bike. (binebilirim) | can
`),yeniKonu("turkce",`
# Okuma ve Anlatma
## tr-oa-siir | Şiir Bilgisi
r yan | Şiirin parçaları | =dize:bir satır; =dörtlük:dört dize; =kafiye:ses benzerliği
- Şiirin her bir satırına dize (mısra), dizelerin oluşturduğu kümeye kıta denir. Dört dizelik kıta dörtlüktür.
- Dize sonlarındaki ses benzerliğine uyak (kafiye) denir.
- Şiir okurken noktalamaya dikkat edilir, duygu sese yansıtılır.
! "Gel / el" ve "gül / bül" sözcük sonlarında ses benzerliği vardır.
? Şiirin her bir satırına ne denir? | dize | paragraf | cümle | başlık = Dizenin öteki adı mısradır.
? Dört dizeden oluşan bölüme ne ad verilir? | dörtlük | paragraf | beyit | nakarat = Dört dize bir dörtlük eder.
? Dize sonlarındaki ses benzerliği nedir? | uyak | özet | ana fikir | ön ad = Uyağın öteki adı kafiyedir.
? Şiir yazan kişiye ne denir? | şair | ressam | besteci | heykeltıraş = Hikâye ve roman yazana yazar, şiir yazana şair denir.
? Mehmet Âkif Ersoy'un yazdığı millî marşımız hangisidir? | İstiklâl Marşı | Gençlik Marşı | Onuncu Yıl Marşı | İzmir Marşı = Şiiri Mehmet Âkif Ersoy yazdı, besteleyen Osman Zeki Üngör'dür.
e dize=mısra; uyak=kafiye; şair=şiir yazan
d Şiirde satırlara dize denir. | D
b Dört dizelik bölüme ___ denir. | dörtlük
## tr-oa-ozet | Özetleme ve Soru Sorma
r akis | Özet çıkarma | =1:Oku; =2:Önemlileri işaretle; =3:Kendi cümlelerinle yaz
- Özet, metnin önemli yerlerini kendi cümlelerimizle kısaca anlatmaktır.
- Özette ayrıntılar ve kendi yorumumuz bulunmaz; olaylar sırasıyla verilir.
! Her paragrafı tek cümleyle anlatıp cümleleri birleştir.
? Özet nasıl olmalıdır? | kısa ve öz | metinden uzun | yorumlarla dolu | sırasız = Özet, önemli bilgileri az sözle anlatır.
? Özet çıkarırken ilk yapılacak iş hangisidir? | metni dikkatle okumak | başlık silmek | resim çizmek | ezberlemek = Anlamadığımız metni özetleyemeyiz.
? "Kim?" sorusu metinde neyi bulmamızı sağlar? | kişileri | yeri | zamanı | nedeni = "Kim?" sorusunun cevabı olaydaki kişilerdir.
? "Ne zaman?" sorusu neyi sorar? | zamanı | yeri | kişiyi | duyguyu = Cevabı dün, sabah, yazın gibi sözcüklerdir.
d Özete olmayan olaylar eklenebilir. | Y
b Özet, metnin ___ yerlerini anlatır. | önemli
`),yeniKonu("matematik",`
# Zekâ ve Uygulama
## mt-zu-zihin | Zihinden İşlem Yolları
r yan | Kolay yollar | =×10:bir sıfır ekle; =×5:10 ile çarp, yarıya böl; =+99:100 ekle, 1 çıkar
- Sayıyı onluk ve birliklerine ayırmak zihinden toplamayı kolaylaştırır: 47 + 36 = 70 + 13 = 83.
- 9 ile çarpmak için 10 ile çarpıp sayıyı bir kez çıkarabilirsin.
! 9 × 14 = 140 - 14 = 126.
? 99 + 57 kaçtır? | 156 | 146 | 157 | 166 = 100 + 57 = 157; 1 eksiği 156.
? 46 × 5 kaçtır? | 230 | 200 | 460 | 215 = 46 × 10 = 460; yarısı 230.
? 9 × 23 kaçtır? | 207 | 230 | 197 | 213 = 10 × 23 = 230; 230 - 23 = 207.
? 25 × 4 kaçtır? | 100 | 90 | 125 | 80 = Dört çeyrek 100 eder.
? 1000 - 375 kaçtır? | 625 | 635 | 725 | 675 = 1000 - 400 = 600; 25 fazla çıkardık, 600 + 25 = 625.
? 120'nin yarısı kaçtır? | 60 | 70 | 50 | 240 = 120 ÷ 2 = 60.
e 25×4=100; 50×2=100; 125×8=1000
d 36 × 10 = 360 eder. | D
b 299 + 1 = ___ | 300
## mt-zu-mantik | Mantık ve Akıl Oyunları
r akis | Düşün | =1:Verileni yaz; =2:Dene; =3:Kontrol et
- Akıl sorularında verilen bilgiler tek tek incelenir, olmayan seçenekler elenir.
- Geriye doğru çalışmak işe yarar: sonuçtan başlayıp işlemleri tersine çevir.
! "Bir sayının 2 katının 5 fazlası 17" ise sayı: (17 - 5) ÷ 2 = 6.
? Bir sayının 3 katı 27 ise sayı kaçtır? | 9 | 24 | 30 | 81 = 27 ÷ 3 = 9.
? Bir sayıya 8 ekleyince 20 oluyor. Sayı kaçtır? | 12 | 28 | 16 | 10 = 20 - 8 = 12.
? Ali Ayşe'den uzun, Ayşe Can'dan uzundur. En kısa kimdir? | Can | Ali | Ayşe | bilinemez = Sıra uzundan kısaya: Ali, Ayşe, Can.
? Bir sayının 2 katının 4 eksiği 10 ise sayı kaçtır? | 7 | 3 | 8 | 12 = 10 + 4 = 14; 14 ÷ 2 = 7.
? 1, 1, 2, 3, 5, 8 örüntüsünde sıradaki sayı kaçtır? | 13 | 11 | 16 | 10 = Her sayı önceki iki sayının toplamı: 5 + 8 = 13.
e toplamanın tersi=çıkarma; çarpmanın tersi=bölme
d Geriye doğru çalışırken toplama yerine çıkarma yapılır. | D
b Bir sayının yarısı 15 ise sayı ___ . | 30
`),yeniKonu("fen",`
# Sağlık ve Doğa
## fn-sd-duyu | Duyu Organlarımız
r yan | Beş duyu | eye:Görme; ear:İşitme; nose:Koklama; tongue:Tatma; hand:Dokunma
- Göz görür, kulak işitir, burun koklar, dil tat alır, deri sıcaklığı ve dokunmayı algılar.
- Duyu organlarından gelen bilgileri beyin yorumlar.
! Güneşe doğrudan bakmak göze zarar verir; yüksek ses işitmeyi bozabilir.
? Tat alma organımız hangisidir? | dil | burun | deri | kulak = Dilimizle tatlı, tuzlu, ekşi ve acıyı ayırırız.
? Sıcağı ve soğuğu hangi organla algılarız? | deri | göz | dil | kulak = Derimiz dokunma duyusunun organıdır.
? Kulak hangi duyunun organıdır? | işitme | görme | tatma | koklama = Göz görme, burun koklama, kulak işitme organıdır.
? Duyulardan gelen bilgiyi hangisi yorumlar? | beyin | mide | kalp | akciğer = Duyu organları bilgiyi beyne gönderir.
? Göz sağlığı için hangisi doğrudur? | Yeterli ışıkta okumak | Güneşe bakmak | Gözü kirli elle ovmak | Ekrana çok yakın durmak = Az ışıkta gözlerimiz çabuk yorulur.
e göz=görme; burun=koklama; deri=dokunma
d Burun tat alma organıdır. | Y
b İşitme organımız ___ . | kulaktır/kulak
## fn-sd-vucut | Destek, Hareket ve Organlar
r yan | Vücudumuz | bone:İskelet; anatomical-heart:Kalp; lungs:Akciğer
- İskelet vücuda şekil verir ve organları korur; kaslar kemikleri hareket ettirir.
- Kalp kanı pompalar, akciğerler solunum yapar, mide besinleri sindirmeye yardım eder.
! Kafatası beyni, göğüs kafesi kalp ve akciğerleri korur.
? Beynimizi koruyan yapı hangisidir? | kafatası | göğüs kafesi | diz kapağı | omuz = Kafatası beyni, göğüs kafesi kalp ve akciğerleri korur.
? Kanı vücuda pompalayan organ hangisidir? | kalp | mide | akciğer | böbrek = Kalbimiz yumruğumuz kadardır ve hiç durmadan çalışır.
? Solunum organımız hangisidir? | akciğer | karaciğer | mide | bağırsak = Akciğerler havadaki oksijeni kana verir.
? Kemikleri hareket ettiren yapılar hangileridir? | kaslar | dişler | saçlar | tırnaklar = Kaslar kasılıp gevşeyerek kemikleri çeker.
? Kemik gelişimi için hangisi yararlıdır? | süt ve süt ürünleri | gazlı içecek | cips | şekerleme = Sütteki kalsiyum kemikleri güçlendirir.
e iskelet=destek; kas=hareket; kalp=pompa
d Kalbimiz uyurken çalışmaz. | Y
b Vücudumuza şekil veren yapı ___ . | iskelettir/iskelet
`),yeniKonu("sosyal",`
# Geçmişten Bugüne
## sb-gb-ataturk | Atatürk'ün Hayatı
r akis | Hayatı | =1881:Selanik; =1919:Samsun; =1923:Cumhuriyet; =1938:Vefat
- Mustafa Kemal Atatürk 1881'de Selanik'te doğdu. Annesi Zübeyde Hanım, babası Ali Rıza Efendi'dir.
- 19 Mayıs 1919'da Samsun'a çıktı; 23 Nisan 1920'de Büyük Millet Meclisi açıldı.
- 29 Ekim 1923'te Cumhuriyet ilan edildi ve ilk cumhurbaşkanı oldu. 10 Kasım 1938'de İstanbul'da hayatını kaybetti.
! "Atatürk" soyadı 1934'te Meclis tarafından verildi.
? Atatürk hangi şehirde doğdu? | Selanik | Ankara | Samsun | İzmir = 1881'de Selanik'te doğdu.
? Atatürk'ün annesinin adı nedir? | Zübeyde | Makbule | Latife | Halide = Annesi Zübeyde Hanım, babası Ali Rıza Efendi'dir.
? İlk cumhurbaşkanımız kimdir? | Mustafa Kemal Atatürk | İsmet İnönü | Celal Bayar | Fevzi Çakmak = 29 Ekim 1923'te cumhurbaşkanı seçildi.
? Atatürk soyadı hangi yıl verildi? | 1934 | 1923 | 1919 | 1938 = Soyadı Kanunu 1934'te çıktı; bu soyadını TBMM verdi.
? Anıtkabir hangi şehirdedir? | Ankara | İstanbul | Selanik | Sivas = Anıtkabir, Atatürk'ün anıt mezarıdır.
e 1881=doğum; 1919=Samsun; 1923=Cumhuriyet; 1938=vefat
d Atatürk 10 Kasım 1938'de vefat etti. | D
b Atatürk ___ yılında doğdu. | 1881
`),yeniKonu("ingilizce",`
# My World
## en-mw-aile | Family and Home (Aile ve Ev)
r yan | Home | house:house; bed:bedroom; bathtub:bathroom
- Mother: anne. Father: baba. Sister: kız kardeş. Brother: erkek kardeş. Grandmother: büyükanne.
- Kitchen: mutfak. Bedroom: yatak odası. Living room: oturma odası. Bathroom: banyo.
! "This is my family. My mother is in the kitchen."
? "Sister" ne demektir? | kız kardeş | erkek kardeş | teyze | anne = "Sister" kız kardeş, "brother" erkek kardeştir.
? "Mutfak" İngilizce hangisidir? | kitchen | bedroom | garden | bathroom = "Kitchen" yemek pişirdiğimiz yerdir.
? We sleep in the ___ . | bedroom | kitchen | bathroom | garden = "Sleep" uyumak, "bedroom" yatak odası demektir.
? "Grandfather" ne demektir? | büyükbaba | baba | amca | ağabey = "Grandfather" dede, "grandmother" nine demektir.
? "Living room" hangisidir? | oturma odası | yatak odası | banyo | bahçe = "Living room" ailece oturduğumuz odadır.
e mother=anne; brother=erkek kardeş; kitchen=mutfak
d "Bathroom" yatak odası demektir. | Y
b My father's mother is my ___ . | grandmother
## en-mw-hayvan | Animals (Hayvanlar)
r yan | Animals | cat:cat; dog:dog; bird:bird; fish:fish
- Pet: evcil hayvan. Farm animals: cow (inek), sheep (koyun), hen (tavuk), horse (at).
- Wild animals: lion, elephant, monkey, bear.
! "I have got a cat. It is white."
? "Sheep" ne demektir? | koyun | inek | keçi | at = "Sheep" koyundur; "ship" (gemi) ile karıştırma.
? Which one can fly? | bird | cow | dog | fish = "Fly" uçmak, "bird" kuş demektir.
? "Maymun" İngilizce hangisidir? | monkey | lion | horse | rabbit = "Monkey" muzu sever: "Monkeys like bananas."
? Which one is a farm animal? | cow | lion | bear | monkey = "Farm animal" çiftlik hayvanı, "cow" inek demektir.
? "Elephant" ne demektir? | fil | zürafa | kaplan | ayı = "Elephant" ünlüyle başlar: "an elephant".
e cow=inek; horse=at; lion=aslan
d "Hen" tavuk demektir. | D
b A ___ says "meow". | cat
`),yeniKonu("sosyal",`
# Coğrafya Atölyesi
## sb-cg-iklim | Ülkemizde İklim
r yan | İklimler | sun:Akdeniz; water-wave:Karadeniz; mountain:Karasal
- Akdeniz ikliminde yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır.
- Karadeniz ikliminde her mevsim yağış görülür.
- Karasal iklimde yazlar sıcak ve kurak, kışlar soğuk ve karlıdır. İç, Doğu ve Güneydoğu Anadolu'da yaygındır.
! Haritalar sayfasında "İklim" katmanını açıp illeri inceleyebilirsin.
? Her mevsim yağışlı olan iklim hangisidir? | Karadeniz iklimi | Akdeniz iklimi | karasal iklim | çöl iklimi = Karadeniz'de yazın da yağmur yağar, orman çoktur.
? Antalya'da hangi iklim görülür? | Akdeniz iklimi | Karadeniz iklimi | karasal iklim | kutup iklimi = Antalya'da yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır.
? Erzurum'da kışlar nasıldır? | soğuk ve karlı | ılık ve yağışlı | sıcak ve kurak | her zaman güneşli = Erzurum yüksektedir ve denizden uzaktır.
? Konya'da hangi iklim görülür? | karasal iklim | Akdeniz iklimi | Karadeniz iklimi | tropikal iklim = Konya denizden uzaktır; yazlar sıcak, kışlar soğuk geçer.
? Akdeniz ikliminde yazlar nasıldır? | sıcak ve kurak | soğuk ve karlı | serin ve yağışlı | sisli ve soğuk = Yağış daha çok kışın yağmur olarak düşer.
d Rize karasal iklimin etkisindedir. | Y
b Uzun yıllar boyunca görülen hava durumlarının ortalamasına ___ denir. | iklim
## sb-cg-bitki | Bitki Örtüsü
r yan | Bitki örtüsü | deciduous-tree:Orman; seedling:Maki; sheaf-of-rice:Bozkır
- Doğal bitki örtüsü, insan eli değmeden yetişen bitkilerin tümüdür.
- Akdeniz ikliminde maki, Karadeniz'de orman, İç Anadolu'da bozkır yaygındır.
- Yüksek ve yazı yağışlı Erzurum-Kars çevresinde dağ çayırları görülür.
! Bitki örtüsünü en çok iklim belirler.
? İç Anadolu'nun yaygın bitki örtüsü nedir? | bozkır | orman | maki | bataklık = Yağış az olduğu için kısa otlar yetişir.
? Akdeniz kıyılarında yaygın bitki örtüsü hangisidir? | maki | bozkır | tundra | dağ çayırı = Maki, kurak yaza dayanıklı kısa ağaç ve çalılardır.
? Ormanların en gür olduğu bölgemiz hangisidir? | Karadeniz | Güneydoğu Anadolu | İç Anadolu | Doğu Anadolu = Bol yağış ağaçların sık büyümesini sağlar.
? Hangisi maki bitkisidir? | defne | buğday | yosun | kaktüs = Zeytin, defne ve mersin maki bitkileridir.
? Bitki örtüsünü en çok ne belirler? | iklim | nüfus | yollar | diller = Sıcaklık ve yağış hangi bitkinin yetişeceğini belirler.
d Bozkır bitkileri yazın sararır. | D
b Kısa boylu otlardan oluşan bitki örtüsüne ___ denir. | bozkır/step
## sb-cg-komsu | Komşularımız
r yan | Komşular | globe-showing-europe-africa:8 kara komşusu
- Batıda Yunanistan, kuzeybatıda Bulgaristan vardır.
- Doğuda Gürcistan, Ermenistan, Azerbaycan (Nahçıvan) ve İran; güneyde Irak ve Suriye bulunur.
- En uzun kara sınırımız Suriye ile, en kısa sınırımız Nahçıvan iledir.
! Haritalar sayfasında "Komşularımız" bölümüne bak ve "Haritada bul" oyununu oyna.
? Hangisi batı komşumuzdur? | Yunanistan | İran | Irak | Gürcistan = Yunanistan ile sınırımızı Meriç Nehri çizer.
? Bulgaristan'ın başkenti neresidir? | Sofya | Atina | Tiflis | Bakü = Sofya, Bulgaristan'ın en büyük şehridir.
? Gürcistan'ın başkenti neresidir? | Tiflis | Erivan | Tahran | Bağdat = Tiflis, Gürcistan'ın en büyük şehridir.
? Hangisi güney komşumuzdur? | Suriye | Bulgaristan | Yunanistan | Gürcistan = Güneyimizde Suriye ve Irak vardır.
? İran'ın başkenti neresidir? | Tahran | Bağdat | Şam | Sofya = İran doğu komşumuzdur, başkenti Tahran'dır.
? En uzun kara sınırımız hangi ülkeyledir? | Suriye | Nahçıvan | Bulgaristan | Yunanistan = Suriye sınırımız yaklaşık 900 kilometredir.
d Türkiye'nin kuzeyinde Karadeniz vardır. | D
b Irak'ın başkenti ___ . | Bağdat
## sb-cg-kita | Kıtalar ve Okyanuslar
r yan | Dünyamız | globe-showing-europe-africa:Kıtalar; water-wave:Okyanuslar
- Kıtalar: Asya, Afrika, Kuzey Amerika, Güney Amerika, Antarktika, Avrupa ve Avustralya.
- Büyük, Atlas, Hint, Arktik (Kuzey Buz) ve Güney okyanusları vardır.
! En büyük kıta Asya, en büyük okyanus Büyük Okyanus'tur.
? En büyük kıta hangisidir? | Asya | Afrika | Avrupa | Antarktika = Dünya nüfusunun yarısından çoğu da Asya'da yaşar.
? En büyük okyanus hangisidir? | Büyük Okyanus | Atlas Okyanusu | Hint Okyanusu | Kuzey Buz Denizi = Büyük Okyanus'a Pasifik de denir.
? Güney Kutbu'ndaki kıta hangisidir? | Antarktika | Asya | Avrupa | Afrika = Buzlarla kaplıdır, penguenler yaşar.
? Sahra Çölü hangi kıtadadır? | Afrika | Asya | Güney Amerika | Avustralya = Dünyanın en büyük sıcak çölüdür.
? Japonya hangi kıtadadır? | Asya | Avrupa | Afrika | Kuzey Amerika = Japonya, Asya'nın doğusunda bir ada ülkesidir.
? Brezilya hangi kıtadadır? | Güney Amerika | Kuzey Amerika | Afrika | Asya = Amazon Ormanları'nın büyük bölümü Brezilya'dadır.
d Türkiye'nin toprakları iki kıtadadır. | D
b Kanguru ___ kıtasında yaşar. | Avustralya/Okyanusya
`),yeniKonu("fen",`
# Bilim Kulübü
## fn-bk-su | Su Döngüsü
r akis | Döngü | sun:Buharlaşma; cloud-with-rain:Yoğuşma; water-wave:Yağış
- Güneş suları ısıtır; su buharlaşıp yükselir. Yukarıda soğuyarak yoğuşur ve bulutları oluşturur.
- Bulutlardaki su yağmur ya da kar olarak yeryüzüne döner.
! Dünyadaki suyun çok azı içilebilir; suyu tasarruflu kullan.
? Suyun ısınıp gaz hâline geçmesine ne denir? | buharlaşma | donma | erime | yoğuşma = Su ısı alıp su buharına dönüşür.
? Bulutlar hangi olayla oluşur? | yoğuşma | erime | yanma | paslanma = Yükselen su buharı soğuyup küçük damlacıklara dönüşür.
? Su döngüsünü başlatan enerji kaynağı hangisidir? | Güneş | Ay | rüzgâr gülü | pil = Güneş suyu ısıtıp buharlaştırır.
? Karın suya dönüşmesine ne denir? | erime | donma | buharlaşma | yoğuşma = Kar ısı alıp sıvı hâle geçer.
d Su döngüsü sürekli devam eder. | D
b Su buharının soğuyarak sıvıya dönmesine ___ denir. | yoğuşma
## fn-bk-enerji | Enerji Kaynakları
r yan | Kaynaklar | sun:Güneş; wind-face:Rüzgâr; water-wave:Su
- Güneş, rüzgâr, akarsu ve yer ısısı yenilenebilir kaynaklardır; tükenmezler.
- Kömür, petrol ve doğal gaz yenilenemez; kullandıkça azalır ve havayı kirletir.
! Gereksiz ışıkları kapatmak enerji tasarrufudur.
? Hangisi yenilenebilir enerji kaynağıdır? | rüzgâr | kömür | petrol | doğal gaz = Rüzgâr kullanmakla tükenmez.
? Hangisi yenilenemez kaynaktır? | petrol | güneş | rüzgâr | akarsu = Petrol milyonlarca yılda oluşur, kullandıkça biter.
? Hidroelektrik santralde neyin gücü kullanılır? | suyun | kömürün | güneşin | toprağın = Barajdan düşen su dev çarkları döndürür.
? Güneş panelleri ne üretir? | elektrik | benzin | su | kâğıt = Paneller güneş ışığını elektriğe çevirir.
d Kömür hiç tükenmez. | Y
b Rüzgârdan elektrik üreten yapıya rüzgâr ___ denir. | türbini/santrali/gülü
## fn-bk-canli | Canlıların Yaşam Döngüsü
r akis | Kelebek | =1:Yumurta; =2:Tırtıl; =3:Koza; =4:Kelebek
- Canlılar doğar, büyür, çoğalır ve ölür.
- Kelebek yumurta, tırtıl, koza ve ergin evrelerinden geçer. Kurbağa yumurtadan iribaş olarak çıkar.
! Bu değişime başkalaşım denir.
? Tırtıldan sonraki evre hangisidir? | koza | yumurta | iribaş | fidan = Sıra: yumurta, tırtıl, koza, kelebek.
? Kurbağanın yavrusuna ne denir? | iribaş | tırtıl | civciv | kuzu = İribaş suda yaşar, sonra bacakları çıkıp kurbağa olur.
? Hangisi yumurtadan çıkar? | tavuk | kedi | koyun | at = Tavuk, kuş olduğu için yumurtayla çoğalır.
? Bir fasulye tohumu önce ne yapar? | çimlenir | çiçek açar | meyve verir | yaprak döker = Su alan tohum çatlar ve filiz verir.
d Bütün hayvanlar doğurarak çoğalır. | Y
b Kelebeğin yavrusuna ___ denir. | tırtıl
`),yeniKonu("turkce",`
# Dil Dostu
## tr-dd-neden | Cümlede Anlam
r yan | Anlamlar | =neden:çünkü; =amaç:-mek için; =koşul:-se, -sa
- "Üşüdüğü için montunu giydi" neden-sonuç; "Sınavı kazanmak için çalışıyor" amaç-sonuç cümlesidir.
- "Erken kalkarsan yetişirsin" koşul cümlesidir.
! Neden olmuş bitmiştir; amaç ise henüz ulaşılmak istenendir.
? Hangisi koşul cümlesidir? | Çalışırsan başarırsın. | Yağmur yağdığı için ıslandı. | Kitap almaya gitti. | Hava çok güzel. = "Çalışırsan" sözündeki "-sa" eki koşul bildirir.
? Hangisi amaç bildirir? | Kitap almak için çıktı. | Hasta olduğu için gelmedi. | Gelirse görürüz. | Dün yağmur yağdı. = "Hangi amaçla çıktı?" sorusunun cevabı kitap almaktır.
? Hangisi neden-sonuç cümlesidir? | Yorulduğu için uyudu. | Uyumak için yattı. | Uyursa dinlenir. | Uyku güzeldir. = Yorulmak neden, uyumak sonuçtur.
? "Keşke bahar gelse" cümlesi ne anlatır? | dilek | emir | soru | karşılaştırma = "Keşke" sözü bir isteği, dileği bildirir.
d "Lütfen kapıyı kapatır mısın?" bir ricadır. | D
b Bir şartı bildiren cümleye ___ cümlesi denir. | koşul/şart
## tr-dd-sozcuk | Sözlük Sırası
r akis | Sıralama | =a:1; =b:2; =c:3; =ç:4
- Türk alfabesinde 29 harf vardır: 8 ünlü, 21 ünsüz.
- Sözlükte sözcükler ilk harfe göre; ilk harfler aynıysa sonraki harflere göre sıralanır.
! c'den sonra ç, o'dan sonra ö, s'den sonra ş gelir.
? Türk alfabesinde kaç harf vardır? | 29 | 26 | 28 | 32 = 8'i ünlü, 21'i ünsüzdür.
? Sözlükte hangisi önce gelir? | armut | elma | kiraz | muz = Sözlükte sözcükler alfabe sırasına göre dizilir; "a" en baştadır.
? "c" harfinden sonra hangi harf gelir? | ç | d | b | e = Alfabe a, b, c, ç, d diye sürer.
? Sözlükte hangisi en sonda yer alır? | zil | kalem | masa | okul = "z" alfabenin son harfidir.
? Hangisi ünsüz harftir? | ğ | ö | ı | ü = Ünlüler a, e, ı, i, o, ö, u, ü'dür; geri kalanlar ünsüzdür.
d "kalem" sözlükte "kapı"dan önce gelir. | D
b Alfabemizin ilk harfi ___ . | a/A
`),yeniKonu("din",`
# Güzel Davranışlar
## dk-gd-emanet | Doğruluk ve Emanet
r yan | Değerler | red-heart:Sevgi; handshake:Güven
- Doğru söylemek güven kazandırır.
- Emanet, korumamız için bize bırakılan şeydir; aldığımız gibi geri veririz.
! Ödünç aldığın kitabı zamanında ve temiz geri ver.
? Bize korumamız için bırakılan şeye ne denir? | emanet | hediye | ödül | borç senedi = Emaneti kendi eşyamızdan bile iyi korumalıyız.
? Hangisi doğru bir davranıştır? | Bulduğu eşyayı sahibine vermek | Bulduğunu saklamak | Yalan söylemek | Sözünde durmamak = Bulunan eşya bizim değildir.
? Yalan söylemek neye zarar verir? | güvene | boya | havaya | toprağa = Yalanı öğrenilen kişiye bir daha inanmak zorlaşır.
? Ödünç alınan eşya nasıl geri verilmelidir? | temiz ve sağlam | kırık | eksik | hiç vermeden = Eşyayı bize güvendikleri için verirler.
? Güvenilir bir insan ne yapar? | sözünde durur | yalan söyler | emaneti kaybeder | söz verip unutur = Sözünü tutan kişiye herkes güvenir.
d Verdiğimiz sözü tutmalıyız. | D
b Doğru sözlü kişiye ___ denir. | dürüst
`);{const u={Marmara:"İstanbul|Tekirdağ|Kırklareli|Edirne|Çanakkale|Balıkesir|Bursa|Yalova|Kocaeli|Sakarya|Bilecik",Ege:"İzmir|Manisa|Aydın|Denizli|Muğla|Uşak|Kütahya|Afyonkarahisar",Akdeniz:"Antalya|Isparta|Burdur|Mersin|Adana|Osmaniye|Hatay|Kahramanmaraş","İç Anadolu":"Ankara|Konya|Eskişehir|Çankırı|Kırıkkale|Kırşehir|Nevşehir|Niğde|Aksaray|Kayseri|Yozgat|Sivas|Karaman",Karadeniz:"Zonguldak|Bartın|Karabük|Kastamonu|Sinop|Samsun|Çorum|Amasya|Tokat|Ordu|Giresun|Trabzon|Rize|Artvin|Gümüşhane|Bayburt|Bolu|Düzce","Doğu Anadolu":"Erzurum|Erzincan|Ağrı|Kars|Ardahan|Iğdır|Malatya|Elazığ|Bingöl|Tunceli|Muş|Bitlis|Van|Hakkâri","Güneydoğu Anadolu":"Gaziantep|Kilis|Adıyaman|Şanlıurfa|Diyarbakır|Mardin|Batman|Siirt|Şırnak"},p=Object.keys(u);let v=0,E=`# Alıştırma Bankası
## sb-ab-il | İllerimiz ve Bölgeleri
- Türkiye'de 81 il ve 7 coğrafi bölge vardır. Haritalar sayfasında her ili görebilirsin.
! Bu konuda her il için bir soru vardır.
`;for(const[A,_]of Object.entries(u))for(const[o,y]of _.split("|").entries()){const g=_.split("|"),z=p.filter(K=>K!==A);v++,E+=`? ${y} ili hangi bölgededir? | ${A} | ${z[v%6]} | ${z[(v+2)%6]} | ${z[(v+4)%6]} = Aynı bölgedeki iki il daha: ${g[(o+1)%g.length]} ve ${g[(o+2)%g.length]}.
`}yeniKonu("sosyal",E);const M=(A,_,o,y,g)=>{let z=`## ${A} | ${_}
- ${o}
! Her soruyu önce zihninden çözmeyi dene.
`;for(let K=1;K<=g;K++){const[H,O,Z,ke]=y(K),de=[...new Set([O+Z,O-Z,O+1,O+2*Z,O+10,O+2])].filter(xa=>xa!==O&&xa>0).slice(0,3);z+=`? ${H} | ${O} | ${de.join(" | ")} = ${ke}
`}return z};yeniKonu("matematik",`# Alıştırma Bankası
`+M("mt-ab-carpim","Çarpım Tablosu Bankası","Çarpım tablosunu bilmek bütün işlemleri hızlandırır.",A=>{const _=2+A%8,o=3+A*7%7;return[`${_} × ${o} işleminin ${A>30?"çarpımı kaç olur":"sonucu kaçtır"}? (${A})`,_*o,_,`${_} × ${o-1} = ${_*(o-1)}; bir ${_} daha eklenir: ${_*(o-1)} + ${_} = ${_*o}.`]},60)+M("mt-ab-toplama","Toplama ve Çıkarma Bankası","Basamakları alt alta getir; birler basamağından başla.",A=>{const _=1200+A*377%7e3,o=150+A*263%1100;return A%2?[`${_} + ${o} = ?`,_+o,100,`Sağlama: ${_+o} - ${o} = ${_}.`]:[`${_} - ${o} = ?`,_-o,100,`Sağlama: ${_-o} + ${o} = ${_}.`]},60)+M("mt-ab-bolme","Bölme Bankası","Bölmenin sağlaması çarpmayla yapılır.",A=>{const _=2+A%8,o=11+A*13%60;return[`${_*o} ÷ ${_} = ?`,o,_,`Sağlama: ${_} × ${o} = ${_*o}.`]},50)+M("mt-ab-cevre","Çevre ve Alan Bankası","Dikdörtgenin çevresi iki kenar toplamının iki katı, alanı iki kenarın çarpımıdır.",A=>{const _=3+A%11,o=2+A*5%9;return A%2?[`Kenarları ${_} cm ve ${o} cm olan dikdörtgenin çevresi kaç cm'dir? (${A})`,2*(_+o),2,`İki kenarı topla, 2 ile çarp: ${_} + ${o} = ${_+o}; 2 × ${_+o} = ${2*(_+o)}.`]:[`Kenarları ${_} cm ve ${o} cm olan dikdörtgenin alanı kaç birimkaredir? (${A})`,_*o,o,`Alan iki kenarın çarpımıdır: ${_} × ${o} = ${_*o}.`]},50))}ek(`
## tr-es-zit
- Eş anlamlı sözcükler cümlede birbirinin yerine konabilir: "Yaşlı adam" ile "ihtiyar adam" aynı kişiyi anlatır.
- Bir sözcüğün olumsuzu zıt anlamlısı değildir: "gelmek" sözcüğünün zıttı "gelmemek" değil "gitmek"tir.
! "Cevabı bildim" cümlesinde "cevap" yerine "yanıt" yazabilirsin; anlam değişmez.
## tr-es-sesli
- Eş sesli sözcüğün hangi anlamda kullanıldığını cümlenin gelişinden anlarız.
- "Yüz" hem sayı, hem surat, hem de suda ilerle demektir; "çay" hem içecek hem küçük akarsudur.
! "Yazın tatile gideriz" cümlesinde "yaz" mevsimdir; "Adını yaz" cümlesinde eylemdir.
## tr-gercek-mecaz
- Gerçek anlam, bir sözcüğün akla ilk gelen anlamıdır. Mecaz anlamda sözcük bu anlamdan uzaklaşır.
- "Soğuk su" gerçek, "soğuk bir bakış" mecaz anlamdır; çünkü bakışın sıcaklığı ölçülemez.
! "Ağır çanta" gerçek, "ağır söz" mecazdır.
## tr-deyim
- Deyimler kalıplaşmıştır; sözcüklerinin yeri ya da kendisi değiştirilmez. Çoğunlukla bir durumu anlatır.
- Atasözleri uzun deneyimlerden doğar, genel bir öğüt verir ve çoğunlukla tam cümledir.
! "Etekleri zil çalmak" deyimi çok sevinmeyi; "Damlaya damlaya göl olur" atasözü biriktirmenin önemini anlatır.
## tr-neden-sonuc
- Neden-sonuç cümlesinde "çünkü, için, bu yüzden, -dığından" gibi sözler sık kullanılır.
- Karşılaştırmada "daha, en, gibi, kadar, ise" sözcükleri iki varlığın benzerliğini ya da farkını gösterir.
! "Yağmur yağdığı için maç ertelendi." Neden: yağmurun yağması. Sonuç: maçın ertelenmesi.
## tr-gercek-hayal
- Gerçek olaylar yaşanabilir; hayal ürünü olaylar gerçekte olmaz: hayvanların konuşması gibi.
- Nesnel cümle herkese göre aynıdır ve kanıtlanabilir. Öznel cümle kişinin duygu ve düşüncesini taşır.
! "Ankara başkenttir" nesnel; "Ankara çok güzel bir şehirdir" özneldir.
## tr-ana-fikir
- Konu "Metin neden söz ediyor?", ana fikir "Yazar bize ne öğretmek istiyor?" sorusunun cevabıdır.
- Başlık kısa ve ilgi çekici olur, konuyla uyumlu seçilir.
! Konu "kitap okuma", ana fikir "Okumak insanın düşünce dünyasını zenginleştirir" olabilir.
## tr-hikaye
- Hikâyede olay, yer, zaman ve kişiler bulunur. Olay genellikle giriş, gelişme ve sonuç bölümlerinde anlatılır.
- 5N1K: Ne, Nerede, Ne zaman, Nasıl, Neden ve Kim soruları metni anlamayı kolaylaştırır.
! Okuduğun her hikâyede bu altı soruyu kendine sor.
## tr-metin-turleri
- Hikâye edici metin olay anlatır; bilgilendirici metin bilgi verir; şiir duyguları dizelerle anlatır.
- Tablo ve grafik okurken önce başlığa, sonra satır ve sütun adlarına bak.
! Masal, fabl ve hikâye olay anlatan; ansiklopedi yazısı bilgi veren metindir.
## tr-hece-ek
- Kök, sözcüğün anlamlı en küçük parçasıdır. Ek, köke gelerek görev ya da yeni anlam kazandırır.
- "Gözlükçü" sözcüğünde "göz" köktür; "-lük" ve "-çü" yeni sözcükler türeten eklerdir.
! "Kitaplar" = kitap (kök) + -lar (çoğul eki).
## tr-ad-sifat
- Ad varlıkları, ön ad adın niteliğini, adıl adın yerini tutan sözcüğü, eylem ise iş ve oluşu gösterir.
- "Ben, sen, o, biz, siz, onlar" kişi adıllarıdır.
! "O, mavi kalemi aldı." O: adıl, mavi: ön ad, kalem: ad, aldı: eylem.
## tr-buyuk-harf
- Cümle başları, kişi adları, ülke, şehir, dil, millet adları ile bayram adları büyük harfle başlar.
- Sayılar yazıyla yazılırken her sözcük ayrı yazılır: "yirmi beş", "üç yüz on".
! "29 Ekim Cumhuriyet Bayramı'nı Ankara'da kutladık."
## tr-yazim
- "de" bağlacı "dahi" anlamı verir ve ayrı yazılır. Cümleden çıkarınca cümle bozulmaz.
- "mi" soru eki her zaman ayrı yazılır; kendisinden sonraki ekler ona bitişir: "Geliyor musun?"
! "Ali de geldi" (ayrı), "Evde kaldı" (bitişik).
## tr-noktalama
- Nokta biten cümlenin, soru işareti soru cümlesinin, ünlem sevinç, korku gibi duyguların sonuna konur.
- Virgül sıralanan sözcükleri ayırır; kesme işareti özel adlara gelen ekleri ayırır.
! "Pazardan elma, armut, üzüm aldık."
## tr-yazma
- Mektupta yer ve tarih, hitap, metin, iyi dilek ve imza bulunur.
- Davetiyede etkinliğin adı, günü, saati ve yeri açıkça yazılır.
! Yazını bitirince yüksek sesle oku; yazım yanlışlarını böyle daha kolay bulursun.
## tr-at-gercek
- Bir olayın gerçek olup olmadığını anlamak için "Bu günlük hayatta olabilir mi?" diye sor.
- Masallarda olağanüstü kahramanlar ve yerler bulunur.
! "Uçan halı" hayal ürünü, "uçak yolculuğu" gerçektir.
## tr-at-baslik
- Ana fikir çoğu zaman metnin giriş ya da sonuç bölümünde sezilir.
- İyi bir başlık metnin tamamını kapsar, yalnız bir ayrıntısını değil.
! Başlık sorusunda her seçeneği "Bütün metni anlatıyor mu?" diye dene.
## tr-at-sirala
- "Önce, sonra, daha sonra, en sonunda" sözcükleri olayların sırasını gösterir.
- Neden her zaman sonuçtan önce gerçekleşir.
! Tohum ekildi, sulandı, filizlendi, çiçek açtı.
## tr-db-hece
- İki ünlü arasındaki tek ünsüz sonraki heceye geçer: a-ra-ba.
- İki ünlü arasında iki ünsüz varsa biri önceki, biri sonraki hecede kalır: kar-tal.
! "Okul" sözcüğü "o-kul" diye hecelenir.
## tr-db-tur
- "Nasıl?" sorusu ön adı, "Ne yapıyor?" sorusu eylemi bulmaya yardım eder.
- Ön ad adın önünde durur: "tatlı elma". Ad olmadan tek başına kullanılırsa adlaşır.
! "Üç küçük kedi uyuyor." üç: sayı, küçük: nitelik, kedi: ad, uyuyor: eylem.
## mat-okuma
- Sayılar sağdan başlayarak üçerli bölüklere ayrılır: birler bölüğü ve binler bölüğü.
- Bir rakamın basamak değeri bulunduğu yere göre değişir. 4 444 sayısında dört tane 4'ün değeri farklıdır.
! 352 607 = üç yüz elli iki bin altı yüz yedi.
## mat-siralama
- İki doğal sayıdan basamak sayısı çok olan büyüktür. Basamaklar eşitse en soldan başlanır.
- Yuvarlamada bir sağdaki rakam 5 ya da büyükse yukarı, küçükse aşağı yuvarlanır.
! 3 472 en yakın yüzlüğe 3 500, en yakın onluğa 3 470 olur.
## mat-toplama
- Toplananların yeri değişse de toplam değişmez: 25 + 40 = 40 + 25.
- Eldeli toplamada bir basamakta 10 ve üstü çıkarsa onluk bir üst basamağa aktarılır.
! Zihinden: 298 + 45 = 300 + 45 - 2 = 343.
## mat-cikarma
- Çıkarmanın sağlaması toplamayla yapılır: fark + çıkan = eksilen.
- Onluk bozma, üstteki rakam küçük kaldığında bir üst basamaktan 10 almaktır.
! 503 - 198 = 503 - 200 + 2 = 305.
## mat-carpma
- Çarpma, eşit toplamanın kısa yoludur. Çarpanların yeri değişse de çarpım değişmez.
- Bir sayıyı 10 ile çarparken sonuna bir sıfır, 100 ile çarparken iki sıfır eklenir.
! 24 × 5 işlemini 24 × 10 ÷ 2 = 120 diye yapabilirsin.
## mat-bolme
- Bölünen = bölen × bölüm + kalan. Kalan her zaman bölenden küçüktür.
- Sonu sıfır olan bir sayıyı 10'a bölerken sondaki bir sıfır silinir.
! 47 ÷ 5 = 9, kalan 2. Sağlama: 5 × 9 + 2 = 47.
## mat-problem
- Problemi en az iki kez oku; verilenleri ve isteneni ayrı ayrı yaz.
- "Toplam, hepsi" toplamayı; "kaç fazla, kaldı" çıkarmayı; "her biri" çarpma ya da bölmeyi düşündürür. Yine de cümlenin tamamını düşün.
! Sonucu bulunca "Bu cevap mantıklı mı?" diye kontrol et.
## mat-kesir
- Payı paydasından küçük kesir basit, payı paydasına eşit ya da büyük kesir bileşik kesirdir.
- Paydaları eşit kesirlerde payı büyük olan büyüktür. Payları eşitse paydası küçük olan büyüktür.
! 1/3 > 1/5, çünkü bütün daha az parçaya bölününce parçalar büyür.
## mat-kesir-islem
- Toplarken ve çıkarırken paydalar toplanmaz; yalnızca paylar işlenir.
- Bir bütün, payı ile paydası eşit kesirdir: 7/7 = 1.
! 1 - 3/8 = 8/8 - 3/8 = 5/8.
## mat-zaman
- Süre hesaplarken önce tam saate tamamla, sonra kalanı ekle.
- 1 yıl 52 hafta ve 1 ya da 2 gündür.
! 13.40'tan 15.10'a: 14.00'e 20 dk, 15.00'e 60 dk, 15.10'a 10 dk; toplam 1 saat 30 dakika.
## mat-uzunluk
- 1 kilometre 1000 metre, 1 metre 100 santimetre, 1 santimetre 10 milimetredir.
- Büyük birimden küçük birime geçerken çarpılır, küçükten büyüğe geçerken bölünür.
! 3 m 25 cm = 325 cm.
## mat-cevre
- Çevre, bir şeklin etrafını dolaşınca alınan yoldur; uzunluk birimiyle ölçülür.
- Dikdörtgenin çevresi iki uzun ve iki kısa kenarın toplamıdır.
! Kenarları 6 cm ve 4 cm olan dikdörtgenin çevresi 20 cm'dir.
## mat-alan
- Alan, yüzeyi kaplayan birim karelerin sayısıdır.
- Çevreleri eşit olan iki şeklin alanları farklı olabilir.
! 6 satır ve her satırda 4 kare varsa alan 24 birim karedir.
## mat-tartma
- 1 kilogram 1000 gramdır; 1 ton 1000 kilogramdır. Yarım kilogram 500 gramdır.
- Brüt kütle = net kütle + dara. Dara boş kabın kütlesidir.
! Dolu kavanoz 850 g, boş kavanoz 200 g ise içindeki reçel 650 g'dır.
## mat-sivi
- 1 litre 1000 mililitredir. Yarım litre 500 mL, çeyrek litre 250 mL eder.
- Sıvı ölçerken dereceli kap düz bir yere konur ve göz hizasından okunur.
! 2 L süt, 200 mL'lik 10 bardağı doldurur.
## mat-sekil
- Üçgenin 3, karenin ve dikdörtgenin 4 kenarı ve köşesi vardır.
- Küpün 6 yüzü, 12 ayrıtı ve 8 köşesi vardır; bütün yüzleri karedir.
! Zar küpe, kibrit kutusu dikdörtgenler prizmasına örnektir.
## mat-aci
- Dar açı 90°'den küçük, dik açı tam 90°, geniş açı 90° ile 180° arasındadır. 180° doğru açıdır.
- Açının büyüklüğü kollarının uzunluğuna bağlı değildir.
! Saat 3'ü gösterdiğinde akreple yelkovan dik açı yapar.
## mat-simetri
- Simetri doğrusundan katlanan şeklin iki yarısı tam olarak üst üste gelir.
- Karenin 4, dikdörtgenin 2 simetri doğrusu vardır; dairenin sayısız.
! Kelebeğin iki kanadı simetriye örnektir.
## mat-veri
- Veri toplamak için sayma, anket ve gözlem yapılır. Sıklık tablosu verileri düzenler.
- Sütun grafiğinde her sütunun yüksekliği o verinin sayısını gösterir; eksenler adlandırılır.
! Grafiği okurken önce ölçeğe bak: her çizgi 1 değil 5 kişiyi gösterebilir.
## mt-at-adim
- Adımlar: problemi anla, plan yap, planı uygula, sonucu kontrol et.
- Şekil çizmek ya da tablo yapmak çoğu problemi kolaylaştırır.
! Sonucu tahmin etmek, büyük hataları hemen fark etmeni sağlar.
## mt-at-oruntu
- Örüntüde kural her adımda aynı biçimde uygulanır.
- Sayılar büyüyorsa toplama ya da çarpma, küçülüyorsa çıkarma ya da bölme düşün.
! 2, 4, 8, 16 örüntüsünde kural "2 ile çarp"tır; sıradaki 32'dir.
## mt-gh-para
- Alışveriş fişinde ürün adı, fiyatı ve toplam tutar yazar.
- İhtiyaçlarını önce, isteklerini sonra al; kalan parayı biriktirebilirsin.
! Haftada 20 lira biriktiren 5 haftada 100 lira biriktirir.
## mt-gh-takvim
- Ocak, mart, mayıs, temmuz, ağustos, ekim ve aralık 31 gün; nisan, haziran, eylül ve kasım 30 gündür.
- Şubat 28, artık yılda 29 gün çeker. Artık yıl genellikle 4 yılda bir gelir.
! 2028 artık yıldır.
## fen-kayac
- Kayaçlar yer kabuğunu oluşturur. Mermer, granit, bazalt ve kireç taşı kayaç örneğidir.
- Madenler ekonomik değeri olan maddelerdir: demir, bakır, bor, kömür. Ülkemiz bor bakımından zengindir.
! Fosiller geçmişte yaşamış canlılar hakkında bilgi verir; inceleyen bilim insanına paleontolog denir.
## fen-dunya
- Dünya kendi etrafındaki bir dönüşünü yaklaşık 24 saatte, Güneş çevresindeki dolanmasını 365 gün 6 saatte tamamlar.
- Güneş doğudan doğup batıdan batıyor gibi görünür; bunun nedeni Dünya'nın batıdan doğuya dönmesidir.
! Artan 6 saatler 4 yılda 1 gün eder; bu gün şubata eklenir.
## fen-besin
- Proteinler büyümeyi ve yaraların onarılmasını, karbonhidratlar ve yağlar enerjiyi sağlar.
- Vitaminler, su ve mineraller vücudun düzenli çalışmasına yardım eder.
! Süt ve yoğurt kalsiyum bakımından zengindir; kemik ve diş için önemlidir.
## fen-beslenme
- Dengeli beslenmede her besin grubundan yeterince alınır; tek tip beslenme sağlıklı değildir.
- Paketli ürünlerde son tüketim tarihine ve içindekilere bakılır.
! Güne kahvaltıyla başlamak derste dikkatini artırır.
## fen-kuvvet
- Kuvvet itme ya da çekmedir. Cismi hareket ettirebilir, durdurabilir, yönünü, hızını ve şeklini değiştirebilir.
- Sürtünme kuvveti harekete karşı koyar; pürüzlü yüzeyde daha büyüktür.
! Buzda kaymamız sürtünmenin az olmasındandır.
## fen-miknatis
- Mıknatısın iki kutbu vardır: N ve S. Aynı kutuplar iter, zıt kutuplar çeker.
- Demir, nikel ve kobalt mıknatıs tarafından çekilir; tahta, plastik ve cam çekilmez.
! Pusulanın iğnesi de küçük bir mıknatıstır.
## fen-madde-ozellik
- Maddeler renk, koku, tat, sertlik, parlaklık, esneklik gibi özellikleriyle tanınır.
- Bilmediğin bir maddeyi asla tatma ve koklama; büyüğüne sor.
! Lastik esnek, taş sert, sünger yumuşaktır.
## fen-kutle
- Kütle terazi ile ölçülür, birimi gram ya da kilogramdır. Hacim dereceli kapla ölçülür, birimi litre ya da mililitredir.
- Katı bir cismin hacmi, suya batırıldığında yükselen su miktarıyla bulunabilir.
! Büyük olan her cisim daha ağır değildir: bir balon küçük bir taştan hafiftir.
## fen-hal
- Katıların belli bir şekli vardır; sıvılar kabın şeklini alır; gazlar bulundukları her yeri doldurur.
- Isınan madde erir ya da buharlaşır; soğuyan madde yoğuşur ya da donar.
! Su 0 °C'de donar, deniz seviyesinde 100 °C'de kaynar.
## fen-karisim
- Saf maddede tek tür madde vardır. Karışımda maddeler özelliklerini korur.
- Karışımlar eleme, süzme, mıknatısla ayırma ya da buharlaştırma ile ayrılabilir.
! Tuzlu sudaki tuz, su buharlaştırılınca geri elde edilir.
## fen-isik
- Güneş doğal, ampul ve mum yapay ışık kaynağıdır. Ay ışık kaynağı değildir.
- Işığın gereksiz yere, yanlış yönde ve fazla kullanılması ışık kirliliğidir; yıldızları görmemizi zorlaştırır.
! Sokak lambalarının ışığı yere doğru yönlendirilmelidir.
## fen-ses
- Ses titreşimle oluşur ve boşlukta yayılamaz; havada, suda ve katılarda yayılır.
- Gürültü işitmeye zarar verebilir ve dikkati dağıtır.
! Mikrofon, hoparlör ve kulaklık ses teknolojisidir; kulaklığı kısık sesle kullan.
## fen-cevre
- Bilinçli tüketici ihtiyacı kadar alır, garanti belgesini ve son kullanma tarihini kontrol eder.
- Suyu, elektriği ve kâğıdı tasarruflu kullanmak doğayı korur.
! Diş fırçalarken musluğu kapatmak litrelerce su kazandırır.
## fen-elektrik
- Basit devrede pil, ampul, kablo ve anahtar bulunur.
- Devre kapalıysa akım geçer ve ampul yanar; açıksa yanmaz. Prizlerle deney yapılmaz; yalnızca pil kullanılır.
! Anahtar devreyi açıp kapatmaya yarar.
## fn-at-bilim
- Bilimsel yol: merak et, soru sor, tahmin yürüt, deney yap, gözlemle, sonucu paylaş.
- Adil deneyde yalnızca bir şey değiştirilir, diğerleri aynı tutulur.
! Işığın bitkiye etkisini ölçerken iki saksıya aynı miktarda su ver.
## fn-at-geridon
- Kâğıt, cam, plastik ve metal ayrı kutularda toplanırsa yeniden hammadde olur.
- Atık pil ve yağ çöpe ya da lavaboya atılmaz; toplama noktalarına götürülür.
! Azalt, yeniden kullan, geri dönüştür.
## fn-mk-uzay
- Gezegenler kendi ışığını üretmez; Güneş'in ışığını yansıtır.
- Ay'ın Dünya'dan görünen şekilleri evreleridir: yeni ay, ilk dördün, dolunay, son dördün.
! Jüpiter'in içine binden fazla Dünya sığabilir.
## fn-mk-bitki
- Tohumun çimlenmesi için su, hava ve uygun sıcaklık gerekir.
- Kurbağalar hem suda hem karada yaşar; yavrusuna iribaş denir.
! Arılar çiçekten çiçeğe polen taşıyarak bitkilerin meyve vermesine yardım eder.
## sos-kimlik
- Kimlik kartında ad, soyad, doğum tarihi, doğum yeri ve T.C. kimlik numarası gibi bilgiler bulunur.
- Kronoloji olayları oluş sırasına dizmektir; zaman şeridi bunun için kullanılır.
! Kimlik numaranı tanımadığın kişilerle ve internette paylaşma.
## sos-farklilik
- Herkesin ilgisi, yeteneği ve görünüşü farklıdır; farklılıklar toplumu zenginleştirir.
- Yetenek çalışarak gelişir. İlgi duyduğun şeyi denemek onu keşfetmeni sağlar.
! Arkadaşının senden farklı düşünmesi onu yanlış yapmaz.
## sos-kultur
- Millî kültür; dil, yemek, giyim, müzik, oyun, bayram ve geleneklerden oluşur.
- Aile büyüklerinle konuşmak sözlü tarih çalışmasıdır.
! Büyükannene çocukken oynadığı oyunları sor ve not al.
## sos-milli-mucadele
- Millî Mücadele, 19 Mayıs 1919'da Mustafa Kemal'in Samsun'a çıkmasıyla hız kazandı.
- Sütçü İmam, Şahin Bey, Nene Hatun, Kara Fatma ve Şerife Bacı kahramanlıklarıyla anılır.
! Nene Hatun 1877-1878 Osmanlı-Rus Savaşı'nda, Şerife Bacı ise Kurtuluş Savaşı'nda kahramanlık göstermiştir.
## sos-yon
- Ana yönler kuzey, güney, doğu, batıdır. Güneşin doğduğu yöne sağ kolunu uzatırsan önün kuzeydir.
- Kroki bir yerin kuşbakışı, ölçeksiz çizimidir.
! Kuzey Yarım Küre'de Kutup Yıldızı kuzeyi gösterir.
## sos-cevre
- Dağ, ova, plato, vadi yer şekilleridir. Ovalar düz ve tarıma elverişlidir.
- Hava durumu kısa süreli, iklim uzun yılların ortalamasıdır.
! Meteoroloji hava olaylarını inceler.
## sos-afet
- Deprem, sel, heyelan, çığ ve fırtına doğal afettir.
- Depremde çök, kapan, tutun hareketi yapılır; sarsıntı bitince sakin biçimde çıkılır. Asansör kullanılmaz.
! Ailenle bir afet çantası ve buluşma noktası belirle.
## sos-teknoloji
- Buluşlar bir ihtiyaçtan doğar: tekerlek taşımayı, ampul aydınlanmayı, telefon haberleşmeyi kolaylaştırdı.
- Teknoloji doğru kullanılırsa yararlı, aşırı kullanılırsa zararlıdır.
! Ekran başında her 20 dakikada bir uzağa bakıp gözlerini dinlendir.
## sos-ekonomi
- İhtiyaç yaşamak için gereklidir: beslenme, barınma, giyinme. İstek olmasa da yaşanır.
- Bütçe gelir ile giderin planlanmasıdır; gider gelirden az olursa tasarruf yapılır.
! Alışverişe liste yaparak gitmek gereksiz harcamayı azaltır.
## sos-meslek
- Ekonomik faaliyetler: tarım, hayvancılık, sanayi, ticaret, madencilik, turizm, ormancılık.
- Her meslek topluma katkı sağlar ve birbirine ihtiyaç duyar.
! Ekmeğin sofraya gelmesinde çiftçi, değirmenci, fırıncı ve şoför emek verir.
## sos-vatandas
- Çocukların yaşama, eğitim, sağlık, korunma ve oyun hakkı vardır.
- Her hak sorumluluk getirir: eğitim hakkın varsa derslerine özen göstermek sorumluluğundur.
! Çocuk Hakları Sözleşmesi Birleşmiş Milletler tarafından 1989'da kabul edildi.
## sos-dunya
- Türkiye'nin kara komşuları Yunanistan, Bulgaristan, Gürcistan, Ermenistan, Nahçıvan (Azerbaycan), İran, Irak ve Suriye'dir.
- Dünyada yedi kıta vardır: Asya, Afrika, Kuzey Amerika, Güney Amerika, Antarktika, Avrupa, Avustralya (Okyanusya).
! Türkiye'nin toprakları Asya ve Avrupa kıtalarındadır.
## sb-at-butce
- Aile bütçesinde kira, fatura ve yiyecek önce ayrılır.
- Kumbara küçük yaşta biriktirme alışkanlığı kazandırır.
! Bir şeyi almadan önce "Gerçekten gerekli mi?" diye sor.
## sb-at-teknoloji
- İnternette adını, adresini, okulunu ve şifreni tanımadıklarınla paylaşma.
- Rahatsız eden bir mesaj alırsan cevap verme; hemen bir büyüğüne göster.
! Geçmişte mektupla günlerce süren haberleşme bugün saniyeler içinde yapılır.
## sb-ut-bolge
- Marmara nüfus ve sanayide öndedir; Akdeniz turizm ve seracılıkta; Güneydoğu Anadolu'da GAP sulama projesi vardır.
- En uzun nehir Kızılırmak (tamamı ülkemizde), en büyük göl Van Gölü'dür.
! En büyük yüz ölçümlü bölge Doğu Anadolu'dur.
## sb-ut-bayram
- Bayramlarda İstiklâl Marşı söylenir, törenler yapılır, bayraklar asılır.
- 23 Nisan dünyada çocuklara armağan edilen ilk bayramlardan biridir.
! İstiklâl Marşı 12 Mart 1921'de kabul edildi; şairi Mehmet Akif Ersoy'dur.
## ing-rules
- Sınıfta sık duyulanlar: "Sit down" (otur), "Stand up" (ayağa kalk), "Open your book" (kitabını aç).
- İzin istemek için "May I come in?" (Girebilir miyim?) denir.
! "Be quiet, please." Lütfen sessiz olun.
## ing-nation
- "Where are you from?" sorusuna "I am from Türkiye." diye cevap verilir.
- Ülke: Germany, millet: German. Ülke: Japan, millet: Japanese. Milliyet adları büyük harfle yazılır.
! "I am Turkish. I speak Turkish."
## ing-can
- "Can" yetenek anlatır ve her kişiyle aynıdır: I can, he can, they can.
- "Can"den sonra eylem yalın kullanılır: "She can swim."
! "He can't skate but he can ski."
## ing-free
- "What do you like doing?" Ne yapmayı seversin? "I like reading." Okumayı severim.
- Sevmediğini "I don't like ..." ile söylersin.
! "I like playing chess, but I don't like watching TV."
## ing-day
- "What time is it?" sorusuna "It is seven o'clock." diye cevap verilir. "Half past seven" yedi buçuktur.
- Günlük işler: get up, wash my face, have breakfast, go to school, go to bed.
! "I get up at seven o'clock."
## ing-science
- Yer bildiren sözcükler: in (içinde), on (üstünde), under (altında), near (yakınında), behind (arkasında).
- "Where is the magnet?" "It is under the table."
! "Put the ice in the glass."
## ing-jobs
- "What is your job?" ya da "What do you do?" mesleği sorar.
- Ünlü sesle başlayan adlardan önce "an" gelir: an engineer, an artist.
! "My mother is a doctor."
## ing-clothes
- "What are you wearing?" Ne giyiyorsun? "I am wearing a red T-shirt."
- Hava soğuksa coat, scarf, gloves; sıcaksa shorts, T-shirt giyilir.
! "It is rainy. Take your umbrella."
## ing-friends
- İnsanları tanımlarken: tall (uzun), short (kısa), young (genç), old (yaşlı), curly (kıvırcık).
- "He has got short black hair." Kısa siyah saçı var.
! "She is tall and she has got blue eyes."
## ing-food
- "Would you like some juice?" sorusuna "Yes, please." ya da "No, thanks." denir.
- "I'm hungry" acıktım, "I'm thirsty" susadım demektir.
! "I like milk but I don't like fish."
## en-at-hava
- "What's the weather like?" havayı sorar: "It's sunny, rainy, cloudy, windy, snowy."
- Mevsimler: spring (ilkbahar), summer (yaz), autumn (sonbahar), winter (kış).
! "It is snowy in winter."
## en-at-gunluk
- Geniş zamanda he, she, it ile eyleme -s gelir: "She brushes her teeth."
- Sıklık sözcükleri: always (her zaman), usually (genellikle), sometimes (bazen), never (asla).
! "I always wash my hands before lunch."
## en-ar-yer
- Yol tarifi: "Go straight ahead" (düz git), "Turn left" (sola dön), "Turn right" (sağa dön).
- "It is next to the bank." Bankanın yanında. "Between" arasında demektir.
! "Excuse me, where is the hospital?"
## en-ar-can
- İzin ve rica için de "Can" kullanılır: "Can you help me, please?"
- Olumsuzu "cannot" ya da kısaca "can't" olur.
! "I can speak English a little."
## din-ifade
- "Selamün aleyküm" Allah'ın selameti üzerinize olsun demektir; karşılığı "Aleyküm selam"dır.
- İşe başlarken "Bismillah", bitirince ve nimet için "Elhamdülillah" denir.
! "Teşekkür ederim" ve "Allah razı olsun" güzel dileklerdir.
## din-islam
- İslam'ın beş şartı: kelime-i şehadet, namaz, oruç, zekât ve hac.
- İmanın altı esası: Allah'a, meleklerine, kitaplarına, peygamberlerine, ahiret gününe, kader ve kazaya inanmak.
! İbadetler insanı düzenli, paylaşımcı ve sabırlı olmaya alıştırır.
## din-kuran
- Kur'an-ı Kerim 114 sureden oluşur; ilk suresi Fatiha, son suresi Nas'tır.
- İlk inen ayetler "Oku" emriyle başlar.
! Kur'an'ın bölümlerine sure, surelerin cümlelerine ayet denir.
## din-ahlak
- Doğru sözlü olmak, emanete sahip çıkmak ve söz tutmak güzel ahlaktandır.
- Alay etmek, lakap takmak ve dedikodu kırıcıdır.
! Özür dilemek ve affetmek arkadaşlığı güçlendirir.
## din-peygamber
- Hz. Muhammed 571 yılında Mekke'de doğdu. Babası Abdullah, annesi Âmine'dir.
- Dedesi Abdülmuttalib'in, sonra amcası Ebu Talib'in yanında büyüdü. Güvenilirliği için "el-Emin" denildi.
! Sütannesi Halime'dir.
## din-temizlik
- Abdestin farzları: yüzü yıkamak, kolları dirseklerle yıkamak, başın dörtte birini meshetmek, ayakları topuklarla yıkamak.
- Temizlik yalnız beden için değil; giysi, ev, okul ve çevre için de gereklidir.
! Abdest alırken suyu israf etme.
## dk-at-nezaket
- "Lütfen", "teşekkür ederim", "rica ederim" ve "özür dilerim" nezaket sözleridir.
- Selama selamla, mümkünse daha güzeliyle karşılık verilir.
! Güler yüz de güzel bir davranıştır.
## dk-at-paylas
- Paylaşmak yalnız eşya değil; bilgi, zaman ve sevgi de paylaşılır.
- Yardımı gösterişsiz yapmak, karşıdakini utandırmamak önemlidir.
! Ders anlayamayan arkadaşına anlatmak da yardımdır.
## ih-insan
- Her insan yalnızca insan olduğu için değerlidir ve saygıyı hak eder.
- Görünüş, dil, inanç ya da engel durumu insanın değerini azaltmaz.
! Kendine nasıl davranılmasını istiyorsan başkasına öyle davran.
## ih-hak
- Haklar doğuştandır, vazgeçilmez ve devredilemez.
- Özgürlüğün sınırı başkasının hakkıdır.
! Müzik dinleme özgürlüğün, komşunun dinlenme hakkını bozmamalıdır.
## ih-adalet
- Eşitlik herkese aynı hakları tanımak; adalet herkese ihtiyacına ve hak ettiğine göre davranmaktır.
- Engelli rampası adaletli bir düzenlemedir.
! Sırada öne geçmek başkalarının hakkını yemektir.
## ih-uzlasi
- Anlaşmazlıkta önce sakinleş, sırayla dinle, "ben dili" ile duygunu anlat, birlikte çözüm arayın.
- "Sen hep böylesin" yerine "Eşyam alınınca üzülüyorum" demek kavgayı önler.
! Çözemiyorsanız bir büyükten yardım isteyin.
## ih-kural
- Kurallar düzeni ve güvenliği sağlar; herkes için geçerlidir.
- Demokraside yöneticiler seçimle belirlenir; çoğunluk karar verir, azınlığın hakları korunur.
! Sınıf başkanlığı seçimi demokrasinin küçük bir örneğidir.
## ih-birlik
- Yurttaşın hakları olduğu gibi görevleri de vardır: yasalara uymak, vergi vermek, çevreyi korumak.
- Dayanışma zor günlerde toplumu ayakta tutar.
! Okul bahçesini temiz tutmak yurttaşlık bilincidir.
## tf-yaya
- Yaya, kaldırımdan yürür; kaldırım yoksa yolun sol kenarından, araçları karşıdan görerek yürür.
- Karşıya geçerken dur, sola, sağa, tekrar sola bak; yaya geçidi, üst ya da alt geçidi kullan.
! Yaya ışığında kırmızı "dur", yeşil "geç" demektir.
## tf-yolcu
- Emniyet kemeri her yolculukta takılır; çocuklar arka koltukta uygun koltukta oturur.
- Bisiklette kask takılır; gece reflektör ve ışık gerekir.
! Araçtan her zaman kaldırım tarafından in.
## tf-ilkyardim
- Kaza gördüğünde önce kendi güvenliğini sağla, sonra bir büyüğe haber ver ve 112'yi ara.
- Yaralıyı bilinçsizce hareket ettirmek zarar verebilir.
! 112'ye adresi ve ne olduğunu sakin biçimde söyle; kapatmadan sorularını bekle.
## tf-cevre
- Toplu taşıma daha az araç, daha az duman ve gürültü demektir.
- Kara, hava, deniz ve demir yolu ulaşım türleridir. Yaşlı ve engellilere yer vermek saygıdır.
! Kısa yollarda yürümek hem sağlıklı hem çevrecidir.
## sn-gorsel
- Ana renkler kırmızı, sarı, mavidir. Sarı ile mavi yeşili, kırmızı ile sarı turuncuyu, kırmızı ile mavi moru oluşturur.
- Müzede eserlere dokunulmaz, sessiz olunur.
! Kırmızı, turuncu, sarı sıcak; mavi, yeşil, mor soğuk renklerdir.
## sn-muzik
- Notalar: do, re, mi, fa, sol, la, si.
- İstiklâl Marşı'nın bestecisi Osman Zeki Üngör'dür. Marş söylenirken hazır ol duruşunda beklenir.
! Ritmi el çırparak bulabilirsin.
## sn-beden
- Spora ısınma ile başlanır, soğuma ile bitirilir.
- Oyunda kurallara uymak, kazananı kutlamak ve yenilgiyi kabul etmek sportmenliktir.
! Her gün en az 60 dakika hareket etmek sağlığa iyi gelir.
`),yeniKonu("turkce",`
# Sözcük Dünyası
## tr2-kok | Kök ve Sözcük Ailesi
- Sözcüğün anlamlı en küçük parçasına kök denir. "Kitaplık" sözcüğünün kökü "kitap"tır.
- Aynı kökten türeyen ve anlamca bağlı sözcükler bir aile oluşturur: göz, gözlük, gözlükçü, gözcü.
- Kök bulurken ekleri sondan başa doğru ayırırız. Geriye anlamlı bir sözcük kalmalıdır.
- Köke eklenen yapım ekleri yeni anlamlı sözcük oluşturur: süt-çü, yol-luk.
! Bir sözcüğün kökü, sözcükle anlamca ilgili olmalıdır. "Balık" sözcüğü "bal" kökünden gelmez.
? "Simitçi" sözcüğünün kökü hangisidir? | simit | sim | simitç | it = "-çi" ekini çıkarınca "simit" kalır.
? Hangisi "göz" sözcük ailesinden değildir? | gözleme (yiyecek) | gözlük | gözlükçü | gözcü = Gözlük, gözcü "göz"le ilgilidir; yiyecek olan gözleme değildir.
? "Yazlık" sözcüğü hangi kökten gelir? | yaz | ya | yazl | az = "-lık" ekini çıkarınca "yaz" kalır.
? Hangisi yapım ekiyle türemiş bir sözcüktür? | kalemlik | kalemler | kalemi | kaleme = "-lik" eki kalemden yeni bir eşya adı yapmıştır.
? "Balık" sözcüğü için hangisi doğrudur? | Kök hâlindedir. | Kökü "bal"dır. | İki sözcükten oluşur. | Eki "-ık"tır. = "-lık" burada ek değildir; "bal"la anlam ilgisi yoktur.
? "Sulu, susuz, suluk" sözcüklerinin ortak kökü nedir? | su | sul | lu | suz = Üçü de su ile ilgilidir; "-lu, -suz, -luk" ektir.
d "Kitapçı" sözcüğü "kitap" kökünden türemiştir. | D
b Sözcüğün anlamlı en küçük parçasına ___ denir. | kök
## tr2-esanlam2 | Anlam İlişkileri Alıştırması
- Yazılışları farklı, anlamları aynı sözcükler eş anlamlıdır: hekim-doktor, al-kırmızı, yurt-vatan.
- Anlamca karşıt sözcükler zıt anlamlıdır: cömert-cimri, geniş-dar, savaş-barış.
- Yazılışı aynı, anlamı farklı sözcükler eş seslidir: yüz (sayı), yüz (surat), yüz (yüzmek).
- Bir sözcüğün anlamını cümleden anlarız. Bu yüzden sözcüğü tek başına değil, cümle içinde düşün.
! Olumsuzluk zıt anlam değildir: "güldü" sözünün zıttı "ağladı"dır, "gülmedi" değildir.
? "Okul" sözcüğünün eş anlamlısı hangisidir? | mektep | sınıf | defter | öğrenci = Mektep, okulun eski adıdır; ikisi aynı anlama gelir.
? "Cömert" sözcüğünün zıt anlamlısı hangisidir? | cimri | zengin | iyi | yoksul = Cömert paylaşmayı sever, cimri vermek istemez.
? Hangisinde "yüz" sözcüğü sayı anlamındadır? | Kumbaramda yüz lira var. | Yüzünü yıka. | Denizde yüz. | Yüzü güldü. = "Kaç lira?" sorusunun cevabıdır.
? "Sene" sözcüğünün eş anlamlısı nedir? | yıl | ay | gün | hafta = İkisi de on iki aylık süreyi anlatır.
? Hangi çift zıt anlamlıdır? | ileri - geri | okul - mektep | al - kırmızı | kara - siyah = İki yön birbirinin karşıtıdır.
? "Öykü" sözcüğünün eş anlamlısı hangisidir? | hikâye | şiir | masal kitabı | roman = İkisi de yaşanmış ya da tasarlanmış olayı anlatan yazıdır.
d "Mektep" ile "okul" eş anlamlıdır. | D
b "Barış" sözcüğünün zıt anlamlısı ___ sözcüğüdür. | savaş
## tr2-terim | Terim ve Günlük Sözcükler
- Bir bilim, sanat, spor ya da mesleğe özgü anlamı olan sözcüklere terim denir.
- "Üçgen, açı" matematik terimi; "nota, ritim" müzik terimi; "penaltı, ofsayt" futbol terimidir.
- Bir sözcük günlük dilde başka, terim olarak başka anlama gelebilir: "kök" ağacın köküdür, Türkçede sözcüğün köküdür.
- Ders kitaplarında terimleri defterine açıklamasıyla yazarsan konuyu daha kolay öğrenirsin.
! Terimin anlamı o alanda herkes için aynıdır.
? Hangisi bir matematik terimidir? | çevre uzunluğu | melodi | perde arası | kale = Terim, bir alana özgü sözcüktür; çevre uzunluğu matematikte kullanılır.
? Hangisi müzik terimidir? | nota | payda | atom | kroki = Nota, müzikte sesleri gösteren işarettir.
? "Perde, sahne, dekor" hangi alanın terimleridir? | tiyatro | tarım | futbol | matematik = Oyun sahnede oynanır, perde açılır, dekor yeri gösterir.
? Bir alana özgü sözcüklere ne denir? | terim | deyim | atasözü | ek = Örnek: "üçgen" matematiğin, "nota" müziğin terimidir.
? Hangisi coğrafya terimidir? | yarımada | paragraf | üslü sayı | nota = Yarımada, üç yanı denizle çevrili karadır.
? "Kesir" sözcüğü hangi derste terimdir? | matematik | müzik | beden eğitimi | resim = Kesir, bütünün eş parçalarını gösterir.
d "Penaltı" bir spor terimidir. | D
b Bir bilim ya da sanata özgü sözcüklere ___ denir. | terim
## tr2-somut | Somut ve Soyut Adlar
- Duyu organlarımızla algılayabildiğimiz varlıkların adları somuttur: taş, ses, koku, masa.
- Duyularla algılanamayan, aklımızla ya da duygularımızla bildiğimiz kavramların adları soyuttur: sevgi, özlem, akıl, düş.
- "Rüzgâr" görünmez ama tenimize dokunur; bu yüzden somuttur.
- Cümlede soyut adlar çoğu zaman duygu ve düşünceleri anlatır.
! Kendine sor: Görebiliyor, duyabiliyor, koklayabiliyor, tadabiliyor ya da dokunabiliyor muyum? Cevap evetse somuttur.
? Hangisi soyut bir addır? | mutluluk | kalem | rüzgâr | çiçek = Mutluluğu göremeyiz, dokunamayız; yalnız hissederiz.
? Hangisi somut bir addır? | ses | umut | saygı | korku = Sesi kulağımızla algılarız; duyularla algılanan şey somuttur.
? "Özlem" sözcüğü nasıl bir addır? | soyut | somut | özel | topluluk = Özlem bir duygudur, beş duyuyla algılanmaz.
? Hangi cümlede soyut ad vardır? | İçimde büyük bir sevinç var. | Masaya kitap koydum. | Kedi süt içti. | Ağaç devrildi. = Sevinç bir duygudur; duyu organlarıyla algılanmaz.
? "Koku" neden somuttur? | Burnumuzla algılarız. | Gözle görürüz. | Elle tutarız. | Aklımızla biliriz. = Beş duyudan biriyle algılanan her varlık somuttur.
? Hangisi duyularla algılanamaz? | hayal | yağmur | ışık | şeker = Hayal yalnız zihnimizdedir.
d "Sevgi" somut bir addır. | Y
b Duyularımızla algılayamadığımız kavramların adları ___ addır. | soyut
# Cümle ve Anlatım
## tr2-soru-cumle | Cümle Türleri: Soru, Ünlem, Olumsuz
- Bilgi almak için kurulan cümleye soru cümlesi denir; sonuna soru işareti konur.
- Sevinç, korku, şaşkınlık bildiren cümleler ünlem cümlesidir: "Eyvah, geç kaldım!"
- İşin yapılmadığını anlatan cümle olumsuzdur: "-me, -ma" eki ya da "değil, yok" bulunur.
- Yapıldığını ya da var olduğunu anlatan cümle olumludur.
! "Hiç okumaz olur muyum?" gibi cümleler görünüşte soru, anlamca "okurum" demektir.
? Hangisi olumsuz cümledir? | Bugün parka gitmedik. | Bugün hava güzel. | Kitabımı buldum. | Kardeşim uyudu. = "-me" eki işin yapılmadığını bildirir.
? "Ne güzel bir manzara!" cümlesi ne bildirir? | hayranlık | soru | emir | olumsuzluk = Bu cümle soru sormaz, beğeni anlatır; sonuna ünlem konur.
? Soru cümlesinin sonuna ne konur? | soru işareti | nokta | virgül | iki nokta = Soru işareti cümlenin cevap beklediğini gösterir.
? Hangisinde "değil" ile olumsuzluk vardır? | Bu kalem benim değil. | Kalemi bulamadım. | Kalem gelmedi. | Kalem yazmaz. = Ad ve sıfatlar "değil" sözcüğüyle olumsuz yapılır.
? Hangisi soru cümlesidir? | Ödevini bitirdin mi | Ödevimi bitirdim | Ödevini bitir | Ne iyi ödev = "-din mi" soru ekiyle cevap beklenir.
? "Sakın koşma!" cümlesinde ne vardır? | uyarı | teşekkür | soru | özür = "Sakın" sözü bir tehlikeye karşı uyarır.
d "Evde ekmek yok." cümlesi olumsuzdur. | D
b Bilgi almak için kurulan cümleye ___ cümlesi denir. | soru
## tr2-kosul | Koşul, Amaç ve Sonuç Cümleleri
- Koşul cümlesinde bir işin olması başka bir şarta bağlıdır: "Ödevin biterse parka gideriz."
- Amaç cümlesi işin hangi amaçla yapıldığını söyler: "Başarmak için çalışıyor."
- Neden-sonuç cümlesinde neden gerçekleşmiştir: "Yağmur yağdığı için maç ertelendi."
- "-se/-sa, ise, ancak, yeter ki" koşul; "için, diye, amacıyla" amaç ya da neden bildirir.
! "İçin" görünce sor: Henüz istenen bir şey mi (amaç), olmuş bir şey mi (neden)?
? "Yetişirsin" sonucu hangi cümlede bir koşula bağlanmıştır? | Erken kalkarsan otobüse yetişirsin. | Yarın otobüse yetişirsin. | Sen her zaman yetişirsin. | Koşarak otobüse yetişirsin. = "-sa / -se" eki koşul bildirir: Yetişmek erken kalkmaya bağlıdır.
? Hangisinde amaç vardır? | Sağlıklı olmak için spor yapıyor. | Hasta olduğu için gelmedi. | Gelirse görüşürüz. | Çok yorulmuş. = "Hangi amaçla spor yapıyor?" sorusunun cevabı sağlıklı olmaktır.
? "Kar yağdığı için okullar tatil oldu." cümlesi neyi bildirir? | neden-sonuç | amaç | koşul | karşılaştırma = Karın yağması neden, tatil sonuçtur.
? "Yeter ki" sözü hangisini kurar? | koşul | soru | neden | ünlem = Örnek: "Sana veririm, yeter ki dikkatli kullan."
? Hangi cümlede sonuç "ıslandı" sözüdür? | Şemsiye almadığı için ıslandı. | Islanırsa üşür. | Islanmamak için koştu. | Islanmak istemedi. = Neden şemsiye almamak, sonuç ıslanmaktır.
? "Kitap almak amacıyla çarşıya çıktı." cümlesinde ne vardır? | amaç | koşul | olumsuzluk | hayal = "Amacıyla" sözü amacı açıkça bildirir.
d "Çalışırsan başarırsın." cümlesi koşul bildirir. | D
b "Üşümemek ___ mont giydim." cümlesine gelen sözcük nedir? | için
## tr2-abarti | Abartma, Benzetme ve Kişileştirme
- Benzetmede bir varlık, ortak özelliği olan başka bir varlığa benzetilir: "Pamuk gibi bulutlar."
- Kişileştirmede insan olmayan varlıklara insan özelliği verilir: "Güneş bize gülümsüyor."
- Abartmada bir durum olduğundan çok büyük ya da çok küçük gösterilir: "Gözyaşı sel oldu."
- Bu anlatımlar yazıyı canlı ve renkli yapar; şiir ve masallarda çok kullanılır.
! "Gibi, kadar, sanki" sözcükleri çoğu zaman benzetme habercisidir.
? "Rüzgâr kulağıma masal anlattı." cümlesinde ne vardır? | kişileştirme | abartma yok | soru | koşul = Masal anlatmak insana özgüdür, rüzgâra verilmiştir.
? Hangisinde abartma vardır? | Açlıktan bir fil yerim. | Elma kırmızıdır. | Su içtim. | Kedi uyuyor. = Bir insan fil yiyemez; açlık olduğundan çok büyütülmüştür.
? "Aslan gibi cesur" sözünde ne yapılmıştır? | benzetme | kişileştirme | tanımlama | özetleme = "Gibi" sözcüğüyle kişi aslana benzetilmiştir.
? Hangisinde kişileştirme vardır? | Ağaçlar el sallıyordu. | Ağaçlar yeşildi. | Ağaç diktik. | Ağaç uzundu. = El sallamak insana özgüdür, ağaca verilmiştir.
? "Sütun gibi boyu vardı." cümlesinde neye benzetme yapılmıştır? | sütuna | boya | vara | gibi = "Gibi"den önce gelen sözcük, benzetilen şeyi gösterir.
? "Dünyalar benim oldu." sözü neyi abartarak anlatır? | çok sevinmeyi | çok yorulmayı | çok üşümeyi | çok korkmayı = Kimse dünyaya sahip olamaz; sevinç büyütülerek anlatılmıştır.
d Kişileştirmede cansızlara insan özelliği verilir. | D
b Bir şeyi olduğundan çok büyük göstermeye ___ denir. | abartma
## tr2-paragraf | Paragrafın Bölümleri
- Aynı konuyu anlatan cümleler topluluğuna paragraf denir; satır başından başlar.
- Giriş cümlesi konuyu tanıtır. Genellikle "bu yüzden, ama, çünkü" gibi sözlerle başlamaz.
- Gelişme bölümünde konu örneklerle, ayrıntılarla açıklanır.
- Sonuç cümlesi düşünceyi toparlar: "Kısacası, sonuç olarak, bu nedenle" ile başlayabilir.
! Paragrafın ana fikri çoğu zaman ilk ya da son cümlede saklıdır.
? Hangisi giriş cümlesi olabilir? | Kitap, en sadık arkadaşlardan biridir. | Bu yüzden onu severim. | Ama bazen sıkılırım. | Sonuç olarak okumalıyız. = Konuyu tanıtır ve önceki bir cümleye bağlı değildir.
? Sonuç cümlesi hangi sözle başlayabilir? | Kısacası | İlk olarak | Örneğin | Bir zamanlar = "Kısacası, sonuç olarak" sözleri yazıyı toparlar.
? Paragrafta örnekler en çok hangi bölümde verilir? | gelişme | giriş | başlık | sonuç = Gelişmede konu açıklanır ve örneklenir.
? Paragraf nereden başlar? | satır başından | satır ortasından | sayfa sonundan | başlıktan = Yeni paragraf yeni satırdan, biraz içeriden başlar.
? Bir paragrafta kaç ana düşünce olması beklenir? | bir | dört | on | hiç = Yeni bir düşünceye geçince yeni paragraf açılır.
? Hangisi paragrafın akışını bozar? | Konuyla ilgisiz cümle | Örnek cümlesi | Giriş cümlesi | Sonuç cümlesi = Paragraftaki bütün cümleler aynı konudan söz etmelidir.
d Paragraftaki cümleler aynı konuyla ilgili olmalıdır. | D
b Konuyu tanıtan ilk cümleye ___ cümlesi denir. | giriş
# Yazım Kuralları
## tr2-kisaltma | Kısaltmalar
- Sözcük ya da söz gruplarının kısa yazılmasına kısaltma denir.
- Büyük harflerle yapılan kurum kısaltmalarında araya nokta konmaz: TBMM, TDK, PTT.
- Bazı kısaltmaların sonuna nokta konur: Dr. (doktor), cad. (cadde), sok. (sokak), vb. (ve benzeri).
- Ölçü kısaltmalarına nokta konmaz: m, cm, kg, L.
! "vs." vesaire, "örn." örneğin demektir.
? "TDK" neyin kısaltmasıdır? | Türk Dil Kurumu | Türk Demir Kurumu | Tüm Dersler Kitabı | Türkiye Doğa Kulübü = Büyük harfler, adındaki sözcüklerin ilk harfleridir.
? "Kilogram" sözcüğünün kısaltması hangisidir? | kg | kg. | Kg. | KG. = Ölçü birimlerinin kısaltması küçük harfle ve noktasız yazılır.
? "Doktor" nasıl kısaltılır? | Dr. | DR | dk | Dt = Unvan kısaltması büyük harfle başlar, sonuna nokta konur.
? "vb." ne demektir? | ve benzeri | ve bunlar | var bir | ve başka biri = Örnek: "elma, armut vb. meyveler", yani bunlara benzer meyveler.
? "Sokak" sözcüğünün kısaltması hangisidir? | Sok. | Sk | SOKK | so = Adreslerde kullanılır: Gül Sok. No: 5.
? TBMM'de neden nokta yoktur? | Büyük harfli kurum kısaltmasıdır. | Ölçü birimidir. | Soru cümlesidir. | Özel isim değildir. = Türkiye Büyük Millet Meclisi; TDK ve THY de böyle yazılır.
d "cm" kısaltmasının sonuna nokta konmaz. | D
b "Türkiye Büyük Millet Meclisi" kısaltması ___ olur. | TBMM
## tr2-kesme | Kesme İşareti
- Özel adlara gelen çekim ekleri kesme işaretiyle ayrılır: Ankara'ya, Ayşe'nin, Atatürk'ten.
- Sayılara gelen ekler de ayrılır: 5'te, 2026'da, 3'üncü.
- Kurum adlarına gelen ekler ayrılmaz: Türk Dil Kurumuna, Türkiye Büyük Millet Meclisine.
- Cins adlara gelen ekler ayrılmaz: kediye, masanın, okulda.
! Yapım eki ve ondan sonraki ekler ayrılmaz: Ankaralı, Türkçenin.
? Hangi cümlede kesme işareti doğru yerdedir? | İzmir'e gittik. | İzmire gittik. | İz'mire gittik. | izmir'e gittik. = Özel ada gelen çekim eki, adın hemen sonunda kesmeyle ayrılır.
? Hangisinde kesme işareti yanlıştır? | Kedi'ye süt verdim. | Ali'nin kalemi | 7'de kalk. | Bursa'dan geldi. = Burada "kedi" cins addır; doğrusu "Kediye"dir.
? "Saat 3 te" nasıl yazılmalıdır? | 3'te | 3te | 3-te | 3.te = Sayılara gelen ekler kesme işaretiyle ayrılır.
? "Türk Dil Kurumu" adına "-na" eki nasıl eklenir? | kesmesiz: Türk Dil Kurumuna | kesmeyle: Türk Dil Kurumu'na | çizgiyle: Türk Dil Kurumu-na | noktayla: Türk Dil Kurumu.na = Kurum adlarına gelen ekler kesmeyle ayrılmaz.
? "Elif'in çantası" sözünde kesme neden kullanılmış? | Özel ada ek gelmiş. | Cümle bitmiş. | Sayı var. | Soru sorulmuş. = Elif kişi adıdır; "-in" eki kesmeyle ayrılır.
? Hangisinde kesme kullanılmalı? | Atatürke | masaya | kuşlar | evden = Doğrusu "Atatürk'e"dir; özel ada gelen ek ayrılır.
d "Van'da" yazımı doğrudur. | D
b Özel adlara gelen çekim ekleri ___ işaretiyle ayrılır. | kesme
## tr2-sik-hata | Sık Yapılan Yazım Yanlışları
- Doğrusu "herkes"tir; "herkez" yanlıştır.
- Doğrusu "yalnız" ve "yanlış"tır: "yalnız" yalın sözünden, "yanlış" yanılmaktan gelir.
- "Birçok, biraz, birkaç" bitişik; "her şey, bir şey" ayrı yazılır.
- Doğrusu "sürpriz, tıraş, kirpik, kılavuz, makine, egzoz"dur.
! Emin olmadığın sözcüğü sözlükten kontrol et.
? "Doğru" sözcüğünün zıddı nasıl yazılır? | yanlış | yalnış | yannış | yanlş = Sözcük "yanılmak" ile ilgilidir, n önce gelir: yanlış.
? "Zil çalınca ___ sınıfa girdi." boşluğuna hangisi gelir? | herkes | herkez | her kez | hergez = Sözcüğün sonu "z" değil "s" ile yazılır.
? Hangisi ayrı yazılır? | her şey | biraz | birkaç | birçok = "Şey" sözcüğü her zaman ayrı yazılır: bir şey, her şey.
? "Evde ___ kaldım." boşluğuna hangisi gelir? | yalnız | yanlız | yalnıs | yannız = "Yalın" sözcüğüyle ilgilidir: önce "l", sonra "n".
? "Doğum günümde bana ___ yaptılar." boşluğuna hangisi gelir? | sürpriz | süpriz | sürpiriz | süppriz = İki "r" vardır: sürp-riz sözünde ilk "r" unutulmamalıdır.
? "Çamaşırları ___ yıkadı." boşluğuna hangisi gelir? | makinede | makinada | maqinede | makınede = Doğrusu "makine"dir; ek gelince "makinede" olur.
d "Bir şey" ayrı yazılır. | D
b "Hepimiz, her___ buradaydı." cümlesini tamamlayan hece nedir? | kes
## tr2-buyukunlu | Büyük Ünlü Uyumu
- Türkçede ünlüler kalın (a, ı, o, u) ve ince (e, i, ö, ü) diye ikiye ayrılır.
- Bir sözcükte ilk hecede kalın ünlü varsa sonrakiler de kalın olur: arkadaş, okul.
- İlk hecede ince ünlü varsa sonrakiler de ince olur: güneş, sevimli.
- Bu kurala büyük ünlü uyumu denir. "Kalem, kitap, elma" gibi bazı sözcükler kurala uymaz.
! Tek heceli sözcüklerde bu uyum aranmaz.
? Kalın ünlüler hangileridir? | a, ı, o, u | e, i, ö, ü | a, e, i | o, ö, u = Bunları söylerken dilimiz geriye çekilir.
? Hangisi büyük ünlü uyumuna uyar? | arabalar | kitap | elma | kalem = Bütün ünlüleri kalındır: a, a, a, a.
? Hangisi uymaz? | kardeş | yorgun | sevgi | kapı = "a" kalın, "e" ince ünlüdür; ikisi bir arada uyumu bozar.
? İnce ünlüler hangileridir? | e, i, ö, ü | a, ı, o, u | a, o | ı, u = Bunları söylerken dilimiz öne gelir.
? "Gözlük" sözcüğündeki ünlüler nasıldır? | ikisi de ince | ikisi de kalın | biri kalın biri ince | ünlü yok = "ö" ve "ü" ince ünlülerdir, sözcük uyuma uyar.
? "Okul-lar" sözcüğünde neden "-ler" gelmez? | Son ünlü kalındır. | Sözcük kısadır. | Özel addır. | Ünlüyle biter. = Kalın ünlüden sonra kalın "-lar", inceden sonra "-ler" gelir.
d "Portakal" sözcüğünün ünlüleri kalındır. | D
b a, ı, o, u ünlülerine ___ ünlü denir. | kalın
# Okuma ve Yazma
## tr2-fabl | Fabl
- Kahramanları çoğunlukla hayvan olan, sonunda ders veren kısa hikâyelere fabl denir.
- Hayvanlar insan gibi konuşur ve düşünür; yani kişileştirme kullanılır.
- Sonunda verilen öğüde "kıssadan hisse" denir.
- Ezop ve La Fontaine dünyaca ünlü fabl yazarlarıdır. "Ağustos Böceği ile Karınca" en bilinen örneklerdendir.
! Fablı okuduktan sonra "Bu bana ne öğretiyor?" diye sor.
? Fablın kahramanları çoğunlukla kimlerdir? | hayvanlar | devler | padişahlar | robotlar = Tilki kurnazı, karınca çalışkanı temsil eder.
? Fablın sonunda ne bulunur? | ders (öğüt) | bilmece | adres | tarih = Fabl, hayvanlar üzerinden insanlara öğüt verir.
? Hangisi fabl yazarıdır? | La Fontaine | Pisagor | Edison | Kristof Kolomb = Fransız yazar La Fontaine, fabllarıyla dünyaca ünlüdür.
? "Ağustos Böceği ile Karınca" neyi öğütler? | çalışmayı | uyumayı | kavga etmeyi | acele etmeyi = Yazın çalışan karınca kışın rahat eder, böcek ise aç kalır.
? Fablda hayvanların konuşması hangi anlatım yoludur? | kişileştirme | abartma | tanımlama | soru = Konuşmak insana özgüdür, hayvana verilmiştir.
? Fabllar genellikle nasıl metinlerdir? | kısa | çok uzun | bilimsel | resmî = Fabl az kişiyle tek bir olay anlatır.
d Fablda hayvanlar insan gibi davranır. | D
b Sonunda ders veren hayvan hikâyelerine ___ denir. | fabl
## tr2-masal2 | Masal Unsurları
- Masal, kuşaktan kuşağa anlatılan, olağanüstü olaylarla süslü bir türdür.
- "Bir varmış bir yokmuş" gibi tekerlemeyle başlar; "gökten üç elma düşmüş" gibi sözlerle biter.
- Yer ve zaman belli değildir: "Kaf Dağı'nın ardında", "evvel zaman içinde".
- İyiler sonunda kazanır, kötüler cezalandırılır. Devler, periler, uçan halılar görülebilir.
! Keloğlan, Türk masallarının en tanınan kahramanıdır.
? Masallar nasıl başlar? | tekerlemeyle | tarih ve saatle | adresle | soruyla = "Evvel zaman içinde, kalbur saman içinde" gibi.
? Masalda zaman nasıldır? | belirsiz | dakikası belli | takvimde yazılı | her zaman bugün = "Bir zamanlar" denir, gün ve yıl söylenmez.
? Hangisi masal kahramanıdır? | Keloğlan | Ali Kuşçu | Mimar Sinan | İbn Sina = Keloğlan zekâsı ve iyi kalbiyle zorlukları yener.
? Masalların sonunda genellikle ne olur? | iyiler kazanır | kötüler kazanır | hiçbir şey olmaz | olay yarım kalır = Masallar iyiliğin karşılık bulduğunu anlatır.
? Hangisi olağanüstü bir ögedir? | uçan halı | okul servisi | ekmek fırını | posta kutusu = Halı gerçekte uçamaz; böyle şeyler yalnız masalda olur.
? Masalları kim yazmıştır? | Çoğunun yazarı bilinmez. | Hepsini tek kişi | Yalnız bilim insanları | Gazeteciler = Masallar dilden dile anlatılarak bugüne gelmiştir.
d Masallarda yer ve zaman açıkça bellidir. | Y
b Masalın başındaki kalıplaşmış sözlere ___ denir. | tekerleme
## tr2-gunluk | Günlük ve Anı
- Yaşananların günü gününe, tarih atılarak yazıldığı türe günlük denir.
- Anı (hatıra), yaşanmış olayların üzerinden zaman geçtikten sonra anlatılmasıdır.
- İkisinde de yazar "ben" diye anlatır ve gerçek olaylardan söz eder.
- Günlük tutmak duygularımızı ifade etmemizi ve yazımızın gelişmesini sağlar.
! Başkasının günlüğü özeldir; izinsiz okunmaz.
? Günlükte ilk ne yazılır? | tarih | adres | bilet numarası | telefon = Tarih, olayın hangi gün yaşandığını gösterir.
? Olaydan yıllar sonra yazılan tür hangisidir? | anı | günlük | masal | davetiye = Günlük aynı gün, anı yıllar sonra yazılır.
? Günlükte hangi anlatım kullanılır? | ben anlatımı | emir anlatımı | başkasının ağzı | tekerleme = Yazar kendi yaşadığını anlatır: gittim, gördüm.
? Başkasının günlüğünü izinsiz okumak neye aykırıdır? | özel hayata saygıya | trafik kuralına | yazım kuralına | noktalamaya = Günlük, kişinin özel duygularını yazdığı yerdir.
? Hangisi günlük cümlesi olabilir? | Bugün ilk kez bisiklete bindim. | Bir varmış bir yokmuş. | Sayın Müdürlüğe, | Davetlisiniz. = "Bugün" sözü ve ben anlatımı günlüğe uygundur.
? Anı ve günlüğün ortak yanı nedir? | yaşanmış olayları anlatmaları | hayal ürünü olmaları | şiir olmaları | hayvanların konuşması = Farkları yazıldıkları zamandır.
d Günlük, günü gününe yazılır. | D
b Geçmişte yaşananların sonradan anlatıldığı türe ___ denir. | anı/hatıra
## tr2-dilekce | Dilekçe ve E-posta
- Bir isteği ya da şikâyeti resmî bir makama bildiren yazıya dilekçe denir.
- Dilekçede hitap (… Müdürlüğüne), istek, tarih, ad soyad ve imza bulunur.
- E-postada konu satırı kısa ve açık yazılır; selamlama ve ad eklenir.
- Resmî yazılarda saygılı, sade ve anlaşılır bir dil kullanılır.
! Şifreni, adresini ve telefonunu tanımadığın kişilere e-postayla gönderme.
? Dilekçe kime yazılır? | resmî bir makama | oyuncağa | masal kahramanına | hiç kimseye = Okul müdürlüğü, belediye, valilik resmî makamlardır.
? Dilekçede hangisi bulunmalıdır? | imza | bilmece | fıkra | tekerleme = İmzasız dilekçe geçerli sayılmaz.
? E-postada konu satırı nasıl olmalı? | kısa ve açık | boş | çok uzun | yalnız süslerle = Alıcı, iletinin ne hakkında olduğunu hemen anlar.
? Hangisi resmî dile uygundur? | Gereğini saygılarımla arz ederim. | Naber müdür? | Hadi bakalım. | Bay bay. = "Arz ederim", üst makama saygıyla bildiririm demektir.
? Tanımadığın birine hangisini göndermemelisin? | şifreni | teşekkür sözünü | selamı | hiçbir harfi = Şifreyi bilen kişi hesabımızı ele geçirebilir.
? Dilekçenin amacı nedir? | istek ya da şikâyet bildirmek | masal anlatmak | şiir yazmak | oyun kurmak = Dilekçede ne istediğimiz kısa ve açık yazılır.
d Dilekçeye tarih yazılır. | D
b Resmî makama istek bildiren yazıya ___ denir. | dilekçe
## tr2-siir2 | Şiirde Duygu ve Kafiye
- Şiir, duygu ve düşünceleri etkileyici biçimde, dizelerle anlatır.
- Şiirin her satırına dize, dize gruplarına kıta (dörtlük) denir.
- Dize sonlarındaki ses benzerliğine kafiye (uyak) denir: "bahar - kuşlar var".
- Şiirin ana duygusu, okurken içimizde uyanan histir: sevgi, özlem, sevinç, hüzün.
! Şiiri vurgu ve duraklara dikkat ederek, yüksek sesle okumayı dene.
? Şiirde dizelerin oluşturduğu kümeye ne denir? | kıta | paragraf | başlık | sözlük = Dört dizelik kümelere dörtlük de denir.
? Dört dizelik bölüme ne denir? | dörtlük | ikilik | paragraf | sayfa = Dörtlük adını dört dizeden alır.
? Kafiye nedir? | dize sonlarındaki ses benzerliği | şiirin adı | şairin imzası | noktalama = Kafiyeye uyak da denir.
? Hangi sözcükler kafiyelidir? | yol - kol | yol - ev | su - taş | gün - ay = İkisi de "-ol" sesiyle biter.
? "Anneciğim, kokunu özledim." dizesinde hangi duygu vardır? | özlem | öfke | korku | şaşkınlık = "Özledim" sözcüğü duyguyu açıkça bildirir.
? Dize sonlarındaki ses benzerliğine ne denir? | uyak | başlık | nokta | paragraf = Uyak (kafiye) şiire ahenk verir.
d Şiir her zaman uzun paragraflarla yazılır. | Y
b Şiirde dize sonlarındaki ses benzerliğine ___ denir. | kafiye/uyak
## tr2-medya | Haber, Reklam ve Medya Okuma
- Haber, yeni olan bir olayı bilgi vermek için anlatır; 5N1K sorularına cevap verir.
- Reklam bir ürünü tanıtıp sattırmak için hazırlanır; övgü dolu sözler kullanır.
- Her okuduğumuz doğru olmayabilir. Kaynağına, tarihine ve başka yerlerde de yazıp yazmadığına bakmalıyız.
- "Şok! İnanamayacaksınız!" gibi başlıklar dikkat çekmek içindir.
! Doğruluğundan emin olmadığın bilgiyi paylaşma.
? Reklamın temel amacı nedir? | ürünü satmak | masal anlatmak | ders vermek | hava durumu söylemek = Reklam ürünü güzel gösterir; almadan önce düşünmeliyiz.
? Haber hangi soruları yanıtlar? | 5N1K | yalnız "kaç" | yalnız "kim" | hiçbirini = Ne, nerede, ne zaman, nasıl, niçin ve kim.
? Bir bilginin doğruluğu için ne yapılır? | güvenilir kaynaklardan kontrol edilir | hemen paylaşılır | başlığa inanılır | renklerine bakılır = Tek kaynak yanılabilir; birkaç kaynağa bakmak gerekir.
? Hangisi reklam cümlesidir? | Dünyanın en lezzetli sütü, hemen alın! | Dün kentte yağmur yağdı. | Okullar pazartesi açılacak. | Su 100 derecede kaynar. = "En lezzetli" ve "hemen alın" sözleri satışa çağırır.
? Abartılı başlıklar ne için kullanılır? | dikkat çekmek için | doğruyu kanıtlamak için | noktalama için | yazı kısaltmak için = Başlık abartılıysa haberin kendisini okuyup düşünmeliyiz.
? Haberde kişisel görüş nasıl olmalıdır? | katılmamalıdır | en başta olmalıdır | her cümlede olmalıdır | başlık olmalıdır = Haber olayı olduğu gibi anlatır.
d İnternette yazan her şey doğrudur. | Y
b Bir ürünü tanıtıp sattırmak için hazırlanan mesaja ___ denir. | reklam
## tr2-dinleme | Etkili Dinleme ve Konuşma
- Dinlerken konuşana bakar, sözünü kesmez, sonunda soru sorarız.
- Önemli bilgileri kısa notlarla yazmak unutmayı azaltır.
- Konuşurken ses tonumuzu ayarlar, sözcükleri doğru söyler, göz teması kurarız.
- Söz almak için parmak kaldırmak ve sırayı beklemek nezaket kuralıdır.
! Anlamadığın yeri sormaktan çekinme; soru sormak öğrenmenin parçasıdır.
? Dinlerken anlamadığın bir yer olursa ne yapmalısın? | Konuşma bitince sormalıyım | Hemen sözü kesmeliyim | Dinlemeyi bırakmalıyım | Yanımdakiyle konuşmalıyım = Soru, konuşanın sözü bitince sorulur; böylece kimsenin sözü kesilmez.
? Söz almak için ne yapılır? | parmak kaldırılır | bağırılır | masaya vurulur | ayağa fırlanır = Böylece herkes sırayla konuşur.
? Not almanın yararı nedir? | unutmayı azaltır | sesi yükseltir | dersi bitirir | kalemi büyütür = Yazdığımız bilgiye sonra yeniden bakabiliriz.
? Konuşurken hangisi doğrudur? | göz teması kurmak | yere bakıp mırıldanmak | arkasını dönmek | çok hızlı söylemek = Göz teması, dinleyenle ilgilendiğimizi gösterir.
? Anlamadığımız bir şeyi ne yaparız? | nazikçe sorarız | susup geçeriz | güleriz | kızarız = Sormak öğrenmenin en iyi yollarındandır.
? Telefonda ilk ne yapılır? | selam verip kendimizi tanıtırız | hemen kapatırız | bağırırız | susarız = Karşıdaki kişi kiminle konuştuğunu bilmek ister.
d Dinlerken söz kesmek saygılı bir davranıştır. | Y
b Konuşana bakarak iletişim kurmaya göz ___ denir. | teması
## tr2-kutuphane | Kütüphane ve Kitap Seçme
- Kütüphanede kitaplar türlerine göre raflara dizilir; her kitabın bir yer numarası vardır.
- Kitabın kapağında adı, yazarı ve yayınevi; içinde "İçindekiler" bölümü bulunur.
- Sözlük kelime anlamını, ansiklopedi bir konu hakkında bilgiyi, atlas haritaları gösterir.
- Ödünç alınan kitap temiz kullanılır ve zamanında geri verilir.
! Kitabı seçerken arka kapak yazısını ve birkaç sayfasını oku.
? Sözcüğün anlamı nereden bakılır? | sözlük | atlas | takvim | masal kitabı = Sözlükte sözcükler alfabe sırasıyla ve anlamlarıyla yer alır.
? Harita hangi kaynakta bulunur? | atlas | sözlük | şiir kitabı | ajanda = Atlas, haritaların toplandığı kitaptır.
? Konuların sayfa numarası nerede yazar? | İçindekiler | arka cebinde | kapak resminde | imzada = İçindekiler bölümü çoğunlukla kitabın başındadır.
? Kütüphanede nasıl davranılır? | sessiz olunur | koşulur | yemek yenir | bağırılır = Herkes orada okur ve çalışır.
? Ödünç kitap ne yapılır? | zamanında geri verilir | saklanır | çizilir | atılır = Kitabı bekleyen başka okurlar olabilir.
? Bir kitabı yazan kişiye ne denir? | yazar | okur | yayın | raf = Şiir kitabı yazana şair de denir.
d Ansiklopedide çeşitli konular hakkında bilgi bulunur. | D
b Haritaların toplandığı kitaba ___ denir. | atlas
`),yeniKonu("turkce",`
# Okuduğunu Anlama
## tr2-okuma-kirlangic | Metin: Kırlangıç Yuvası
- Elif bahar gelince balkonun köşesinde küçük bir çamur yığını gördü. İki kırlangıç, gagalarıyla çamur taşıyıp yuva yapıyordu.
- Annesi balkon kapısını yavaş açmalarını istedi: "Onlar bize misafir geldi, ürkütmeyelim."
- Bir ay sonra yuvadan dört minik baş göründü. Anne ve baba kuş gün boyu yavrularına böcek taşıdı.
- Sonbaharda kırlangıçlar sıcak ülkelere göç etti. Elif boş yuvaya bakıp "Baharda yine bekleriz." dedi.
! Metni iki kez oku: ilkinde ne anlattığını, ikincisinde ayrıntıları yakala.
? "İki kırlangıç, gagalarıyla çamur taşıyıp yuva yapıyordu." Kırlangıçlar yuvayı neyle yaptı? | çamurla | kâğıtla | taşla | bezle = "Neyle?" sorusunun cevabı çamurdur; gagalarıyla taşımışlar.
? "Bir ay sonra yuvadan dört minik baş göründü." Yuvada kaç yavru vardı? | dört | iki | altı | bir = "Dört minik baş" sözü yavruların sayısını bildirir.
? "Anne ve baba kuş gün boyu yavrularına böcek taşıdı." Kuşlar yavrularına ne taşıdı? | böcek | ekmek | şeker | yaprak = Kırlangıçlar böcek yer, bu yüzden insanlara da yararlıdır.
? "Sonbaharda kırlangıçlar sıcak ülkelere göç etti." Kırlangıçlar ne zaman göç etti? | sonbaharda | ilkbaharda | yazın | hiç etmedi = Kırlangıçlar göçmen kuştur, kışı sıcak ülkelerde geçirir.
? "Annesi, balkondaki kırlangıçları ürkütmemek için kapıyı yavaş açmalarını istedi." Metnin ana fikri hangisidir? | Canlıların yuvasına saygı gösterilmelidir. | Balkonlar temizlenmelidir. | Kuşlar gürültücüdür. | Bahar kısa sürer. = Kapıyı yavaş açmak, kuşlara ve yuvalarına saygı gösterir.
? "Ürkütmek" sözcüğü ne demektir? | korkutup kaçırmak | beslemek | saymak | çizmek = Ani ses ve hareket kuşları ürkütür.
d Kırlangıçlar göçmen kuşlardır. | D
b Elif yuvayı evlerinin ___ unda gördü. | balkon
`),yeniKonu("turkce",`
# Sunum ve İfade
## tr2-sunum | Hazırlıklı Konuşma ve Sunum
- Hazırlıklı konuşmada önce konu seçilir, bilgi toplanır ve sıraya konur.
- Konuşma selamlamayla başlar, ana bölümle sürer, teşekkürle biter.
- Kısa notlar ve resimler hatırlamayı kolaylaştırır; kâğıttan hiç kaldırmadan okumak sunum değildir.
- Evde ayna karşısında ya da ailene prova yapmak heyecanı azaltır.
! Heyecanlanman normaldir; derin bir nefes al ve yavaş konuş.
? Sunuma hazırlanırken ilk ne yapılır? | konu seçilir | teşekkür edilir | alkış beklenir | oturulur = Konu belli olmadan bilgi toplanamaz.
? Konuşma nasıl başlar? | selamlamayla | veda ile | sonuçla | alkışla = Örnek: "Merhaba arkadaşlar, bugün size..."
? Konuşma sonunda ne yapılır? | teşekkür edilir | kavga edilir | konu seçilir | not yırtılır = Dinleyenlere zaman ayırdıkları için teşekkür edilir.
? Heyecanı azaltmak için ne işe yarar? | prova yapmak | hiç hazırlanmamak | çok hızlı okumak | yere bakmak = Alıştırma yaptıkça konuyu daha rahat anlatırız.
? Dinleyicilerle nasıl iletişim kurulur? | göz temasıyla | sırt dönerek | fısıldayarak | susarak = Kâğıda ya da yere bakmak ilgiyi dağıtır.
? Not kâğıdı ne için kullanılır? | hatırlamak için | yüzü kapatmak için | baştan sona okumak için | süs için = Kâğıttan okunmaz, yalnız önemli sözcüklere bakılır.
d Sunumda ses herkesin duyacağı düzeyde olmalıdır. | D
b Konuşmadan önce alıştırma yapmaya ___ denir. | prova
`),yeniKonu("matematik",`
# Sayılarla Oyun
## mt2-basamak | Basamak Değeri ve Çözümleme
- Bir rakamın bulunduğu basamağa göre aldığı değere basamak değeri denir.
- 47 305 sayısında 4 on binler basamağındadır; basamak değeri 40 000'dir.
- Sayıyı basamak değerlerinin toplamı olarak yazmaya çözümleme denir: 47 305 = 40 000 + 7 000 + 300 + 5.
- Sıfır olan basamak çözümlemede yazılmaz ama okunan sayının yerini korur.
! Rakamın kendisi sayı değeridir; yerine göre aldığı değer basamak değeridir.
? 58 214 sayısında 8'in basamak değeri kaçtır? | 8 000 | 800 | 80 000 | 8 = 8, binler basamağındadır: 8 × 1.000.
? 30 000 + 400 + 9 hangi sayıdır? | 30 409 | 3 409 | 34 009 | 30 049 = 30.000 + 400 = 30.400; 9 daha 30.409.
? 62 571 sayısının onlar basamağında hangi rakam vardır? | 7 | 1 | 5 | 2 = Sağdan ikinci rakam onlar basamağındadır: 7.
? 905 004 sayısında 9'un basamak değeri nedir? | 900 000 | 90 000 | 9 000 | 900 = 9, yüz binler basamağındadır: 9 × 100.000.
? 7 000 + 60 + 3 işleminin sonucu kaçtır? | 7 063 | 7 603 | 763 | 70 063 = Yüzler basamağı boş kaldığı için 0 yazılır.
? 44 444 sayısında soldaki 4'ün basamak değeri kaçtır? | 40 000 | 4 000 | 4 | 400 000 = En soldaki 4, on binler basamağındadır: 4 × 10.000.
d 25 000 sayısında 5'in basamak değeri 5 000'dir. | D
b 1 000 tane bir araya gelince ___ eder (1 000 x 1). | bin/1000
## mt2-tek-cift | Tek ve Çift Sayılar
- İkişer ikişer gruplanınca artmayan sayılar çifttir: birler basamağı 0, 2, 4, 6, 8 olanlar.
- Bir artan sayılar tektir: birler basamağı 1, 3, 5, 7, 9 olanlar.
- İki çift sayının toplamı çifttir; iki tek sayının toplamı da çifttir.
- Bir tek ile bir çift sayının toplamı tektir.
! Büyük sayılarda yalnızca birler basamağına bakman yeter.
? Hangisi tek sayıdır? | 4 537 | 2 190 | 8 468 | 1 002 = Birler basamağı 7'dir; 1, 3, 5, 7, 9 ile bitenler tektir.
? Hangisi çift sayıdır? | 7 354 | 3 331 | 9 009 | 6 127 = Birler basamağı 4'tür; 0, 2, 4, 6, 8 ile bitenler çifttir.
? 135 + 247 sonucu nasıl bir sayıdır? | çift | tek | kesir | sıfır = Tek + tek = çift: 382.
? 24 + 13 sonucu nasıldır? | tek | çift | ne tek ne çift | sıfır = Çift + tek = tek: 37.
? En küçük iki basamaklı tek sayı kaçtır? | 11 | 10 | 13 | 9 = İki basamaklı ilk sayı 10 çifttir, sonraki 11 tektir.
? 20 ile 30 arasında kaç tane çift sayı vardır (20 ve 30 hariç)? | 4 | 5 | 6 | 3 = 22, 24, 26, 28.
d İki tek sayının toplamı tektir. | Y
b Birler basamağı 0, 2, 4, 6, 8 olan sayılara ___ sayı denir. | çift
## mt2-romen | Romen Rakamları
- Romen rakamları harflerle yazılır: I = 1, V = 5, X = 10.
- Büyük harfin sağına yazılan küçük değer eklenir: VI = 6, XII = 12.
- Soluna yazılan küçük değer çıkarılır: IV = 4, IX = 9.
- Saat kadranlarında, yüzyıl adlarında ve kitap bölümlerinde görülür: XXI. yüzyıl.
! I ve X en çok üç kez yan yana yazılır: III = 3, XXX = 30.
? VII kaça eşittir? | 7 | 4 | 12 | 3 = V 5, II 2'dir: 5 + 2 = 7.
? 9 sayısı nasıl yazılır? | IX | VIIII | XI | VX = X 10'dur; önüne gelen I bir eksiltir: 10 - 1 = 9.
? XIV kaçtır? | 14 | 16 | 4 | 11 = X 10, IV 4'tür: 10 + 4 = 14.
? 4 sayısının yazımı hangisidir? | IV | IIII | VI | VX = V 5'tir; önüne gelen I bir eksiltir.
? XX + V kaç eder? | 25 | 15 | 205 | 30 = XX 20, V 5'tir: 20 + 5 = 25.
? XXI. yüzyıl kaçıncı yüzyıldır? | 21. | 19. | 12. | 31. = XX 20, I 1'dir. 2001'den beri 21. yüzyıldayız.
d XII sayısı 12'dir. | D
b Romen rakamlarında 10 sayısı ___ harfiyle gösterilir. | X
## mt2-tahmin | Yuvarlama ile Tahmin
- İşlemden önce sayıları en yakın onluğa ya da yüzlüğe yuvarlayıp sonucu tahmin ederiz.
- Onluğa yuvarlarken birler basamağı 5 ve üstüyse yukarı, altıysa aşağı gideriz: 47 → 50, 43 → 40.
- 298 + 403 için tahmin: 300 + 400 = 700. Gerçek sonuç 701'dir.
- Tahmin, sonucun mantıklı olup olmadığını anlamamıza yarar.
! Alışverişte paranın yetip yetmeyeceğini yuvarlayarak hızlıca anlayabilirsin.
? 68 onluğa yuvarlanırsa kaç olur? | 70 | 60 | 68 | 100 = Birler basamağı 8, 5'ten büyüktür; yukarı yuvarlanır.
? 351 yüzlüğe yuvarlanırsa kaç olur? | 400 | 300 | 350 | 360 = 351, 400'e 300'den daha yakındır.
? 49 + 32 için en iyi tahmin hangisidir? | 80 | 60 | 100 | 70 = 49 yaklaşık 50, 32 yaklaşık 30: 50 + 30 = 80.
? 602 - 198 sonucu yaklaşık kaçtır? | 400 | 800 | 300 | 500 = 602 yaklaşık 600, 198 yaklaşık 200: 600 - 200 = 400.
? 4 x 29 için tahmin hangisidir? | 120 | 80 | 200 | 40 = 29 yaklaşık 30: 4 × 30 = 120.
? 125 onluğa yuvarlanırsa? | 130 | 120 | 100 | 200 = Birler basamağı 5 ise sayı yukarı yuvarlanır.
d 74 en yakın onluğa 70 olarak yuvarlanır. | D
b 95 sayısı en yakın yüzlüğe yuvarlanınca ___ olur. | 100
# İşlem Becerileri
## mt2-toplama-ozellik | Toplamanın Özellikleri
- Toplananların yeri değişse de toplam değişmez: 27 + 15 = 15 + 27. Buna değişme özelliği denir.
- Üç sayı toplanırken hangisinden başlarsak başlayalım sonuç aynıdır: (3 + 7) + 9 = 3 + (7 + 9).
- Bir sayıya sıfır eklemek onu değiştirmez.
- Toplamı 10 ya da 100 olan sayıları önce toplamak işlemi kolaylaştırır: 36 + 28 + 64 = 100 + 28.
! Çıkarmada sayıların yeri değiştirilemez: 9 - 4 ile 4 - 9 aynı değildir.
? 45 + 0 kaçtır? | 45 | 0 | 450 | 46 = Bir sayıya 0 eklenince sayı değişmez.
? 18 + 25 + 82 işlemini en kolay nasıl yaparız? | 100 + 25 | 43 + 80 | 18 + 100 | 25 + 18 = Önce 18 + 82 = 100, sonra 25 eklenir: 125.
? 37 + 56 = 56 + ? | 37 | 93 | 19 | 56 = Toplananların yeri değişse de sonuç aynı kalır.
? 250 + 750 kaç eder? | 1 000 | 900 | 1 100 | 500 = 25 + 75 = 100 olduğu gibi 250 + 750 = 1.000.
? Hangisinde değişme özelliği vardır? | 6 + 9 = 9 + 6 | 9 + 0 = 9 | 9 - 6 = 6 - 9 | (6 + 9) + 1 = Toplananların yeri değişince sonuç değişmez: ikisi de 15.
? (20 + 30) + 50 sonucu kaçtır? | 100 | 80 | 1000 | 50 = 20 + 30 = 50; 50 + 50 = 100.
d Toplamada sayıların yeri değişirse sonuç değişmez. | D
b Bir sayıya sıfır eklenirse sonuç ___ kalır. | aynı
## mt2-carpma-ozellik | Çarpmanın Özellikleri
- Çarpanların yeri değişse de çarpım değişmez: 6 x 8 = 8 x 6.
- 1 ile çarpım sayının kendisidir; 0 ile çarpım sıfırdır.
- 10, 100, 1000 ile çarparken sayının sağına 1, 2, 3 sıfır eklenir: 45 x 100 = 4 500.
- 25 x 4 = 100 ve 50 x 2 = 100 ikilileri zihinden hesapta işe yarar.
! Toplama ile çarpmayı karıştırma: 5 + 0 = 5, ama 5 x 0 = 0.
? 72 x 10 kaçtır? | 720 | 82 | 7 200 | 702 = 10 ile çarpınca sayının sağına bir sıfır eklenir.
? 138 x 0 kaçtır? | 0 | 138 | 1 380 | 1 = 0 ile çarpılan her sayının sonucu 0'dır.
? 36 x 1 kaçtır? | 36 | 37 | 0 | 360 = 1 ile çarpılan sayı değişmez.
? 9 x 100 kaç eder? | 900 | 109 | 9 000 | 90 = 100 ile çarpınca sayının sağına iki sıfır eklenir.
? 25 x 7 x 4 kaç eder? | 700 | 175 | 100 | 280 = Önce 25 × 4 = 100, sonra 100 × 7 = 700.
? 8 x 6 = 6 x ? | 8 | 48 | 14 | 2 = Çarpanların yeri değişse de sonuç aynı kalır.
d 53 x 1000 = 53 000'dir. | D
b Herhangi bir sayının sıfırla çarpımı ___ olur. | 0/sıfır
## mt2-kalanli | Kalanlı Bölme
- Bölünen, bölen, bölüm ve kalan bölmenin dört elemanıdır.
- 17 kalem 5 kişiye eşit paylaştırılırsa herkes 3 alır, 2 kalem artar.
- Kalan her zaman bölenden küçük olmalıdır.
- Sağlama: (bölen x bölüm) + kalan = bölünen. (5 x 3) + 2 = 17.
! Kalan bölene eşit ya da büyükse bölümü bir artırman gerekir.
? 29 ÷ 4 işleminde kalan kaçtır? | 1 | 2 | 3 | 5 = 4 × 7 = 28; 29 - 28 = 1.
? 43 ÷ 6 işleminde bölüm kaçtır? | 7 | 6 | 8 | 1 = 6 × 7 = 42; 43'e en yakın budur, 1 kalır.
? Bölen 8 ise kalan en çok kaç olabilir? | 7 | 8 | 9 | 1 = Kalan bölenden küçüktür; 8'den küçük en büyük sayı 7'dir.
? Bölen 5, bölüm 9, kalan 3 ise bölünen kaçtır? | 48 | 45 | 17 | 42 = 5 × 9 = 45; 45 + 3 = 48.
? 50 yumurta 6'lık kutulara konursa kaç yumurta artar? | 2 | 8 | 4 | 0 = 6 × 8 = 48; 50 - 48 = 2.
? 100 ÷ 9 işleminde kalan kaçtır? | 1 | 9 | 11 | 0 = 9 × 11 = 99; 100 - 99 = 1.
d Kalan bölenden büyük olabilir. | Y
b Bölmede artan sayıya ___ denir. | kalan
## mt2-bilinmeyen | Bilinmeyeni Bulma
- Eşitlikte bir sayı bilinmiyorsa ters işlem kullanılır.
- □ + 25 = 60 ise □ = 60 - 25 = 35.
- □ - 18 = 40 ise □ = 40 + 18 = 58.
- □ x 6 = 42 ise □ = 42 ÷ 6 = 7.
! Bulduğun sayıyı yerine yazıp eşitliği kontrol et.
? □ + 37 = 90 ise □ kaçtır? | 53 | 127 | 63 | 47 = 90 - 37 = 53.
? □ - 45 = 30 ise □ kaçtır? | 75 | 15 | 85 | 45 = 30 + 45 = 75.
? 8 x □ = 72 ise □ kaçtır? | 9 | 8 | 64 | 80 = 72 ÷ 8 = 9.
? □ ÷ 5 = 12 ise □ kaçtır? | 60 | 17 | 7 | 50 = 12 × 5 = 60.
? 200 - □ = 120 ise □ kaçtır? | 80 | 320 | 90 | 70 = 200 - 120 = 80.
? 14 + 26 = □ + 10 ise □ kaçtır? | 30 | 40 | 50 | 20 = 14 + 26 = 40; 40 - 10 = 30.
d □ x 4 = 28 ise □ = 7'dir. | D
b Toplamada verilmeyen toplananı bulmak için ___ işlemi yapılır. | çıkarma
## mt2-islem-sirasi | Çok Adımlı Problemler
- Önce problemi oku, verilenleri ve isteneni belirle.
- Hangi işlemin önce yapılacağına karar ver; her adımın ne bulduğunu yaz.
- Sonucun mantıklı olup olmadığını tahminle kontrol et.
- Örnek: 3 paket kalemin her birinde 12 kalem var, 8 tanesi dağıtıldı. 3 x 12 = 36, 36 - 8 = 28 kalem kalır.
! "Toplam, hepsi" çoğu zaman toplama; "kalan, fark" çıkarma; "her biri, katı" çarpma ya da bölme işaretidir.
? 4 kutuda 15'er bilye var, 20 bilye kaybedildi. Kaç bilye kalır? | 40 | 60 | 80 | 35 = 4 × 15 = 60; 60 - 20 = 40.
? Ali'nin 100 lirası var; 3 tane 25 liralık kitap alırsa kaç lirası kalır? | 25 | 75 | 50 | 0 = 3 × 25 = 75; 100 - 75 = 25.
? 48 öğrenci 6'şarlı gruplara ayrılıp her gruba 2 top verilirse kaç top gerekir? | 16 | 8 | 12 | 96 = 48 ÷ 6 = 8 grup; 8 × 2 = 16.
? Bir otobüste 30 kişi vardı; 12 kişi indi, 7 kişi bindi. Kaç kişi oldu? | 25 | 18 | 49 | 11 = 30 - 12 = 18; 18 + 7 = 25.
? Günde 8 sayfa okuyan biri 5 gün sonra 100 sayfalık kitabın kaç sayfasını okumamıştır? | 60 | 40 | 87 | 92 = 5 × 8 = 40; 100 - 40 = 60.
? 2 düzine yumurtadan 9'u kırılırsa kaç sağlam kalır? | 15 | 3 | 33 | 13 = 2 × 12 = 24; 24 - 9 = 15.
d Bir düzine 12 tanedir. | D
b Problem çözerken ilk adım problemi dikkatle ___ tır. | okumak
# Kesirler ve Ölçme
## mt2-birim-kesir | Birim Kesirler
- Payı 1 olan kesirlere birim kesir denir: 1/2, 1/3, 1/8.
- Bütün kaç eş parçaya bölünmüşse payda o sayıdır.
- Birim kesirlerde payda büyüdükçe parça küçülür: 1/8, 1/4'ten küçüktür.
- Parçalar eş değilse kesirden söz edilemez.
! Pizzayı ne kadar çok kişi paylaşırsa dilim o kadar küçülür.
? Bir bütün 6 eş parçaya bölündü. Bir parçasını gösteren birim kesir hangisidir? | 1/6 | 6/1 | 5/6 | 6/6 = Birim kesirde pay 1'dir, payda parça sayısını gösterir.
? En büyük birim kesir hangisidir? | 1/2 | 1/3 | 1/5 | 1/10 = Payda küçüldükçe parça büyür; yarım en büyüğüdür.
? 1/6 ile 1/9 için hangisi doğrudur? | 1/6 > 1/9 | 1/9 > 1/6 | eşittirler | toplanamaz = 9 parçaya bölünen bütünün parçası, 6'ya bölünenden küçüktür.
? 12 bilyenin 1/4'ü kaçtır? | 3 | 4 | 8 | 6 = 12 ÷ 4 = 3.
? Bir bütünde kaç tane 1/5 vardır? | 5 | 1 | 10 | 4 = Bütün 5 eş parçaya bölünmüştür: 5/5 = 1.
? 20 liranın 1/5'i kaç liradır? | 4 | 5 | 15 | 10 = 20 ÷ 5 = 4.
d Payı 1 olan kesre birim kesir denir. | D
b Kesirde alttaki sayıya ___ denir. | payda
## mt2-coklugun-kesri | Bir Çokluğun Kesri
- Önce bütünü paydaya böler, sonra pay ile çarparız.
- 24 cevizin 3/4'ü: 24 ÷ 4 = 6, 6 x 3 = 18 ceviz.
- Geriye kalan kısmı bulmak için bütünden çıkarırız: 24 - 18 = 6.
- Bir saatin yarısı 30 dakika, çeyreği 15 dakikadır.
! "Yarım" 1/2, "çeyrek" 1/4 demektir.
? 30'un 2/5'i kaçtır? | 12 | 6 | 15 | 20 = 30 ÷ 5 = 6; 6 × 2 = 12.
? 40'ın 3/8'i kaçtır? | 15 | 5 | 24 | 12 = 40 ÷ 8 = 5; 5 × 3 = 15.
? 60 dakikanın çeyreği kaç dakikadır? | 15 | 30 | 45 | 4 = 60 ÷ 4 = 15.
? 36 kişilik sınıfın 1/3'ü gözlüklüyse gözlüksüz kaç kişidir? | 24 | 12 | 33 | 18 = Gözlüklü 36 ÷ 3 = 12; gözlüksüz 36 - 12 = 24.
? 100 cm'nin yarısı kaç cm'dir? | 50 | 25 | 200 | 2 = 100 ÷ 2 = 50.
? 45'in 4/9'u kaçtır? | 20 | 5 | 36 | 16 = 45 ÷ 9 = 5; 5 × 4 = 20.
d 16'nın 3/4'ü 12'dir. | D
b Bir bütünün dörtte birine ___ denir. | çeyrek
## mt2-km | Kilometre ve Metre
- Uzun yollar kilometre (km) ile ölçülür: 1 km = 1 000 m.
- 1 m = 100 cm, 1 cm = 10 mm.
- Kilometreyi metreye çevirmek için 1 000 ile çarparız: 3 km = 3 000 m.
- Metreyi santimetreye çevirmek için 100 ile çarparız.
! Birimleri aynı olmadan toplama yapma: 1 km + 200 m = 1 200 m.
? 5 km kaç metredir? | 5 000 | 500 | 50 | 50 000 = 1 km = 1.000 m: 5 × 1.000.
? 7 m kaç cm'dir? | 700 | 70 | 7 000 | 17 = 1 m = 100 cm: 7 × 100.
? 2 km 350 m kaç metredir? | 2 350 | 23 500 | 550 | 2 035 = 2.000 + 350 = 2.350.
? 40 mm kaç cm'dir? | 4 | 400 | 40 | 14 = 1 cm = 10 mm: 40 ÷ 10 = 4.
? Bir kalemin boyu hangisiyle ölçülür? | cm | km | kg | L = Kalem kısa bir nesnedir; metre ve kilometre çok büyük kalır.
? 4 000 m kaç km'dir? | 4 | 40 | 400 | 1 = 1 km = 1.000 m: 4.000 ÷ 1.000 = 4.
d 1 km, 100 metredir. | Y
b 1 metre ___ santimetredir. | 100
## mt2-saat | Saat, Dakika, Saniye
- 1 saat 60 dakika, 1 dakika 60 saniyedir.
- 1 gün 24 saat, 1 hafta 7 gündür.
- Süre bulmak için bitiş saatinden başlangıç saatini çıkarırız: 10.15'ten 11.00'e 45 dakika vardır.
- Dakika toplamı 60'ı geçerse 1 saate çevrilir: 80 dakika = 1 saat 20 dakika.
! Saatte 100 değil 60 dakika olduğunu unutma.
? 3 saat kaç dakikadır? | 180 | 300 | 120 | 60 = 3 × 60 = 180.
? 2 dakika kaç saniyedir? | 120 | 200 | 62 | 100 = 2 × 60 = 120.
? 09.30'da başlayan 40 dakikalık ders kaçta biter? | 10.10 | 09.70 | 10.00 | 10.30 = 30 dakika sonra 10.00, 10 dakika daha 10.10 olur.
? 150 dakika kaç saat kaç dakikadır? | 2 saat 30 dakika | 1 saat 50 dakika | 15 saat | 3 saat = 120 dakika 2 saattir, 30 dakika kalır.
? 2 hafta kaç gündür? | 14 | 12 | 20 | 7 = 1 hafta 7 gündür: 2 × 7 = 14.
? 13.00 ile 15.45 arasında ne kadar süre vardır? | 2 saat 45 dakika | 2 saat 15 dakika | 45 dakika | 3 saat = 13.00'ten 15.00'e 2 saat, sonra 45 dakika.
d 1 gün 24 saattir. | D
b Yarım saat ___ dakikadır. | 30
## mt2-ay-yil | Ay, Yıl ve Yüzyıl
- 1 yıl 12 ay, 365 gün (artık yılda 366 gün) eder.
- Ayların bazıları 30, bazıları 31 gündür; şubat 28 ya da 29 çeker.
- 10 yıla on yıl (dekat), 100 yıla yüzyıl (asır) denir.
- Yaş hesaplarken bulunulan yıldan doğum yılı çıkarılır.
! Yumruk hesabıyla ayların kaç gün olduğunu bulabilirsin.
? 2 yıl kaç aydır? | 24 | 20 | 12 | 36 = 1 yıl 12 aydır: 2 × 12 = 24.
? Hangi ay 28 ya da 29 gün çeker? | şubat | ocak | mart | ağustos = Şubat çoğu yıl 28, 4 yılda bir 29 gündür.
? 1 yüzyıl kaç yıldır? | 100 | 10 | 1 000 | 12 = 10 yıla "on yıl", 100 yıla "yüzyıl" denir.
? 2016 doğumlu biri 2026'da kaç yaşına girer? | 10 | 12 | 8 | 16 = 2026 - 2016 = 10.
? Hangi ay 31 gündür? | ocak | nisan | haziran | eylül = Yılın ilk ayı ocak 31 gün çeker; nisan, haziran, eylül, kasım 30 gündür.
? 36 ay kaç yıldır? | 3 | 36 | 4 | 2 = 36 ÷ 12 = 3.
d Artık yılda şubat 29 gün olur. | D
b Bir yılda ___ ay vardır. | 12
## mt2-kg | Kilogram, Gram, Ton
- 1 kg = 1 000 g; 1 ton = 1 000 kg.
- Yarım kilogram 500 g, çeyrek kilogram 250 g'dır.
- Hafif şeyler gramla, ağır yükler tonla ölçülür.
- Net kütle ürünün, brüt kütle ürün ile ambalajın toplamıdır; dara ambalajın kütlesidir.
! Brüt - dara = net.
? 3 kg kaç gramdır? | 3 000 | 300 | 30 000 | 30 = 1 kg = 1.000 g: 3 × 1.000.
? Çeyrek kilogram kaç gramdır? | 250 | 400 | 500 | 25 = 1.000 ÷ 4 = 250.
? Brüt 1 200 g, dara 200 g ise net kaç gramdır? | 1 000 | 1 400 | 200 | 600 = Net = brüt - dara: 1.200 - 200 = 1.000.
? Bir kamyonun yükü hangi birimle ölçülür? | ton | gram | miligram | litre = 1 ton 1.000 kg'dır; çok ağır yükler tonla ölçülür.
? 2 500 g kaç kg kaç g'dır? | 2 kg 500 g | 25 kg | 250 kg | 2 kg 50 g = 2.000 g 2 kg'dır, 500 g kalır.
? 4 tane 500 g'lık paket kaç kg eder? | 2 | 4 | 20 | 1 = 4 × 500 = 2.000 g, yani 2 kg.
d 1 ton 100 kilogramdır. | Y
b Ambalajın kütlesine ___ denir. | dara
## mt2-litre | Litre ve Mililitre
- Sıvılar litre (L) ve mililitre (mL) ile ölçülür: 1 L = 1 000 mL.
- Yarım litre 500 mL, çeyrek litre 250 mL'dir.
- Bir su bardağı yaklaşık 200 mL, bir yemek kaşığı yaklaşık 15 mL sıvı alır.
- Ölçü kabının çizgisine göz hizasından bakılır.
! Damlayan bir musluk günde litrelerce suyu boşa harcar.
? 2 L kaç mL'dir? | 2 000 | 200 | 20 000 | 20 = 1 L = 1.000 mL: 2 × 1.000.
? 5 tane 200 mL'lik bardak kaç litre eder? | 1 | 2 | 5 | 10 = 5 × 200 = 1.000 mL, yani 1 L.
? 1 L sütün 750 mL'si içilirse kaç mL kalır? | 250 | 750 | 350 | 150 = 1.000 - 750 = 250.
? Bir ilaç şurubu hangi birimle ölçülür? | mL | km | ton | m = Şurup az içilir; küçük miktarlar mililitreyle ölçülür.
? Çeyrek litre kaç mL'dir? | 250 | 400 | 100 | 25 = 1.000 ÷ 4 = 250.
? 3 500 mL kaç L kaç mL'dir? | 3 L 500 mL | 35 L | 350 L | 3 L 50 mL = 3.000 mL 3 L'dir, 500 mL kalır.
d 500 mL yarım litredir. | D
b 1 litre ___ mililitredir. | 1000/1 000
# Geometri ve Veri
## mt2-aci-olcme | Açı Ölçme ve Açı Çeşitleri
- Açı, başlangıç noktaları aynı iki ışının oluşturduğu şekildir; birimi derecedir.
- 90°'lik açı dik açıdır. 90°'den küçük olan dar, 90° ile 180° arası geniş açıdır.
- 180°'lik açıya doğru açı denir.
- Açı ölçmek için iletki (açıölçer) kullanılır; merkezi köşeye konur.
! Kitabın köşesi dik açıyı kontrol etmek için iyi bir araçtır.
? 45° hangi açıdır? | dar | dik | geniş | doğru = 90 dereceden küçük açılar dar açıdır.
? 120° hangi açıdır? | geniş | dar | dik | doğru = 90 ile 180 derece arasındaki açılar geniş açıdır.
? Dik açı kaç derecedir? | 90 | 180 | 45 | 100 = Defterinin köşesi dik açıya örnektir.
? Doğru açı kaç derecedir? | 180 | 90 | 360 | 120 = Doğru açının kolları düz bir çizgi oluşturur.
? Açı ölçme aracı hangisidir? | iletki | pergel | terazi | termometre = İletkinin öteki adı açıölçerdir.
? Saat tam 3'te akrep ile yelkovan arasında nasıl bir açı vardır? | dik | dar | geniş | doğru = Akrep 3'te, yelkovan 12'dedir: 90 derece.
d 89°'lik açı dar açıdır. | D
b Açının birimi ___ dir. | derece
## mt2-ucgen | Üçgen Çeşitleri
- Üçgenin 3 kenarı, 3 köşesi, 3 açısı vardır.
- Üç kenarı eşit olan eşkenar, iki kenarı eşit olan ikizkenar, hiçbiri eşit olmayan çeşitkenar üçgendir.
- Bir açısı 90° olan üçgene dik üçgen denir.
- Üçgenin çevresi üç kenarın toplamıdır.
! Eşkenar üçgende açılar da birbirine eşittir.
? Kenarları 5, 5, 5 cm olan üçgen hangisidir? | eşkenar | ikizkenar | çeşitkenar | dik = Üç kenarı da eşittir.
? Kenarları 4, 6, 7 cm olan üçgen nedir? | çeşitkenar | eşkenar | ikizkenar | kare = Üç kenarın uzunluğu da farklıdır.
? Kenarları 6, 6, 9 cm olan üçgenin çevresi kaçtır? | 21 | 18 | 24 | 15 = 6 + 6 + 9 = 21.
? Bir açısı 90° olan üçgene ne denir? | dik üçgen | geniş üçgen | eşkenar üçgen | dar üçgen = 90 derecelik açıya dik açı denir.
? Üçgende kaç köşe vardır? | 3 | 4 | 6 | 2 = Üçgenin 3 köşesi, 3 kenarı, 3 açısı vardır.
? Eşkenar üçgenin bir kenarı 8 cm ise çevresi kaç cm'dir? | 24 | 16 | 32 | 8 = 3 × 8 = 24.
d İkizkenar üçgenin iki kenarı eşittir. | D
b Üç kenarı da eşit üçgene ___ üçgen denir. | eşkenar
## mt2-kare-dikdortgen | Kare ve Dikdörtgen
- İkisinin de 4 kenarı, 4 köşesi ve 4 dik açısı vardır.
- Karenin bütün kenarları eşittir.
- Dikdörtgenin karşılıklı kenarları eşittir.
- Karenin çevresi 4 x kenar; dikdörtgenin çevresi 2 x (uzun kenar + kısa kenar).
! Her kare aynı zamanda özel bir dikdörtgendir.
? Kenarı 9 cm olan karenin çevresi kaç cm'dir? | 36 | 18 | 81 | 27 = 4 × 9 = 36.
? Kenarları 8 cm ve 5 cm olan dikdörtgenin çevresi kaçtır? | 26 | 13 | 40 | 21 = 2 × (8 + 5) = 26.
? Çevresi 36 cm olan karenin bir kenarı kaç cm'dir? | 9 | 12 | 18 | 6 = Karenin 4 kenarı eşittir: 36 ÷ 4 = 9.
? Dikdörtgende kaç dik açı vardır? | 4 | 2 | 1 | 0 = Dört köşesinin hepsi 90 derecedir.
? Kenarı 6 cm olan karenin alanı kaç birim karedir (1 cm'lik karelerle)? | 36 | 24 | 12 | 60 = 6 × 6 = 36.
? Uzun kenarı 10, çevresi 30 olan dikdörtgenin kısa kenarı kaçtır? | 5 | 10 | 20 | 15 = İki uzun kenar 20 eder; 30 - 20 = 10, 10 ÷ 2 = 5.
d Karenin bütün kenarları eşittir. | D
b Bir şeklin etrafının uzunluğuna ___ denir. | çevre
## mt2-cisim | Geometrik Cisimlerin Yüzleri
- Küpün 6 eş kare yüzü, 12 ayrıtı ve 8 köşesi vardır.
- Kare prizma ve dikdörtgenler prizmasının da 6 yüzü, 12 ayrıtı, 8 köşesi vardır.
- Silindirin iki daire tabanı ve bir eğri yüzü vardır; köşesi yoktur.
- Koninin bir daire tabanı ve tepe noktası; kürenin yalnız eğri yüzeyi vardır.
! Kibrit kutusu, konserve kutusu ve top gibi eşyaları cisimlerle eşleştir.
? Küpün bütün yüzleri hangi şekildedir? | kare | üçgen | daire | beşgen = Küpün 6 yüzü de birbirine eş karedir.
? Küpün kaç ayrıtı vardır? | 12 | 8 | 6 | 4 = İki yüzün birleştiği çizgiye ayrıt denir, küpte 12 tanedir.
? Konserve kutusu hangi cisme benzer? | silindir | küp | koni | küre = Altı ve üstü daire, yanı eğridir.
? Top hangi cisimdir? | küre | silindir | prizma | koni = Kürenin köşesi ve ayrıtı yoktur, yuvarlanır.
? Dikdörtgenler prizmasının kaç ayrıtı vardır? | 12 | 8 | 6 | 10 = Üstte 4, altta 4, yanlarda 4 ayrıtı vardır.
? Dondurma külahı hangisine benzer? | koni | küp | küre | silindir = Koninin bir ucu sivri, tabanı dairedir.
d Kürenin köşesi vardır. | Y
b İki yüzün birleştiği çizgiye ___ denir. | ayrıt
## mt2-tablo | Sıklık Tablosu ve Çetele
- Verileri sayarken çetele kullanılır; beşinci çizgi dördünün üstünden çekilir.
- Sıklık, bir verinin kaç kez görüldüğüdür.
- Tablo verileri düzenli gösterir; sütun grafiği karşılaştırmayı kolaylaştırır.
- Örnek: Sevilen meyve: elma 8, muz 5, çilek 11 → en çok çilek, toplam 24 kişi.
! Grafiğin başlığını ve eksen adlarını okumadan yorum yapma.
? Elma 8, muz 5, çilek 11 ise en az sevilen hangisidir? | muz | elma | çilek | hiçbiri = 5, 8 ve 11'den küçüktür.
? Elma 8, muz 5, çilek 11 kişi tarafından seçildi. Toplam kaç kişi seçim yapmıştır? | 24 | 19 | 16 | 25 = 8 + 5 + 11 = 24.
? Çileği 11, muzu 5 kişi seçti. Çilek seçenler muz seçenlerden kaç fazladır? | 6 | 3 | 5 | 16 = 11 - 5 = 6.
? Çetelede 5 nasıl gösterilir? | dört çizgi ve üstünden bir çizgi | beş daire | tek uzun çizgi | beş nokta = Beşerli gruplar sayılması kolay demetler oluşturur.
? Bir verinin tekrar sayısına ne denir? | sıklık | çevre | kalan | ayrıt = Örnek: 8 kişi elma seçtiyse elmanın sıklığı 8'dir.
? Verileri karşılaştırmak için hangisi uygundur? | sütun grafiği | iletki | cetvel | pergel = Sütunların boyuna bakınca az ve çok hemen görülür.
d Çetele, sayma işini kolaylaştırır. | D
b Verinin kaç kez tekrarlandığına ___ denir. | sıklık
## mt2-oruntu-sekil | Şekil Örüntüleri
- Belli bir kurala göre tekrar eden ya da büyüyen diziye örüntü denir.
- Tekrar eden örüntüde bir grup aynen yinelenir: ▲ ● ● ▲ ● ●.
- Büyüyen örüntüde her adımda aynı sayıda parça eklenir: 3, 5, 7, 9 çubuk.
- Kuralı bulunca sıradaki adımı ve uzak adımları tahmin edebiliriz.
! Komşu iki adım arasındaki farka bak.
? ▲ ● ● ▲ ● ● ▲ ... sıradaki şekil hangisidir? | ● | ▲ | ■ | ◆ = Kural ▲ ● ●: üçgenden sonra daire gelir.
? 4, 8, 12, 16, ... sıradaki sayı kaçtır? | 20 | 18 | 24 | 32 = Her adımda 4 artıyor: 16 + 4 = 20.
? 3, 5, 7, 9 örüntüsünün 6. terimi kaçtır? | 13 | 11 | 15 | 12 = 2'şer artıyor: 3, 5, 7, 9, 11, 13.
? 100, 90, 80, 70, ... sıradaki sayı? | 60 | 50 | 65 | 80 = Her adımda 10 azalıyor: 70 - 10 = 60.
? 2, 4, 8, 16, ... sıradaki sayı? | 32 | 18 | 20 | 24 = Her sayı öncekinin 2 katı: 16 × 2 = 32.
? Her adımda 4 çubuk eklenen örüntü 5 ile başlıyorsa 3. adımda kaç çubuk olur? | 13 | 12 | 17 | 15 = 5, 9, 13.
d 5, 10, 15, 20 örüntüsünde kural 5 eklemektir. | D
b Belli bir kurala göre devam eden diziye ___ denir. | örüntü
## mt2-olasilik | Kesin, Olası ve İmkânsız
- Mutlaka gerçekleşecek olaylar kesindir: pazartesiden sonra salı gelir.
- Olabilen de olmayabilen de olaylar olasıdır: yarın yağmur yağması.
- Gerçekleşmesi mümkün olmayan olaylar imkânsızdır: zarda 7 gelmesi.
- Torbada bir renkten ne kadar çok top varsa o rengin çekilme olasılığı o kadar fazladır.
! Para atışında yazı ve tura gelme şansı eşittir.
? Bir zarda 9 gelmesi nasıl bir olaydır? | imkânsız | kesin | olası | eşit = Zarda en büyük sayı 6'dır.
? Güneşin doğudan doğması nasıldır? | kesin | imkânsız | olası | rastgele = Her gün böyle olur, değişmez.
? 9 kırmızı, 1 mavi topluk torbadan hangisini çekmek daha olasıdır? | kırmızı | mavi | eşit | sarı = Torbada kırmızı top sayısı çok daha fazladır.
? Parada yazı gelmesi nasıldır? | olası | kesin | imkânsız | hiç olmaz = Yazı da tura da gelebilir.
? Yalnız beyaz top olan torbadan siyah çekmek nasıldır? | imkânsız | kesin | olası | kolay = Torbada hiç siyah top yoktur.
? Zarda 1 ile 6 arasında bir sayı gelmesi nasıldır? | kesin | imkânsız | yarı yarıya | az olası = Zardaki bütün sayılar 1 ile 6 arasındadır.
d Zarda çift sayı gelmesi olası bir olaydır. | D
b Gerçekleşmesi mümkün olmayan olaya ___ olay denir. | imkânsız
`),yeniKonu("matematik",`
# Günlük Hayatta Matematik
## mt2-alisveris | Alışveriş Problemleri ve Para Üstü
- Toplam tutarı bulmak için fiyatları toplarız; aynı üründen birkaç tane varsa çarparız.
- Para üstü = verilen para - ödenecek tutar.
- Örnek: 12 liralık 3 defter 36 liradır. 50 lira verilirse para üstü 14 liradır.
- Bütçeyi aşmamak için alışverişten önce tahmin yap.
! Para üstünü, tutarı ve verdiğin parayı toplayarak kontrol et.
? 18 liralık kalem için 20 lira verilirse para üstü kaç liradır? | 2 | 8 | 38 | 12 = 20 - 18 = 2.
? 7 liralık simitten 4 tane alınırsa kaç lira ödenir? | 28 | 11 | 24 | 32 = 4 × 7 = 28.
? 100 liradan 45 ve 30 liralık iki ürün alınırsa kaç lira kalır? | 25 | 55 | 70 | 15 = 45 + 30 = 75; 100 - 75 = 25.
? Tanesi 15 lira olan kitaptan 90 lirayla kaç tane alınır? | 6 | 5 | 7 | 75 = 90 ÷ 15 = 6.
? 3 tanesi 24 lira olan silginin tanesi kaç liradır? | 8 | 6 | 21 | 72 = 24 ÷ 3 = 8.
? 200 lira verip 165 liralık alışveriş yapan kaç lira geri alır? | 35 | 45 | 65 | 25 = 200 - 165 = 35.
d Para üstü, verilen paradan tutar çıkarılarak bulunur. | D
b 5 liralık 8 balon ___ lira eder. | 40
## mt2-sivi-problem | Ölçme Problemleri
- Aynı türden ölçüleri toplar ya da çıkarırız; önce birimleri eşitleriz.
- 2 L ayran 250 mL'lik bardaklara doldurulursa 8 bardak olur.
- 3 m kurdeleden 80 cm kesilirse 300 - 80 = 220 cm kalır.
- Sonucu yazarken birimi unutma.
! Büyük birimi küçüğe çevirmek hesabı kolaylaştırır.
? 1 L süt 200 mL'lik kaç bardağa dolar? | 5 | 2 | 4 | 10 = 1 L = 1.000 mL; 1.000 ÷ 200 = 5.
? 5 m ipten 1 m 50 cm kesilirse kaç cm kalır? | 350 | 450 | 35 | 3 500 = 500 - 150 = 350.
? 750 g un ile 500 g şeker toplam kaç g eder? | 1 250 | 1 200 | 250 | 12 500 = 750 + 500 = 1.250.
? 2 kg elmadan 600 g yenirse kaç g kalır? | 1 400 | 2 600 | 800 | 140 = 2.000 - 600 = 1.400.
? Her gün 1 500 m yürüyen 4 günde kaç km yürür? | 6 | 4 | 60 | 15 = 4 × 1.500 = 6.000 m, yani 6 km.
? 45 dakikalık 4 ders kaç saat eder? | 3 | 4 | 2 | 180 = 4 × 45 = 180 dakika; 180 ÷ 60 = 3 saat.
d 250 mL'lik 4 bardak 1 L eder. | D
b 1 m 25 cm = ___ cm | 125
`),yeniKonu("matematik",`
# Koordinat ve Yer
## mt2-konum | Kareli Kâğıtta Konum
- Kareli zeminde yeri sütun harfi ve satır numarasıyla söyleriz: B3 gibi.
- Önce sağa doğru sütun, sonra yukarı doğru satır okunur.
- "2 birim sağa, 1 birim yukarı" gibi yönergelerle yol tarif edilir.
- Sinema koltuğu ve satranç tahtası konum belirtmeye örnektir.
! Sütun ve satırın sırasını karıştırma: B3 ile C2 farklı yerlerdir.
? B3 ifadesinde B neyi gösterir? | sütunu | satırı | uzunluğu | açıyı = Harf sütunu, sayı satırı gösterir.
? B3'ten 1 sütun sağa gidilirse nereye varılır? | C3 | B4 | A3 | B2 = Sağa gidince harf değişir: B'den sonra C.
? A1'den 2 sağa, 2 yukarı gidince nerede oluruz? | C3 | B2 | A3 | C1 = A'dan 2 sağa C, 1'den 2 yukarı 3.
? D4'ten 1 aşağı inilirse? | D3 | C4 | D5 | E4 = Aşağı inince sayı 1 azalır, harf aynı kalır.
? Hangisi konum belirtmeye örnektir? | sinema koltuk numarası | elmanın rengi | suyun tadı | sesin yüksekliği = Koltukta sıra harfi ve numara yerimizi tam gösterir.
? C2'den 2 sütun sola gidilirse? | A2 | E2 | C4 | C1 = C'den iki geri A'dır, satır değişmez.
d B3 ile C2 aynı karedir. | Y
b Kareli zeminde yeri sütun ve ___ ile belirtiriz. | satır
`),yeniKonu("fen",`
# Dünya ve Gökyüzü
## fn2-katman | Dünya'nın Katmanları
- Dünya'nın yapısı kabaca yer kabuğu, manto ve çekirdek katmanlarından oluşur.
- En dışta, üzerinde yaşadığımız ince ve katı yer kabuğu bulunur.
- Kabuğun altındaki manto çok sıcaktır; kayaçların bir kısmı akışkandır (magma).
- En içteki çekirdek en sıcak katmandır. Çevremizde hava küre, su küre de vardır.
! Yumurtaya benzet: kabuk yer kabuğu, akı manto, sarısı çekirdek gibidir.
? Üzerinde yaşadığımız katman hangisidir? | yer kabuğu | manto | çekirdek | magma = Evler, dağlar ve denizler yer kabuğunun üstündedir.
? En sıcak katman hangisidir? | çekirdek | yer kabuğu | su küre | hava küre = Dünya'nın merkezine indikçe sıcaklık artar.
? Yanardağlardan çıkan sıcak erimiş maddeye ne denir? | lav | kum | buz | toprak = Lav soğuyunca katılaşıp kayaç olur.
? Denizler ve göller hangi küreyi oluşturur? | su küre | hava küre | taş küre | ateş küre = Dünya yüzeyinin yaklaşık dörtte üçü suyla kaplıdır.
? Dünya'yı saran gaz tabakası nedir? | atmosfer | manto | çekirdek | kabuk = Atmosfer nefes almamızı sağlar, bizi zararlı ışınlardan korur.
? Yer kabuğu diğer katmanlara göre nasıldır? | en ince | en kalın | en sıcak | sıvı = Elmanın kabuğu gibi incedir.
d Dünya'nın en dışındaki katı katman yer kabuğudur. | D
b Yer altındaki erimiş kayaya ___ denir. | magma
## fn2-gece-gunduz | Gece, Gündüz ve Gölge
- Dünya kendi ekseni etrafında bir turunu 24 saatte tamamlar; bu gece ve gündüzü oluşturur.
- Güneş'e dönük yüzde gündüz, diğer yüzde gece yaşanır.
- Güneş doğudan doğar, batıdan batar gibi görünür; aslında dönen Dünya'dır.
- Sabah ve akşam gölgeler uzun, öğle vakti kısadır.
! El feneri ve top ile gece gündüz deneyi yapabilirsin.
? Gece ve gündüzün nedeni nedir? | Dünya'nın kendi ekseninde dönmesi | Ay'ın parlaması | bulutların hareketi | rüzgâr = Güneş'e bakan yüz aydınlanır, öteki yüz karanlık kalır.
? Dünya kendi etrafında kaç saatte döner? | 24 | 12 | 365 | 30 = 24 saat 1 gündür.
? Gölgeler ne zaman en kısa olur? | öğle | sabah | akşam | gece yarısı = Öğle vakti Güneş gökyüzünde en yüksektedir.
? Güneş hangi yönden doğar gibi görünür? | doğu | batı | kuzey | güney = Çünkü Dünya batıdan doğuya döner.
? Dünya'nın Güneş görmeyen yüzünde ne yaşanır? | gece | gündüz | yaz | öğle = Işık almayan yarı karanlıkta kalır.
? Gölge nasıl oluşur? | ışığın önünü bir cisim kesince | su buharlaşınca | ses yankılanınca | toprak ısınınca = Işık düz gider, cismin arkasına geçemez.
d Güneş aslında Dünya'nın çevresinde döner. | Y
b Dünya'nın kendi ekseni etrafındaki bir turu ___ sürer. | 24 saat/1 gün/bir gün
## fn2-mevsim | Yıl ve Mevsimler
- Dünya, Güneş'in çevresinde bir turunu 365 gün 6 saatte tamamlar; buna bir yıl denir.
- Dünya'nın ekseni eğiktir; bu eğiklik ve dolanma mevsimleri oluşturur.
- Ülkemizde ilkbahar, yaz, sonbahar, kış olmak üzere dört mevsim görülür.
- Fazla kalan 6 saatler dört yılda bir gün eder ve şubata eklenir.
! Yazın güneş ışınları daha dik gelir, bu yüzden hava daha sıcaktır.
? Dünya Güneş çevresini yaklaşık kaç günde dolanır? | 365 | 30 | 7 | 24 = Tam süre 365 gün 6 saattir.
? Mevsimlerin oluşmasında etkili olan nedir? | eksen eğikliği ve dolanma | Ay'ın evreleri | rüzgâr | depremler = Eğiklik yüzünden bir yer yıl boyunca farklı miktarda ısınır.
? Kaç yılda bir artık yıl olur? | 4 | 2 | 10 | 1 = Her yıl artan 6 saat, 4 yılda 24 saat eder.
? Yapraklar hangi mevsimde sararıp dökülür? | sonbahar | ilkbahar | yaz | hiçbirinde = Hava soğur, günler kısalır.
? Yazın güneş ışınları nasıl gelir? | daha dik | daha eğik | hiç gelmez | yalnız gece = Dik gelen ışın daha çok ısıtır.
? Ülkemizde kaç mevsim yaşanır? | 4 | 2 | 3 | 12 = İlkbahar, yaz, sonbahar ve kış.
d Dünya'nın ekseni eğiktir. | D
b Dünya'nın Güneş çevresindeki bir turuna bir ___ denir. | yıl
## fn2-toprak | Toprak ve Erozyon
- Kayaçlar rüzgâr, yağmur ve sıcaklık farkıyla uzun yıllarda parçalanarak toprağı oluşturur.
- Toprak; taş, kum, kil, su, hava ve çürümüş canlı artıkları (humus) içerir.
- Toprağın rüzgâr ve suyla taşınmasına erozyon denir.
- Ağaç ve bitki kökleri toprağı tutar; ağaçlandırma erozyonu önler.
! Birkaç santimetre toprağın oluşması yüzlerce yıl sürebilir.
? Toprağın taşınıp gitmesine ne denir? | erozyon | deprem | buharlaşma | donma = Toprağı rüzgâr ve akan sular taşır.
? Erozyonu en iyi ne önler? | ağaçlandırma | orman kesimi | aşırı otlatma | anız yakma = Kökler toprağı tutar, yapraklar yağmurun hızını keser.
? Toprağı verimli yapan çürümüş maddeye ne denir? | humus | magma | mermer | tuz = Humus çürümüş yaprak ve canlı kalıntılarından oluşur.
? Toprak neyin parçalanmasıyla oluşur? | kayaçların | bulutların | plastiklerin | camların = Bu iş yüzlerce yıl sürer.
? Hangisi toprağa zarar verir? | pil atmak | gübre olarak yaprak bırakmak | fidan dikmek | teraslama = Pildeki zararlı maddeler toprağa karışır.
? Bitki kökleri toprağa ne yapar? | tutar | eritir | uçurur | kurutup taşlaştırır = Bu sayede toprak kolay taşınmaz.
d Erozyon verimli toprağın kaybolmasına yol açar. | D
b Toprağın su ve rüzgârla taşınmasına ___ denir. | erozyon
# Canlılar ve Vücudumuz
## fn2-vitamin | Vitaminler ve Mineraller
- Vitamin ve mineraller vücudu hastalıklardan korur ve düzenli çalışmasını sağlar.
- C vitamini turunçgiller, biber ve maydanozda boldur.
- D vitamini güneş ışığı yardımıyla deride üretilir; kemikler için gereklidir.
- Kalsiyum süt ve peynirde, demir kırmızı et, pekmez ve kuru baklagillerde bulunur.
! Meyve ve sebzeleri yıkayıp mümkünse taze tüket.
? C vitamini en çok hangisinde bulunur? | portakal | ekmek | yağ | şeker = Limon, mandalina, kivi ve biberde de çoktur.
? Güneş hangi vitaminin oluşmasına yardım eder? | D | C | A | B = Bu yüzden her gün açık havada oynamak yararlıdır.
? Kemik ve dişler için önemli mineral hangisidir? | kalsiyum | sodyum | klor | iyot = Süt, yoğurt ve peynir kalsiyum kaynağıdır.
? Demir eksikliği neye yol açabilir? | kansızlığa | boy kısalmasına ani | göz rengi değişimine | diş çıkmasına = Demir et, yumurta ve yeşil sebzelerde bulunur.
? Havuç özellikle hangi organımıza yararlıdır? | göz | tırnak | kulak | saç teli = Havuçtaki A vitamini göz sağlığı için gereklidir.
? Vitamin ve minerallerin görevi nedir? | koruyucu ve düzenleyici | yalnız enerji vermek | susuz bırakmak | uyutmak = Protein onarır, karbonhidrat ve yağ enerji verir.
d Vitaminler vücudu hastalıklara karşı korur. | D
b Süt ve peynirde bol bulunan mineral ___ dur. | kalsiyum
## fn2-su-onemi | Su ve Vücudumuz
- Vücudumuzun yarıdan fazlası sudur.
- Su besinlerin taşınmasına, vücut ısısının dengelenmesine ve atıkların atılmasına yardım eder.
- Terleme, soluk ve idrarla su kaybederiz; kaybı yerine koymalıyız.
- Susamayı beklemeden gün içinde düzenli su içmek sağlıklıdır.
! Şekerli içecek suyun yerini tutmaz.
? Vücudumuzda en çok bulunan madde nedir? | su | yağ | tuz | şeker = Vücudumuzun yarısından çoğu sudur.
? Sıcakta terlemek ne işe yarar? | vücudu serinletir | ısıtır | kemik yapar | görmeyi artırır = Ter buharlaşırken vücuttan ısı alır.
? Susuzluğu gidermek için en iyisi hangisidir? | su | gazlı içecek | çok şekerli meyve suyu | kahve = Gazlı içecekler çok şeker içerir.
? Hangisiyle su kaybederiz? | terleme | okuma | düşünme | dinleme = Bu yüzden terleyince su içmeliyiz.
? Spor yaparken ne yapmalıyız? | su içmeliyiz | hiç içmemeliyiz | tuz yemeliyiz | kalın giyinmeliyiz = Terle kaybedilen suyu yerine koyarız.
? Vücut atıklarının atılmasında ne yardımcıdır? | su | gölge | ses | ışık = Atıklar idrar ve terle dışarı çıkar.
d Susamadıkça hiç su içmemeliyiz. | Y
b Vücut ısısını dengelemek için ___ leriz. | ter
## fn2-besin-zinciri | Besin Zinciri
- Canlılar beslenmek için birbirine bağlıdır; bu sıraya besin zinciri denir.
- Bitkiler güneş ışığıyla kendi besinini yapar; üreticidir.
- Hayvanlar tüketicidir: otçullar bitki, etçiller hayvan, hepçiller ikisini de yer.
- Mantar ve bakteriler ölü canlıları parçalar; bunlara ayrıştırıcı denir.
! Zincirin bir halkası yok olursa diğerleri de etkilenir.
? Besin zincirinde üretici kimdir? | bitki | aslan | tavşan | insan = Bitki kendi besinini güneş ışığıyla yapar.
? Yalnız otla beslenen hayvana ne denir? | otçul | etçil | hepçil | üretici = İnek, koyun ve tavşan otçuldur.
? Hangisi etçildir? | kartal | koyun | tavşan | inek = Kartal başka hayvanları avlar.
? İnsan nasıl beslenir? | hepçil | yalnız otçul | yalnız etçil | üretici = Hepçiller hem bitki hem et yer.
? Ot → çekirge → kurbağa → ? | yılan | ot | güneş | toprak = Yılan kurbağayı yer.
? Mantarların görevi nedir? | ölü canlıları ayrıştırmak | fotosentez yapmak | avlanmak | uçmak = Ayrışan maddeler toprağa karışıp bitkilere besin olur.
d Bitkiler kendi besinini kendisi yapar. | D
b Hem bitki hem hayvan yiyen canlılara ___ denir. | hepçil
## fn2-yasam-alani | Canlıların Yaşam Alanları
- Bir canlının beslenip barındığı, ürediği yere yaşam alanı denir.
- Orman, çöl, deniz, göl ve kutuplar farklı yaşam alanlarıdır.
- Canlılar yaşadıkları yere uyum sağlar: devenin hörgücü, kutup ayısının kalın kürkü.
- Yaşam alanları kirlenir ya da yok edilirse canlı türlerinin nesli tükenebilir.
! Caretta caretta deniz kaplumbağaları ülkemizin kumsallarında yumurtlar; onları rahatsız etme.
? Deve en çok nerede yaşamaya uyumludur? | çöl | kutup | deniz altı | buzul = Hörgücündeki yağ sayesinde uzun süre aç ve susuz kalabilir.
? Balık nerede yaşar? | su | çöl kumu | ağaç kovuğu | gökyüzü = Balık solungaçlarıyla sudaki oksijeni alır.
? Kutup ayısını soğuktan ne korur? | kalın kürk ve yağ tabakası | ince tüy | yapraklar | hörgüç = Yağ tabakası vücut ısısını içeride tutar.
? Nesli tükenme tehlikesindeki canlılar için ne yapılmalı? | yaşam alanları korunmalı | avlanmalı | kirletilmeli | yakılmalı = Yuvası ve besini yok olan canlı yaşayamaz.
? Caretta caretta nerede yumurtlar? | kumsalda | ağaçta | buzda | evde = Yumurtalarını geceleri kuma gömer.
? Hangisi ormanda yaşar? | sincap | yunus | penguen | ahtapot = Sincap ağaç kovuğunda yaşar, fındık ve palamut yer.
d Canlılar yaşadıkları ortama uyum sağlar. | D
b Canlının beslenip barındığı yere ___ alanı denir. | yaşam
## fn2-mikrop | Mikroplar ve Temizlik
- Gözle görülemeyen küçük canlılara mikroorganizma denir; mikroskopla görülür.
- Bazıları hastalık yapar (virüsler, bazı bakteriler), bazıları yararlıdır: yoğurt yapan bakteriler, maya.
- Elleri sabunla en az 20 saniye yıkamak mikropların yayılmasını azaltır.
- Aşılar vücudu hastalıklara karşı hazırlar.
! Hapşırırken ağzını mendille ya da dirseğinin içiyle kapat.
? Mikropları görmek için ne kullanılır? | mikroskop | teleskop | dürbün | ayna = Mikroplar gözle görülemeyecek kadar küçüktür.
? Yoğurt yapımında ne yardımcı olur? | yararlı bakteriler | virüsler | toz | tuz = Her mikrop zararlı değildir.
? Eller en az kaç saniye yıkanmalı? | 20 | 2 | 5 | 1 = Bu süre sabunun mikropları uzaklaştırmasına yeter.
? Aşı ne işe yarar? | hastalıktan korur | boyu uzatır | saçı boyar | acıktırır = Aşı, vücudu mikroba karşı önceden hazırlar.
? Ekmek hamurunu ne kabartır? | maya | kum | sirke | yağ = Maya küçük bir canlıdır, gaz çıkararak hamuru kabartır.
? Mikropların yayılmasını hangisi azaltır? | el yıkamak | aynı bardaktan içmek | ortak havlu | tırnak yemek = Mikroplar en çok ellerle taşınır.
d Bütün mikroorganizmalar zararlıdır. | Y
b Vücudu hastalıklara karşı hazırlamak için ___ yapılır. | aşı
# Kuvvet ve Madde
## fn2-surtunme | Sürtünme Kuvveti
- Birbirine değen yüzeyler arasında harekete karşı koyan kuvvete sürtünme kuvveti denir.
- Pürüzlü yüzeylerde sürtünme fazla, kaygan yüzeylerde azdır.
- Sürtünme yürümemizi, fren yapmamızı sağlar.
- Sürtünen yüzeyler ısınır: ellerini ovuştur, ısındığını hisset.
! Kışın lastiklere zincir takılması sürtünmeyi artırmak içindir.
? Hangi yüzeyde top en uzağa gider? | cilalı parke | halı | çakıl | çim = Kaygan yüzeyde sürtünme azdır.
? Sürtünme neye karşı koyar? | harekete | ışığa | sese | renge = Sürtünme cismi yavaşlatır ve durdurur.
? Ayakkabı tabanındaki dişler ne işe yarar? | sürtünmeyi artırır | azaltır | ışık yayar | ağırlığı yok eder = Böylece kaymadan yürürüz.
? Makine yağlamak sürtünmeyi nasıl etkiler? | azaltır | artırır | değiştirmez | ısıyı yok eder = Yağ, parçaların birbirine değmesini azaltır.
? Elleri ovuşturunca ne olur? | ısınır | soğur | ıslanır | küçülür = Sürtünme ısı oluşturur.
? Buzda yürümek neden zordur? | sürtünme azdır | sürtünme çoktur | hava yoktur | buz ağırdır = Ayakkabı buza tutunamaz.
d Pürüzlü yüzeylerde sürtünme fazladır. | D
b Harekete karşı koyan yüzey kuvvetine ___ kuvveti denir. | sürtünme
## fn2-yercekimi | Yer Çekimi ve Ağırlık
- Dünya cisimleri kendine doğru çeker; buna yer çekimi denir.
- Havaya atılan top bu yüzden geri düşer.
- Bir cisme etki eden yer çekimi kuvveti onun ağırlığıdır; dinamometre ile ölçülür.
- Kütle madde miktarıdır ve terazi ile ölçülür; kütle Ay'da da aynıdır, ağırlık ise azalır.
! Ay'da zıplasan Dünya'dakinden çok daha yükseğe çıkarsın.
? Atılan taşın yere düşmesinin nedeni nedir? | yer çekimi | rüzgâr | sürtünme | ışık = Dünya her şeyi kendine doğru çeker.
? Ağırlık ne ile ölçülür? | dinamometre | termometre | cetvel | iletki = Dinamometre kuvvet ölçer; ağırlık da bir kuvvettir.
? Ağırlık hangi araçla ölçülür? | dinamometre | pusula | saat | metre = Dinamometre kuvveti ölçer; ağırlık da yer çekimi kuvvetidir.
? Ay'da ağırlığımız nasıl olur? | azalır | artar | aynı kalır | sıfırdan büyük artar = Ay'ın çekimi Dünya'nınkinin yaklaşık altıda biridir.
? Yağmur damlaları neden aşağı iner? | yer çekimi | mıknatıs | ses | gölge = Dünya damlaları kendine çeker.
? Kütle yerden yere değişir mi? | hayır | evet, her yerde | yalnız gece | yalnız yazın = Kütle madde miktarıdır; değişen ağırlıktır.
d Ağırlık bir kuvvettir. | D
b Dünya'nın cisimleri çekmesine yer ___ denir. | çekimi
## fn2-basit-makine | Basit Araçlar: Kaldıraç, Makara, Eğik Düzlem
- Basit araçlar işimizi kolaylaştırır; daha az kuvvetle iş yapmamızı sağlayabilir.
- Kaldıraç örnekleri: tahterevalli, makas, pense, el arabası.
- Makara bayrağı direğe çekerken yön değiştirmemizi sağlar.
- Eğik düzlem (rampa) ağır yükü yukarı çıkarmayı kolaylaştırır.
! Engelli rampaları eğik düzleme güzel bir örnektir.
? Hangisi kaldıraç örneğidir? | makas | bardak | halı | ampul = Makasın kolları ortadaki vida çevresinde döner.
? Bayrak çekmek için ne kullanılır? | makara | pusula | süzgeç | pil = İp aşağı çekilince bayrak yukarı çıkar.
? Ağır koliyi kamyona yüklemek için ne kullanılır? | rampa | ayna | huni | şemsiye = Eğik yoldan itmek, dik kaldırmaktan kolaydır.
? Basit araçların amacı nedir? | işi kolaylaştırmak | ses çıkarmak | ışık vermek | süs olmak = Aynı işi daha az kuvvetle yaparız.
? Tahterevalli hangi araca örnektir? | kaldıraç | makara | çark | eğik düzlem = Ortadaki destek çevresinde iki ucu inip kalkar.
? Merdiven ve rampa hangi araca benzer? | eğik düzlem | makara | mıknatıs | terazi = Yükseğe yavaş yavaş, az güçle çıkarız.
d Basit araçlar hayatımızı kolaylaştırır. | D
b Eğimli yüzeyden oluşan basit araca eğik ___ denir. | düzlem
## fn2-karisim-ayirma | Karışımları Ayırma Yöntemleri
- Eleme: tanecik büyüklüğü farklı katıları ayırır (un ve taş).
- Süzme: sıvı içinde çözünmeyen katıyı ayırır (makarna suyu).
- Mıknatısla ayırma: demir tozunu diğer maddelerden ayırır.
- Buharlaştırma: suda çözünen tuzu geri kazandırır.
! Zeytinyağı ile su karışmaz; üstte kalan yağ ayrılabilir.
? Un ile iri tanecikler nasıl ayrılır? | eleme | buharlaştırma | mıknatıs | dondurma = Un elekten geçer, iri taneler üstte kalır.
? Karışımdan mıknatısla hangisi çekilip alınabilir? | demir tozu | talaş | tuz | kum = Mıknatıs demiri çeker; talaşı, tuzu ve kumu çekmez.
? Tuzlu sudan tuz nasıl elde edilir? | suyu buharlaştırarak | süzerek | eleyerek | mıknatısla = Su uçar, tuz kabın dibinde kalır.
? Haşlanmış makarna sudan nasıl ayrılır? | süzme | eleme | mıknatıs | yakma = Süzgeç makarnayı tutar, su akar.
? Zeytinyağı suyun neresinde durur? | üstünde | dibinde | çözünür | kaybolur = Zeytinyağı suya karışmaz ve sudan hafiftir.
? Kumlu sudan kum nasıl ayrılır? | süzerek | mıknatısla | üfleyerek | dondurarak = Süzgeç kâğıdı kumu tutar, su geçer.
d Suda çözünen tuz süzgeç kâğıdıyla ayrılabilir. | Y
b Suyu uçurarak tuzu geri almaya ___ denir. | buharlaştırma
## fn2-hal-degisimi | Erime, Donma, Buharlaşma, Yoğuşma
- Katının ısı alıp sıvı olmasına erime, sıvının ısı verip katı olmasına donma denir.
- Sıvının ısı alıp gaz olmasına buharlaşma denir.
- Gazın ısı verip sıvı olmasına yoğuşma (yoğunlaşma) denir: soğuk bardağın dışındaki damlalar.
- Saf su 0 °C'de donar, deniz seviyesinde 100 °C'de kaynar.
! Buz, su ve buhar aynı maddenin üç hâlidir.
? Buzun suya dönmesine ne denir? | erime | donma | yoğuşma | süblimleşme = Katıdan sıvıya geçişe erime denir.
? Saf su kaç derecede donar? | 0 | 100 | 50 | 10 = 0 derecede su buza dönüşür.
? Soğuk camda su damlaları oluşması hangi olaydır? | yoğuşma | erime | donma | buharlaşma = Havadaki su buharı soğuk cama değince sıvılaşır.
? Asılan çamaşırın kuruması hangi olaydır? | buharlaşma | donma | yoğuşma | erime = Su, su buharı olup havaya karışır.
? Donan su ısı alır mı verir mi? | verir | alır | ne alır ne verir | yalnız alır = Isı veren madde soğur; su sıvıdan katıya geçer.
? Saf su kaç derecede kaynar (deniz seviyesinde)? | 100 | 0 | 37 | 200 = Kaynayan su hızla buhara dönüşür.
d Erime sırasında madde ısı alır. | D
b Gazın sıvıya dönüşmesine ___ denir. | yoğuşma/yoğunlaşma
## fn2-isi-sicaklik | Sıcaklık ve Termometre
- Sıcaklık bir maddenin ne kadar sıcak ya da soğuk olduğunu gösterir; termometre ile ölçülür.
- Birimi derece Celsius'tur (°C).
- Isı, sıcak maddeden soğuk maddeye doğru geçer.
- Sağlıklı insanın vücut sıcaklığı yaklaşık 36,5 - 37 °C'dir.
! Ateşini ölçtüğünde 38 °C'nin üstündeyse büyüklerine haber ver.
? Sıcaklık ne ile ölçülür? | termometre | terazi | metre | dinamometre = Isı ile sıcaklık farklıdır; termometre sıcaklığı ölçer.
? Isı hangi yöne akar? | sıcaktan soğuğa | soğuktan sıcağa | hiç akmaz | yalnız yukarı = İkisi aynı sıcaklığa gelene kadar ısı geçişi sürer.
? Normal vücut sıcaklığı yaklaşık kaçtır? | 37 °C | 20 °C | 50 °C | 100 °C = 38 derecenin üstü ateş sayılır.
? Sıcak çaya konan metal kaşık ne olur? | ısınır | soğur | donar | erir = Isı sıcak çaydan soğuk kaşığa geçer.
? Sıcaklık birimi hangisidir? | derece Celsius | litre | newton | gram = Kısaca °C diye yazılır.
? Kışın kalın giyinmek neyi azaltır? | ısı kaybını | yer çekimini | ışığı | sesi = Giysi ısı üretmez, vücudumuzun ısısını korur.
d Sıcaklık termometre ile ölçülür. | D
b Sıcaklığı ölçen araca ___ denir. | termometre
# Teknoloji ve Çevre
## fn2-isik-kaynak | Işık Kaynakları
- Kendi ışığını üreten cisimlere ışık kaynağı denir.
- Güneş, yıldızlar, ateş böceği ve yıldırım doğal; ampul, mum, fener yapay ışık kaynağıdır.
- Ay ışık kaynağı değildir; Güneş'ten aldığı ışığı yansıtır.
- Gözümüz ışık olmadan göremez.
! Güneş'e doğrudan bakmak gözlere kalıcı zarar verir.
? Kendi ışığını üreten canlı hangisidir? | ateş böceği | kelebek | serçe | karınca = Ateş böceği doğal bir ışık kaynağıdır.
? Ay neden parlak görünür? | Güneş ışığını yansıtır | kendi ışığı vardır | içinde ateş vardır | elektrik kullanır = Ay kendisi ışık üretmez.
? Hangisi yapay ışık kaynağıdır? | masa lambası | Güneş | ateş böceği | yıldırım = Yapay, insan yapımı demektir.
? Ayna ışık kaynağı mıdır? | hayır, yansıtır | evet | yalnız gündüz | yalnız gece üretir = Ayna kendi ışığını üretmez.
? Karanlık odada neden göremeyiz? | ışık olmadığı için | ses olmadığı için | hava olmadığı için | renk çok olduğu için = Cisimlerden gözümüze ışık gelirse onları görürüz.
? Ateş böceği nasıl bir ışık kaynağıdır? | doğal | yapay | elektrikli | kaynak değil = Işığını kendi vücudunda üretir, insan yapımı değildir.
d Ay bir ışık kaynağıdır. | Y
b Kendi ışığını üreten cisimlere ışık ___ denir. | kaynağı
## fn2-ses-yayilma | Sesin Oluşumu ve Yayılması
- Ses titreşimle oluşur; gitar teli titreyince ses çıkar.
- Ses hava, su ve katılarda yayılır; boşlukta yayılmaz.
- Kaynaktan uzaklaştıkça ses zayıflar.
- Yüksek ses işitmeye zarar verebilir; kulaklığı kısık sesle kullanmalıyız.
! İpli bardak telefonu ile sesin katıda yayılışını deneyebilirsin.
? Çalan bir davulun derisine dokununca ne hissedilir? | titreşim | soğukluk | ışık | ıslaklık = Ses, maddelerin titreşmesiyle oluşur.
? Ses nerede yayılamaz? | boşlukta | havada | suda | demirde = Boşlukta sesi taşıyacak madde yoktur.
? Kaynaktan uzaklaşınca ses nasıl duyulur? | zayıf | güçlü | aynı | daha yakın = Ses yayıldıkça gücünü yitirir.
? İşitme organımız hangisidir? | kulak | göz | burun | dil = Kulaktaki zar titreşir, bilgi beyne gider.
? Kulaklıkla nasıl müzik dinlenmeli? | kısık sesle | en yüksek sesle | uyurken sürekli | tek kulakla bağırtarak = Yüksek ses işitme kaybına yol açabilir.
? Yankı nedir? | sesin engele çarpıp geri dönmesi | ışığın kırılması | suyun donması | telin kopması = Dağda bağırınca sesimizi yeniden duymamız buna örnektir.
d Ses uzay boşluğunda yayılır. | Y
b Ses, cisimlerin ___ si ile oluşur. | titreşme/titreşimi
## fn2-elektrik-guvenlik | Elektrik Güvenliği
- Islak elle fişe, anahtara ve elektrikli aletlere dokunulmaz.
- Prizlere tel, çivi gibi cisimler sokulmaz.
- Kablosu yıpranmış alet kullanılmaz; fiş kablodan çekilmez.
- Kopmuş elektrik teline yaklaşılmaz; 112 aranıp büyüklere haber verilir.
! Pil ile yaptığımız deneyler güvenlidir ama şehir elektriğiyle deney yapılmaz.
? Fişi prizden nasıl çekeriz? | gövdesinden tutarak | kablodan asılarak | ıslak elle | tel sokarak = Kablodan çekersek tel kopabilir ve elektrik çarpabilir.
? Yerde kopuk tel görürsek ne yaparız? | uzak durup haber veririz | dokunuruz | üzerinden atlarız | suya atarız = Tel elektrik taşıyor olabilir.
? Acil yardım numarası hangisidir? | 112 | 123 | 100 | 444 = 112 bütün acil durumlar için aranır.
? Hangisi tehlikelidir? | banyoda saç kurutma makinesini ıslak elle kullanmak | pil takmak | lambayı kapatmak | fişi çekili aleti silmek = Su elektriği iletir, çarpılma tehlikesi çok yüksektir.
? Elektrikli deneylerde ne kullanmalıyız? | pil | priz | jeneratör | trafo = Priz elektriği çok güçlüdür, öldürebilir.
? Yıpranmış kablo ne yapılmalı? | yetişkine söylenip değiştirilmeli | bantsız kullanılmalı | suda yıkanmalı | çekiştirilmeli = Açıkta kalan tele dokunan kişi çarpılır.
d Islak elle prize dokunmak tehlikelidir. | D
b Acil durumda aranan numara ___ dir. | 112
## fn2-bulus | Buluşlar ve Teknoloji
- İhtiyaçlar ve merak yeni buluşlar doğurur: tekerlek, yazı, matbaa, ampul, telefon.
- Edison ampulü geliştirdi; Graham Bell telefonun mucitlerindendir.
- Bir buluş önce gözlem, sonra tasarım, deneme ve geliştirme aşamalarından geçer.
- Teknoloji doğru kullanılırsa yararlı, yanlış kullanılırsa zararlı olabilir.
! Sen de evdeki bir soruna çözüm tasarla ve çizimini yap.
? Ampulü geliştiren bilim insanı kimdir? | Edison | Newton | Darwin | Pisagor = Edison'un ampulü uzun süre yanabiliyordu.
? Telefonun mucidi olarak kim bilinir? | Graham Bell | Einstein | Galilei | Arşimet = İlk telefon konuşmasını 1876'da yaptı.
? Yazının icadı neyi sağladı? | bilginin saklanmasını | uçmayı | elektriği | yağmuru = Yazı sayesinde binlerce yıl öncesini öğrenebiliyoruz.
? Bir tasarımda önce ne yapılır? | ihtiyaç belirlenir | satılır | atılır | boyanır = Neye gerek duyduğumuzu bilmeden çözüm tasarlayamayız.
? Tekerlek en çok neyi kolaylaştırdı? | taşımayı | görmeyi | koklamayı | uyumayı = Tekerlek yaklaşık 5.000 yıl önce kullanılmaya başlandı.
? Hangisi teknolojinin yanlış kullanımıdır? | saatlerce ekran başında kalmak | ödev araştırmak | yakınını aramak | hava durumuna bakmak = Göz, uyku ve ders düzenimiz bozulur.
d Buluşlar ihtiyaçlardan doğabilir. | D
b Yeni bir şeyi ilk kez bulup yapan kişiye ___ denir. | mucit
## fn2-kirlilik | Çevre Kirliliği
- Hava, su, toprak, ses ve ışık kirliliği başlıca kirlilik türleridir.
- Fabrika ve araç dumanı havayı; atık yağ, deterjan ve çöpler suyu kirletir.
- Doğada plastik yüzlerce yıl kaybolmaz.
- Toplu taşıma, geri dönüşüm ve tasarruf kirliliği azaltır.
! 1 litre atık yağ çok büyük miktarda suyu kirletebilir; atık yağı lavaboya dökme.
? Egzoz dumanı en çok neyi kirletir? | havayı | müziği | kayayı | ışığı = Araçlar yakıt yakınca zararlı gazlar çıkar.
? Atık yağ ne yapılmalı? | biriktirip toplama noktasına verilmeli | lavaboya dökülmeli | toprağa gömülmeli | göle atılmalı = Lavaboya dökülen yağ suları kirletir.
? Doğada en uzun süre kalan hangisidir? | plastik | elma kabuğu | yaprak | ekmek = Plastiğin yok olması yüzlerce yıl sürebilir.
? Gereksiz yanan sokak lambaları neye yol açar? | ışık kirliliğine | su kirliliğine | toprak kaymasına | donmaya = Hem enerji boşa gider hem yıldızlar görünmez.
? Hangisi kirliliği azaltır? | toplu taşıma | her yere araçla gitmek | çöpü yere atmak | musluğu açık bırakmak = Yolda daha az araç olur, daha az duman çıkar.
? Korna gereksiz çalınırsa ne olur? | ses kirliliği | ışık kirliliği | toprak kirliliği | erozyon = Yüksek ses insanları strese sokar.
d Plastik doğada hemen yok olur. | Y
b Atıkların işlenip yeniden kullanılmasına geri ___ denir. | dönüşüm
## fn2-enerji-tasarruf | Enerji Tasarrufu
- Enerji kaynakları sınırlıdır; boşa harcamamalıyız.
- Kullanılmayan lambaları ve aletleri kapatmak, fişten çekmek tasarruf sağlar.
- Güneş, rüzgâr ve su gibi kaynaklar yenilenebilir; kömür, petrol ve doğal gaz tükenebilir.
- Enerji verimli (tasarruflu) ampul ve cihazlar daha az elektrik harcar.
! Buzdolabının kapağını uzun süre açık tutma.
? Hangisi yenilenebilir kaynaktır? | rüzgâr | kömür | petrol | doğal gaz = Rüzgâr, güneş ve su kullanmakla bitmez.
? Hangisi tükenebilir? | petrol | güneş | rüzgâr | akarsu = Petrol, kömür ve doğal gaz kullandıkça azalır.
? Tasarruf için ne yapılmalı? | boş odada lambayı kapatmak | tüm ışıkları açmak | televizyonu gece açık bırakmak | pencere açıkken ısıtmak = Kimse yokken yanan lamba enerjiyi boşa harcar.
? Güneş enerjisi nasıl bir enerji kaynağıdır? | yenilenebilir | tükenen | kirleten | yapay = Güneş her gün doğar, enerjisi kullanmakla bitmez.
? Hidroelektrik santraller neyi kullanır? | suyu | kömürü | odunu | petrolü = Akan suyun gücü çarkları çevirip elektrik üretir.
? Gündüz odayı aydınlatmak için en iyisi? | perdeyi açmak | iki lamba yakmak | mum yakmak | fener tutmak = Gün ışığı bedavadır ve göze uygundur.
d Güneş enerjisi yenilenebilir bir kaynaktır. | D
b Enerjiyi boşa harcamamaya enerji ___ denir. | tasarrufu
`),yeniKonu("fen",`
# Deney ve Gözlem
## fn2-deney | Deney Tasarlama ve Değişkenler
- Deney bir soruyla başlar; sonra tahmin (hipotez) yapılır.
- Adil bir deneyde yalnız bir şey değiştirilir, diğerleri aynı tutulur.
- Örnek: Bitkinin ışığa ihtiyacını denemek için iki saksıya aynı toprak ve suyu veririz; yalnız birini karanlığa koyarız.
- Sonuçlar gözlemlenir, not edilir ve tahminle karşılaştırılır.
! Deneyleri büyük gözetiminde ve güvenlik kurallarına uyarak yap.
? Deney ne ile başlar? | soruyla | sonuçla | tahtayla | ödülle = Örnek: "Bitki ışıksız büyür mü?"
? Deneyden önce yapılan tahmine ne denir? | hipotez | sonuç | veri yok | rapor = Deneyle hipotezin doğru olup olmadığı görülür.
? Adil deneyde kaç değişken değiştirilir? | bir | hepsi | hiç | beş = İki şeyi birden değiştirirsek farkın nedenini bilemeyiz.
? Işık deneyinde hangisi aynı tutulmaz? | ışık | toprak | su | saksı boyu = Araştırılan şey değiştirilir, öteki koşullar aynı tutulur.
? Gözlemler ne yapılmalı? | not edilmeli | unutulmalı | değiştirilmeli | saklanıp silinmeli = Yazılmayan gözlem unutulur ya da karışır.
? Tahmin yanlış çıkarsa ne olur? | yine yeni bir şey öğreniriz | deney boşa gider | sonucu uydururuz | kızarız = Bilim insanları da yanıla yanıla doğruyu bulur.
d Sonuç beklediğimiz gibi çıkmazsa onu değiştirmeliyiz. | Y
b Deneyden önce yapılan tahmine ___ denir. | hipotez
`),yeniKonu("fen",`
# Uzay Merakı
## fn2-gezegen | Güneş Sistemi'ni Tanıyalım
- Güneş'in çevresinde dolanan sekiz gezegen vardır: Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün.
- Güneş'e en yakını Merkür, en büyüğü Jüpiter'dir.
- Satürn halkalarıyla, Mars kızıl rengiyle tanınır.
- Bilim insanları uzayı teleskop, uydu ve uzay araçlarıyla inceler.
! Gezegen sırasını "Me-Ve-Dü-Ma-Jü-Sa-Ur-Ne" diye ezberleyebilirsin.
? Güneş sistemindeki en büyük gezegen hangisidir? | Jüpiter | Dünya | Mars | Merkür = Jüpiter, öteki yedi gezegenin hepsinden büyüktür.
? En büyük gezegen hangisidir? | Jüpiter | Merkür | Dünya | Mars = İçine 1.000'den fazla Dünya sığar.
? Güneş'e en uzak gezegen hangisidir? | Neptün | Merkür | Venüs | Satürn = Sıralamada Merkür birinci, Neptün sekizinci ve sonuncudur.
? Kızıl gezegen hangisidir? | Mars | Uranüs | Jüpiter | Venüs = Yüzeyindeki paslı toprak kırmızı görünür.
? Halkalarıyla ünlü gezegen? | Satürn | Merkür | Dünya | Mars = Halkaları buz ve kaya parçalarından oluşur.
? Uzağı görmeye yarayan araç nedir? | teleskop | mikroskop | termometre | pusula = Mikroskop çok küçükleri, teleskop uzaktakileri gösterir.
d Güneş bir gezegendir. | Y
b Güneş'ten üçüncü gezegen ___ dır. | Dünya
`),yeniKonu("sosyal",`
# Tarihten İzler
## sb2-anadolu | Anadolu'nun İlk Uygarlıkları
- Anadolu binlerce yıldır birçok uygarlığa ev sahipliği yapmıştır.
- Hititler Çorum yakınındaki Hattuşa'yı başkent yapmıştır.
- Lidyalılar parayı kullanan ilk toplumlardan biridir; Frigler Gordion çevresinde yaşamıştır.
- Urartular Van Gölü çevresinde kaleler ve su kanalları yapmıştır.
! Şanlıurfa'daki Göbeklitepe dünyanın en eski tapınak kalıntılarındandır.
? Hititlerin başkenti neresidir? | Hattuşa | Gordion | Sardes | Truva = Hattuşa, Çorum'un Boğazkale ilçesindedir.
? Parayla ünlü uygarlık hangisidir? | Lidyalılar | Urartular | Hititler | Frigler = İlk madenî parayı Lidyalılar bastı.
? Göbeklitepe hangi ildedir? | Şanlıurfa | İzmir | Edirne | Trabzon = Yaklaşık 12.000 yıllık bir tapınak alanıdır.
? Urartular hangi gölün çevresinde yaşadı? | Van Gölü | Tuz Gölü | Beyşehir Gölü | İznik Gölü = Başkentleri Van'daki Tuşpa'ydı.
? Friglerin başkenti neresidir? | Gordion | Hattuşa | Efes | Ani = Gordion, Ankara'nın Polatlı ilçesindedir.
? Eski uygarlıklardan kalan eserler nerede korunur? | müzede | markette | otoparkta | stadyumda = Müzeler eserleri hem korur hem sergiler.
d Anadolu'da tarih boyunca birçok uygarlık yaşamıştır. | D
b Hititlerin başkenti ___ idi. | Hattuşa
## sb2-selcuklu-osmanli | Selçuklu ve Osmanlı Mirası
- 1071 Malazgirt Zaferi ile Türklerin Anadolu'ya yerleşmesi hızlandı.
- Anadolu Selçuklu Devleti'nin başkenti Konya'ydı; kervansaraylar ve medreseler yaptılar.
- Osmanlı Devleti 1299'da Söğüt çevresinde kuruldu; 1453'te İstanbul alındı.
- Camiler, köprüler, çeşmeler bu dönemlerden kalan mirasımızdır. Mimar Sinan'ın Selimiye Camii Edirne'dedir.
! Tarihî eserlere yazı yazılmaz, zarar verilmez.
? Malazgirt Zaferi hangi yıl kazanıldı? | 1071 | 1453 | 1923 | 1299 = Sultan Alparslan'ın zaferi Anadolu'nun kapısını Türklere açtı.
? Anadolu Selçuklularının başkenti neresiydi? | Konya | Ankara | İzmir | Sivas = Bugün de Konya'da Selçuklu eserleri görülür.
? İstanbul hangi yıl alındı? | 1453 | 1071 | 1920 | 1299 = İstanbul'u Fatih Sultan Mehmet aldı.
? Selimiye Camii'ni kim yaptı? | Mimar Sinan | Mevlânâ | Piri Reis | Evliya Çelebi = Cami Edirne'dedir; Mimar Sinan ona "ustalık eserim" demiştir.
? Kervansaraylar ne için yapılırdı? | yolcuların konaklaması | top oynamak | uçak indirmek | ekin ekmek = Kervanlar burada güvenle dinlenir, hayvanlarını dinlendirirdi.
? Osmanlı Devleti nerede kuruldu? | Söğüt çevresi | Van | Antalya | Rize = Söğüt, bugün Bilecik iline bağlıdır.
d Selimiye Camii Edirne'dedir. | D
b İstanbul'u fetheden padişah Fatih Sultan ___ tir. | Mehmet/Mehmed
## sb2-cumhuriyet | Cumhuriyete Giden Yol
- Mustafa Kemal 19 Mayıs 1919'da Samsun'a çıktı.
- 23 Nisan 1920'de Türkiye Büyük Millet Meclisi Ankara'da açıldı.
- 30 Ağustos 1922'de Büyük Zafer kazanıldı.
- 29 Ekim 1923'te Cumhuriyet ilan edildi; Atatürk ilk cumhurbaşkanı oldu.
! Atatürk 23 Nisan'ı çocuklara armağan etmiştir.
? Cumhuriyet hangi tarihte ilan edildi? | 29 Ekim 1923 | 23 Nisan 1920 | 19 Mayıs 1919 | 30 Ağustos 1922 = 29 Ekim'i her yıl Cumhuriyet Bayramı olarak kutlarız.
? TBMM nerede açıldı? | Ankara | İstanbul | Sivas | Erzurum = 23 Nisan 1920'de açıldı.
? Cumhuriyet ne zaman ilan edildi? | 29 Ekim 1923 | 19 Mayıs 1919 | 18 Mart 1915 | 23 Nisan 1920 = Her yıl 29 Ekim'i bayram olarak kutlarız.
? 30 Ağustos hangi bayramdır? | Zafer Bayramı | Cumhuriyet Bayramı | Gençlik ve Spor Bayramı | Çocuk Bayramı = 1922'de Büyük Taarruz zaferle sonuçlandı.
? Cumhuriyet'te yöneticileri kim seçer? | halk | padişah | komşu ülkeler | saray = Cumhuriyet, halkın kendi yöneticilerini seçtiği yönetim biçimidir.
? 19 Mayıs hangi bayramdır? | Atatürk'ü Anma, Gençlik ve Spor Bayramı | Zafer Bayramı | Çocuk Bayramı | Cumhuriyet Bayramı = Atatürk'ün 1919'da Samsun'a çıkışını anarız.
d TBMM 23 Nisan 1920'de açıldı. | D
b 29 Ekim 1923'te ___ ilan edildi. | Cumhuriyet
## sb2-zaman-seridi | Zaman Şeridi
- Olayları oluş sırasına göre bir çizgi üzerinde göstermeye zaman şeridi denir.
- En eski olay solda, en yeni olay sağda yer alır.
- Miladi takvimde tarihler sıfır noktasından önce (MÖ) ve sonra (MS) diye adlandırılır.
- Kendi hayatının zaman şeridini yapabilirsin: doğum, yürüme, okula başlama.
! Fotoğraflar, belgeler ve aile büyükleri geçmişi öğrenmek için kaynaktır.
? Zaman şeridinde en eski olay nerede olur? | solda | sağda | ortada | altta yok = Şerit soldan sağa, eskiden yeniye gider.
? MÖ ne demektir? | milattan önce | millî olay | mevsim önü | meclis oturumu = Milattan sonrası ise MS diye yazılır.
? Hangisi daha eskidir? | 1071 | 1453 | 1923 | 2026 = Küçük yıl sayısı daha eski tarihi gösterir.
? Geçmiş hakkında bilgi veren kaynak hangisidir? | eski fotoğraf | yarınki hava durumu | boş kâğıt | oyun hamuru = Fotoğraf o günkü giysileri, yerleri ve kişileri gösterir.
? 1920 ile 1923 arasında kaç yıl vardır? | 3 | 2 | 13 | 30 = 1923 - 1920 = 3.
? Hangisi doğru sıralamadır? | doğum, yürüme, okula başlama | okul, doğum, yürüme | yürüme, doğum, okul | okul, yürüme, doğum = Kronolojik sıralamada önce olan önce yazılır.
d Zaman şeridinde olaylar sırayla gösterilir. | D
b Olayların sırayla gösterildiği çizgiye zaman ___ denir. | şeridi
# Kültür ve Toplum
## sb2-gelenek | Gelenek ve Göreneklerimiz
- Kuşaktan kuşağa aktarılan davranış ve törenlere gelenek ve görenek denir.
- Bayramlaşma, büyüklerin elini öpme, komşuya ikram, asker uğurlama örneklerdendir.
- Düğün, sünnet, doğum gibi günlerde yöreden yöreye farklı gelenekler görülür.
- Gelenekler toplumda birlik ve dayanışmayı güçlendirir.
! Ailenden eskiden oynanan bir oyunu ya da bir töreni anlatmalarını iste.
? Gelenekler nasıl aktarılır? | kuşaktan kuşağa | yalnız kitapla | hiç aktarılmaz | televizyon kapalıyken = Büyüklerimizden görür, küçüklerimize öğretiriz.
? Hangisi bayram geleneğidir? | bayramlaşma | ışıkları söndürme | sınav olma | fatura ödeme = Büyüklerin eli öpülür, küçüklere şeker verilir.
? Gelenekler topluma ne kazandırır? | birlik ve dayanışma | yalnızlık | kavga | unutkanlık = Birlikte kutlamak insanları yakınlaştırır.
? Farklı yörelerin gelenekleri için ne doğrudur? | saygı duyulmalı | alay edilmeli | yasaklanmalı | unutulmalı = Farklı gelenekler kültürümüzün zenginliğidir.
? Hangisi geleneksel el sanatıdır? | çini | bilgisayar oyunu | asansör | otobüs = Çini toprak levhalar üzerine desen çizilerek yapılır.
? Yeni komşuya yemek götürmek neyi gösterir? | misafirperverlik ve yardımlaşma | yarışma | cimrilik | korku = "Hoş geldin" demenin güzel bir yoludur.
d Gelenekler her yörede tıpatıp aynıdır. | Y
b Kuşaktan kuşağa aktarılan alışkanlıklara ___ denir. | gelenek/görenek
## sb2-oyunlar | Geleneksel Çocuk Oyunları
- Seksek, saklambaç, birdirbir, mendil kapmaca, yakan top geleneksel oyunlardır.
- Misket (bilye), topaç ve uçurtma geçmişten bugüne sevilen oyuncaklardır.
- Oyunlar paylaşmayı, kurallara uymayı ve sırayla beklemeyi öğretir.
- Bazı oyunlar yöreye göre farklı adlarla oynanır.
! Büyüklerine çocukken hangi oyunları oynadıklarını sor.
? Hangisi geleneksel bir oyundur? | seksek | video oyunu | uzay simülatörü | cep telefonu = Yere çizilen karelerde tek ayakla oynanır.
? Oyunlar bize neyi öğretir? | kurallara uymayı | hile yapmayı | kavga etmeyi | yalnız kalmayı = Kurala uyulmazsa oyun bozulur.
? Rüzgârla uçurulan oyuncak nedir? | uçurtma | topaç | misket | ip = Çıtaya kâğıt gerilir, ipinden tutulur.
? Yerde dönen oyuncak hangisidir? | topaç | uçurtma | yay | kukla = Ucuna ip sarılıp fırlatılır ve döner.
? Oyunda kaybedince ne yapmalı? | olgunlukla karşılamalı | küsmeli | oyunu bozmalı | bağırmalı = Oyunda kazanmak da kaybetmek de vardır.
? Sayarak saklanılan oyun hangisidir? | saklambaç | seksek | yakan top | ip atlama = Ebe gözünü yumup sayar, ötekiler saklanır.
d Saklambaç geleneksel bir çocuk oyunudur. | D
b İpe bağlanıp rüzgârda uçurulan oyuncağa ___ denir. | uçurtma
## sb2-kultur-miras | Somut ve Somut Olmayan Miras
- Elle tutulan tarihî eserler somut mirastır: kaleler, camiler, köprüler, çiniler.
- Masal, türkü, oyun, yemek geleneği gibi şeyler somut olmayan mirastır.
- UNESCO dünya mirasını korumak için listeler tutar.
- Göbeklitepe, Kapadokya, Pamukkale ve Nemrut Dağı listedeki yerlerimizdendir.
! Meddahlık, Karagöz ve Türk kahvesi kültürü de listededir.
? Hangisi somut mirastır? | kale | türkü | masal | ninni = Somut miras gözle görülür, elle dokunulur.
? Hangisi somut olmayan mirastır? | Karagöz oyunu | köprü | cami | çeşme = Oyun, türkü ve gelenekler dokunulamayan mirastır.
? Dünya mirasını hangi kuruluş listeler? | UNESCO | TDK | PTT | AFAD = UNESCO; eğitim, bilim ve kültürle ilgilenen uluslararası kurumdur.
? Pamukkale hangi ildedir? | Denizli | Konya | Sinop | Kars = Beyaz basamakları sıcak suyun bıraktığı kireçten oluşur.
? Peribacaları nerededir? | Kapadokya | Trakya | Çukurova | Iğdır Ovası = Kapadokya'nın en ünlü yeri Nevşehir'deki Göreme'dir.
? Nemrut Dağı'ndaki dev heykeller hangi ildedir? | Adıyaman | Antalya | Bursa | Rize = Heykelleri Kommagene Kralı Antiochos yaptırdı.
d Türküler kültürel mirasımızın parçasıdır. | D
b Kale ve köprü gibi eserler ___ kültürel mirastır. | somut
## sb2-iletisim-hak | Haberleşme Araçları
- Eskiden ulak, güvercin, duman ve mektupla haberleşilirdi.
- Bugün telefon, internet, televizyon ve radyo kullanılıyor.
- Kitle iletişim araçları aynı anda çok kişiye ulaşır: gazete, radyo, televizyon.
- İletişimde nazik olmak ve başkalarının özel hayatına saygı göstermek gerekir.
! Birinin fotoğrafını izinsiz paylaşma.
? Hangisi kitle iletişim aracıdır? | radyo | mektup zarfı | pusula | saat = Radyo, aynı anda çok sayıda kişiye ulaşır.
? Eskiden hangisiyle haber gönderilirdi? | posta güvercini | görüntülü arama | e-posta | uydu telefonu = Eğitilmiş güvercinler ayağına bağlanan mektubu taşırdı.
? İnternette nazik davranmak neden önemlidir? | karşıdaki de insandır | ekran kirlenir | pil biter | ses kısılır = Yazdıklarımız ekranın arkasındaki kişiyi üzebilir.
? Birinin fotoğrafını paylaşmadan önce ne yapılır? | izin alınır | hemen paylaşılır | değiştirilir | saklanmaz = Fotoğraf, kişinin özel hayatına girer.
? Hangisi en hızlı haberleşme yoludur? | telefon | mektup | güvercin | ulak = Telefonla konuşan iki kişi birbirini anında duyar.
? Televizyondan bilgi alırken ne yapılmalı? | doğruluğunu düşünmeli | her şeye inanmalı | sürekli izlemeli | kapatmadan uyumalı = Televizyonda reklam ve görüş de olabilir.
d Gazete bir kitle iletişim aracıdır. | D
b Aynı anda çok kişiye ulaşan araçlara ___ iletişim araçları denir. | kitle
# Yeryüzü ve Ülkemiz
## sb2-harita-oku | Harita ve Kroki Okuma
- Kuş bakışı görünümün ölçekli küçültülmüşüne harita, ölçeksiz kabataslak çizimine kroki denir.
- Haritada renk ve işaretlerin anlamı lejantta (açıklama kutusu) yazar.
- Fiziki haritada yeşil alçak yerleri, kahverengi yüksek yerleri, mavi suları gösterir.
- Haritanın üstü çoğunlukla kuzeyi gösterir.
! Evden okula giden yolun krokisini çiz ve sembol kullan.
? Kuş bakışı ve ölçekli çizime ne denir? | harita | kroki | resim | tablo = Kroki ölçeksiz, harita ölçeklidir.
? Haritada işaretlerin anlamı nerede yazar? | açıklama (lejant) | başlık yok | arka kapak | imza = Örnek: mavi çizgi akarsu, siyah çizgi demir yolu gibi.
? Fiziki haritada mavi neyi gösterir? | su | dağ | çöl | yol = Mavi koyulaştıkça su derinleşir.
? Kahverengi tonlar neyi gösterir? | yükseltisi fazla yerleri | denizi | ovayı | gölü = Yeşil alçak, sarı orta, kahverengi yüksek yerdir.
? Haritanın üst tarafı genellikle hangi yöndür? | kuzey | güney | doğu | batı = Yön oku yoksa üst taraf kuzey sayılır.
? Kroki için ne doğrudur? | ölçek kullanılmaz | çok ayrıntılı ölçeklidir | yalnız uzaydan çizilir | renk zorunludur = Kroki göz kararı çizilir.
d Kroki ölçekli çizilir. | Y
b Haritadaki işaretlerin açıklandığı kutuya ___ denir. | lejant/açıklama
## sb2-yon-bulma | Yön Bulma Yöntemleri
- Ana yönler kuzey, güney, doğu, batıdır.
- Pusulanın renkli ibresi kuzeyi gösterir.
- Sabah Güneş'e sağ kolunu uzatırsan önün kuzey, arkan güney, solun batı olur.
- Geceleri Kutup Yıldızı kuzeyi gösterir.
! Ara yönler: kuzeydoğu, güneydoğu, güneybatı, kuzeybatı.
? Pusulanın ibresi hangi yönü gösterir? | kuzey | güney | doğu | batı = İbre mıknatıstır ve kuzey-güney doğrultusunda durur.
? Güneş hangi yönden batar? | batı | doğu | kuzey | güney = Güneş doğudan doğar, batıdan batar.
? Kutup Yıldızı hangi yönü gösterir? | kuzey | güney | batı | doğu = Geceleri pusula yoksa bu yıldızdan yararlanırız.
? Kuzey ile doğu arasındaki ara yön nedir? | kuzeydoğu | güneybatı | kuzeybatı | güneydoğu = Önce kuzey, sonra doğu söylenir.
? Yüzün kuzeye dönükse sağın neresidir? | doğu | batı | güney | kuzey = Solumuz batı, arkamız güneydir.
? Güneyin tersi hangisidir? | kuzey | doğu | batı | güneybatı = Karşılıklı yönler: kuzey-güney, doğu-batı.
d Kutup Yıldızı güneyi gösterir. | Y
b Yön bulmaya yarayan ibreli araca ___ denir. | pusula
## sb2-yer-sekli | Yer Şekilleri
- Çevresine göre yüksek yeryüzü parçalarına dağ, daha alçak olanlara tepe denir.
- Düz ve alçak alanlar ova; yüksekteki geniş düzlükler platodur.
- Akarsuların açtığı derin yataklara vadi denir.
- Karanın denize uzanan parçası burun, denizin karaya sokulan kısmı körfezdir.
! Ülkemizin en yüksek dağı Ağrı Dağı'dır (5 137 m).
? Ağrı Dağı'nın yüksekliği yaklaşık kaç metredir? | 5.137 | 1.137 | 2.543 | 8.848 = 5.137 metreyle ülkemizin en yüksek dağıdır.
? Akarsuyun açtığı çukur uzun yere ne denir? | vadi | plato | ova | burun = Vadinin tabanında çoğunlukla akarsu bulunur.
? Yüksekteki geniş düzlüğe ne denir? | plato | körfez | vadi | delta yok = Ova alçakta, plato yüksektedir.
? Denizin karaya sokulan bölümü nedir? | körfez | burun | yarımada | tepe = İzmit ve Edremit körfezleri buna örnektir.
? Üç tarafı denizle çevrili karaya ne denir? | yarımada | ada | plato | göl = Anadolu da bir yarımadadır.
? Tarım için en elverişli yer şekli hangisidir? | ova | dağ doruğu | uçurum | buzul = Ova düzdür, toprağı verimlidir.
d Konya Ovası düz ve geniş bir alandır. | D
b Dört tarafı sularla çevrili kara parçasına ___ denir. | ada
## sb2-hava-iklim | Hava Olayları ve İklim
- Hava durumu kısa süreli, iklim ise uzun yılların ortalamasıdır.
- Yağmur, kar, dolu yağış; rüzgâr, sis, çiy, kırağı hava olaylarıdır.
- Hava olaylarını meteoroloji inceler.
- İklim insanların giyimini, evlerini ve tarımını etkiler.
! Meteoroloji uyarılarını dinlemek tehlikelerden korur.
? Hava durumunu inceleyen bilim hangisidir? | meteoroloji | jeoloji | astronomi | arkeoloji = Bu bilimle uğraşan kişiye meteorolog denir.
? Hangisi iklim cümlesidir? | Antalya'da yazlar sıcak ve kuraktır. | Yarın yağmur var. | Şu an rüzgâr esiyor. | Sabah sisliydi. = "Yazlar" uzun yılları anlatır; bugünün havası değildir.
? Buz taneleri hâlinde yağışa ne denir? | dolu | çiy | sis | rüzgâr = Dolu, tarla ürünlerine ve arabalara zarar verebilir.
? İklim neyi etkiler? | tarım ürünlerini | haftanın gün sayısını | alfabeyi | sayıları = Örnek: muz sıcak, çay yağışlı yerde yetişir.
? Soğuk bölgelerde evler nasıl yapılır? | kalın duvarlı | çatısız | duvarsız | yalnız camdan açık = Kalın duvar içerideki ısıyı korur.
? Havanın yere yakın bulut hâline ne denir? | sis | dolu | kar | rüzgâr = Siste uzak görülmez, trafikte yavaş gidilir.
d İklim bir günlük hava durumudur. | Y
b Uzun yıllar boyunca görülen hava durumuna ___ denir. | iklim
## sb2-deprem | Depreme Hazırlık
- Ülkemiz deprem kuşağındadır; hazırlıklı olmalıyız.
- Deprem anında "çök, kapan, tutun" yapılır; pencere ve dolaplardan uzak durulur.
- Sarsıntı bitince merdivenden sakin inilir, asansör kullanılmaz.
- Deprem çantasında su, dayanıklı yiyecek, fener, düdük, ilk yardım malzemesi bulunur.
! Ailenle toplanma alanınızı önceden belirleyin.
? Sınıftayken deprem olursa nereye çöküp tutunmalısın? | sağlam bir sıranın yanına | pencerenin önüne | merdivene | asansöre = Çök, kapan, tutun: camdan uzak dur, merdivene ve asansöre yönelme.
? Deprem sonrası hangisi kullanılmaz? | asansör | merdiven | ayakkabı | fener = Elektrik kesilirse asansörde kalabiliriz.
? Deprem çantasında hangisi olmalı? | düdük | cam vazo | dondurma | ütü = Çantada su, el feneri ve ilk yardım malzemesi de bulunmalıdır.
? Toplanma alanı neden belirlenir? | aile buluşabilsin diye | oyun oynamak için | alışveriş için | park etmek için = Telefon çalışmasa da herkes nerede buluşacağını bilir.
? AFAD neyle ilgilenir? | afet ve acil durumlar | kitap basımı | spor maçları | müzik = AFAD, Afet ve Acil Durum Yönetimi Başkanlığıdır.
? Dolapları duvara sabitlemek neyi önler? | devrilmeyi | tozu | ısınmayı | sesi = Depremde yaralanmaların çoğu devrilen eşyalardan olur.
d Deprem sırasında asansöre binmek güvenlidir. | Y
b Depremde "çök, kapan, ___" yapılır. | tutun
## sb2-tarim | Ülkemizde Üretim
- Tarım, hayvancılık, ormancılık, balıkçılık ve madencilik temel üretim alanlarıdır.
- Rize'de çay, Giresun ve Ordu'da fındık, Malatya'da kayısı, Konya'da buğday çok üretilir.
- Üretilen ham maddeler fabrikalarda işlenir: buğday un, pancar şeker olur.
- Üreticiden tüketiciye ürünler taşıma ve satışla ulaşır.
! Yerli ürün kullanmak ülke ekonomisine katkı sağlar.
? Çay en çok hangi ilimizde yetişir? | Rize | Konya | Ankara | Şanlıurfa = Rize'nin bol yağışı ve dik yamaçları çaya uygundur.
? Kayısısıyla ünlü ilimiz hangisidir? | Malatya | Edirne | Sinop | Muğla = Malatya kayısısı kurutularak dünyaya satılır.
? Fındık en çok nerede üretilir? | Karadeniz kıyısında | İç Anadolu'da | çölde | kutupta = Ordu ve Giresun başta gelir.
? Buğdaydan ne elde edilir? | un | pamuk | süt | zeytinyağı = Un da ekmek ve makarna yapmak için kullanılır.
? Hangisi hayvancılık ürünüdür? | süt | fındık | çay | pamuk = Et, yumurta ve yün de hayvancılık ürünüdür.
? Ham maddeyi işleyen yer neresidir? | fabrika | sinema | kütüphane | park = Örnek: şeker pancarı fabrikada şekere dönüşür.
d Konya'da buğday tarımı yaygındır. | D
b Şeker ülkemizde çoğunlukla şeker ___ ndan elde edilir. | pancarı
# Haklar, Ekonomi, Dünya
## sb2-tuketici | Bilinçli Tüketici
- Alışverişten önce ihtiyaç listesi yapmak gereksiz harcamayı önler.
- Ürünün son kullanma tarihine, etiketine ve güvenlik işaretine bakılır.
- Fiş ya da fatura almak hem hakkımız hem ülkeye katkıdır.
- Ayıplı (bozuk) üründe tüketici hakları vardır; değiştirme ve iade istenebilir.
! Reklamı görünce "Buna gerçekten ihtiyacım var mı?" diye sor.
? Alışverişte önce ne yapılır? | ihtiyaç listesi | rastgele alma | en pahalıyı seçme | reklam ezberleme = Liste sayesinde gereksiz şeyler almayız.
? Gıdada en çok neye bakılır? | son kullanma tarihi | ambalaj rengi | raf yüksekliği | kasiyer adı = Tarihi geçmiş yiyecek bizi hasta edebilir.
? Alışveriş belgesi hangisidir? | fiş | davetiye | dilekçe | broşür = Fişte ürünün adı, fiyatı ve tarihi yazar.
? Bozuk çıkan ürün için ne yapılır? | fişle satıcıya başvurulur | atılır ve susulur | yenisi çalınır | saklanır = Fiş olmadan ürünü değiştirmek zorlaşır.
? Hangisi tutumlu davranıştır? | suyu gereksiz akıtmamak | her gün yeni çanta almak | yemeği çöpe atmak | ışıkları açık bırakmak = Tutumlu olmak, gerektiği kadar kullanmaktır.
? İstek ile ihtiyaç arasındaki fark nedir? | ihtiyaç zorunlu, istek zorunlu değildir | aynıdır | istek daha zorunludur | ikisi de bedavadır = Su ihtiyaçtır, yeni bir oyuncak istektir.
d Fiş almak tüketicinin hakkıdır. | D
b Satın alan ve kullanan kişiye ___ denir. | tüketici
## sb2-butce | Para, Birikim ve Bütçe
- Gelir kazanılan, gider harcanan paradır.
- Gelir ve giderin planlanmasına bütçe denir.
- Harçlığın bir kısmını kumbaraya atmak birikim alışkanlığı kazandırır.
- Gider gelirden fazla olursa borç oluşur.
! Büyük bir şey almak için hedef koy ve haftalık biriktir.
? Gelir ve giderin planına ne denir? | bütçe | fatura | fiş | maaş = Bütçe, ay sonunda parasız kalmamızı önler.
? Haftada 20 lira biriktiren 5 haftada kaç lira biriktirir? | 100 | 25 | 80 | 120 = 5 × 20 = 100.
? Gider gelirden fazlaysa ne olur? | borç | birikim | kâr | hediye = Kazandığımızdan çok harcarsak başkasından para isteriz.
? Hangisi gelirdir? | maaş | elektrik faturası | kira ödemesi | market harcaması = Maaş, çalışmanın karşılığında kazanılan paradır.
? Ailenin ödediği su faturası bütçede nereye yazılır? | gidere | gelire | birikime | harçlığa = Cepten çıkan para giderdir, eve giren para gelirdir.
? Birikim ne işe yarar? | ileride ihtiyaçlar için kullanılır | parayı yok eder | borç yapar | hiçbir işe = Beklenmedik bir durumda işimize yarar.
d Bütçe yapmak parayı düzenli kullanmayı sağlar. | D
b Biriktirilen paranın konduğu kutuya ___ denir. | kumbara
## sb2-hak-sorumluluk | Haklarımız ve Sorumluluklarımız
- Yaşama, eğitim, sağlık, oyun ve korunma her çocuğun hakkıdır.
- Haklar kadar sorumluluklar da vardır: odasını toplamak, ödevini yapmak, kurallara uymak.
- Kendi hakkımızı kullanırken başkasının hakkını çiğnememeliyiz.
- Çocuk Hakları Sözleşmesi Birleşmiş Milletler tarafından 1989'da kabul edilmiştir.
! 20 Kasım Dünya Çocuk Hakları Günü'dür.
? Oyun oynamak ve dinlenmek çocuklar için nedir? | hak | suç | ceza | meslek = Her çocuğun oyun oynama ve dinlenme hakkı vardır.
? Hangisi sorumluluktur? | ödevini yapmak | oyun oynamak | sevilmek | korunmak = Sorumluluk, yerine getirmemiz gereken görevdir.
? Çocuk Hakları Günü ne zaman? | 20 Kasım | 29 Ekim | 1 Ocak | 30 Ağustos = Sözleşme 20 Kasım 1989'da kabul edildi.
? Sınıfta sırayla konuşmak neyi korur? | herkesin söz hakkını | zili | tahtayı | pencereyi = Herkesin düşüncesini söyleme hakkı vardır.
? Çocuk Hakları Sözleşmesi'ni kim kabul etti? | Birleşmiş Milletler | TDK | okul kantini | belediye = Dünyadaki ülkelerin neredeyse hepsi sözleşmeye katıldı.
? Hakkımızı kullanırken neye dikkat ederiz? | başkasının hakkına | en yüksek sese | hızlı olmaya | renklere = Haklarımız başkasının hakkı başlayınca sınırlanır.
d Her çocuğun eğitim hakkı vardır. | D
b Yapmakla yükümlü olduğumuz işlere ___ denir. | sorumluluk
## sb2-yonetim | Yerel Yönetim
- İlleri vali, ilçeleri kaymakam yönetir; bunlar devlet tarafından atanır.
- Belediye başkanını ve köy muhtarını halk seçer.
- Belediye temizlik, su, yol, park gibi hizmetleri yapar.
- Sınıf başkanlığı seçimi demokrasinin küçük bir örneğidir.
! Mahallendeki bir sorunu muhtara ya da belediyeye dilekçeyle bildirebilirsin.
? İli kim yönetir? | vali | muhtar | müdür | kaymakam = Vali, ilde devleti temsil eder.
? Köyde halkın seçtiği yönetici kimdir? | muhtar | vali | kaymakam | hâkim = Mahallelerin de muhtarı vardır.
? Park ve çöp işlerine kim bakar? | belediye | müze | banka | postane = Belediye su, temizlik ve şehir içi ulaşımla da ilgilenir.
? İlçeyi kim yönetir? | kaymakam | vali | muhtar | başhekim = Kaymakam ilçede, vali ilde görev yapar.
? Belediye başkanı nasıl belirlenir? | seçimle | kura çekmeden sırayla | yaşa göre | yarışla = Belediye başkanını beş yılda bir halk seçer.
? Sınıf başkanı nasıl belirlenmeli? | oylamayla | en güçlü olan | zorla | sırayla bağırarak = Oylama, herkesin fikrinin sayılmasını sağlar.
d Muhtarı halk seçer. | D
b İlin en büyük yöneticisine ___ denir. | vali
## sb2-dunya-ulke | Dünyayı Tanıyalım
- Yeryüzünde yaklaşık 200 ülke vardır.
- Her ülkenin bayrağı, başkenti, dili ve para birimi olabilir.
- Japonya'nın başkenti Tokyo, Fransa'nın Paris, Mısır'ın Kahire'dir.
- Farklı kültürleri tanımak hoşgörüyü artırır.
! Atlastan bir ülke seç; bayrağını çiz ve üç özelliğini yaz.
? Fransa'nın başkenti neresidir? | Paris | Londra | Roma | Berlin = Eyfel Kulesi de Paris'tedir.
? Japonya'nın başkenti hangisidir? | Tokyo | Pekin | Seul | Bangkok = Tokyo dünyanın en kalabalık şehirlerindendir.
? Mısır'ın başkenti neresidir? | Kahire | Bağdat | Tahran | Atina = Kahire, Nil Nehri kıyısındadır.
? Türkiye'nin başkenti neresidir? | Ankara | İstanbul | İzmir | Bursa = Ankara 13 Ekim 1923'te başkent oldu.
? İtalya'nın başkenti hangisidir? | Roma | Madrid | Viyana | Lizbon = Kolezyum da Roma'dadır.
? Farklı kültürlere nasıl yaklaşmalıyız? | saygıyla | alayla | korkuyla | yok sayarak = Saygı, farklı insanların barış içinde yaşamasını sağlar.
d Piramitler Mısır'dadır. | D
b Bir ülkenin yönetim merkezi olan şehre ___ denir. | başkent
`),yeniKonu("sosyal",`
# Birlikte Yaşam
## sb2-dayanisma | Toplumsal Dayanışma ve Kurumlar
- Zor zamanlarda insanlar birbirine yardım eder; buna dayanışma denir.
- AFAD afetlerde, Kızılay kan ve yardımda, Yeşilay zararlı alışkanlıklarla mücadelede çalışır.
- TEMA erozyonla mücadele eder ve ağaçlandırma yapar.
- Gönüllülük, karşılık beklemeden topluma katkı sağlamaktır.
! Sen de okulunda bir yardım ya da fidan dikme etkinliğine katılabilirsin.
? Kan bağışı toplayan kurum hangisidir? | Kızılay | Yeşilay | TDK | PTT = Bağışlanan kan hastaların hayatını kurtarır.
? Erozyonla mücadele eden vakıf hangisidir? | TEMA | UNESCO | TRT | TBMM = TEMA fidan diker, toprağı korumaya çalışır.
? Yeşilay ne ile mücadele eder? | zararlı alışkanlıklar | deprem | gürültü | yanlış yazım = Sigara, alkol ve teknoloji bağımlılığı bunlardandır.
? Afet ve acil durum kurumu hangisidir? | AFAD | DSİ | MEB | TSE = Arama kurtarma ekipleri AFAD ile çalışır.
? Dayanışma ne sağlar? | zorlukların birlikte aşılmasını | yalnızlığı | kavgayı | israfı = Tek başına zor olan iş, birlikte kolaylaşır.
? Gönüllü kişi ne bekler? | karşılık beklemez | yüksek maaş | ödül ister | zorla çalışır = Gönüllü, yardım etmeyi istediği için yapar.
d Yardımlaşma toplumu güçlendirir. | D
b Zor zamanda birbirine destek olmaya ___ denir. | dayanışma
`),yeniKonu("sosyal",`
# Müze ve Kaynaklar
## sb2-muze | Müzeler ve Tarihî Kaynaklar
- Geçmişten kalan eserlerin korunup sergilendiği yerlere müze denir.
- Yazıt, para, belge, eşya ve yapılar tarihe kaynaklık eder.
- Arkeologlar kazı yaparak toprak altındaki kalıntıları inceler.
- Müzede eserlere dokunulmaz, sessiz gezilir, kurallara uyulur.
! Toprakta eski bir eser bulursan yetkililere haber ver; o hepimizin mirasıdır.
? Eserlerin sergilendiği yer neresidir? | müze | pazar | stadyum | garaj = Müzelerde eski para, heykel ve eşyalar görürüz.
? Kazı yapıp kalıntı inceleyen kimdir? | arkeolog | aşçı | pilot | terzi = Arkeolog toprağı fırça ve küçük aletlerle dikkatle kazar.
? Hangisi tarihî kaynaktır? | eski para | yeni silgi | dün alınan simit | plastik şişe = Üzerindeki yazı ve resim geçmişi anlatır.
? Müzede ne yapılmaz? | eserlere dokunmak | sessiz gezmek | bilgi okumak | soru sormak = Elimizdeki ter ve yağ esere zarar verir.
? Bulunan eski eser ne yapılmalı? | yetkililere bildirilmeli | satılmalı | evde saklanmalı | kırılmalı = Tarihî eserler hepimizindir, saklamak yasaktır.
? Ankara'daki ünlü müzelerden biri hangisidir? | Anadolu Medeniyetleri Müzesi | Efes Antik Kenti | Sümela Manastırı | Topkapı Sarayı = Hititlerden ve başka uygarlıklardan kalan eserler sergilenir.
d Eski yazıtlar geçmiş hakkında bilgi verir. | D
b Toprak altındaki kalıntıları inceleyen bilim insanına ___ denir. | arkeolog
`),yeniKonu("ingilizce",`
# Sözcük ve Kalıplar 2
## en2-greet | Greetings: selamlaşma
- "Hello / Hi" merhaba demektir. Sabah "Good morning", öğleden sonra "Good afternoon", akşam "Good evening" denir.
- Ayrılırken "Goodbye, See you"; yatarken "Good night" denir.
- "How are you?" nasılsın; cevap: "I'm fine, thank you. And you?"
- Tanışırken "Nice to meet you" (tanıştığıma memnun oldum) denir.
e good morning=günaydın; good night=iyi geceler; goodbye=hoşça kal; thank you=teşekkürler; please=lütfen
! "Good night" karşılaşırken değil, ayrılırken ya da yatarken söylenir.
? Sabah ne denir? | Good morning | Good night | Goodbye | Good evening = "Morning" sabah demektir.
? "How are you?" sorusuna uygun cevap hangisidir? | I'm fine, thanks. | I'm ten. | It's a pen. | Yes, I can. = "How are you?" nasılsın, "fine" iyiyim demektir.
? "Hoşça kal" nasıl söylenir? | Goodbye | Hello | Please | Sorry = Kısaca "Bye" da denir.
? Yatarken ne denir? | Good night | Good morning | Hello | Welcome = "Night" gece demektir; ayrılırken ya da yatarken söylenir.
? "Teşekkür ederim" hangisidir? | Thank you | Excuse me | You're late | See you = Karşılığı "You're welcome."dır.
? Yeni tanıştığımız birine ne deriz? | Nice to meet you. | Happy birthday. | Good night. | Get well soon. = "Tanıştığımıza memnun oldum" demektir.
d "Please" lütfen demektir. | D
b Akşam karşılaşınca "Good ___" denir. | evening
## en2-numbers | Numbers: sayılar
- 1-10: one, two, three, four, five, six, seven, eight, nine, ten.
- 11 eleven, 12 twelve, 13 thirteen, 20 twenty, 30 thirty, 100 one hundred.
- 21 = twenty-one, 45 = forty-five.
- "How old are you?" kaç yaşındasın; "I'm ten years old."
e five=beş; twelve=on iki; twenty=yirmi; thirty=otuz; hundred=yüz
! "Forty" yazılırken "u" harfi yoktur.
? "seven" kaçtır? | 7 | 6 | 11 | 17 = Sıra: five, six, seven, eight.
? 12 İngilizcede nasıl söylenir? | twelve | twenty | two | ten = "Twelve" 12, "twenty" 20'dir; karıştırma.
? "thirty-five" kaçtır? | 35 | 53 | 13 | 305 = "Thirty" 30, "five" 5'tir.
? "How old are you?" ne demektir? | Kaç yaşındasın? | Nasılsın? | Adın ne? | Nerelisin? = "Old" burada yaş sormak içindir.
? "eight + two" kaç eder? | ten | nine | eight | twelve = Eight 8, two 2'dir: 8 + 2 = 10.
? 40 nasıl yazılır? | forty | fourty | fourteen | four = "Four" 4'te "u" vardır, "forty"de yoktur.
d "Thirteen" 30 demektir. | Y
b "one, two, three, ___, five" | four
## en2-colors | Colors and Shapes: renkler ve şekiller
- Renkler: red, blue, green, yellow, orange, purple, black, white, pink, brown, grey.
- Şekiller: circle (daire), square (kare), triangle (üçgen), rectangle (dikdörtgen), star (yıldız).
- "What color is it?" — "It's blue."
- Renk sıfatı addan önce gelir: a red apple, a blue square.
e circle=daire; square=kare; triangle=üçgen; green=yeşil; yellow=sarı
! "a" ünsüz sesle, "an" ünlü sesle başlayan sözcükten önce gelir: an orange star.
? "triangle" nedir? | üçgen | kare | daire | yıldız = "Tri-" üç demektir; üç köşesi vardır.
? Muzun rengi İngilizcede nedir? | yellow | purple | blue | black = "Yellow" sarı demektir.
? "What color is it?" ne sorar? | rengini | yaşını | adını | saatini = Cevap "It's blue." gibi verilir.
? "kırmızı elma" nasıl söylenir? | a red apple | an apple red | a red an apple | red a apple = İngilizcede renk addan önce gelir.
? "circle" hangi şekildir? | daire | kare | üçgen | dikdörtgen = "Circle" yuvarlak, köşesizdir.
? "green" hangi renktir? | yeşil | gri | mor | beyaz = Yaprak ve çimen "green"dir.
d "Square" kare demektir. | D
b Gökyüzü: "The sky is ___." | blue
## en2-body | My Body: vücudumuz
- head (baş), hair (saç), eyes (gözler), ears (kulaklar), nose (burun), mouth (ağız).
- arm (kol), hand (el), finger (parmak), leg (bacak), foot (ayak), feet (ayaklar).
- "I have got two eyes." İki gözüm var.
- "She has got long hair." Onun uzun saçı var.
e head=baş; nose=burun; hand=el; leg=bacak; mouth=ağız
! "foot" tekil, "feet" çoğuldur; "tooth" diş, "teeth" dişler.
? "nose" nedir? | burun | ağız | kulak | göz = "Mouth" ağız, "ear" kulaktır.
? Görmek için hangisi kullanılır? | eyes | ears | nose | feet = "Eye" göz, "eyes" gözler demektir.
? "ayaklar" nasıl söylenir? | feet | foots | foot | feets = Tekili "foot"tur, çoğulu "foots" değil "feet"tir.
? "She ___ got brown eyes." | has | have | is | are = He, she, it ile "has got" kullanılır.
? "hand" nedir? | el | kol | ayak | baş = "Arm" kol, "hand" eldir.
? "I smell with my ___." | nose | eyes | legs | hair = "Smell" koklamak demektir; burnumuzla koklarız.
d "Ears" kulaklar demektir. | D
b "I have got two ___ (eller)." | hands
## en2-school | School Objects: okul eşyaları
- pencil (kurşun kalem), pen (tükenmez), eraser (silgi), ruler (cetvel), book, notebook (defter).
- bag (çanta), desk (sıra), board (tahta), chair (sandalye).
- "What's this?" — "It's a ruler." "What are these?" — "They are books."
- "May I borrow your eraser?" Silgini ödünç alabilir miyim?
e pencil=kurşun kalem; eraser=silgi; ruler=cetvel; notebook=defter; desk=sıra
! Yakındaki tek nesne için "this", çoğul için "these" kullanılır.
? "eraser" nedir? | silgi | cetvel | defter | çanta = "Erase" silmek demektir.
? "What's this?" sorusuna cevap hangisidir? | It's a pen. | I'm fine. | She is ten. | Yes, please. = "It's a ..." ile eşyanın adını söyleriz.
? "cetvel" İngilizcede nedir? | ruler | rubber band | board | chair = "Ruler" ile çizgi çizer, uzunluk ölçeriz.
? "What are ___?" (çoğul) | these | this | it | a = Tekilde "this", çoğulda "these" kullanılır.
? "notebook" nedir? | defter | sözlük | tahta | sıra = "Note" not, "book" kitap; not tutulan defterdir.
? Silgi istemek için ne deriz? | May I borrow your eraser? | I am an eraser. | Eraser is green. | Goodbye eraser. = "Borrow" ödünç almak demektir.
d "Desk" sandalye demektir. | Y
b "It's ___ apple." | an
## en2-animals2 | Pets and Farm Animals: evcil ve çiftlik hayvanları
- pets: cat, dog, bird, fish, rabbit, turtle.
- farm: cow (inek), sheep (koyun), horse (at), hen (tavuk), duck (ördek), goat (keçi).
- "I have got a rabbit." "Cows give us milk."
- "Can a bird fly?" — "Yes, it can."
e cow=inek; sheep=koyun; horse=at; rabbit=tavşan; duck=ördek
! "sheep" sözcüğünün çoğulu da "sheep"tir.
? "horse" nedir? | at | inek | koyun | keçi = "Horse" attır; "house" (ev) ile karıştırma.
? Süt veren hayvan hangisidir? | cow | duck | rabbit | turtle = "Cow" inek demektir, ineğin sütü "milk"tir.
? "Can a fish fly?" sorusunun cevabı? | No, it can't. | Yes, it can. | I'm fine. | It's blue. = Balık uçamaz: "A fish can swim."
? "tavşan" İngilizcede nedir? | rabbit | turtle | parrot | frog = "Rabbit" havuç sever: "Rabbits like carrots."
? "Yumurtlayan çiftlik hayvanı" hangisidir? | hen | horse | goat | sheep = "Hen" tavuktur, "egg" yumurta demektir.
? "two ___" (iki koyun) | sheep | sheeps | shep | sheepes = "Sheep" sözcüğünün tekili ve çoğulu aynıdır.
d "Duck" ördek demektir. | D
b "A dog is a ___ (evcil hayvan)." | pet
## en2-house | My House: evimiz
- kitchen (mutfak), bedroom (yatak odası), bathroom (banyo), living room (oturma odası), garden (bahçe).
- eşyalar: bed, table, sofa, fridge (buzdolabı), wardrobe (dolap).
- "Where is mum?" — "She is in the kitchen."
- in (içinde), on (üstünde), under (altında), next to (yanında).
e kitchen=mutfak; bedroom=yatak odası; garden=bahçe; fridge=buzdolabı; sofa=kanepe
! Kedinin yerini anlatmak için in, on, under sözcüklerini kullan.
? Yemek nerede pişirilir? | kitchen | bathroom | bedroom | garden = "Kitchen" mutfak demektir.
? "The cat is ___ the table." (altında) | under | on | in | next = "Under" altında, "on" üstünde demektir.
? "bedroom" neresidir? | yatak odası | banyo | mutfak | balkon = "Bed" yatak, "room" oda demektir.
? Buzdolabı İngilizcede nedir? | fridge | wardrobe | sofa | oven mitt = "Fridge", "refrigerator" sözcüğünün kısa söylenişidir.
? "Where is dad? — He is in the ___ (bahçe)." | garden | kitchen | school | bed = "Garden" bahçe demektir.
? "on" ne demektir? | üstünde | altında | içinde | arkasında = "On the table" masanın üstünde demektir.
d "Sofa" kanepe demektir. | D
b "I sleep in my ___room." | bed
## en2-food2 | Likes and Dislikes: sever, sevmez
- "I like apples." Elmaları severim. "I don't like onions." Soğan sevmem.
- "Do you like milk?" — "Yes, I do." / "No, I don't."
- Üçüncü kişide: "He likes fish." "She doesn't like soup."
- favourite (en sevilen): "My favourite food is pizza."
e like=sevmek; soup=çorba; onion=soğan; cheese=peynir; favourite=en sevilen
! He / she / it ile fiile "-s" eklenir.
? "Elma severim" nasıl söylenir? | I like apples. | I am apples. | I can apples. | I have apple like. = "I like" severim demektir.
? "Do you like milk?" sorusuna olumsuz cevap? | No, I don't. | No, I can't. | No, I am not. | No, it isn't. = "Do you" sorusuna "I don't" ile olumsuz cevap verilir.
? "He ___ fish." | likes | like | liking | am like = He, she, it ile eylem "-s" alır.
? "favourite" ne demektir? | en sevilen | en küçük | en pahalı | en uzak = "My favourite food is pizza." gibi kullanılır.
? "I don't like soup." ne demek? | Çorba sevmem. | Çorba içerim. | Çorbam yok. | Çorba sıcak. = "Soup" çorba, "don't like" sevmem demektir.
? "peynir" nedir? | cheese | bread | butter | honey = "Cheese" sütten yapılır.
d "She don't like eggs." doğru bir cümledir. | Y
b "My ___ colour is blue." (en sevdiğim) | favourite/favorite
## en2-time | Telling the Time: saat söyleme
- "What time is it?" Saat kaç?
- "It's seven o'clock." Saat tam yedi.
- "It's half past three." Üç buçuk.
- morning (sabah), noon (öğle), evening (akşam), night (gece).
e o'clock=tam saat; half past=buçuk; morning=sabah; noon=öğle; night=gece
! Tam saatlerde sayıdan sonra "o'clock" denir.
? "It's five o'clock." kaçtır? | 5.00 | 5.30 | 4.00 | 15.05 = "Five" beş, "o'clock" tam saat demektir.
? "half past two" kaçtır? | 2.30 | 1.30 | 2.15 | 3.30 = "Half past" buçuk demektir.
? Saati nasıl sorarız? | What time is it? | What is your name? | How old are you? | Where is it? = Cevap "It's ... o'clock." diye verilir.
? "I get up in the ___." (sabah) | morning | night | noon | evening = "In the morning" sabahleyin demektir.
? "noon" ne demektir? | öğle | gece | sabah | akşam = "Noon" saat 12.00'dir.
? 9.00 nasıl söylenir? | It's nine o'clock. | It's half past nine. | It's nine years old. | It's o'clock nine. = "Nine" dokuz demektir.
d "Night" gece demektir. | D
b "It's ___ past six." (6.30) | half
## en2-days | Days and Months: günler ve aylar
- Days: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.
- Months: January, February, March, April, May, June, July, August, September, October, November, December.
- "What day is it today?" — "It's Friday."
- "My birthday is in May."
e Monday=pazartesi; Friday=cuma; Sunday=pazar; April=nisan; October=ekim
! İngilizcede gün ve ay adları her zaman büyük harfle başlar.
? "Monday" hangi gündür? | pazartesi | salı | pazar | cuma = İngilizcede gün adları büyük harfle başlar.
? Cumartesi hangisidir? | Saturday | Sunday | Thursday | Tuesday = "Sunday" pazardır.
? "February" hangi aydır? | şubat | ocak | mart | ağustos = "January" ocak, "February" şubattır.
? Cuma'dan sonra hangi gün gelir? | Saturday | Thursday | Sunday | Monday = Cuma "Friday", cumartesi "Saturday"dir.
? "ekim" İngilizcede nedir? | October | August | December | September = Cumhuriyet Bayramı "29 October"dır.
? "Today" ne demektir? | bugün | yarın | dün | hafta = "Yesterday" dün, "tomorrow" yarın demektir.
d "Sunday" pazar demektir. | D
b "The first month is ___." | January
## en2-sports | Sports: sporlar
- football, basketball, volleyball, tennis, swimming, running, cycling.
- "play" top oyunlarında: play football. "go" -ing ile: go swimming. "do": do karate, do gymnastics.
- "Can you swim?" — "Yes, I can." / "No, I can't."
- "My sister plays tennis on Sundays."
e swimming=yüzme; running=koşu; cycling=bisiklet; team=takım; ball=top
! "play swimming" denmez; "go swimming" denir.
? "I ___ football." | play | go | do | am = Top oyunlarıyla "play" kullanılır.
? "We go ___." | swimming | football | karate | chess = "Go swimming" yüzmeye gitmek demektir.
? "cycling" nedir? | bisiklet sürme | yüzme | kayak | koşu = "Cycling", "bicycle" (bisiklet) sözcüğüyle ilgilidir.
? "Can you swim?" olumlu kısa cevap? | Yes, I can. | Yes, I do. | Yes, I am. | Yes, it is. = "Can" ile sorulan soruya "can" ile cevap verilir.
? "takım" İngilizcede nedir? | team | ball | match point | goal = "Team spirit" takım ruhu demektir.
? Hangisi top ile oynanır? | volleyball | swimming | running | skiing = "Ball" top demektir; volleyball voleyboldur.
d "Running" koşu demektir. | D
b "She can ___ (yüzmek)." | swim
## en2-clothes2 | Shopping: alışveriş
- "How much is it?" Fiyatı ne kadar?
- "It's ten liras." On lira.
- "Can I help you?" — "Yes, I want a T-shirt, please."
- cheap (ucuz), expensive (pahalı), big (büyük), small (küçük).
e cheap=ucuz; expensive=pahalı; money=para; shop=dükkân; T-shirt=tişört
! Kibar istek için cümlenin sonuna "please" ekle.
? Fiyat nasıl sorulur? | How much is it? | How old is it? | How are you? | What time is it? = "How much" ne kadar demektir.
? "pahalı" nedir? | expensive | cheap | small | new = "Cheap" ucuz, "expensive" pahalı demektir.
? "Can I help you?" ne demektir? | Yardımcı olabilir miyim? | Yardım eder misin? | Nerelisin? | Kaç para? = Mağazada satıcı müşteriye böyle sorar.
? "small" sözcüğünün zıttı? | big | cheap | tall only | old = "Small" küçük, "big" büyük demektir.
? "shop" nedir? | dükkân | gemi | para | çanta = "Shopping" alışveriş demektir.
? "It's twenty liras." ne demek? | Yirmi lira. | Yirmi yaşında. | Saat yirmi. | Yirmi tane. = "Twenty" yirmi demektir.
d "Cheap" ucuz demektir. | D
b "I want a red T-shirt, ___." (lütfen) | please
## en2-city | Directions: yol tarifi
- "Where is the library?" Kütüphane nerede?
- "Go straight ahead." Dümdüz git. "Turn left / right." Sola / sağa dön.
- "It's next to the park." Parkın yanında. "opposite" karşısında.
- Yerler: library, hospital, school, market, park, bank, museum.
e left=sol; right=sağ; straight=düz; hospital=hastane; library=kütüphane
! "Excuse me" ile söze başlamak naziktir.
? "Turn right." ne demek? | Sağa dön. | Sola dön. | Düz git. | Dur. = "Right" sağ, "left" sol demektir.
? "hospital" neresidir? | hastane | otel | okul | banka = "School" okul, "hospital" hastanedir.
? Yol sorarken söze nasıl başlanır? | Excuse me | Good night | Happy birthday | See you = "Affedersiniz" anlamında nazik bir seslenmedir.
? "Go straight ahead." ne demek? | Dümdüz git. | Geri dön. | Sağa dön. | Bekle. = "Straight" düz demektir.
? "kütüphane" nedir? | library | museum | bakery | station = "Library" kitaplarla doludur; "book" kitap demektir.
? "next to" ne demektir? | yanında | altında | uzağında | içinde = "The bank is next to the school." Banka okulun yanında.
d "Left" sol demektir. | D
b "Where ___ the bank?" | is
## en2-feelings | Feelings: duygular
- happy (mutlu), sad (üzgün), angry (kızgın), tired (yorgun), hungry (aç), thirsty (susamış), scared (korkmuş).
- "How do you feel?" — "I feel happy."
- "I'm hungry. Can I have a sandwich?"
- "He is tired because he ran."
e happy=mutlu; sad=üzgün; hungry=aç; thirsty=susamış; tired=yorgun
! Duyguyu "I am ..." ya da "I feel ..." ile söyleriz.
? "thirsty" ne demek? | susamış | aç | yorgun | kızgın = "Hungry" aç, "thirsty" susamış demektir.
? Acıkınca ne deriz? | I'm hungry. | I'm angry. | I'm sad. | I'm cold. = "Hungry" aç demektir.
? "sad" sözcüğünün zıttı? | happy | tired | hungry | scared = "Sad" üzgün, "happy" mutlu demektir.
? "yorgun" nedir? | tired | thirsty | bored | shy = "I'm tired. I want to sleep." Yorgunum, uyumak istiyorum.
? "How do you feel?" neyi sorar? | duygunu | yaşını | adresini | saatini = "Feel" hissetmek demektir.
? "I'm thirsty. I want ___." | water | a bed | a ball | a pencil = Susayan kişi su ister; "water" sudur.
d "Angry" kızgın demektir. | D
b "I am very ___ (mutlu)." | happy
## en2-classroom2 | Permission: izin isteme
- "May I come in?" İçeri girebilir miyim?
- "Can I go out, please?" Dışarı çıkabilir miyim?
- Olumlu cevap: "Yes, you can / Sure." Olumsuz: "Sorry, not now."
- Emirler: "Open your book. Close the door. Listen. Sit down. Stand up."
e open=aç; close=kapat; listen=dinle; sit down=otur; stand up=ayağa kalk
! "May I" daha resmî ve kibardır.
? Sınıfa girmek için ne deriz? | May I come in? | Close the door. | Sit down. | How are you? = "Come in" içeri girmek demektir.
? "Stand up." ne demek? | Ayağa kalk. | Otur. | Dinle. | Aç. = "Sit down" ise otur demektir.
? "Kitabını aç" nedir? | Open your book. | Close your book. | Read your bag. | Open the pencil. = "Open" açmak, "close" kapatmak demektir.
? "listen" ne demek? | dinle | konuş | yaz | çiz = "Listen to your teacher." Öğretmenini dinle.
? "Sure" ne anlama gelir? | tabii ki | asla | yarın | üzgünüm = İzin verirken ya da bir isteği kabul ederken söylenir.
? İzin verilmiyorsa ne denir? | Sorry, not now. | Yes, sure. | Good morning. | Nice to meet you. = "Not now" şimdi değil demektir.
d "Close" kapat demektir. | D
b "___ I go out, please?" | May/Can
## en2-story | Reading: kısa metin okuma
- Metin: "This is Ada. She is ten. She lives in Konya. She likes books and cats."
- Metin: "Her cat is small and white. Its name is Boncuk."
- Metin: "On Saturdays Ada goes to the library with her mum."
- Okurken önce soruyu oku, sonra cevabı metinde ara.
e lives=yaşıyor; likes=seviyor; small=küçük; white=beyaz; with=ile
! Bilmediğin sözcüğü cümlenin gelişinden tahmin etmeye çalış.
? "This is Ada. She is ten." How old is Ada? | ten | eight | twelve | two = "How old" yaş sorar; "ten" on demektir.
? "Ada lives in Konya." Where does she live? | in Konya | in London | in İzmir | in a library = "Where" yer sorar, "lives in" yaşıyor demektir.
? "Ada's cat is small and white." What colour is the cat? | white | black | orange | grey = "White" beyaz, "small" küçük demektir; soru rengi soruyor.
? "Ada has got a cat. Its name is Boncuk." What is the cat's name? | Boncuk | Ada | Mum | Konya = "Name" ad demektir; "its" hayvanlar için kullanılır.
? "On Saturdays Ada goes to the library." When does Ada go to the library? | on Saturdays | on Mondays | every night | never = "When" zaman sorar; "on Saturdays" cumartesileri demektir.
? "Ada goes to the library with her mum." Who goes with her? | her mum | her teacher | her cat | her dad = "Who" kişi sorar; "with her mum" annesiyle demektir.
d Ada likes cats. | D
b "The cat is ___ and white." | small
`),yeniKonu("ingilizce",`
# Sorular
## en2-wh | Question Words: soru sözcükleri
- What (ne), Who (kim), Where (nerede), When (ne zaman).
- How (nasıl), How many (kaç tane), Why (neden), Which (hangi).
- "Where do you live?" — "I live in Ankara."
- "How many brothers have you got?" — "I've got one brother."
e what=ne; who=kim; where=nerede; when=ne zaman; why=neden
! Cevaptan yola çık: yer soruluyorsa "Where", zaman soruluyorsa "When".
? "Nerede" hangisidir? | Where | When | Who | What = "Where" yer, "who" kişi, "when" zaman sorar.
? "___ is your teacher?" (kim) | Who | Where | Why | How many = "Who" kişi sormak için kullanılır.
? "___ is your birthday? In June." | When | Who | Where | What colour = "June" haziran bir zamandır; zaman "when" ile sorulur.
? "How many" ne sorar? | sayıyı | yeri | rengi | adı = "How many books?" Kaç kitap?
? "Why" sorusuna hangi sözle cevap başlar? | Because | Under | At | Yes, I do = "Why" niçin, "because" çünkü demektir.
? "___ is your name?" | What | Where | When | Why = "What is your name?" Adın ne?
d "Who" nerede demektir. | Y
b "___ do you live? In İzmir." | Where
`),yeniKonu("ingilizce",`
# Birlikte Konuşalım
## en2-dialog | Introducing Myself: kendimi tanıtıyorum
- "My name is Ece." Benim adım Ece.
- "I am ten years old. I am from Türkiye."
- "I like drawing. I can ride a bike."
- "What's your name?" — "My name is Ali." "Where are you from?" — "I'm from Konya."
e name=ad; from=-den; years old=yaşında; like=sevmek; friend=arkadaş
! Kendini tanıtırken sırayla ad, yaş, yer ve sevdiklerini söyle.
? "My name is Ece." ne demek? | Benim adım Ece. | Ben Ece'yi severim. | Ece nerede? | Ece on yaşında. = "My" benim, "name" ad demektir.
? Adı nasıl sorarız? | What's your name? | Where is it? | How much is it? | What time is it? = Cevap "My name is ..." ile verilir.
? "I am from Türkiye." ne anlatır? | nereli olduğunu | yaşını | adını | saati = "From" bir yerden gelmeyi anlatır.
? Yaşını nasıl söylersin? | I am ten years old. | I have ten name. | I like ten. | It is ten. = Yaş söylerken "have" değil "am" kullanılır.
? "I can ride a bike." ne demek? | Bisiklete binebilirim. | Bisikletim yok. | Bisiklet severim. | Bisiklet al. = "Can" yapabilmeyi anlatır.
? "friend" ne demektir? | arkadaş | aile | okul | ev = "Best friend" en iyi arkadaş demektir.
d "Where are you from?" nereli olduğunu sorar. | D
b "My ___ is Ali." | name
`),yeniKonu("din",`
# Değerlerimiz 2
## dn2-sukur | Şükür ve Kanaat
- Sahip olduğumuz güzellikler için teşekkür etmeye şükür denir; "Elhamdülillah" sözüyle dile getirilir.
- Kanaat, elindekinin değerini bilmek ve açgözlü olmamaktır.
- Nimetleri israf etmemek de şükrün bir yoludur.
- Bize iyilik eden insanlara teşekkür etmek güzel ahlaktır.
! Akşam yatmadan önce o gün için sevindiğin üç şeyi düşün.
? Şükretmek ne demektir? | nimetler için teşekkür etmek | şikâyet etmek | israf etmek | kıskanmak = Sahip olduklarımızın değerini bilmektir.
? "Elhamdülillah" ne zaman söylenir? | şükretmek için | kızınca | yarışırken | alay ederken = "Allah'a hamdolsun" demektir.
? Kanaatkâr kişi nasıldır? | elindekinin değerini bilir | hep daha fazlasını ister | her şeyi atar | kıskanır = Kanaat, elindekiyle yetinip açgözlü olmamaktır.
? Hangisi israftır? | yemeği çöpe atmak | tabağını bitirmek | suyu kapatmak | kâğıdın iki yüzünü kullanmak = İsraf, bir şeyi gereksiz yere harcamaktır.
? İyilik yapana ne denir? | teşekkür ederim | sana ne | git | sus = İnsanlara teşekkür etmek de şükrün bir parçasıdır.
? Nimetlere şükrün bir yolu nedir? | paylaşmak | saklayıp çürütmek | övünmek | küçümsemek = Paylaşınca başkaları da nimetten yararlanır.
d İsraf etmemek güzel bir davranıştır. | D
b Elindekiyle yetinip değerini bilmeye ___ denir. | kanaat
## dn2-sabir | Sabır ve Hoşgörü
- Sabır, zorluklar karşısında telaşa kapılmadan dayanmak ve çabalamaktır.
- Hoşgörü, farklılıkları anlayışla karşılamaktır.
- Sırasını beklemek, öfkelenince sakinleşmek sabrın örneklerindendir.
- Arkadaşımız hata yapınca onu kırmadan uyarmak hoşgörüdür.
! Öfkelenince derin nefes al ve ona kadar say.
? Sabırlı davranış hangisidir? | sırasını beklemek | öne geçmek | bağırmak | vazgeçip kırmak = Sabır, beklemeyi ve zorluğa dayanmayı bilmektir.
? Hoşgörü ne demektir? | anlayışla karşılamak | alay etmek | dışlamak | küsmek = Hoşgörülü kişi küçük kusurları büyütmez.
? Arkadaşın hata yapınca ne yaparsın? | nazikçe yardımcı olurum | gülerim | herkese anlatırım | bağırırım = Herkes hata yapabilir; kırmadan düzeltmek güzeldir.
? Zor bir ödevde sabırlı kişi ne yapar? | denemeyi sürdürür | hemen bırakır | yırtar | başkasına bağırır = Yeniden denedikçe başarmak kolaylaşır.
? Öfkelenince en iyisi? | sakinleşmeyi beklemek | eşya atmak | kötü söz söylemek | vurmak = Öfkeyle söylenen söz sonradan pişman eder.
? Farklı inançtaki komşumuza nasıl davranırız? | saygıyla | kabaca | görmezden gelerek | alayla = Herkesin inancı kendisi için değerlidir.
d Hoşgörü barışı güçlendirir. | D
b Zorluk karşısında dayanıp beklemeye ___ denir. | sabır
## dn2-komsuluk | Komşuluk ve Akrabalık
- Komşuluk ilişkilerinde selamlaşmak, yardımlaşmak ve rahatsız etmemek önemlidir.
- Hz. Muhammed komşuya iyi davranmayı tavsiye etmiştir.
- Akrabaları arayıp sormak, ziyaret etmek bağları güçlendirir.
- Hasta ve yaşlı komşuya destek olmak güzel bir davranıştır.
! Geç saatte gürültü yapmamak da komşu hakkıdır.
? Komşu hakkına uyan davranış hangisidir? | gürültü yapmamak | gece top sektirmek | çöpü kapısına koymak | selam vermemek = Komşularımızın dinlenmeye hakkı vardır.
? Akraba ziyareti ne sağlar? | bağları güçlendirir | küslük çıkarır | hiçbir şey | yalnızlaştırır = Görüşmek sevgi ve yakınlığı canlı tutar.
? Yaşlı komşunun poşetini taşımak neyi gösterir? | yardımseverlik | kibir | israf | cimrilik = Yaşlılara yardım etmek güzel ahlaktandır.
? Komşuya rastlayınca ilk ne yapılır? | selam verilir | arkasını döner | kapı çarpılır | bakılmaz = Selam, iyi komşuluğun başlangıcıdır.
? Hasta komşu için ne yapılabilir? | geçmiş olsun denir, yardım edilir | yanında bağırılır | alay edilir | yok sayılır = Hasta kişi arandığını bilince mutlu olur.
? Komşuluk neye dayanır? | karşılıklı saygıya | yarışmaya | korkuya | paraya = Komşular birbirini rahatsız etmez, gerektiğinde yardımlaşır.
d Komşuya iyi davranmak güzel ahlaktandır. | D
b Yan yana ya da yakın oturanlara ___ denir. | komşu
## dn2-bayram | Dinî Bayramlar ve Günler
- İki dinî bayramımız Ramazan Bayramı ve Kurban Bayramı'dır.
- Ramazan ayında oruç tutulur; ay bitince Ramazan Bayramı kutlanır.
- Kurban Bayramı'nda kurban eti ihtiyaç sahipleriyle paylaşılır.
- Bayramlarda küslükler giderilir, büyükler ziyaret edilir.
! Kandil gecelerinde insanlar dua eder ve birbirini arar.
? Ramazan ayında gün batımında yenen yemeğe ne denir? | iftar | sahur | kahvaltı | ikindi = Oruç iftarla açılır, sahurla başlar.
? Et paylaşımının öne çıktığı bayram hangisidir? | Kurban Bayramı | Ramazan Bayramı | Zafer Bayramı | Cumhuriyet Bayramı = Kurban eti ihtiyaç sahipleriyle, komşularla paylaşılır.
? Bayramda ne yapılır? | büyükler ziyaret edilir | küsülür | kavga edilir | kapı açılmaz = Ziyaretler aile bağlarını güçlendirir.
? Orucun açıldığı yemeğe ne denir? | iftar | sahur | kahvaltı | ziyafet yok = İftar akşam ezanıyla başlar.
? Oruç öncesi gece yenen yemek nedir? | sahur | iftar | öğle | ikindi = Sahur, tan yeri ağarmadan önce yenir.
? Bayramlar toplumda neyi artırır? | kaynaşmayı | ayrılığı | gürültü kirliliğini | yalnızlığı = Küsler barışır, akrabalar bir araya gelir.
d Ramazan ayında oruç tutulur. | D
b Orucu açarken yenen yemeğe ___ denir. | iftar
## dn2-cami | İbadet Yerleri
- Müslümanların ibadet yeri camidir; küçük olanlarına mescit denir.
- Camide mihrap, minber, kürsü ve minare gibi bölümler bulunur.
- Camiye temiz girilir, sessiz olunur.
- Hristiyanların ibadet yeri kilise, Yahudilerin havradır (sinagog). Hepsine saygı gösterilir.
! Başkalarının ibadet yerlerine saygı hoşgörünün parçasıdır.
? Müslümanların ibadet yeri hangisidir? | cami | sinema | kilise | havra = Küçük camilere mescit denir.
? Ezan nereden okunur? | minare | mihrap | kürsü | avlu kapısı = Yüksek yapı, sesin uzaklara ulaşmasını sağlar.
? İmamın namaz kıldırırken durduğu yer neresidir? | mihrap | minber | minare | şadırvan = Mihrap Kâbe'nin yönünü gösterir.
? Camide nasıl davranılır? | sessiz ve saygılı | koşarak | bağırarak | ayakkabıyla halıda = Orada başka insanlar ibadet eder.
? Abdest alınan çeşmeli yer nedir? | şadırvan | minber | kürsü | minare = Şadırvan çoğunlukla cami avlusundadır.
? Hristiyanların ibadet yeri hangisidir? | kilise | mescit | medrese | türbe = Yahudilerin ibadet yeri ise sinagogdur.
d Camiye temiz girmek gerekir. | D
b Caminin yüksek, ezan okunan bölümüne ___ denir. | minare
## dn2-dua | Dua ve Besmele
- Dua, Allah'tan istekte bulunmak ve şükretmektir.
- Bir işe başlarken "Bismillahirrahmanirrahim" denir; buna besmele denir.
- Yemekten sonra "Elhamdülillah" denir.
- Dua için özel bir yer ya da dil şart değildir; içten olmak önemlidir.
! Dua ederken ailen, arkadaşların ve bütün insanlar için iyilik dileyebilirsin.
? İşe başlarken söylenen söz nedir? | besmele | elveda | tekbir | selamlama yok = Besmele "Allah'ın adıyla başlarım" anlamı taşır.
? Dua nedir? | istek ve şükür | yarışma | alışveriş | oyun = Duada Allah'tan yardım istenir, verdikleri için şükredilir.
? Yemekten sonra ne denir? | Elhamdülillah | Güle güle | Hayırlı yolculuk | Kolay gelsin = Verilen nimet için şükredilir.
? Bir iş yapana ne dilenir? | Kolay gelsin | Geçmiş olsun | Hoş geldin | İyi uykular = İşinin rahat bitmesini dileriz.
? Hastaya ne denir? | Geçmiş olsun | Afiyet olsun | Tebrikler | Güle güle kullan = İyileşmesini dileriz; "Allah şifa versin" de denir.
? Yemeğe başlayana ne denir? | Afiyet olsun | Başın sağ olsun | İyi yolculuklar | Kutlu olsun = Yemeğin sağlık vermesini dileriz.
d Dua içtenlikle yapılır. | D
b "Bismillahirrahmanirrahim" sözüne ___ denir. | besmele
## dn2-yardim | Zekât, Sadaka ve Gönüllülük
- İhtiyaç sahiplerine karşılık beklemeden yardım etmeye sadaka denir.
- Zekât, dinen zengin sayılanların malının belli bir bölümünü vermesidir.
- Güler yüz ve güzel söz de bir sadaka sayılır.
- Yardım yaparken karşıdakini incitmemek önemlidir.
! Kullanmadığın sağlam oyuncak ve kitapları bağışlayabilirsin.
? Sadaka nedir? | karşılıksız yardım | borç verme | satış | yarış = Para, yiyecek, hatta güzel söz bile sadaka olabilir.
? Güler yüz neye örnektir? | sadaka | israf | kibir | kıskançlık = Hz. Muhammed güler yüzün de sadaka olduğunu söylemiştir.
? Yardım nasıl yapılmalı? | incitmeden | herkese duyurarak övünmek için | başa kakarak | karşılık isteyerek = Yardım alan kişinin utanmasını istemeyiz.
? Kızılay neyle ilgilenir? | yardım ve kan bağışı | film çekimi | yol yapımı | spor ligi = Simgesi kırmızı hilaldir.
? Hangisi gönüllülüktür? | sınıf kitaplığına yardım etmek | parayla iş yapmak | zorla çalışmak | oyun bozmak = Karşılık beklemeden kendi isteğimizle yaparız.
? Zekâtı kim verir? | dinen zengin sayılanlar | yalnız çocuklar | ihtiyaç sahipleri | kimse = Yılda bir kez malın belli bir bölümü verilir.
d Güzel söz de bir iyiliktir. | D
b İhtiyaç sahibine karşılıksız yardıma ___ denir. | sadaka
## dn2-emanet2 | Sözünde Durmak
- Verdiğimiz sözü yerine getirmek güvenilir insan olmanın gereğidir.
- Hz. Muhammed'e doğruluğundan dolayı "Muhammedü'l-Emîn" (güvenilir) denirdi.
- Ödünç alınan eşya temiz ve zamanında geri verilir.
- Sır saklamak da bir emanettir; ama tehlikeli bir durum büyüğe söylenmelidir.
! Tutamayacağın sözü verme.
? Güvenilir insan ne yapar? | sözünde durur | yalan söyler | eşyayı saklar | unutturur = Sözünü tutmayana bir daha inanmak zordur.
? Hz. Muhammed'e verilen sıfat hangisidir? | el-Emîn | el-Cesur sporcu | tüccarbaşı | kaptan = "Güvenilir" anlamına gelir.
? Ödünç kitabı ne yaparsın? | zamanında geri veririm | çizerim | başkasına satarım | saklarım = Ödünç alınan eşya bir emanettir.
? Hangi sır mutlaka büyüğe söylenir? | birine zarar verebilecek bir durum | sürpriz hediye | sevdiği renk | oyun taktiği = Can güvenliği sır saklamaktan önemlidir.
? Yalan söylemek neyi zedeler? | güveni | boyu | yazıyı | sesi = Güven zor kazanılır, kolay kaybedilir.
? Tutamayacağın şey için ne yapmalı? | söz vermemeli | yemin etmeli | hemen söz vermeli | başkasını suçlamalı = Verilen söz bir borç gibidir.
d Sözünde durmak güzel ahlaktır. | D
b Korumamız için bize bırakılan şeye ___ denir. | emanet
## dn2-doga | Doğa ve Hayvan Sevgisi
- Dinimiz canlılara merhametli davranmayı öğütler.
- Hayvanlara eziyet edilmez; sokak hayvanlarına su ve yiyecek bırakılabilir.
- Ağaç dikmek iyiliği sürüp giden bir davranıştır.
- Çevreyi temiz tutmak ve israf etmemek sorumluluğumuzdur.
! "Temizlik imandandır" sözü temizliğe verilen önemi anlatır.
? Hayvanlara nasıl davranmalıyız? | merhametle | taş atarak | kovalayarak | aç bırakarak = Hayvanlar da acı ve açlık hisseder.
? Sıcak günde sokak hayvanı için ne yapılabilir? | kapıya su koymak | su kabını dökmek | kovmak | gürültü yapmak = Sıcakta hayvanlar temiz su bulmakta zorlanır.
? Ağaç dikmek nasıl bir davranıştır? | yararlı ve güzel | zararlı | gereksiz | yasak = Ağaçtan insanlar, kuşlar ve böcekler yararlanır.
? Piknikten sonra ne yapılır? | çöpler toplanır | çöpler bırakılır | ateş yanık bırakılır | dallar kırılır = Çöpler doğayı kirletir, hayvanlara zarar verir.
? Kuş yuvasına ne yapılmalı? | dokunulmamalı | bozulmalı | yumurtalar alınmalı | taşlanmalı = Yuvaya dokunulursa yumurtalar ve yavrular zarar görebilir.
? Merhamet ne demektir? | acıyıp koruma duygusu | öfke | kıskançlık | yarışma = Merhametli kişi zayıfı incitmez, ona yardım eder.
d Hayvanlara eziyet etmek yanlıştır. | D
b Canlılara acıyıp onları koruma duygusuna ___ denir. | merhamet
`),yeniKonu("insan",`
# Haklarımızla Yaşamak
## ih2-empati | Empati ve Saygı
- Empati, kendini karşındakinin yerine koyup ne hissettiğini anlamaya çalışmaktır.
- Saygı, insanların düşünce, inanç ve özelliklerine değer vermektir.
- Dinlemek empatinin ilk adımıdır.
- Alay etmek ve lakap takmak insanı incitir.
! Bir şey söylemeden önce "Bunu bana söyleseler ne hissederdim?" diye sor.
? Empati nedir? | kendini başkasının yerine koymak | başkasıyla yarışmak | görmezden gelmek | emir vermek = "Onun yerinde olsam ne hissederdim?" diye düşünmektir.
? Saygılı davranış hangisidir? | farklı görüşü dinlemek | sözünü kesmek | lakap takmak | gülmek = Aynı fikirde olmasak da dinleyebiliriz.
? Yeni gelen arkadaş yalnızsa ne yaparsın? | oyuna çağırırım | uzak dururum | arkasından konuşurum | yerini alırım = İlk gün yalnız kalmak herkesi üzer.
? Lakap takmak ne yapar? | incitir | güçlendirir | sevindirir | korur = Herkes kendi adıyla çağrılmak ister.
? Empatinin ilk adımı nedir? | dinlemek | bağırmak | kaçmak | yargılamak = Dinlemeden karşımızdakinin duygusunu anlayamayız.
? Gözlüklü arkadaşla alay edilirse ne yaparsın? | yanlış olduğunu söyler, büyüğe bildiririm | katılırım | gülerim | susup izlerim = Susmak alayı sürdürür; arkadaşımızın yanında olmalıyız.
d Herkes saygıyı hak eder. | D
b Kendini başkasının yerine koymaya ___ denir. | empati
## ih2-zorbalik | Akran Zorbalığı ve Yardım İsteme
- Birini bilerek ve tekrar tekrar incitmeye, korkutmaya ya da dışlamaya zorbalık denir.
- Zorbalık sözle, vurarak, dışlayarak ya da internette olabilir.
- Zorbalığa uğrayan ya da gören bir yetişkine söylemelidir; bu ispiyonculuk değil, korumadır.
- "Dur, bunu istemiyorum!" demek ve güvenli yere gitmek işe yarar.
! Çocuk destek için 183 hattı ya da acil durumda 112 aranabilir.
? Hangisi zorbalıktır? | birini sürekli dışlamak | bir kez yanlışlıkla çarpmak | oyunda sıra beklemek | kitap ödünç istemek = Zorbalık, bilerek ve tekrar tekrar incitmektir.
? Zorbalık görünce ne yapılır? | bir yetişkine haber verilir | alkışlanır | videoya çekip paylaşılır | görmezden gelinir = Yetişkin, zorbalığı güvenle durdurabilir.
? İnternetten yapılan zorbalığa ne denir? | siber zorbalık | spor | haber | reklam = "Siber" internet ve bilgisayarla ilgili demektir.
? Sana kötü mesaj gelirse ne yaparsın? | cevap vermeden büyüğüme gösteririm | daha kötüsünü yazarım | saklarım korkarak | şifremi veririm = Mesajı silmemek gerekir, kanıt olur.
? Yetişkine söylemek nasıl bir davranıştır? | doğru ve koruyucu | ayıp | zorbalık | gereksiz = Bu ispiyonculuk değil, birini korumaktır.
? Zorbalığa uğramak kimin suçudur? | uğrayanın suçu değildir | uğrayanındır | sınıfındır | hiç olmaz = Sorumlu olan, zorbalığı yapan kişidir.
d Zorbalığı gizli tutmak en iyisidir. | Y
b Birini sürekli bilerek incitmeye ___ denir. | zorbalık
## ih2-ozel-hayat | Özel Hayat ve Güvenlik
- Günlüğümüz, mesajlarımız ve kişisel bilgilerimiz özeldir.
- Ad, adres, okul, telefon ve şifre tanımadıklarla paylaşılmaz.
- Bedenimiz bize aittir; rahatsız eden dokunuşa "hayır" denir ve güvenilen yetişkine söylenir.
- Başkasının eşyasına ve odasına izinsiz girilmez.
! Şifreni yalnızca annen baban bilsin.
? Hangisi paylaşılmamalıdır? | ev adresi | sevdiğin renk | okuduğun masal | hava durumu = Adresimizi bilen yabancı bize ulaşabilir.
? Tanımadığın biri fotoğraf isterse? | göndermem, büyüğüme söylerim | hemen yollarım | adresimi de veririm | gizlice görüşürüm = Gönderilen fotoğraf geri alınamaz.
? Arkadaşının çantasını açmak için ne gerekir? | izin | güç | hız | bahane = Çanta kişinin özel eşyasıdır.
? Güçlü şifre hangisidir? | uzun ve tahmin edilemez | 1234 | adın | doğum yılın = Adımız ya da doğum tarihimiz kolay tahmin edilir.
? Rahatsız olduğun bir durumu kime söylersin? | güvendiğim bir yetişkine | kimseye | yabancıya | internete = Anne, baba ve öğretmen bize yardım edebilir.
? İnternette tanışılan biri buluşmak isterse? | reddedip aileme söylerim | tek başıma giderim | gizlerim | para gönderirim = İnternetteki kişi söylediği kişi olmayabilir.
d Başkasının mesajlarını izinsiz okumak doğru değildir. | D
b Hesabımızı koruyan gizli sözcüğe ___ denir. | şifre/parola
## ih2-katilim | Karar Vermeye Katılmak
- Kendimizi ilgilendiren konularda görüş bildirmek hakkımızdır.
- Demokraside kararlar çoğunluğun oyuyla alınır; azınlığın hakları da korunur.
- Sınıf kurallarını birlikte belirlemek kurallara uymayı kolaylaştırır.
- Seçimde her oy eşit ve gizlidir.
! Fikrini söylerken "Bence..." diye başla ve gerekçeni açıkla.
? Demokraside karar nasıl alınır? | oylamayla | en güçlü seçer | kura atılmadan zorla | tek kişi emreder = Herkesin oyu eşit sayılır.
? Çocukların görüş bildirme hakkı var mıdır? | evet | hayır | yalnız bayramda | yalnız evde yok = Bu hak Çocuk Hakları Sözleşmesi'nde yer alır.
? Oylamada kaybeden ne yapar? | sonuca saygı gösterir | bozar | küser ve vurur | sandığı alır = Demokraside çoğunluğun kararı geçerlidir.
? Gizli oy neden önemlidir? | baskı olmadan seçmek için | sayımı zorlaştırmak için | süs için | gürültü için = Kimse kime oy verdiğimizi bilmez, zorlayamaz.
? Sınıf kurallarını kim belirlerse daha iyi uyulur? | birlikte belirlenirse | gizlice | yalnız bir öğrenci | kimse = Kendi koyduğumuz kuralı daha çok benimseriz.
? Fikir söylerken ne eklemek iyidir? | gerekçe | hakaret | bağırma | alay = Gerekçe, "çünkü" diyerek nedenini açıklamaktır.
d Azınlıkta kalanların hakları yok sayılır. | Y
b Halkın kendi kendini yönetmesine dayanan yönetime ___ denir. | demokrasi
## ih2-engel | Farklılıklar ve Erişilebilirlik
- Herkesin yeteneği ve ihtiyacı farklıdır; herkes eşit haklara sahiptir.
- Rampa, asansör, kabartma yazı ve sesli uyarılar engelli bireylerin hayatını kolaylaştırır.
- Sarı kılavuz yollar görme engelliler içindir; üzerine eşya konmaz.
- Yardım etmeden önce "Yardım ister misin?" diye sormak saygılıdır.
! 3 Aralık Dünya Engelliler Günü'dür.
? Kabartma yazı alfabesinin adı nedir? | Braille | Latin | Romen | Mors = Adını, onu geliştiren Louis Braille'den alır.
? Sarı kılavuz yol kimler içindir? | görme engelliler | bisikletliler | araçlar | kediler = Kabartmalar baston ve ayakla izlenir.
? Rampa en çok kimlere kolaylık sağlar? | tekerlekli sandalye kullananlara | pilotlara | yüzücülere | ressamlara = Bebek arabası itenler de rampadan yararlanır.
? Yardım etmeden önce ne yapmalı? | sormalı | hemen çekiştirmeli | izinsiz taşımalı | bakıp gülmeli = Belki yardıma ihtiyacı yoktur ya da başka türlü ister.
? İşitme engelliler hangi dili kullanabilir? | işaret dili | yalnız İngilizce | nota | şifre = Bu dilde eller, yüz ve beden kullanılır.
? Kılavuz yola park etmek nasıldır? | yanlıştır | doğrudur | zorunludur | serbesttir = Yolu izleyen görme engelli araca çarpabilir.
d Herkes eşit haklara sahiptir. | D
b Görme engellilerin dokunarak okuduğu yazı ___ alfabesidir. | Braille
## ih2-barinma | Temel İhtiyaçlar ve Haklar
- Beslenme, barınma, giyinme, sağlık ve eğitim temel ihtiyaçlardır.
- Devlet ve aile çocuğun temel ihtiyaçlarını karşılamakla sorumludur.
- Savaş, afet ve yoksulluk bu haklara ulaşmayı zorlaştırabilir.
- Dayanışma kampanyaları ihtiyaç sahiplerine destek olur.
! Temiz su her insanın hakkıdır.
? Ev, bizim hangi ihtiyacımızı karşılar? | barınma | eğlence | ulaşım | haberleşme = Barınma; beslenme ve giyinme gibi temel bir ihtiyaçtır.
? Çocuğun ihtiyaçlarından öncelikle kim sorumludur? | aile ve devlet | arkadaşı | komşunun çocuğu | kendisi tek başına = Aile yetersiz kalırsa devlet destek olur.
? Afette evini kaybedene ne gerekir? | barınak ve destek | ceza | alay | yarışma = Çadır, battaniye ve sıcak yemek ilk ihtiyaçlardır.
? Aşı ve muayene hangi hakla ilgilidir? | sağlık | oyun | oy verme | mülk satma = Aşı ve muayene hastalıktan korur.
? Okula gitmek hangi haktır? | eğitim | seyahat | ticaret | seçilme = Her çocuk okula gidebilmelidir.
? Dayanışma ne demektir? | birbirine destek olma | ayrılma | yarışma | yalnız kalma = Birlikte zorluklar daha kolay aşılır.
d Eğitim temel bir haktır. | D
b Yağmurdan soğuktan korunacak yer ihtiyacına ___ denir. | barınma
`),yeniKonu("trafik",`
# Güvenli Yolculuk
## tg2-isaret | Trafik İşaretlerini Tanıyalım
- Üçgen levhalar çoğunlukla tehlike uyarısıdır.
- Yuvarlak kırmızı çerçeveli levhalar yasak bildirir.
- Mavi yuvarlak levhalar uyulması gereken yönü ya da zorunluluğu gösterir.
- Sekizgen kırmızı levha "DUR" demektir.
! Okul geçidi levhasını gören sürücü yavaşlamalıdır.
? Kırmızı, sekizgen trafik levhası ne anlatır? | dur | park et | hızlan | okul var = Sekiz kenarlı tek levha "Dur" levhasıdır, uzaktan tanınır.
? Tehlike uyarı levhaları çoğunlukla nasıldır? | üçgen | sekizgen | beşgen | yıldız = Üçgen levha "dikkat et" der.
? Kırmızı çerçeveli yuvarlak levha ne bildirir? | yasak | müjde | park zorunluluğu yok | çocuk oyunu = Örnek: "Girilmez" ve "Park etmek yasaktır" levhaları.
? Okul geçidine yaklaşan sürücü ne yapmalı? | yavaşlamalı | hızlanmalı | korna çalıp geçmeli | şerit değiştirmeli = Çocuklar birden yola çıkabilir.
? Mavi yuvarlak levha ne gösterir? | zorunluluk | tehlike | yasak | reklam = Örnek: "Bisiklet yolu" ve "Sağa mecburi yön" levhaları.
? Trafik levhasına zarar vermek nasıldır? | yanlış ve tehlikeli | eğlenceli | serbest | gerekli = Levhayı göremeyen sürücü kaza yapabilir.
d Kırmızı ışıkta yayalar geçebilir. | Y
b Sekizgen kırmızı levhanın üzerinde ___ yazar. | DUR
## tg2-servis | Okul Servisinde Güvenlik
- Servis beklerken kaldırımda, yoldan uzakta durulur.
- Araç tam durmadan binilmez ve inilmez.
- Yolculukta emniyet kemeri takılır, ayağa kalkılmaz.
- İnince servisin önünden ya da arkasından hemen yola fırlanmaz.
! Sürücünün dikkatini dağıtacak gürültü yapma.
? Servise ne zaman binilir? | tam durunca | hareket hâlinde | yavaşlarken atlayarak | yolun ortasında = Hareket eden araca binmek düşmeye yol açar.
? Serviste ne takılır? | emniyet kemeri | kulaklık zorunlu | kask | eldiven = Servis kısa yol gitse de kemer takılır.
? Servis beklerken nerede durulur? | kaldırımda | yolda | otoparkın ortasında | aracın arkasında = Yola inersek geçen araçlar bize çarpabilir.
? Serviste hangisi yanlıştır? | ayakta dolaşmak | oturmak | kemer takmak | sessiz konuşmak = Ani frende ayakta duran kişi düşer.
? İnince karşıya nasıl geçilir? | servis gidip yol görününce, geçitten | hemen önünden koşarak | arkasından bakmadan | gözü kapalı = Servis dururken ne biz araçları ne sürücüler bizi görür.
? Camdan sarkmak nasıldır? | çok tehlikeli | serbest | gerekli | güvenli = Yanından geçen araç ya da direk çarpabilir.
d Araç durmadan inmek tehlikelidir. | D
b Serviste yerimize oturup emniyet ___ takarız. | kemeri
## tg2-gorunur | Gece ve Kötü Havada Görünür Olmak
- Gece ve sisli havada yayalar zor görülür.
- Açık renk ve yansıtıcı (reflektörlü) giysiler görünürlüğü artırır.
- Bisiklette ön ve arka ışık ile reflektör bulunmalıdır.
- Kaldırım yoksa yolun sol kenarından, gelen araçları görerek yürünür.
! Yağmurda araçların fren mesafesi uzar; daha dikkatli ol.
? Gece hangi giysi daha güvenlidir? | yansıtıcılı açık renk | siyah | koyu lacivert | kahverengi = Koyu giysi karanlıkta görünmez.
? Kaldırım yoksa hangi taraftan yürünür? | sol kenardan | yolun ortasından | sağdan araçlara sırt dönerek | refüjden = Böylece karşıdan gelen araçları görürüz.
? Yağışlı havada fren mesafesi nasıl olur? | uzar | kısalır | değişmez | sıfırlanır = Islak yolda lastik iyi tutunamaz, araç geç durur.
? Bisiklette gece ne gerekir? | ışık ve reflektör | ikinci zil yeter | süs bayrağı | müzik çalar = Önde beyaz, arkada kırmızı olmalıdır.
? Sisli havada sürücüler yayaları nasıl görür? | zor | çok kolay | daha yakın | hiç fark etmez = Bu havalarda parlak giysi giymek gerekir.
? Reflektör ne yapar? | ışığı yansıtır | ışık üretir pilsiz | ses çıkarır | ısıtır = Üzerine gelen far ışığını sürücüye geri gönderir.
d Koyu renk giysi gece daha iyi görülür. | Y
b Işığı geri yansıtan parçaya ___ denir. | reflektör/yansıtıcı
## tg2-kask | Bisiklet, Paten ve Kaykay
- Kask, dizlik ve dirseklik yaralanma riskini azaltır.
- Paten ve kaykay araç yolunda değil, parklarda ve güvenli alanlarda kullanılır.
- Bisiklet yolu varsa oradan gidilir.
- Dönmeden önce kolla işaret verilir; iki kişi aynı bisiklete binmez.
! Sürüşten önce frenleri ve lastikleri kontrol et.
? Başımızı ne korur? | kask | atkı | eldiven | çorap = Kask, başa gelen darbenin gücünü azaltır.
? Paten nerede kullanılır? | güvenli alanda | ana caddede | otoyolda | otoparkta araçlar arasında = Yolda araçlar olduğu için park ve paten alanı seçilir.
? Sola dönerken ne yapılır? | sol kolla işaret verilir | gözler kapatılır | zil susturulur | hızlanılır = İşaret, arkadan gelenlere nereye döneceğimizi bildirir.
? Sürüşten önce ne kontrol edilir? | fren ve lastik | rengi | markası | sepeti boyası = Fren tutmazsa duramayız, inik lastik dengeyi bozar.
? Bisiklette kulaklıkla müzik nasıldır? | tehlikelidir | zorunludur | güvenlidir | yararlıdır = Arkadan gelen aracın sesini duyamayız.
? Bisiklet yolu varsa ne yapılır? | oradan gidilir | kaldırımdan hızla | araç yolundan | ters yönden = Orada motorlu araç bulunmaz.
d Bir bisiklete iki kişinin binmesi güvenlidir. | Y
b Bisiklet sürerken başa ___ takılır. | kask
`),yeniKonu("sanat",`
# Atölye 2
## sn2-geleneksel | Geleneksel Sanatlarımız
- Ebru, su üzerine boyayla yapılan desenin kâğıda alınmasıdır.
- Hat güzel yazı, tezhip altınla süsleme sanatıdır.
- Çini, süslü seramik karodur; İznik ve Kütahya çinileriyle ünlüdür.
- Halı ve kilimlerdeki motiflerin anlamları vardır.
! Büyük bir leğende su ve boyayla basit bir ebru denemesi yapabilirsin.
? Su üstünde yapılan sanat hangisidir? | ebru | çini | hat | minyatür = Suya serpilen boyalar kâğıda geçirilir.
? Güzel yazı sanatına ne denir? | hat | tezhip | ebru | oyma = Hat sanatında harfler özel kalemle yazılır.
? Çinileriyle ünlü ilçe ve il hangisidir? | İznik ve Kütahya | Rize ve Artvin | Van ve Muş | Mersin ve Adana = İznik Bursa'nın ilçesidir, Kütahya ise ildir.
? Kitap süslemede kullanılan altınlı sanat nedir? | tezhip | heykel | tiyatro | fotoğraf = Tezhip yapan sanatçıya müzehhip denir.
? Küçük ve ayrıntılı kitap resmine ne denir? | minyatür | afiş | karikatür | kolaj = Minyatürde uzak ve yakın aynı büyüklükte çizilebilir.
? Kilimlerdeki desenlere ne denir? | motif | nota | ritim | perde = Her motifin bir anlamı vardır, örneğin bereket.
d Ebru su üzerinde yapılır. | D
b Güzel yazı yazma sanatına ___ sanatı denir. | hat
## sn2-calgi | Çalgıları Tanıyalım
- Telli çalgılar: bağlama, keman, gitar, kanun, ud.
- Üflemeli çalgılar: flüt, ney, zurna, klarnet, blok flüt.
- Vurmalı çalgılar: davul, def, darbuka, zil.
- Bağlama halk müziğimizin temel çalgılarındandır.
! Evdeki kaşık ve kutularla ritim tutabilirsin.
? Zurna ve kaval nasıl çalınır? | üfleyerek | vurarak | yayla | tele dokunarak = İkisi de üflemeli çalgıdır, ses hava üflenince çıkar.
? Davul, darbuka ve def hangi çalgı grubundandır? | vurmalı | üflemeli | telli | yaylı = Bu çalgılardan vurarak ses çıkarılır.
? Hangisi telli çalgıdır? | kanun | zurna | def | zil = Kanun, dizde ya da masada parmakla çalınır.
? Halk müziğinde en yaygın telli çalgı hangisidir? | bağlama | arp | trompet | piyano = Bağlamaya saz da denir.
? Keman ne ile çalınır? | yay | tokmak | üfleyerek | pedal = Yay tellere sürtülünce ses çıkar.
? Davul ne ile çalınır? | tokmak | yay | mızrap | nefes = Bir elde tokmak, ötekinde ince çubuk tutulur.
d Flüt telli bir çalgıdır. | Y
b Telli, üflemeli ve ___ olmak üzere çalgı türleri vardır. | vurmalı
## sn2-isinma | Spor Öncesi Isınma ve Adil Oyun
- Spora başlamadan hafif koşu ve esneme ile ısınmak sakatlanmayı önler.
- Spor sonrası soğuma hareketleri kasları rahatlatır.
- Adil oyun (fair play): kurallara uymak, rakibe ve hakeme saygı göstermektir.
- Uygun ayakkabı ve giysi giyilir; su içilir.
! Kazanmak kadar güzel oynamak da önemlidir.
? Isınma hareketleri en çok neyi önler? | sakatlanmayı | acıkmayı | terlemeyi | susamayı = Isınan kaslar esner, zorlanınca kolay incinmez.
? Fair play ne demektir? | adil ve saygılı oyun | hile | yalnız kazanmak | kavga = "Fair" adil, "play" oyun demektir.
? Maç bitince ne yapmak güzeldir? | rakibi tebrik etmek | yuhalamak | topu saklamak | küsmek = Rakip olmadan oyun da olmaz.
? Isınma neyi azaltır? | sakatlanma riskini | su ihtiyacını sıfırlar | takım sayısını | süreyi = Isınan kaslar kolay incinmez.
? Hakemin kararına nasıl davranılır? | saygı gösterilir | bağırılır | itilir | oyun bozulur = Hakem oyunun kurallara uygun oynanmasını sağlar.
? Yemekten hemen sonra ağır spor nasıldır? | uygun değildir | çok yararlıdır | zorunludur | ısınma yerine geçer = Mide dolu iken koşmak karın ağrısı yapabilir.
d Isınmadan spora başlamak daha güvenlidir. | Y
b Kurallara uyup rakibe saygılı olmaya ___ oyun denir. | adil/dürüst
`),yeniKonu("trafik",`
# İlk Yardım Bilgisi
## tg2-ilkyardim | Acil Durumda Ne Yaparım?
- Önce kendi güvenliğini sağla; yola ya da tehlikeye atılma.
- Hemen bir yetişkine haber ver ve 112'yi ara.
- Telefonda ne olduğunu, nerede olduğunu, kaç yaralı olduğunu sakin ve açık söyle; karşıdaki kapatmadan kapatma.
- Yaralıyı gerekmedikçe hareket ettirme.
! 112 şaka için aranmaz; hattı gereksiz meşgul etmek birinin hayatına mal olabilir.
? Acil çağrı numarası hangisidir? | 112 | 118 | 155 kitap | 444 = Ambulans, polis ve itfaiye bu numaradan çağrılır.
? Kaza görünce ilk ne yapılır? | güvenlik sağlanıp yardım çağrılır | yaralı hemen çekilir | fotoğraf paylaşılır | kaçılır = Önce kendimiz zarar görmemeliyiz.
? 112'ye ne söylenir? | olay, yer ve yaralı sayısı | yalnız adımız | fıkra | hiçbir şey = Bu bilgilerle doğru ekip hızla gelir.
? Yaralı neden gerekmedikçe oynatılmaz? | durumu kötüleşebilir | üşür | uyanır | yorulur = Omurga ya da kemik yarası kötüleşebilir.
? Telefonu ne zaman kapatırız? | görevli kapatın deyince | hemen | adres söylemeden | konuşma bitmeden = Görevlinin sormak istediği başka şey olabilir.
? Şaka için 112 aramak nasıldır? | çok yanlış | eğlenceli | serbest | yararlı = Hattı boşuna meşgul edersek gerçek bir hasta bekler.
d Acil durumda sakin konuşmak yardımın hızlanmasını sağlar. | D
b Acil yardım için ___ aranır. | 112
`),yeniKonu("sanat",`
# Tasarım
## sn2-renk | Sıcak, Soğuk ve Ara Renkler
- Ana renkler kırmızı, sarı ve mavidir.
- Ara renkler: kırmızı + sarı = turuncu, sarı + mavi = yeşil, kırmızı + mavi = mor.
- Kırmızı, turuncu, sarı sıcak; mavi, yeşil, mor soğuk renklerdir.
- Beyaz eklemek rengi açar, siyah eklemek koyulaştırır.
! İki ana rengi az az karıştırarak farklı tonlar elde etmeyi dene.
? Başka renkler karıştırılarak elde edilemeyen renk hangisidir? | sarı | yeşil | turuncu | mor = Kırmızı, sarı ve mavi ana renktir; ötekiler bunların karışımıdır.
? Mor elde etmek için hangi iki renk karıştırılır? | kırmızı ve mavi | sarı ve mavi | kırmızı ve sarı | yeşil ve sarı = Kırmızı ve mavi moru, sarı ve mavi yeşili verir.
? Kırmızı ile sarı ne verir? | turuncu | yeşil | mor | gri = Portakal bu renktedir.
? Deniz ve buz resminde en çok hangi tür renkler kullanılır? | soğuk renkler | sıcak renkler | yalnız sarı | yalnız kırmızı = Mavi ve tonları serinlik duygusu veren soğuk renklerdir.
? Rengi açmak için ne eklenir? | beyaz | siyah | kahverengi | lacivert = Siyah eklenince ise koyulaşır.
? Hangi renk grubu sıcak renklerden oluşur? | kırmızı, turuncu, sarı | mavi, mor, yeşil | mavi, yeşil, sarı | mor, mavi, kırmızı = Güneşi ve ateşi hatırlatan renkler sıcak renktir.
d Mor, kırmızı ve mavinin karışımıdır. | D
b Kırmızı, sarı ve maviye ___ renk denir. | ana
`),yeniKonu("din",`
# Güzel Davranışlar
## dn2-adab | Görgü Kuralları
- Selam vermek, teşekkür etmek ve özür dilemek güzel ahlakın parçasıdır.
- Sofrada başkalarını beklemek, ağız doluyken konuşmamak görgü kuralıdır.
- Bir yere girerken kapıyı çalıp izin isteriz.
- Büyüklere saygı, küçüklere sevgi göstermek gerekir.
! Güler yüz, en kolay yapılan iyiliklerdendir.
? Bir odaya girmeden önce ne yapılır? | kapı çalınır | kapı itilir | bağırılır | koşulur = İçerideki kişinin özel alanına saygı gösteririz.
? Hata yapınca ne deriz? | özür dilerim | bana ne | sensin | git = Özür dilemek kırgınlığı giderir.
? Sofrada hangisi doğrudur? | ağız doluyken konuşmamak | tabağa uzanmak | yemeği atmak | gürültü yapmak = Boğazımıza kaçabilir, hem de görgüye uymaz.
? Büyüklere nasıl davranılır? | saygıyla | alayla | umursamaz | kaba = Onların bilgisi ve emeği bizden çoktur.
? İyilik görünce ne deriz? | teşekkür ederim | yeter | neden | boş ver = Teşekkür eden kişi iyiliğin değerini bilir.
? Selamlaşma ne sağlar? | yakınlık ve sevgi | kavga | küslük | yalnızlık = Selam veren kişi "iyiliğini istiyorum" demiş olur.
d Özür dilemek güzel bir davranıştır. | D
b Bize yapılan iyiliğe ___ ederiz. | teşekkür
`),yeniKonu("insan",`
# Sorumlu Yurttaş
## ih2-cevre-hak | Temiz Çevre Hakkı
- Temiz hava, temiz su ve sağlıklı bir çevrede yaşamak herkesin hakkıdır.
- Bu hak bize çevreyi koruma sorumluluğu da verir.
- Parklar, okul, otobüs gibi ortak alanlar hepimizindir.
- Ortak eşyalara zarar vermek başkalarının hakkını çiğnemektir.
! Gelecekte yaşayacak çocukların da temiz bir dünyaya hakkı vardır.
? Temiz çevrede yaşamak nedir? | bir hak | bir ceza | bir oyun | bir yarış = Bu hak Anayasa'mızda da yer alır.
? Hangisi ortak alandır? | park | günlüğüm | diş fırçam | cüzdanım = Parkı herkes kullanır.
? Sıraya yazı yazmak neye zarar verir? | ortak eşyaya | havaya | bayrama | saate = Sırayı bizden sonra başka öğrenciler de kullanacak.
? Çevre hakkı hangi sorumluluğu getirir? | çevreyi korumak | çöp atmak | suyu kirletmek | ağaç kesmek = Her hak yanında bir sorumluluk getirir.
? Parkta çöpünü ne yaparsın? | çöp kutusuna atarım | bankın altına bırakırım | çimene atarım | havuza atarım = Böylece park herkes için temiz kalır.
? Gelecek kuşaklar için ne yapmalıyız? | kaynakları korumalıyız | hepsini tüketmeliyiz | kirletmeliyiz | önemsememeliyiz = Su, orman ve toprak onlara da gerekecek.
d Ortak eşyaları korumak hepimizin sorumluluğudur. | D
b Haklarımız olduğu gibi ___ larımız da vardır. | sorumluluk
`),ek(`
## tr-es-zit
- Örnek: "Yaşlı adam yavaş yürüyordu." cümlesinde "yaşlı" yerine "ihtiyar" diyebiliriz (eş anlam); "yavaş" sözcüğünün zıttı ise "hızlı"dır.
- Nasıl bulurum? Sözcüğün yerine aklına gelen sözcüğü cümleye koy. Anlam değişmiyorsa eş, tam tersine dönüyorsa zıt anlamlıdır.
## tr-es-sesli
- Örnek: "Kır çiçekleri topladık." cümlesinde "kır" doğa demektir; "Bardağı kırma." cümlesinde ise parçalamak anlamındadır.
- Nasıl anlarım? Sözcüğün geçtiği cümlenin tamamını oku; yanındaki sözcükler hangi anlamın kullanıldığını söyler.
## tr-gercek-mecaz
- Örnek: "Taş çok ağır." gerçek anlamdır. "Bu söz bana ağır geldi." cümlesinde ise "ağır" kırıcı demektir; mecazdır.
- Kendine sor: Bu söz gözümde gerçekten canlanıyor mu? Canlanmıyorsa ve başka bir şey anlatıyorsa mecazdır.
## tr-deyim
- Örnek: "Kulak kabartmak" dikkatle dinlemek; "Göz atmak" kısaca bakmak demektir. "Ağaç yaşken eğilir." atasözü ise eğitimin küçük yaşta verilmesi gerektiğini öğütler.
- Ayırt etme yolu: Sonunda öğüt ya da genel bir kural varsa atasözü, bir durumu anlatıyorsa deyimdir.
## tr-neden-sonuc
- Örnek: "Susadığım için su içtim." cümlesinde neden "susamak", sonuç "su içmek"tir.
- Nasıl bulurum? Cümleye "Neden?" diye sor; verdiğin cevap nedendir, geriye kalan sonuçtur.
## tr-gercek-hayal
- Örnek: "Kedi ağaca tırmandı." gerçek olabilir; "Kedi ağaca kitap okudu." hayal ürünüdür.
- Nesnel mi öznel mi? "Elma bir meyvedir." herkesçe doğrudur (nesnel). "Elma en lezzetli meyvedir." kişinin görüşüdür (öznel).
## tr-ana-fikir
- Örnek: Arıların çalışkanlığını anlatan bir yazıda konu "arılar", ana fikir "Çalışarak büyük işler başarılır." olabilir.
- Yol: Metni oku, "Ne anlatıyor?" (konu), sonra "Bana ne öğretmek istiyor?" (ana fikir) diye sor.
## tr-hikaye
- Örnek: "Dün akşam Mert, parkta kaybolan köpeğini düdük çalarak buldu." cümlesinde kim: Mert; ne zaman: dün akşam; nerede: parkta; nasıl: düdük çalarak.
- Hikâye okurken bu soruları kenara not alırsan özet çıkarmak kolaylaşır.
## tr-metin-turleri
- Tabloyu okurken önce başlığa, sonra satır ve sütun adlarına bak; ardından istenen bilginin kesiştiği kutuyu bul.
- Görsel okuma: Resimdeki kişilerin yüzü, yaptığı iş ve çevredeki eşyalar olayı anlamamızı sağlar.
## tr-hece-ek
- Örnek: "Gözlükçüler" sözcüğü göz (kök) + lük + çü + ler biçiminde ayrılır; göz-lük-çü-ler diye hecelenir.
- Hece sayısı ünlü sayısı kadardır: "kütüphane" sözcüğünde 4 ünlü, 4 hece vardır.
## tr-ad-sifat
- Örnek: "Küçük çocuk hızlıca koştu." cümlesinde "çocuk" ad, "küçük" ön ad, "koştu" eylemdir.
- Soru ipucu: "Kim, ne?" adı; "Nasıl, kaç, hangi?" ön adı; "Ne yaptı?" eylemi bulur.
## tr-buyuk-harf
- Örnek: "Ali, 23 Nisan 2026'da Ankara'ya gitti." cümlesinde kişi, ay ve şehir adları büyük yazılmıştır.
- Belirli bir tarih yoksa ay adı küçük yazılır: "Okullar eylül ayında açılır."
## tr-yazim
- Deneme yöntemi: "de"yi cümleden çıkar. Cümle bozulmuyorsa ayrı yazılır ("Ben de geldim."), bozuluyorsa bitişiktir ("Evde kaldım.").
- "ki" için aynı deneme: "Bendeki kalem" sözünde ek olduğu için bitişiktir.
## tr-noktalama
- Örnek: "Eyvah, anahtarım nerede?" cümlesinde ünlemden sonra virgül, sonunda soru işareti vardır.
- Yazdığın metni yüksek sesle oku: durduğun yerlere çoğu zaman virgül ya da nokta gerekir.
## tr-yazma
- Plan örneği: Giriş (tatilde nereye gittim), gelişme (neler yaptım, ne hissettim), sonuç (benim için ne ifade etti).
- Yazdıktan sonra yazım, noktalama ve anlam için bir kez daha oku; gereksiz tekrarları sil.
## tr-at-gercek
- Örnek: "Ayşe bahçede çiçek suladı." gerçek; "Ayşe'nin suladığı çiçek teşekkür etti." hayal ürünüdür.
- Hayal ürünü anlatımlar yazıyı eğlenceli yapar; bilgi veren yazılarda ise gerçekler yazılır.
## tr-at-baslik
- Örnek: Sokak hayvanlarını beslemeyi anlatan bir yazıya "Küçük Dostlarımız" başlığı uygundur.
- İyi başlık merak uyandırır ama metinde olmayan bir şey vaat etmez.
## tr-at-sirala
- Örnek: "Önce yumurtayı kırdım, sonra çırptım, en sonunda tavaya döktüm." cümlesi olayları sırayla verir.
- Karışık cümleleri sıralarken ilk olayı bul; ardından "Bundan sonra ne olabilir?" diye sor.
## tr-db-hece
- Örnek: "okul" o-kul, "türkçe" türk-çe, "kardeşlik" kar-deş-lik diye ayrılır.
- Satır sonunda tek harf bırakılmaz: "a-raba" diye değil, "ara-ba" diye bölmek daha doğrudur.
## tr-db-tur
- Örnek: "Kırmızı top yuvarlandı." cümlesinde "kırmızı" sıfat, "top" ad, "yuvarlandı" eylemdir.
- Sıfat tek başına kalırsa ad gibi de kullanılabilir: "Büyükler masaya oturdu."
## tr-oa-siir
- Örnek: "Bahçede açan güller / Şarkı söyler bülbüller" dizelerinde "güller - bülbüller" kafiyelidir.
- Şiirde duyguyu bulmak için en çok yinelenen sözcüklere dikkat et.
## tr-oa-ozet
- Yol: Her paragrafın en önemli cümlesini işaretle, sonra bu cümleleri kendi sözlerinle birleştir.
- Özet asıl metinden kısa olmalı; "bence" gibi yorumlar eklenmez.
- Örnek: On cümlelik bir masal, "kim, ne yaptı, sonunda ne oldu" sorularına cevap veren üç cümleyle özetlenebilir.
## tr-dd-neden
- Örnek: "Geç yattığından sabah uyanamadı." neden-sonuç; "Sabah uyanabilmek için erken yattı." amaç-sonuç cümlesidir.
- Ayırt etme: Neden olmuş bir durumdur; amaç henüz ulaşılmak istenen bir hedeftir.
## tr-dd-sozcuk
- Örnek: "kalem, kapı, kitap" sıralanırken ilk harfler aynı olduğundan ikinci harfe (a, a, i), sonra üçüncü harfe (l, p) bakılır.
- Sözlükte sözcüğü kök hâliyle ara: "kitaplarımız" için "kitap" maddesine bakılır.
## mat-okuma
- Örnek: 406 052 sayısı "dört yüz altı bin elli iki" diye okunur.
- Yazarken boş kalan basamaklara sıfır koymayı unutma: "on beş bin sekiz" = 15 008.
## mat-siralama
- Örnek: 4 372 en yakın onluğa 4 370, en yakın yüzlüğe 4 400 olarak yuvarlanır.
- İki sayıyı karşılaştırırken en soldaki basamaktan başla; ilk farklı rakam büyük olanı gösterir.
## mat-toplama
- Örnek: 2 748 + 1 365: birler 8+5=13 (3 yaz, 1 elde), onlar 4+6+1=11 (1 yaz, 1 elde), yüzler 7+3+1=11, binler 2+1+1=4. Sonuç 4 113.
- Sonucu yuvarlayarak kontrol et: 2 700 + 1 400 = 4 100.
## mat-cikarma
- Örnek: 5 002 - 1 475 = 3 527. Sıfırlardan onluk bozmak gerekirse soldaki ilk dolu basamağa kadar gidilir.
- Kontrol: 3 527 + 1 475 = 5 002 olduğu için işlem doğrudur.
## mat-carpma
- Örnek: 34 x 26 için önce 34 x 6 = 204, sonra 34 x 20 = 680 bulunur; toplam 884 eder.
- İkinci satır onlar basamağına ait olduğu için bir basamak sola kaydırılır.
## mat-bolme
- Örnek: 756 ÷ 4: 7'de 4 bir kez (kalan 3), 35'te 8 kez (kalan 3), 36'da 9 kez. Bölüm 189.
- Sağlama: 189 x 4 = 756.
## mat-problem
- Örnek: "Bir sınıfta 14 kız, 16 erkek var. 5'erli gruplar kurulursa kaç grup olur?" Önce 14+16=30, sonra 30÷5=6 grup.
- Cevabı yazdıktan sonra soruyu yeniden oku: İstenen gerçekten bu mu?
## mat-kesir
- Örnek: 7/4 bileşik kesirdir; 1 tam 3/4 diye de yazılır.
- Paydaları eşit kesirlerde payı büyük olan büyüktür; payları eşitse paydası küçük olan büyüktür.
## mat-kesir-islem
- Örnek: 2/7 + 3/7 = 5/7. Paydalar toplanmaz, çünkü parçanın büyüklüğü değişmez.
- Örnek: 35'in 2/5'i için 35 ÷ 5 = 7, 7 x 2 = 14.
## mat-zaman
- Örnek: 2 saat 35 dakika = 2 x 60 + 35 = 155 dakika.
- Süre hesaplarken önce tam saate tamamla: 08.45'ten 10.20'ye 15 dk + 1 saat + 20 dk = 1 saat 35 dk.
## mat-uzunluk
- Örnek: 3 m 7 cm = 307 cm; 4 250 m = 4 km 250 m.
- Ölçerken cetvelin sıfır çizgisini nesnenin ucuna getir.
## mat-cevre
- Örnek: Kenarları 7 m ve 4 m olan bahçeye tel çekmek için 2 x (7 + 4) = 22 m tel gerekir.
- Çevre bir uzunluktur; birimi cm ya da m'dir.
## mat-alan
- Örnek: Her sırasında 8 kare olan 5 sıralı şeklin alanı 8 x 5 = 40 birim karedir.
- Çevre şeklin kenarı, alan ise içinin kapladığı yerdir; ikisini karıştırma.
## mat-tartma
- Örnek: 2 kg 75 g = 2 075 g; 3 400 kg = 3 t 400 kg.
- Toplamadan önce bütün kütleleri aynı birime çevir.
## mat-sivi
- Örnek: 3 L 200 mL = 3 200 mL. 1 500 mL = 1 L 500 mL = 1,5 L'dir.
- Evdeki su şişelerinin üzerindeki ölçüleri okuyarak alıştırma yap.
## mat-sekil
- Örnek: Zar küpe, ayakkabı kutusu dikdörtgenler prizmasına, pil silindire benzer.
- Yüz düz ya da eğri yüzeydir; ayrıt iki yüzün birleştiği çizgi, köşe ayrıtların buluştuğu noktadır.
## mat-aci
- Örnek: Saat 3'te akrep ve yelkovan dik açı, saat 1'de dar açı, saat 5'te geniş açı oluşturur.
- Açının büyüklüğü kolların uzunluğuna değil, aralarındaki açıklığa bağlıdır.
## mat-simetri
- Örnek: Kelebeğin kanatları, A ve M harfleri simetriktir; F ve G harflerinin simetri doğrusu yoktur.
- Kâğıdı ikiye katlayıp kesince açılan şekil simetrik olur; deneyerek gör.
## mat-veri
- Adımlar: Soru sor, veriyi çetele ile topla, sıklık tablosu yap, sütun grafiğine aktar, yorumla.
- Sütunların aralıkları eşit, ölçek çizgileri eşit artışlı olmalıdır.
## mt-at-adim
- Örnek: "12 cevizim var, 5'ini verdim, 8 tane daha aldım." Plan: 12 - 5 = 7, 7 + 8 = 15.
- Takıldığında sayıları küçültüp problemi yeniden düşün; aynı yolu büyük sayılara uygula.
## mt-at-oruntu
- Örnek: 7, 13, 19, 25 örüntüsünde fark hep 6'dır; sıradaki sayı 31'dir.
- Fark sabit değilse çarpmayı dene: 3, 6, 12, 24 her adımda 2 ile çarpılıyor.
## mt-gh-para
- Örnek: 27 lira 50 kuruşluk alışverişte 50 lira verirsen 22 lira 50 kuruş üstü alırsın.
- İki tane 50 kuruş 1 lira eder.
## mt-gh-takvim
- Örnek: 3 hafta 2 gün = 3 x 7 + 2 = 23 gün.
- 12 Mart'tan 12 Nisan'a 31 gün vardır, çünkü mart 31 çeker.
## mt-zu-zihin
- Örnek: 47 + 25 = 47 + 20 + 5 = 72.
- Örnek: 16 x 5 = 16 x 10 ÷ 2 = 80. 9 x 7 = 70 - 7 = 63.
## mt-zu-mantik
- Örnek: "Bir sayının 3 fazlasının 2 katı 20" ise geriye gideriz: 20 ÷ 2 = 10, 10 - 3 = 7.
- Olasılıkları tabloya yazıp uymayanların üstünü çizmek çözümü hızlandırır.
## mt-ab-carpim
- İpucu: 9'ların sonucunda rakamlar toplamı 9'dur (9 x 6 = 54, 5 + 4 = 9).
- 6 x 8'i unuttuysan 5 x 8 = 40'a bir 8 daha ekle: 48.
- Her gün iki satır tekrar edersen tabloyu kısa sürede ezberlersin.
## mt-ab-toplama
- Toplamada 10'u geçen basamakta eldeyi sol basamağa yaz; çıkarmada gerekince onluk boz.
- Sonucu tahminle karşılaştır, sonra ters işlemle sağlamasını yap.
- Örnek: 634 - 258 = 376; kontrol: 376 + 258 = 634.
## mt-ab-bolme
- Bölme, eşit paylaştırma ya da eşit gruplar oluşturmadır: 42 ÷ 6 = 7, çünkü 7 x 6 = 42.
- Kalan bölenden küçük değilse bölümü artır.
- 10'a bölerken sondaki bir sıfır silinir: 350 ÷ 10 = 35.
## mt-ab-cevre
- Örnek: 6 cm'ye 9 cm dikdörtgende çevre 30 cm, alan 54 birim karedir.
- Çevresi aynı olan şekillerin alanları farklı olabilir.
- Kare için çevreyi 4'e bölersen bir kenarı bulursun.
`),ek(`
## fen-kayac
- Örnek: Mermer yapılarda, granit kaldırımlarda, kömür yakıtta kullanılır. Ülkemiz bor madeni bakımından çok zengindir.
- Fosiller geçmişte hangi canlıların yaşadığını gösteren doğal belgelerdir; fosil bulan yetkililere haber vermelidir.
## fen-dunya
- Deney: Karanlık odada bir topa fener tut ve topu çevir; aydınlık yüz gündüzü, karanlık yüz geceyi gösterir.
- Kısaca: Dönme 1 günde olur ve gece-gündüzü yapar; dolanma 1 yılda olur ve mevsimlerle ilgilidir.
## fen-besin
- Örnek kahvaltı: yumurta (protein), ekmek (karbonhidrat), zeytin (yağ), domates (vitamin), bir bardak su.
- Enerji veren, yapıcı ve düzenleyici besinler her gün birlikte alınmalıdır.
## fen-beslenme
- Güne kahvaltıyla başlamak derste dikkatini toplamana yardım eder.
- Alışverişte paketin son tüketim tarihine, ezik ve şiş olup olmadığına bak.
## fen-kuvvet
- Örnek: Kapıyı açarken iter ya da çekeriz; topa vurunca yönü ve hızı değişir; hamuru sıkınca şekli değişir.
- Daha büyük kuvvet uygulanan hafif cisim daha çok hızlanır.
## fen-miknatis
- Deney: Masaya ataç, silgi, madeni para ve çivi koy; mıknatısın hangilerini çektiğini tabloya yaz.
- Her metal çekilmez: alüminyum ve bakır mıknatısa yapışmaz.
## fen-madde-ozellik
- Örnek: Cam sert ve kırılgan, lastik esnek, pamuk yumuşaktır; bu yüzden her eşya uygun maddeden yapılır.
- Tanımadığın maddeleri koklama ve tatma; tehlikeli olabilir.
## fen-kutle
- Örnek: Dereceli kaptaki su 200 mL iken taş atılınca 250 mL olursa taşın hacmi 50 mL'dir.
- Kütle terazide, sıvı hacmi dereceli kapta ölçülür.
## fen-hal
- Örnek: Dondurucudaki su buz olur, güneşteki buz erir, kaynayan çaydanlıktan buhar çıkar.
- Gazlar bulundukları kabın her yerine yayılır; sıvılar kabın şeklini alır, katılar şeklini korur.
## fen-karisim
- Örnek: Ayran, salata ve toprak karışımdır; saf su ve demir saf maddedir.
- Karışımı ayırmadan önce maddelerin farkını bul: boyut mu, mıknatıslanma mı, çözünme mi?
## fen-isik
- Örnek: Sokak lambasının ışığı yalnız yere yönelirse hem enerji azalır hem yıldızlar daha iyi görünür.
- Ders çalışırken ışık yazı yazdığın elin karşı tarafından gelmelidir.
## fen-ses
- Örnek: Ağaçlar, çift cam ve perdeler sesi azaltır; bu yüzden yol kenarlarına ses perdesi yapılır.
- Sessizce konuşmak ve cihazların sesini kısmak komşu hakkına da saygıdır.
## fen-cevre
- Örnek: Açık bırakılan musluk dakikada birkaç litre suyu boşa akıtır.
- Alışverişe bez çanta götürmek "azalt ve yeniden kullan" adımlarına örnektir.
## fen-elektrik
- Deney: Pil, ampul, iki kablo ve anahtarla devre kur; anahtarı açıp kapatarak ışığın değişimini gözle.
- Güvenlik: Bu deney yalnız pille yapılır; prizle asla deney yapılmaz.
## fn-at-bilim
- Örnek soru: "Buz güneşte mi gölgede mi daha çabuk erir?" Tahmin et, iki eş buzu koy, süreyi ölç, yaz.
- Ölçümü birkaç kez yapmak sonucun güvenilirliğini artırır.
## fn-at-geridon
- Mavi kutu kâğıt, yeşil kutu cam, sarı kutu plastik, gri kutu metal için kullanılır.
- Geri dönüşen kâğıt daha az ağaç kesilmesini sağlar.
## fn-mk-uzay
- Ay, Dünya çevresinde yaklaşık bir ayda dolanır; bu sırada farklı biçimlerde görünür (evreler).
- Güneş Dünya'dan çok büyüktür; uzak olduğu için küçük görünür.
## fn-mk-bitki
- Omurgalılar: kedi (memeli), serçe (kuş), hamsi (balık), kurbağa (iki yaşamlı), kertenkele (sürüngen).
- Bitkinin kökü suyu alır, gövdesi taşır, yaprağı besin yapar, çiçeği üremeyi sağlar.
## fn-sd-duyu
- Örnek: Limonu gözle görür, burunla koklar, dille ekşiliğini tadar, derimizle pürüzünü hissederiz.
- Koruma: Yakından ekrana bakma, kulağa cisim sokma, güneşe doğrudan bakma.
- Dil ile burun birlikte çalışır; nezle olunca tat almak zorlaşır.
## fn-sd-vucut
- Kafatası beyni, göğüs kafesi kalp ve akciğerleri korur.
- Sırt çantasını iki omzunda taşımak ve dik oturmak iskelet sağlığını korur.
- Düzenli hareket kasları ve kemikleri güçlendirir.
## fn-bk-su
- Sıra: buharlaşma (su buhar olur), yoğuşma (bulut oluşur), yağış (yağmur, kar), toplanma (deniz, göl, yer altı).
- Deney: Sıcak su dolu kabın üstüne soğuk kapak koy; kapakta damlalar "yağmur" gibi birikir.
- Dünyadaki su bu döngüyle sürekli yenilenir ama temiz tatlı su sınırlıdır.
## fn-bk-enerji
- Örnek: Rüzgâr türbini rüzgârdan, baraj akarsudan, güneş paneli güneşten elektrik üretir.
- Fosil yakıtlar oluşması milyonlarca yıl sürdüğü için tükenir sayılır.
- Yenilenebilir kaynaklar havayı daha az kirletir.
## fn-bk-canli
- Kurbağa: yumurta, iribaş, küçük kurbağa, ergin. Tavuk: yumurta, civciv, piliç, tavuk.
- Bitki: tohum, çimlenme, fide, yetişkin bitki, çiçek, meyve ve yeniden tohum.
- Bazı canlılar büyürken biçim değiştirir; buna başkalaşım denir.
## sos-kimlik
- Kronoloji örneği: 2016 doğdum, 2019 yürümeyi çoktan öğrenmiştim, 2022 okula başladım.
- Kimlik kaybolursa hemen aile ile birlikte nüfus müdürlüğüne başvurulur.
## sos-farklilik
- Örnek: Biri resimde, biri koşuda, biri hesapta iyi olabilir; grup işinde herkes güçlü yanıyla katkı sağlar.
- Yeni bir etkinlik denemek gizli yeteneğini keşfetmeni sağlar.
## sos-kultur
- Sözlü tarih için soru örneği: "Sen çocukken okula nasıl giderdin?" Cevabı tarihle birlikte not et.
- Soy ağacı çizerek ailedeki kuşakları görebilirsin.
## sos-milli-mucadele
- Kahramanlardan bazıları: Şahin Bey (Antep), Sütçü İmam (Maraş), Nene Hatun (Erzurum, 93 Harbi), Şerife Bacı (Kastamonu).
- Sıra: işgal, Samsun'a çıkış, kongreler, TBMM'nin açılışı, savaşlar, zafer, Cumhuriyet.
## sos-yon
- Kroki çizerken önce yön okunu koy, sonra yolları ve belirgin yerleri sembolle göster.
- Örnek tarif: "Okuldan çık, doğuya yürü, caminin yanından kuzeye dön."
## sos-cevre
- Doğal unsur: dağ, orman, nehir. Beşerî (insan yapımı) unsur: köprü, baraj, yol, ev.
- İnsan doğayı değiştirirken dengeyi korumaya dikkat etmelidir.
## sos-afet
- Sel sırasında dere yatağından uzaklaş, yüksek yere çık; yıldırımda ağaç altında durma.
- Aile afet planında buluşma yeri ve şehir dışındaki bir yakının telefonu bulunmalıdır.
## sos-teknoloji
- Örnek: Çamaşır makinesi, eskiden elle yapılan işi kısaltmıştır; telefon mektubun günlerce süren yolunu saniyeye indirmiştir.
- Ekran kullanımında süre sınırı koy ve ara ver.
## sos-ekonomi
- Örnek: Haftalık 100 lira harçlığın 60'ı yiyecek, 20'si kırtasiye, 20'si birikim olabilir.
- Üretim, dağıtım ve tüketim zinciri: çiftçi yetiştirir, kamyon taşır, biz satın alır ve kullanırız.
## sos-meslek
- Örnek: Kıyı illerinde balıkçılık ve turizm, ovalarda tarım, dağlık yerlerde hayvancılık ve ormancılık gelişir.
- Her meslek saygıyı hak eder; ilgi ve yeteneğin meslek seçimine yol gösterir.
## sos-vatandas
- Örnek: Sınıfta söz hakkı bir haktır; sırayı beklemek sorumluluktur.
- Bağımsızlık, bir milletin kendi kararlarını kendisinin vermesidir.
## sos-dunya
- Harita çalışması: Atlasta Türkiye'yi bul, sınır komşularını saat yönünde söyle.
- Komşu ülkelerle ticaret, turizm ve kültür alışverişi yapılır.
## sb-at-butce
- Örnek: 500 lira ile önce okul ihtiyacı alınır, kalanla istek için plan yapılır.
- Yazılı bütçe tutmak paranın nereye gittiğini gösterir.
## sb-at-teknoloji
- Yararlı kullanım: ders araştırmak, uzaktaki yakınla görüşmek. Zararlı: uykusuz kalana kadar oyun.
- İnternette gördüğün bilgiyi ikinci bir kaynaktan kontrol et.
## sb-ut-bolge
- Yedi bölge: Marmara, Ege, Akdeniz, Karadeniz, İç Anadolu, Doğu Anadolu, Güneydoğu Anadolu.
- Örnek: Doğu Anadolu yüksek ve soğuk, Güneydoğu yazları çok sıcaktır.
## sb-ut-bayram
- Bayram hazırlığında bayrak asılır, şiirler okunur, törenlerde saygı duruşunda bulunulur.
- Her bayramın arkasında bir dönüm noktası vardır; tarihini ve nedenini birlikte öğren.
## sb-gb-ataturk
- Harf, kıyafet ve eğitim alanlarında yenilikler yaptı; 1928'de yeni Türk harfleri kabul edildi.
- 10 Kasım 1938'de İstanbul'da, Dolmabahçe Sarayı'nda hayatını kaybetti; Anıtkabir Ankara'dadır.
- "Yurtta sulh, cihanda sulh" sözü barışa verdiği önemi anlatır.
## sb-cg-iklim
- Örnek: Antalya'da muz yetişebilmesi ılık kışlarla, Rize'de çay yetişmesi bol yağışla ilgilidir.
- Erzurum'da kış uzun sürdüğü için evler kalın yapılır ve sıkı giyinilir.
## sb-cg-bitki
- Maki: kısa boylu, yapraklarını dökmeyen çalılar. Bozkır: ilkbaharda yeşerip yazın sararan otlar.
- Bitki örtüsü iklimin aynası gibidir; yağış arttıkça orman artar.
## sb-cg-komsu
- Denizden komşuluklar da vardır; Karadeniz kıyısındaki ülkelerle deniz yoluyla ticaret yapılır.
- Ezber yolu: batıdan başlayıp saat yönünde say: Yunanistan, Bulgaristan, Gürcistan, Ermenistan, Nahçıvan, İran, Irak, Suriye.
## sb-cg-kita
- Ülkemizin büyük bölümü Asya'da, küçük bölümü (Trakya) Avrupa'dadır.
- En büyük kıta Asya, en büyük okyanus Büyük Okyanus'tur.
- Antarktika buzlarla kaplı güney kıtasıdır.
## sb-ab-il
- Trafik plaka numaraları illere aittir: 06 Ankara, 34 İstanbul, 42 Konya.
- Haritada kendi ilini bul; hangi bölgede olduğunu ve komşu illerini söyle.
- Yüz ölçümü en büyük il Konya, nüfusu en kalabalık il İstanbul'dur.
## ing-rules
- Örnek konuşma: "May I come in?" — "Yes, you can. Sit down, please."
- Kalıbı ezberlerken hareketini de yap: "Stand up" deyince ayağa kalk.
## ing-nation
- Örnek: "I'm Ali. I'm from Türkiye. I'm Turkish." "This is Maria. She is from Spain. She is Spanish."
- "from" sözcüğünden sonra ülke, "I'm" sözcüğünden sonra millet adı gelir.
## ing-can
- Örnek: "I can draw but I can't sing." (Çizebilirim ama şarkı söyleyemem.)
- "He can cans" denmez; "can" hiç ek almaz.
## ing-free
- Örnek: "What do you like doing?" — "I like riding my bike. I don't like watching TV."
- "like" sözcüğünden sonra etkinlik "-ing" alır: swim - swimming.
## ing-day
- Örnek paragraf: "I wake up at seven. I have breakfast. I go to school at eight."
- "at" saat için, "in" günün bölümü için kullanılır (ama "at night").
## ing-science
- Örnek: "The book is under the chair. The cat is next to the bag."
- Bir eşyayı farklı yerlere koyup İngilizce anlatarak alıştırma yap.
## ing-jobs
- Örnek: "What do you want to be?" — "I want to be a vet."
- Ünsüz sesle "a pilot", ünlü sesle "an artist" deriz.
## ing-clothes
- Örnek: "It's cold. Put on your sweater. It's hot. Take off your jacket."
- "wear" giyiyor olmak, "put on" giymek, "take off" çıkarmaktır.
## ing-friends
- Örnek: "My friend is short. He has got green eyes and curly hair."
- Kişiyi tanıtırken nazik sözcükler seç; görünüşle alay edilmez.
## ing-food
- Örnek: "Would you like some soup?" — "Yes, please." / "No, thank you."
- Sayılabilenlerde "an egg, two eggs"; sayılamayanlarda "some water, some bread" denir.
## en-at-hava
- Örnek: "What's the weather like in winter?" — "It's cold and snowy."
- Penceren dışarı bakıp her gün havayı İngilizce söyle.
## en-at-gunluk
- Örnek: "He gets up at seven and goes to school."
- "I" ve "you" ile eyleme "-s" gelmez: "I get up."
## en-ar-yer
- Örnek: "Where can I buy bread?" — "At the bakery. It's opposite the park."
- Mahallendeki beş yeri İngilizce adlandır.
## en-ar-can
- Örnek: "Can I open the window?" — "Yes, you can."
- "can't" (yapamam) söylenirken sondaki sese dikkat et.
## en-mw-aile
- "This is my family. My mother is a nurse. My brother is six."
- Geniş aile: grandmother (nine), grandfather (dede), uncle (amca/dayı), aunt (teyze/hala).
- "my" benim, "his" onun (erkek), "her" onun (kız) demektir.
## en-mw-hayvan
- Örnek: "An elephant is big. A mouse is small. A monkey can climb."
- bird uçar (fly), fish yüzer (swim), rabbit zıplar (jump).
- Evcil hayvanını "I have got a ..." kalıbıyla tanıt.
## din-ifade
- Örnek: Yeni bir işe başlarken besmele, yemekten sonra "Elhamdülillah", söz verirken "İnşallah" denir.
- Selam alan "Aleyküm selam" diye karşılık verir.
## din-islam
- Güzel ahlakın örnekleri: doğru söylemek, emaneti korumak, büyüğe saygı, küçüğe sevgi.
- İbadet insanı iyiliğe yöneltir; iyi davranış da ibadetin güzel meyvesidir.
## din-kuran
- Kur'an'ın ilk suresi Fâtiha'dır; inen ilk ayetler "Oku!" emriyle başlar.
- Kur'an okunurken saygıyla dinlenir.
## din-ahlak
- Örnek: Bulduğun bir eşyayı sahibine ulaştırmaya çalışmak dürüstlüktür.
- Kötü söz yerine susmayı ya da güzel söylemeyi seçmek güzel ahlaktır.
## din-peygamber
- Çocukken dedesi Abdülmuttalib, sonra amcası Ebu Talib onu korudu.
- Gençliğinde dürüstlüğüyle tanındı; çocuklara ve hayvanlara merhametliydi.
## din-temizlik
- Elleri yemekten önce ve sonra yıkamak, dişleri fırçalamak günlük temizliktendir.
- Abdest alırken suyu israf etmemek de önemlidir.
## dk-at-nezaket
- Örnek: "Kolay gelsin", "Geçmiş olsun", "Afiyet olsun" gönül alan sözlerdir.
- Sözü söylerken ses tonu ve güler yüz de önemlidir.
## dk-at-paylas
- Örnek: Beslenmesini unutan arkadaşla yemeğini paylaşmak.
- Gizlice ve incitmeden yapılan yardım daha değerlidir.
- Bildiğini anlatmak da paylaşmadır.
## dk-gd-emanet
- Örnek: Arkadaşından aldığın kitabı yıpratmadan ve zamanında geri ver.
- Sınıf eşyası, park ve doğa da bize emanettir.
- Hata yaptığında doğruyu söylemek güveni korur.
## ih-insan
- Örnek: Hiç kimse boyu, rengi, dili ya da parası yüzünden daha az değerli değildir.
- Kendine değer vermek de insan olmanın bir parçasıdır.
## ih-hak
- Örnek: Müzik dinlemek özgürlüğündür; gece yüksek sesle dinlemek komşunun dinlenme hakkını çiğner.
- Hakkın çiğnendiğinde güvendiğin bir yetişkine başvurabilirsin.
## ih-adalet
- Örnek: Boyu kısa olana basamak vermek herkesin görebilmesini sağlar; bu adaletli davranıştır.
- Oyunda kurallar herkese aynı uygulanmalıdır.
## ih-uzlasi
- Örnek cümle: "Topu alınca üzüldüm. Sırayla oynayalım mı?"
- "Sen hep..." yerine "Ben ... hissettim" diye konuşmak kavgayı önler.
## ih-kural
- Örnek: Trafik ışığı, sınıfta parmak kaldırmak, kütüphanede sessiz olmak kuraldır.
- Kural herkes içinse adildir ve gerekçesi açıklanabilmelidir.
## ih-birlik
- Örnek: Çöpü yere atmamak, sırayı beklemek ve komşuya selam vermek yurttaşlık davranışıdır.
- Farklı düşünen insanlar da aynı ülkede barış içinde yaşayabilir.
## tf-yaya
- Kural: Dur, bak (sol, sağ, sol), dinle, güvenliyse yürüyerek geç; koşma.
- Park etmiş araçların arasından yola çıkma; sürücü seni göremez.
## tf-yolcu
- Örnek: Kısa mesafede bile kemer takılır; ani frende koruyan kemerdir.
- Bisiklette kask tak, zil ve fren çalışıyor mu kontrol et.
## tf-ilkyardim
- 112'yi ararken adresi en yakın belirgin yerle tarif et.
- İlk yardımı eğitim almış kişiler uygular; bilmiyorsan yaralıya dokunma, yardım çağır.
## tf-cevre
- Bir otobüs onlarca otomobilin yerini tutar; trafik ve kirlilik azalır.
- Yaşlıya yer vermek ve sırayla binmek trafikte nezakettir.
## sn-gorsel
- Müzede eserlere dokunulmaz, flaş kullanılmaz, sessiz gezilir.
- Aynı manzarayı bir kez sıcak, bir kez soğuk renklerle boya; duygu farkını gör.
## sn-muzik
- İstiklâl Marşı'nın şairi Mehmet Âkif Ersoy, bestecisi Osman Zeki Üngör'dür; marş ayakta ve saygıyla dinlenir.
- Alkışla 1-2-3-4 sayarak ritim tut; her dörtlünün ilkini güçlü vur.
## sn-beden
- Günlük öneri: yürü, ip atla, bisiklete bin; uzun oturunca ara verip esne.
- Düzenli uyku ve su, hareket kadar önemlidir.
`);for(const u of new Set(Object.values(KONU))){const p=[];for(const v of u.a){const E=new Set((v.toLocaleLowerCase("tr").match(/[\p{L}\p{N}]+/gu)||[]).map(A=>A.slice(0,5))),M=v.startsWith("Örnek")||v.includes("[[")||E.size<3?-1:p.findIndex(([A,_])=>!A.startsWith("Örnek")&&!A.includes("[[")&&[...E].filter(o=>_.has(o)).length/Math.min(E.size,_.size)>=.75);M<0?p.push([v,E]):v.length>p[M][0].length&&(p[M]=[v,E])}u.a=p.map(v=>v[0])}ek(`
## tr-at-gercek
? Hangi cümle gerçek olabilir? | Kaptan gemiyi limana yanaştırdı. | Gemi uçarak dağı aştı. | Dalgalar şarkı söyledi. | Martı kaptana masal anlattı. = Gemilerin limana yanaşması her gün yaşanır.
? "Ay'a Yolculuk" kitabını kim yazmıştır? | Jules Verne | Ömer Seyfettin | La Fontaine | Mimar Sinan = Fransız yazar, kitabını Ay'a gidilmeden çok önce yazdı.
## tr-at-baslik
? Başlığın sonuna hangisi konmaz? | nokta | soru işareti | ünlem işareti | hiçbiri konur = Başlık bir ad gibidir, sonuna nokta konmaz.
? Ana fikir nasıl söylenir? | tam bir cümleyle | tek harfle | yalnız bir sayıyla | resimle = Ana fikir bir yargı bildirir, bu yüzden cümle olur.
## tr-at-sirala
? "Önce ellerimi yıkadım, ardından sofraya oturdum." cümlesinde hangi iş sonra yapılmıştır? | sofraya oturmak | elleri yıkamak | yemek pişirmek | uyumak = "Ardından" sözü sonra yapılan işi gösterir.
? Hangisi sıralamada en sona gelir? | tabağa koymak | malzemeyi almak | hamuru karıştırmak | tavada pişirmek = Yemek piştikten sonra tabağa alınır.
## tr-db-hece
? "Araba" sözcüğü satır sonunda nasıl bölünür? | ara-ba | a-raba | arab-a | ar-aba = Satır sonunda ya da başında tek harf bırakılmaz.
? Hangi harf Türkçe bir sözcüğün başında bulunmaz? | ğ | z | v | ş = "Ğ" ile başlayan Türkçe sözcük yoktur.
## tr-db-tur
? "Geleceğiz" eylemi hangi zamanı anlatır? | geleceği | geçmişi | şimdiyi | dünü = "-ecek" eki işin daha sonra yapılacağını bildirir.
? "İki fidan dikti." cümlesinde ön ad hangisidir? | iki | fidan | dikti | yoktur = "Kaç fidan?" sorusunun cevabıdır.
## tr-oa-siir
? İstiklal Marşı kaç kıtadır? | on | iki | dört | yirmi = Törenlerde ilk iki kıtası söylenir.
? Şiirde aynen tekrarlanan dizeye ne denir? | nakarat | kıta | başlık | uyak = Şarkıların tekrarlanan bölümüne de nakarat denir.
## tr-oa-ozet
? Özetten hangisi çıkarılır? | gereksiz ayrıntılar | ana karakter | önemli olay | sonuç = Özette yalnız önemli bilgiler kalır.
? Özet kimin sözleriyle yazılır? | kendi sözlerimizle | yazarın cümleleriyle | reklam diliyle | yalnız başlıkla = Metinden cümle kopyalamak özet değildir.
## tr-dd-neden
? "Bence erken yatmalısın." cümlesi ne bildirir? | öneri | pişmanlık | soru | neden = Konuşan kişi bir davranışı öğütlüyor.
? Hangi sözcük tahmin bildirir? | galiba | çünkü | bu yüzden | kesinlikle = "Galiba" söylenenden emin olmadığımızı gösterir.
## tr-dd-sozcuk
? "Koşuyordu" sözcüğü sözlükte nasıl aranır? | koşmak | koşuyor | koşucu | koşular = Eylemler sözlükte "-mak, -mek" ekiyle yer alır.
? Sözlük sırasında "çanta, cam, dal, çiçek" sözcüklerinden ilki hangisidir? | cam | çanta | çiçek | dal = Alfabede c, ç'den ve d'den önce gelir.
## tr2-kok
? Hangisi "bil" kökünden türemiştir? | bilim | bilye | bilek | bilezik = Bilim, bilmekle ilgilidir; ötekilerin anlam bağı yoktur.
? Türkçede ekler sözcüğün neresine gelir? | sonuna | başına | ortasına | üstüne = Türkçe sondan eklemeli bir dildir.
## tr2-esanlam2
? Genelden özele sıralama hangisidir? | canlı, hayvan, köpek | köpek, canlı, hayvan | hayvan, köpek, canlı | köpek, hayvan, canlı = En geniş kavram başta, en dar kavram sonda olur.
? "Cesur" sözcüğünün zıt anlamlısı hangisidir? | korkak | yiğit | güçlü | akıllı = "Yiğit" ise cesur ile aynı anlamdadır.
## tr2-terim
? "Yoğuşma" hangi alanın terimidir? | fen | müzik | spor | tiyatro = Yoğuşma, buharın sıvıya dönüşmesidir.
? "Ofsayt" hangi alanda kullanılır? | futbol | matematik | resim | coğrafya = Futbolda bir oyun kuralının adıdır.
## tr2-somut
? Güvercin çoğunlukla neyi simgeler? | barışı | öfkeyi | zenginliği | hızı = Barış soyuttur, bir varlıkla simgelenir.
? Hangi sözcük somuttur? | sıcaklık | cesaret | umut | merak = Sıcaklığı tenimizle hissederiz.
## tr2-soru-cumle
? "Param yok." cümlesi nasıl bir cümledir? | olumsuz | olumlu | soru | ünlem = "Yok" sözcüğü cümleye olumsuz anlam katar.
? Hangisi soru sözcüğüdür? | niçin | çünkü | fakat | belki = "Niçin" neden sorar, cevabı "çünkü" ile başlar.
## tr2-kosul
? "Resim yapmak üzere boya aldı." cümlesinde ne vardır? | amaç | koşul | neden-sonuç | karşılaştırma = Boya bir hedef için alınmıştır.
? "Yağmur dinerse pikniğe gideriz." cümlesinde pikniğin koşulu nedir? | yağmurun dinmesi | yemek yapılması | güneşin batması | arabanın yıkanması = "-se" eki koşulu gösterir.
## tr2-abarti
? "Buz kadar soğuk eller" sözünde ne yapılmıştır? | benzetme | konuşturma | soru sorma | sıralama = Eller soğukluk yönünden buza benzetilmiştir.
? "Bin kere söyledim." cümlesinde hangisi vardır? | abartma | benzetme | konuşturma | neden = Birkaç kez söylenen söz çok büyütülmüştür.
## tr2-paragraf
? Hangi sözle başlayan cümle giriş cümlesi olamaz? | Bu nedenle | Köpekler | Kitaplar | Deniz = "Bu nedenle" kendinden önceki bir cümleye bağlıdır.
? Paragrafta konuyu değiştirince ne yapılır? | yeni paragrafa geçilir | aynı satır sürer | büyük harfle yazılır | başlık silinir = Her paragraf tek bir düşünceyi anlatır.
## tr2-kisaltma
? "Cad." neyin kısaltmasıdır? | cadde | cami | canlı | cam = Adreslerde "Atatürk Cad." biçiminde görürüz.
? Türkiye Cumhuriyeti nasıl kısaltılır? | T.C. | TÜC | T-C | Tür. = Noktayla yazılan özel bir kısaltmadır.
## tr2-kesme
? "Ankara" sözcüğüne "-lı" yapım eki nasıl eklenir? | Ankaralı | Ankara'lı | ankaralı | Ankara lı = Yapım ekleri kesme işaretiyle ayrılmaz, büyük harf korunur.
? "1923 te" nasıl yazılmalıdır? | 1923'te | 1923te | 1923 de | 1923-te = Rakamla yazılan sayının eki kesmeyle ayrılır.
## tr2-sik-hata
? Araba süren kişiye verilen adın doğru yazımı hangisidir? | şoför | şöför | şofor | soför = Sözcükte önce o, sonra ö vardır: şoför.
? Hangisi bitişik yazılır? | birçok | her şey | hiç kimse | ya da = Birçok, birkaç, hiçbir ve biraz bitişik yazılır.
## tr2-buyukunlu
? Bütün ünlüleri kalın olan sözcük hangisidir? | arkadaş | kitap | kalem | telefon = a, ı, o, u kalın ünlüdür; "arkadaş" yalnız a ile kurulmuştur.
? Hangi sözcükte uyum aranmaz? | göz | gözlük | kapı | pencere = Tek hecelidir, karşılaştıracak ikinci ünlü yoktur.
## tr2-fabl
? "Tavşan ile Kaplumbağa" fablında yarışı kim kazanır? | kaplumbağa | tavşan | tilki | aslan = Tavşan uyurken kaplumbağa durmadan yürümüştür.
? Fabllarda tilki çoğunlukla neyi simgeler? | kurnazlığı | gücü | sabrı | tembelliği = Güç aslanla, sabır kaplumbağayla anlatılır.
## tr2-masal2
? Grimm Kardeşler ne yapmıştır? | masal derlemiştir | uçak yapmıştır | harita çizmiştir | beste yapmıştır = Alman halk masallarını dinleyip yazıya geçirmişlerdir.
? Masallarda en sık geçen sayılardan biri hangisidir? | kırk | on yedi | elli üç | doksan = "Kırk gün kırk gece düğün" sözü masallarda çok geçer.
## tr2-gunluk
? Günlük en uygun ne zaman yazılır? | olayın yaşandığı gün | on yıl sonra | bir gün önce | yalnız yılbaşında = Duygular tazeyken yazıldığı için adı günlüktür.
? "Yıllar önce ilk öğretmenimi hiç unutmam." cümlesi hangi türe uygundur? | anı | günlük | masal | reklam = Geçmişteki bir olay yıllar sonra anlatılıyor.
## tr2-dilekce
? Öğrenci okul müdürlüğüne yazdığı dilekçeyi nasıl bitirir? | Gereğini arz ederim. | Kendine iyi bak. | Rica ederim, yap. | Hoşça kal. = "Arz ederim" üst makama kullanılan saygı sözüdür.
? Tanımadığın kişiden gelen e-posta eki ne yapılmalı? | açılmamalı | hemen açılmalı | arkadaşlara gönderilmeli | yazdırılmalı = Ekte cihaza zarar veren bir virüs olabilir.
## tr2-siir2
? Mani kaç dizeden oluşur? | dört | iki | altı | on = Birinci, ikinci ve dördüncü dizeleri çoğunlukla uyaklıdır.
? "Kitap" ile hangisi uyaklıdır? | hesap | defter | okul | kalem = İkisi de "-ap" sesiyle biter.
## tr2-medya
? Emin olmadığın bir haberle ne yapmalısın? | paylaşmamalıyım | hemen paylaşmalıyım | büyütüp anlatmalıyım | kendim eklemeliyim = Yanlış haber başkalarını da yanıltır.
? Medya okuryazarı kişi ne yapar? | bilgiyi sorgular | her şeye inanır | hiç okumaz | yalnız reklam izler = Kaynağa, tarihe ve başka haberlere bakar.
## tr2-dinleme
? Hangisi "Seni dinliyorum." mesajı verir? | baş sallamak | telefonla oynamak | sırtını dönmek | esnemek = Beden dilimiz de karşımızdakine bir şey anlatır.
? Soru sormak için en uygun zaman hangisidir? | konuşma bitince | cümlenin ortasında | konuşma başlamadan | hiç sorulmaz = Araya girmek konuşanın dikkatini dağıtır.
## tr2-kutuphane
? Kitabın yayınevi ve basım yılı nerede yazar? | künyede | son satırda | resimlerde | rafta = Künye, kitabın kimliği gibidir.
? Millî Kütüphane hangi şehrimizdedir? | Ankara | Rize | Van | Muğla = Ülkemizde basılan eserler orada saklanır.
## tr2-okuma-kirlangic
? "Balkona parmak uçlarında çıktı." cümlesinde Elif neden böyle davranır? | kuşları ürkütmemek için | ayağı ağrıdığı için | yer ıslak olduğu için | oyun oynadığı için = Sessiz yürümek kuşları korkutmaz.
? Kırlangıçlar baharda çoğunlukla nereye döner? | eski yuvalarına | denizin altına | hayvanat bahçesine | kutuplara = Bu yüzden boş yuvalar bozulmamalıdır.
## tr2-sunum
? Sunum için hangi konu daha uygundur? | Penguenler | Bütün dünya | Her şey | Bütün hayvanlar = Dar konu kısa sürede iyi anlatılabilir.
? Sunum kartonu nasıl olmalıdır? | az yazılı ve okunaklı | çok küçük yazılı | resimsiz ve dolu | buruşuk = En arkadaki kişi bile okuyabilmelidir.
`),yeniKonu("turkce",`
# Sözcük Dünyası
## tr3-cok-anlam | Çok Anlamlı Sözcükler
- Birbiriyle ilgili birden çok anlamı olan sözcüğe çok anlamlı sözcük denir.
- "Kapının kolu" sözünde kol, insan koluna benzediği için bu adı almıştır.
? "Kapının kolu" sözünde "kol" ne demektir? | tutulan parça | insan kolu | giysi parçası | takım = Biçimi ve görevi insan koluna benzer.
? Çok anlamlı sözcüğün anlamları arasında ne vardır? | bir ilgi | hiçbir bağ | zıtlık | uyak = Bu bağ onu eş sesli sözcükten ayırır.
? "Baş" sözcüğü hangisinde başlangıç anlamındadır? | Yolun başında buluştuk. | Başım ağrıyor. | İki baş soğan aldım. | Ekibin başı konuştu. = Yolun başladığı yer anlatılıyor.
? "İğnenin gözü" neresidir? | ip geçen delik | sivri ucu | parlak yüzü | kutusu = Delik, biçimiyle göze benzetilmiştir.
? Sözcüğün akla gelen ilk anlamına ne denir? | temel anlam | mecaz anlam | yan yol | zıt anlam = Öteki anlamlar ondan doğmuştur.
? "Ağız" hangisinde insan ağzı anlamında değildir? | Mağaranın ağzı karanlıktı. | Ağzını kapat. | Ağzında lokma var. | Ağzını açtı. = Mağaranın girişi anlatılıyor.
d "Masanın gözü" sözünde göz, çekmece demektir. | D
b Birden çok ilgili anlamı olan sözcüğe çok ___ sözcük denir. | anlamlı
# Sözcük Dünyası
## tr3-tekerleme | Tekerleme, Bilmece ve Mani
- Tekerleme, bilmece ve mani sözlü kültür ürünleridir; ilk söyleyenleri bilinmez.
- Bilmece çözerken verilen özelliklerin hepsine uyan varlığı ararız.
? "Çarşıdan aldım bir tane, eve geldim bin tane." bilmecesinin cevabı nedir? | nar | elma | ekmek | karpuz = Narın içinde yüzlerce tane vardır.
? Tekerleme söylemek neyi geliştirir? | düzgün konuşmayı | görmeyi | koşmayı | çizmeyi = Benzer sesleri hızlı söylemek dili çevikleştirir.
? Bilmeceler nasıl sorulur? | özellikleri anlatılarak | cevabı söylenerek | resmi çizilerek | hiç konuşmadan = Dinleyen, ipuçlarından varlığı bulur.
? Sözlü kültür ürünlerinin ilk söyleyeni kimdir? | bilinmez | bir öğretmen | bir gazeteci | bir kral = Ağızdan ağıza aktarıldıkları için halkın ortak malıdır.
? "Ben giderim o gider, arkamdan tin tin eder." nedir? | gölge | saat | araba | kuş = Gölge yürürken bizi izler.
? Bebekleri uyutmak için söylenen ezgili söze ne denir? | ninni | tekerleme | bilmece | marş = Ninniler yumuşak bir sesle söylenir.
d Mani dört dizeden oluşur. | D
b Bebeklere uyuması için söylenen söze ___ denir. | ninni
`),ek(`
## mt-at-adim
? Ali'nin bilyesi Efe'ninkinin 2 katıdır. Toplam 30 bilyeleri varsa Efe'nin kaç bilyesi vardır? | 10 | 15 | 20 | 12 = 3 eş kutu 30 eder: 30 ÷ 3 = 10.
? Hangi sayının 3 katının 4 eksiği 20'dir? | 8 | 6 | 10 | 12 = Sondan başa: 20 + 4 = 24; 24 ÷ 3 = 8.
## mt-at-oruntu
? 90, 82, 74, 66 örüntüsünün kuralı nedir? | 8 azalma | 6 azalma | 8 artma | 10 azalma = 90 - 82 = 8; her adımda 8 eksilir.
? 5, 8, 11, 14 örüntüsünün 7. terimi kaçtır? | 23 | 20 | 26 | 21 = İlk sayıya 6 kez 3 eklenir: 5 + 18 = 23.
## mt-gh-para
? 10 liralık kâğıt paranın arkasında kim vardır? | Cahit Arf | Yunus Emre | Mimar Sinan | Barış Manço = Cahit Arf ünlü bir matematikçimizdir.
? 12,50 TL nasıl okunur? | 12 lira 50 kuruş | 125 lira | 1.250 lira | 12 lira 5 kuruş = Virgülden sonrası kuruşu gösterir.
## mt-gh-takvim
? Bugün salı ise 14 gün sonra hangi gündür? | salı | çarşamba | pazartesi | cuma = 14 gün tam iki haftadır.
? 25 Nisan'dan 6 Mayıs'a kaç gün vardır? | 11 | 10 | 12 | 19 = Nisan sonuna 5, mayısta 6 gün: 5 + 6 = 11.
## mt-zu-zihin
? 24 × 11 işleminin sonucu kaçtır? | 264 | 244 | 240 | 254 = 24 × 10 = 240; 240 + 24 = 264.
? 17 × 4 işlemini zihinden nasıl yaparız? | iki kez ikiye katlarız | dörde böleriz | 4 ekleriz | 17 çıkarırız = 17'nin 2 katı 34, onun 2 katı 68'dir.
## mt-zu-mantik
? Sudokuda bir satırda aynı sayı kaç kez bulunur? | bir | iki | üç | dört = Satırda, sütunda ve kutuda sayılar tekrar etmez.
? Dört arkadaş sırada: Ece en önde, Can en arkada, Ali Ece'nin hemen arkasında. Üçüncü kimdir? Dördüncü arkadaş Su'dur. | Su | Ece | Ali | Can = Sıra Ece, Ali, Su, Can olur.
## mt2-basamak
? 4.637 sayısının çözümlemesi hangisidir? | 4.000 + 600 + 30 + 7 | 400 + 60 + 37 | 4 + 6 + 3 + 7 | 4.000 + 63 + 7 = Her rakam kendi basamak değeriyle yazılır.
? 10 tane yüzlük kaç eder? | 1.000 | 100 | 110 | 10.000 = Her basamak sağındakinin 10 katıdır.
## mt2-tek-cift
? 7 × 9 işleminin sonucu nasıl bir sayıdır? | tek | çift | sıfır | yüzlük = Tek ile tek çarpılınca sonuç tek olur: 63.
? 347 + 215 işleminin sonucu hangisi olamaz? | 561 | 562 olabilir | çift sayı | 500'den büyük sayı = İki tek sayının toplamı çifttir, 561 tektir.
## mt2-romen
? XIX kaçtır? | 19 | 21 | 11 | 29 = X 10, IX 9'dur: 10 + 9 = 19.
? Romen rakamlarında hangisi yoktur? | sıfır | bir | beş | on = Romalılar sıfır için bir simge kullanmamıştır.
## mt2-tahmin
? 6 × 48 için en iyi tahmin hangisidir? | 300 | 200 | 500 | 600 = 48 yaklaşık 50'dir: 6 × 50 = 300.
? Tahmin gerçek sonuçtan çok uzaksa ne yapmalı? | işlemi yeniden kontrol etmeli | sonucu silmeli | tahmini yazmalı | soruyu atlamalı = Bir basamak kaymış ya da elde unutulmuş olabilir.
## mt2-toplama-ozellik
? 36 + 58 + 64 işlemini kolay yapmak için önce hangi sayılar toplanır? | 36 ile 64 | 36 ile 58 | 58 ile 64 | fark etmez, hepsi zor = 36 + 64 = 100; sonra 58 eklenir.
? Hangi işlemde sayıların yeri değişince sonuç değişir? | çıkarma | toplama | çarpma | hepsinde aynı kalır = 9 - 4 = 5 eder ama 4'ten 9 çıkmaz.
## mt2-carpma-ozellik
? 4 × 17 × 25 işleminin sonucu kaçtır? | 1.700 | 170 | 425 | 1.725 = Önce 4 × 25 = 100, sonra 100 × 17 = 1.700.
? 6 × 14 işlemi hangisiyle aynıdır? | 60 + 24 | 60 + 14 | 6 + 14 | 60 + 4 = 6 × 10 = 60 ve 6 × 4 = 24.
## mt2-kalanli
? 45 öğrenci 7 kişilik araçlarla taşınacaksa kaç araç gerekir? | 7 | 6 | 5 | 8 = 6 araç 42 kişi alır, kalan 3 kişi için bir araç daha gerekir.
? 47 sayısının 10'a bölümünden kalan kaçtır? | 7 | 4 | 0 | 47 = Kalan, birler basamağındaki rakamdır.
## mt2-bilinmeyen
? □ - 28 = 47 ise □ kaçtır? | 75 | 19 | 65 | 74 = Fark ile çıkan toplanır: 47 + 28 = 75.
? 18 + 7 = □ + 5 ise □ kaçtır? | 20 | 25 | 30 | 15 = Sol yan 25'tir: 25 - 5 = 20.
## mt2-islem-sirasi
? (12 + 8) × 3 işleminin sonucu kaçtır? | 60 | 36 | 23 | 56 = Önce parantez: 12 + 8 = 20; 20 × 3 = 60.
? 6 kasada 18'er kg domates var, 75 kg'ı satıldı. Kaç kg kaldı? | 33 | 108 | 43 | 51 = 6 × 18 = 108; 108 - 75 = 33.
## mt2-birim-kesir
? 28'in 1/4'ü kaçtır? | 7 | 4 | 24 | 14 = 28 ÷ 4 = 7.
? "Çeyrek" hangi kesirdir? | 1/4 | 1/2 | 1/3 | 1/5 = Bir bütünün dört eş parçasından biridir.
## mt2-coklugun-kesri
? Paranın 1/5'i 12 lira ise tamamı kaç liradır? | 60 | 17 | 48 | 24 = Bütün 5 eş parçadır: 5 × 12 = 60.
? 54 sayfalık kitabın 4/9'u okunursa kaç sayfa kalır? | 30 | 24 | 20 | 36 = 54 ÷ 9 = 6; 6 × 4 = 24; 54 - 24 = 30.
## mt2-km
? Bir turu 400 metre olan pistte 5 tur kaç kilometredir? | 2 | 5 | 4 | 20 = 5 × 400 = 2.000 m, yani 2 km.
? 3.450 metre nasıl yazılır? | 3 km 450 m | 34 km 50 m | 345 km | 3 km 45 m = 3.000 metre 3 kilometredir, 450 metre kalır.
## mt2-saat
? 14.35'te başlayan 50 dakikalık film kaçta biter? | 15.25 | 15.15 | 14.85 | 15.35 = 25 dakika sonra 15.00, 25 dakika daha 15.25.
? Akrep bir günde saatin çevresini kaç kez dolaşır? | 2 | 1 | 24 | 12 = Bir turu 12 saatte tamamlar.
## mt2-ay-yil
? 1923 yılı kaçıncı yüzyıldadır? | 20. | 19. | 21. | 18. = 1901 ile 2000 arası 20. yüzyıldır.
? 3 yıl 5 ay kaç aydır? | 41 | 35 | 36 | 45 = 3 × 12 = 36; 36 + 5 = 41.
## mt2-kg
? Kamyonlar nerede tartılır? | kantarda | mutfak terazisinde | cetvelde | iletkide = Kantar, çok ağır yükleri tartan büyük terazidir.
? 5 ton kaç kilogramdır? | 5.000 | 500 | 50 | 50.000 = 1 ton 1.000 kilogramdır: 5 × 1.000 = 5.000.
## mt2-litre
? 1.500 mL limonata 250 mL'lik kaç bardağı doldurur? | 6 | 5 | 4 | 8 = 1.500 ÷ 250 = 6.
? Dakikada 6 litre su akıtan musluk 3 dakikada kaç litre akıtır? | 18 | 9 | 12 | 36 = 3 × 6 = 18.
## mt2-aci-olcme
? Saatte yan yana iki sayının arası kaç derecedir? | 30 | 12 | 45 | 60 = Tam tur 360°'dir: 360 ÷ 12 = 30.
? Tam bir dönüş kaç derecedir? | 360 | 180 | 90 | 100 = Buna tam açı denir.
## mt2-ucgen
? Köprülerde neden üçgen biçimi kullanılır? | sağlam olduğu için | renkli olduğu için | yuvarlak olduğu için | hafif ses çıkardığı için = Üçgen kolay eğilip bükülmez.
? Kenarları 8 cm, 8 cm, 5 cm olan üçgenin çevresi kaç cm'dir? | 21 | 13 | 16 | 24 = 8 + 8 + 5 = 21.
## mt2-kare-dikdortgen
? Karşılıklı köşeleri birleştiren doğru parçasına ne denir? | köşegen | ayrıt | yarıçap | kenar = Karenin iki köşegeni vardır.
? Kenarı 7 cm olan karenin çevresi kaç cm'dir? | 28 | 49 | 14 | 21 = 4 × 7 = 28.
## mt2-cisim
? Çadır biçimindeki cisim hangisidir? | üçgen prizma | küre | silindir | küp = Ön ve arka yüzü üçgendir.
? Hangi cisim her yöne yuvarlanır? | küre | küp | koni | kare prizma = Kürenin düz yüzü ve köşesi yoktur.
## mt2-tablo
? Futbolu 9, yüzmeyi 3 kişi seçti. Fark kaçtır? | 6 | 12 | 3 | 27 = 9 - 3 = 6.
? Çetelede üç tane beşli demet ve iki çizgi varsa sıklık kaçtır? | 17 | 5 | 32 | 15 = 3 × 5 = 15; 15 + 2 = 17.
## mt2-oruntu-sekil
? ■ ▲ ● ■ ▲ ● örüntüsünün 9. şekli hangisidir? | ● | ■ | ▲ | ★ = Grup 3 şekildir, 9 tam bölünür; grubun son şekli gelir.
? Yan yana 1 kare için 4, 2 kare için 7 çöp gerekiyorsa 4 kare için kaç çöp gerekir? | 13 | 16 | 12 | 10 = Her karede 3 artar: 4, 7, 10, 13.
## mt2-olasilik
? Torbada 7 sarı, 2 yeşil, 1 mavi top var. En az olasılıklı renk hangisidir? | mavi | sarı | yeşil | hepsi eşit = Sayısı en az olan renk mavidir.
? Art arda üç kez yazı gelen para dördüncü kez atılırsa ne olur? | yazı ve tura şansı eşittir | mutlaka tura gelir | mutlaka yazı gelir | dik durur = Para önceki atışları hatırlamaz.
## mt2-alisveris
? 50 liraya alınan ürün 65 liraya satılırsa kâr kaç liradır? | 15 | 115 | 65 | 10 = 65 - 50 = 15.
? 120 liralık ayakkabıda 30 lira indirim varsa kaç lira ödenir? | 90 | 150 | 30 | 80 = 120 - 30 = 90.
## mt2-sivi-problem
? 4 metre kumaştan 85 cm'lik iki parça kesilirse kaç cm kalır? | 230 | 315 | 170 | 330 = 400 - 170 = 230.
? Her gün 25 dakika okuyan biri 6 günde ne kadar okur? | 2 saat 30 dakika | 1 saat 50 dakika | 3 saat | 2 saat = 6 × 25 = 150 dakika eder.
## mt2-konum
? B2'den 3 sağa ve 1 yukarı gidilirse nereye varılır? | E3 | E1 | D3 | C5 = B'den 3 ileri E, 2'den 1 yukarı 3.
? Satranç tahtasında satırlar neyle gösterilir? | sayılarla | harflerle | renklerle | resimlerle = Sütunlar harf, satırlar 1 ile 8 arasında sayıdır.
`),yeniKonu("matematik",`
# Geometri ve Veri
## mt3-dogru-isin | Doğru, Işın ve Doğru Parçası
- Doğru iki ucundan sonsuza uzar, ışın bir ucundan uzar, doğru parçasının iki ucu da kapalıdır.
- Paralel doğrular hiçbir zaman kesişmez.
? İki ucu da kapalı olan hangisidir? | doğru parçası | doğru | ışın | düzlem = Bu yüzden boyu cetvelle ölçülebilir.
? El fenerinin ışığı neye benzer? | ışına | doğru parçasına | noktaya | açıya = Bir yerden başlar ve ileri doğru gider.
? Tren rayları nasıl doğrulardır? | paralel | dik | kesişen | eğri = Hiçbir yerde birbirine değmezler.
? İki noktadan kaç doğru geçer? | 1 | 2 | 5 | sayısız = Bir noktadan ise sayısız doğru geçer.
? 90 derecelik açıyla kesişen doğrulara ne denir? | dik doğrular | paralel doğrular | eğik çizgiler | ışınlar = Pencere çerçevesi buna örnektir.
? Karenin karşılıklı kenarları nasıldır? | paralel | dik | kesişen | eğri = Ne kadar uzatılsalar da kesişmezler.
d Doğrunun boyu cetvelle ölçülebilir. | Y
b Hiç kesişmeyen doğrulara ___ doğrular denir. | paralel
# Sayılarla Oyun
## mt3-sayi-dogrusu | Sayı Doğrusu ve Sayma
- Sayı doğrusunda sağdaki sayı soldakinden her zaman büyüktür.
- Aralık değerini bulmak için farkı aralık sayısına böleriz.
? 4.700, 4.800, 4.900 diye yüzer sayılırsa sıradaki sayı kaçtır? | 5.000 | 4.910 | 4.990 | 5.900 = 4.900 + 100 = 5.000.
? 200 ile 300 arası 4 eşit aralığa bölünürse bir aralık kaçtır? | 25 | 4 | 50 | 100 = 100 ÷ 4 = 25.
? Sayı doğrusunda sağa gidince sayılar nasıl değişir? | büyür | küçülür | değişmez | sıfır olur = Sağdaki sayı her zaman daha büyüktür.
? 47 sayısı hangi onluğa daha yakındır? | 50 | 40 | 30 | 60 = 50'ye 3, 40'a 7 birim uzaktır.
? Hangisi bir sayı doğrusuna benzer? | termometre | top | bardak | bulut = Üzerinde eşit aralıklarla sayılar vardır.
? 7.250'den biner sayarken ikinci adımda hangi sayıya varılır? | 9.250 | 8.250 | 7.450 | 10.250 = 7.250 + 2.000 = 9.250.
d Sayı doğrusunda çıkarma yaparken sola gidilir. | D
b Sayı doğrusunda sağa gidildikçe sayılar ___ . | büyür
`),ek(`
## fn-at-bilim
? Nobel Kimya Ödülü alan Türk bilim insanı kimdir? | Aziz Sancar | Cahit Arf | Piri Reis | Mimar Sinan = Hücrelerin DNA'yı nasıl onardığını buldu.
? Karanlıkta çimlenen fasulye nasıl görünür? | solgun ve sarı | koyu yeşil | mavi | kırmızı = Işık olmadan bitki yeşil rengini oluşturamaz.
## fn-at-geridon
? Kâğıt atık kutusunun rengi hangisidir? | mavi | sarı | yeşil | siyah = Sarı plastik, yeşil cam içindir.
? Kullanılmış kızartma yağından ne yapılabilir? | yakıt | kâğıt | cam | ekmek = Bu yüzden lavaboya dökülmez, biriktirilir.
## fn-mk-uzay
? Uzaya giden ilk Türk astronot kimdir? | Alper Gezeravcı | Neil Armstrong | Aziz Sancar | Yuri Gagarin = 2024'te Uluslararası Uzay İstasyonu'na gitti.
? Galaksimizin adı nedir? | Samanyolu | Merkür | Dolunay | Güneş = İçinde milyarlarca yıldız vardır.
## fn-mk-bitki
? Yunus hangi gruptadır? | memeliler | balıklar | sürüngenler | kuşlar = Yavrusunu doğurur ve sütle besler.
? Bitkide suyu yapraklara hangi bölüm taşır? | gövde | çiçek | meyve | tohum = Kökün aldığı su gövdeden yukarı çıkar.
## fn-sd-duyu
? Burnumuz tıkalıyken neden yemeğin tadını iyi alamayız? | koku tada yardım ettiği için | dil küçüldüğü için | göz kapandığı için | yemek soğuduğu için = Tat ve koku duyuları birlikte çalışır.
? Kulağımız işitme dışında neyi sağlar? | dengeyi | tat almayı | görmeyi | koklamayı = İç kulak dengede durmamızı sağlar.
## fn-sd-vucut
? Vücudumuzun en uzun kemiği hangisidir? | uyluk kemiği | üzengi | parmak kemiği | kaburga = Kalça ile diz arasındadır.
? Kanı süzüp idrarı oluşturan organ hangisidir? | böbrek | kalp | mide | akciğer = Vücudumuzda iki böbrek vardır.
## fn-bk-su
? Dünya'daki suyun büyük bölümü nasıldır? | tuzlu | tatlı | gaz | kirli = Yaklaşık yüzde 97'si denizlerdedir.
? Yağan suyun bir bölümü nereye sızar? | yer altına | Ay'a | bulutun içine | kayanın üstüne = Kuyu ve kaynak suları böyle oluşur.
## fn-bk-enerji
? Yer altındaki sıcak sudan elde edilen enerji hangisidir? | jeotermal | nükleer | rüzgâr | kömür = Evleri ve seraları ısıtmakta kullanılır.
? Fosil yakıtlar yanınca hangi gaz çoğalır? | karbondioksit | oksijen | su | altın = Bu gaz Dünya'nın ısınmasına yol açar.
## fn-bk-canli
? Çimlenme için hangisi şart değildir? | ışık | su | hava | uygun sıcaklık = Tohum toprağın altında, karanlıkta çimlenir.
? Büyürken biçim değiştirmeye ne denir? | başkalaşım | fotosentez | göç | kış uykusu = Kelebek ve kurbağa başkalaşım geçirir.
## fn2-katman
? Yer kabuğunun hemen altındaki katman hangisidir? | manto | çekirdek | atmosfer | su küre = İçinde erimiş kayaç olan magma bulunur.
? Çekirdek en çok hangi maddelerden oluşur? | demir ve nikel | su ve tuz | kum ve kil | hava ve buz = Bu yüzden ağır küre de denir.
## fn2-gece-gunduz
? Öğleden önce gölge hangi yöne düşer? | batıya | doğuya | yukarıya | güneye = Güneş doğudadır, gölge ters yanda oluşur.
? Gölgeden yararlanarak zamanı gösteren araç hangisidir? | güneş saati | pusula | termometre | kronometre = Çubuğun gölgesi saati gösterir.
## fn2-mevsim
? En uzun gündüz hangi tarihte yaşanır? | 21 Haziran | 21 Aralık | 21 Mart | 23 Eylül = En uzun gece ise 21 Aralık'tadır.
? Biz kışı yaşarken Avustralya'da hangi mevsim vardır? | yaz | kış | ilkbahar | sonbahar = Güney Yarım Küre'de mevsimler terstir.
## fn2-toprak
? Solucanlar toprağa nasıl yararlı olur? | hava ve su için kanal açar | toprağı kirletir | taşa çevirir | suyu bitirir = Bu yüzden gizli çiftçi sayılırlar.
? Büyük toprak kütlesinin yamaçtan kaymasına ne denir? | heyelan | erozyon | deprem | çığ = Çığ ise kar kütlesinin kaymasıdır.
## fn2-vitamin
? Kanın pıhtılaşmasına hangi vitamin yardım eder? | K | C | D | A = Yeşil yapraklı sebzelerde bulunur.
? Sebzeyi çok pişirmek neye yol açar? | vitamin kaybına | vitamin artışına | mineral oluşumuna | şeker azalmasına = C vitamini ısıyla kolay bozulur.
## fn2-su-onemi
? Dere suyu içilmeden önce ne yapılmalıdır? | kaynatılmalı | boyanmalı | tuz katılmalı | hiçbir şey = Berrak görünse de mikrop taşıyabilir.
? Hangi besinin çoğu sudur? | karpuz | ceviz | bisküvi | peynir = Yazın karpuz yemek su ihtiyacımıza da yardım eder.
## fn2-besin-zinciri
? Yılanlar azalırsa farelere ne olur? | sayıları artar | yok olurlar | küçülürler | renk değiştirirler = Onları yiyen canlı azaldığı için çoğalırlar.
? Hangisi hepçildir? | ayı | aslan | inek | zürafa = Ayı hem balık hem bal ve meyve yer.
## fn2-yasam-alani
? Kaktüsün yaprakları neye dönüşmüştür? | dikene | köke | çiçeğe | taşa = Böylece su kaybı azalır.
? Ülkemizin ilk millî parkı hangisidir? | Yozgat Çamlığı | Uludağ | Kapadokya | Pamukkale = Doğayı korumak için 1958'de ilan edildi.
## fn2-mikrop
? Kuduz aşısını kim bulmuştur? | Louis Pasteur | Edison | Graham Bell | Newton = Mikropların hastalık yaptığını da göstermiştir.
? Hapşırırken en doğrusu nedir? | dirsek içiyle kapatmak | avucuna hapşırmak | havaya hapşırmak | kapatmamak = Avucumuzla dokunduğumuz her yere mikrop bulaşır.
## fn2-surtunme
? Paraşüt neden yavaş iner? | hava direnci nedeniyle | yer çekimi olmadığı için | renkli olduğu için | sıcak olduğu için = Geniş yüzeyi havaya çok sürtünür.
? Karlı yola neden kum serpilir? | sürtünmeyi artırmak için | yolu süslemek için | karı çoğaltmak için | ses çıkarmak için = Böylece lastikler kaymaz.
## fn2-yercekimi
? Dünya'da 60 birim gelen ağırlık Ay'da yaklaşık kaç gelir? | 10 | 60 | 30 | 360 = Ay'ın çekimi altıda birdir: 60 ÷ 6 = 10.
? Yer çekimini açıklayan bilim insanı kimdir? | Newton | Pasteur | Bell | Edison = Düşen elma hikâyesiyle de tanınır.
## fn2-basit-makine
? Dağ yolları neden kıvrılarak yapılır? | az kuvvetle çıkmak için | güzel görünsün diye | kısa olsun diye | ağaç dikmek için = Yol uzar ama eğim azalır.
? Balta hangi basit makineye örnektir? | kama | makara | vida | tekerlek = Ucu ince, arkası kalındır.
## fn2-karisim-ayirma
? Talaş ile kum nasıl ayrılır? | suya atıp yüzdürerek | mıknatısla | kaynatarak | boyayarak = Talaş yüzer, kum dibe çöker.
? Çay demlendikten sonra yapraklar nasıl ayrılır? | süzgeçle | mıknatısla | dondurarak | eleyerek kuru kuru = Süzgeç yaprakları tutar, çay geçer.
## fn2-hal-degisimi
? Dolu cam şişe dondurucuda neden çatlar? | su donunca genleştiği için | cam eridiği için | su buharlaştığı için | şişe küçüldüğü için = Buz, sudan daha çok yer kaplar.
? Hangisi buharlaşmayı hızlandırır? | rüzgâr | karanlık | soğuk | kapalı kap = Rüzgâr nemli havayı uzaklaştırır.
## fn2-isi-sicaklik
? Tencerenin sapı neden plastiktir? | ısıyı az ilettiği için | ağır olduğu için | mıknatıslı olduğu için | ses çıkardığı için = Böylece elimiz yanmaz.
? Sıcak süte soğuk süt eklenince ne olur? | ılık süt elde edilir | süt donar | süt kaynar | hiç değişmez = Isı, sıcaktan soğuğa geçer ve sıcaklık eşitlenir.
## fn2-isik-kaynak
? Buzlu cam ışığı nasıl geçirir? | bir bölümünü geçirir | hiç geçirmez | tamamını geçirir | ışık üretir = Bu maddelere yarı saydam denir.
? Güneş ışığı Dünya'ya yaklaşık ne kadar sürede ulaşır? | 8 dakika | 8 saat | 1 gün | 1 ay = Işık saniyede yaklaşık 300.000 km gider.
## fn2-ses-yayilma
? Neden önce şimşeği görür, sonra gök gürültüsünü duyarız? | ışık sesten hızlı olduğu için | ses ışıktan hızlı olduğu için | gözümüz büyük olduğu için | bulut uzak olduğu için = İkisi aynı anda oluşur ama ses geç gelir.
? Ses en hızlı hangi ortamda yayılır? | katıda | gazda | boşlukta | hepsinde aynı = Kulağını raya dayayan kişi treni daha erken duyar.
## fn2-elektrik-guvenlik
? Kabloların dışı neden plastiktir? | elektriği geçirmediği için | güzel koktuğu için | ağır olduğu için | parlak olduğu için = Plastik yalıtkandır.
? Elektrik çarpan birine yardım için önce ne yapılır? | sigorta kapatılır | elinden tutulur | üstüne su dökülür | kaldırılır = Dokunursak elektrik bize de geçer.
## fn2-bulus
? Amerika kıtasının bulunması nedir? | keşif | icat | tasarım | deney = Kıta zaten vardı, yalnız bilinmiyordu.
? Suyla çalışan otomatlar yapan bilginimiz kimdir? | Cezeri | Evliya Çelebi | Mimar Sinan | Barbaros = Yaklaşık 800 yıl önce yaşadı.
## fn2-kirlilik
? Deniz kaplumbağaları poşeti neye benzetip yutar? | denizanasına | taşa | balığa | yosuna = Poşet yutan kaplumbağa ölebilir.
? Hangisi hava kirliliğini artırır? | egzoz dumanı | ağaç dikmek | bisiklet | rüzgâr türbini = Araçlar yakıt yakarken zararlı gaz çıkarır.
## fn2-enerji-tasarruf
? Enerji etiketinde en verimli harf hangisidir? | A | G | D | F = A'dan G'ye gidildikçe harcanan enerji artar.
? Isı yalıtımı ne sağlar? | ısının kaçmasını önler | evi süsler | sesi artırır | suyu ısıtır = Yalıtımlı ev daha az yakıt harcar.
## fn2-deney
? Su miktarının etkisi araştırılırken hangisi aynı kalmalıdır? | ışık | su miktarı | bitkinin boyu | sonuç = Yalnız araştırılan etken değiştirilir.
? Deney neden birkaç kez tekrarlanır? | sonuca güvenmek için | malzeme bitsin diye | süre uzasın diye | not silinsin diye = Bir kez çıkan sonuç rastlantı olabilir.
## fn2-gezegen
? En sıcak gezegen hangisidir? | Venüs | Merkür | Mars | Neptün = Kalın atmosferi ısıyı içinde tutar.
? Plüton bugün nasıl adlandırılır? | cüce gezegen | yıldız | uydu | galaksi = 2006'ya kadar dokuzuncu gezegen sayılıyordu.
`),yeniKonu("fen",`
# Teknoloji ve Çevre
## fn3-iklim | İklim Değişikliği ve Biz
- Sera etkisi yapan gazlar çoğaldıkça Dünya'nın ortalama sıcaklığı artar.
- Ağaçlar havadaki karbondioksiti alarak iklimi korumaya yardım eder.
? Dünya'yı ısıtan gazların etkisine ne denir? | sera etkisi | gece etkisi | mıknatıs etkisi | gölge etkisi = Gazlar, sera camı gibi ısıyı içeride tutar.
? Buzulların erimesi neyi yükseltir? | deniz seviyesini | dağları | bulutları | ağaçları = Eriyen su denizlere karışır.
? Hangisi karbon ayak izini küçültür? | yürümek | uçağa binmek | ışıkları açık bırakmak | yemeği atmak = Yürürken yakıt yakılmaz.
? Ağaçlar havadan hangi gazı alır? | karbondioksit | duman | buhar | sis = Karşılığında oksijen verirler.
? İklim değişikliğini en çok ne hızlandırdı? | fosil yakıtların yakılması | yağmurun yağması | rüzgârın esmesi | Ay'ın dolanması = Kömür, petrol ve doğal gaz yanınca karbondioksit çıkar.
? Hangisi iklim değişikliğinin bir sonucudur? | kuraklığın artması | günlerin uzaması | Dünya'nın durması | Ay'ın büyümesi = Yağış düzeni bozulunca bazı yerler susuz kalır.
d Orman yangınları iklim değişikliğiyle birlikte artabilir. | D
b Isıyı içeride tutan gazların etkisine ___ etkisi denir. | sera
# Uzay Merakı
## fn3-uzay-arac | Uzay Araçları ve Astronotlar
- Yapay uydular haberleşmede, hava tahmininde ve yön bulmada kullanılır.
- Uzaya çıkan ilk insan 1961'de Yuri Gagarin'dir.
? Uzaya çıkan ilk insan kimdir? | Yuri Gagarin | Neil Armstrong | Edison | Galileo = 1961'de Dünya'nın çevresinde bir tur attı.
? Astronotlar uzayda neden her gün spor yapar? | kasları zayıflamasın diye | ısınmak için | yer çekimi artsın diye | uyumamak için = Ağırlıksız ortamda kaslar az çalışır.
? Hangisi yapay uydunun görevlerindendir? | haberleşme | yağmur yağdırmak | Güneş'i ısıtmak | gece yapmak = Televizyon yayınları da uyduyla ulaşır.
? Mars yüzeyinde dolaşan araca ne denir? | keşif aracı | uzay istasyonu | denizaltı | uçurtma = Taş ve toprak örneklerini inceler.
? İlk yapay uydunun adı nedir? | Sputnik | Türksat | Apollo | Göktürk = 1957'de uzaya gönderildi.
? Hangisi Türkiye'nin uydusudur? | Türksat | Sputnik | Hubble | Samanyolu = Televizyon ve haberleşme için kullanılır.
d Uzay istasyonunda eşyalar havada süzülür. | D
b Uzaya çıkmak için güçlü motorlu ___ kullanılır. | roket/roketler
`),ek(`
## sb-at-butce
? Haftada 20 lira biriktiren biri 8 haftada kaç lira biriktirir? | 160 | 28 | 80 | 120 = 8 × 20 = 160.
? Almak istediğin şey için bir gün beklemek ne sağlar? | gerekli olup olmadığını düşünmeyi | fiyatın artmasını | paranın bitmesini | ürünün eskimesini = Çoğu istek bir gün sonra geçer.
## sb-at-teknoloji
? Gözleri dinlendirmek için ne yapılır? | ara verip uzağa bakılır | ekrana yaklaşılır | ışık kapatılır | hızlı okunur = 20 dakikada bir 20 saniye uzağa bakmak iyi gelir.
? Bozuk telefon nereye atılmalıdır? | elektronik atık kutusuna | cam kutusuna | bahçeye | lavaboya = İçindeki maddeler doğaya zarar verir.
## sb-ut-bolge
? Yüzölçümü en büyük ilimiz hangisidir? | Konya | İstanbul | Rize | Yalova = En kalabalık ilimiz ise İstanbul'dur.
? Yazları en sıcak geçen bölgemiz hangisidir? | Güneydoğu Anadolu | Karadeniz | Marmara | Doğu Anadolu = Şanlıurfa'da yazın sıcaklık 40 dereceyi aşabilir.
## sb-ut-bayram
? 10 Kasım'da saygı duruşu saat kaçta yapılır? | 09.05 | 10.00 | 12.00 | 08.30 = Atatürk'ün vefat ettiği saattir.
? 15 Temmuz hangi günün adıdır? | Demokrasi ve Millî Birlik Günü | Zafer Bayramı | Cumhuriyet Bayramı | Çocuk Bayramı = 2016'daki darbe girişimine karşı duruş anılır.
## sb-gb-ataturk
? Atatürk hangi terimi Türkçeye kazandırmıştır? | üçgen | televizyon | futbol | internet = Yazdığı geometri kitabında Türkçe terimler türetti.
? Yeni Türk harfleri hangi yıl kabul edildi? | 1928 | 1920 | 1938 | 1919 = Okuma yazma öğrenmek kolaylaştı.
## sb-cg-iklim
? Dağların kıyıya paralel olması Karadeniz'de neye yol açar? | bol yağışa | kuraklığa | çöle | kum fırtınasına = Nemli hava dağlara çarpıp yükselir ve yağış bırakır.
? Karadeniz'de evlerin çatısı neden diktir? | yağmur ve kar aksın diye | rüzgâr girsin diye | güneş gelsin diye | kuş konsun diye = Çok yağış alan yerde su çatıda birikmez.
## sb-cg-bitki
? Bozkır bitkileri ne zaman sararır? | yazın | ilkbaharda | yağmurdan sonra | hiç sararmaz = Yaz kuraklığında otlar kurur.
? Dağda yukarı çıkıldıkça sıcaklık nasıl değişir? | düşer | artar | değişmez | iki katına çıkar = Bu yüzden bitkiler de değişir.
## sb-cg-komsu
? Kapıkule sınır kapısı hangi ülkeye açılır? | Bulgaristan | İran | Irak | Gürcistan = Edirne'dedir ve Avrupa'ya açılan önemli kapıdır.
? En kısa kara sınırımız hangisiyledir? | Nahçıvan (Azerbaycan) | Suriye | İran | Yunanistan = Yaklaşık 18 kilometredir.
## sb-cg-kita
? Türkiye hangi iki kıtada yer alır? | Asya ve Avrupa | Asya ve Afrika | Avrupa ve Afrika | Avrupa ve Amerika = Boğazlar iki kıtayı ayırır.
? En küçük kıta hangisidir? | Okyanusya | Asya | Afrika | Avrupa = Kanguru ve koala burada yaşar.
## sb2-anadolu
? Çatalhöyük'te evlere nereden girilirdi? | damdan | pencereden | bahçeden | tünelden = Evler bitişik yapıldığı için sokak yoktu.
? Midas hangi uygarlığın kralıdır? | Frigler | Hititler | Urartular | Lidyalılar = Başkentleri Ankara yakınındaki Gordion'du.
## sb2-selcuklu-osmanli
? Osmanlı Devleti'ni kim kurdu? | Osman Bey | Alparslan | Fatih Sultan Mehmet | Kanuni = Devlet adını ondan almıştır.
? Darüşşifa bugünkü hangi kurumun karşılığıdır? | hastane | okul | postane | banka = Hastalar müzik ve su sesiyle de tedavi edilirdi.
## sb2-cumhuriyet
? Cumhuriyetten önce ülkeyi kim yönetirdi? | padişah | cumhurbaşkanı | vali | muhtar = Yönetim babadan oğula geçerdi.
? Ankara hangi yıl başkent oldu? | 1923 | 1919 | 1938 | 1453 = Cumhuriyetin ilanından birkaç gün önce, 13 Ekim'de.
## sb2-zaman-seridi
? Zaman şeridinde en başta hangi tarih yer alır? | MÖ 3000 | MÖ 1000 | MS 500 | MS 1453 = Milattan önceki yıllarda sayı büyüdükçe tarih eskir.
? Tarih çağları hangi buluşla başlar? | yazı | telefon | uçak | televizyon = Yazıdan önceki döneme tarih öncesi denir.
## sb2-gelenek
? Köylülerin işi birlikte yapmasına ne denir? | imece | bütçe | hutbe | kongre = Tarla ve yol işleri böyle kolaylaşır.
? Ahilik teşkilatını kim kurmuştur? | Ahi Evran | Mevlana | Osman Bey | Yunus Emre = Esnafın dürüst çalışmasını sağlamıştır.
## sb2-oyunlar
? Kuyulara taş dağıtılarak oynanan Türk zekâ oyunu hangisidir? | mangala | seksek | körebe | saklambaç = Saymayı ve plan yapmayı geliştirir.
? Körebede ebenin nesi bağlanır? | gözü | eli | ayağı | saçı = Ötekileri görmeden yakalamaya çalışır.
## sb2-kultur-miras
? Safranbolu evleri hangi ildedir? | Karabük | İzmir | Van | Antalya = UNESCO Dünya Mirası Listesi'ndedir.
? Hangisi somut olmayan kültürel mirastır? | türkü | köprü | saray | heykel = Dokunulamaz, söylenerek yaşatılır.
## sb2-iletisim-hak
? Başkasının mesajını izinsiz okumak neye aykırıdır? | haberleşmenin gizliliğine | trafik kuralına | oyun kuralına | hiçbirine = Bu hak Anayasa ile korunur.
? Mesajda bütün harfleri büyük yazmak ne anlama gelir? | bağırmak | gülmek | fısıldamak | teşekkür etmek = İnternette kaba bulunan bir davranıştır.
## sb2-harita-oku
? Ülke ve il sınırlarını gösteren harita hangisidir? | siyasi harita | fiziki harita | iklim haritası | yol krokisi = Her il ya da ülke farklı renkle boyanır.
? Dünya'nın en doğru modeli hangisidir? | küre | kroki | düz harita | fotoğraf = Dünya da yuvarlaktır.
## sb2-yon-bulma
? Öğle vakti ülkemizde çubuğun gölgesi hangi yönü gösterir? | kuzeyi | güneyi | doğuyu | batıyı = Güneş güneydedir, gölge ters yana düşer.
? Kuzeydoğunun tersi hangi ara yöndür? | güneybatı | kuzeybatı | güneydoğu | kuzey = Hem kuzey hem doğu tersine çevrilir.
## sb2-yer-sekli
? En büyük adamız hangisidir? | Gökçeada | Bozcaada | Büyükada | Akdamar = Ege Denizi'nde, Çanakkale iline bağlıdır.
? Akarsuyun denize dökülürken biriktirdiği düzlüğe ne denir? | delta | plato | boğaz | burun = Çukurova ve Bafra buna örnektir.
## sb2-hava-iklim
? Rüzgâr hızını hangi araç ölçer? | anemometre | termometre | terazi | cetvel = Rüzgârla dönen küçük kepçeleri vardır.
? Meteorolojinin kırmızı uyarısı ne anlatır? | çok tehlikeli hava | güneşli hava | tatil günü | hafif rüzgâr = Zorunlu olmadıkça dışarı çıkılmaz.
## sb2-deprem
? Depremi ölçen araç hangisidir? | sismograf | termometre | barometre | pusula = Yerin sarsıntısını çizgilerle kaydeder.
? Deprem sırasında açık havadaysan ne yaparsın? | bina ve direklerden uzaklaşırım | duvara yaslanırım | binaya girerim | ağaca çıkarım = Üstümüze bir şey düşme tehlikesi azalır.
## sb2-tarim
? Gülüyle ünlü ilimiz hangisidir? | Isparta | Rize | Manisa | Kars = Gül yağı ve gül suyu üretilir.
? GAP kapsamındaki en büyük baraj hangisidir? | Atatürk Barajı | Keban | Hirfanlı | Sarıyar = Fırat Nehri üzerindedir.
## sb2-tuketici
? Garanti belgesi en çok hangi ürün için saklanır? | televizyon | ekmek | defter | elma = Bozulursa ücretsiz onarım istenebilir.
? İhtiyacın olmayan indirimli ürünü almak nedir? | israf | tasarruf | kazanç | zorunluluk = Harcanmayan para, indirimden daha çok kazandırır.
## sb2-butce
? Malların para kullanılmadan değiştirilmesine ne denir? | takas | bütçe | indirim | vergi = Paradan önce insanlar böyle alışveriş yapardı.
? 240 lira için haftada 30 lira ayıran biri kaç haftada biriktirir? | 8 | 6 | 10 | 7 = 240 ÷ 30 = 8.
## sb2-hak-sorumluluk
? Konuşma hakkının yanındaki sorumluluk hangisidir? | başkasını dinlemek | hep konuşmak | bağırmak | susturmak = Her hakkın yanında bir sorumluluk vardır.
? Aynı kişi okulda öğrenci, evde kardeş olabilir. Bunlara ne denir? | rol | meslek | hak | kural = Rollerimiz sorumluluklarımızı değiştirir.
## sb2-yonetim
? Kaç yaşını dolduran vatandaş oy kullanabilir? | 18 | 10 | 15 | 25 = Seçme hakkı 18 yaşında başlar.
? Yasaları kim yapar? | TBMM | belediye | muhtar | mahkeme = Buna yasama görevi denir.
## sb2-dunya-ulke
? Çin Seddi hangi ülkededir? | Çin | Japonya | Mısır | Brezilya = Dünyanın en uzun duvarıdır.
? Çocuklar için çalışan uluslararası kurum hangisidir? | UNICEF | TEMA | AFAD | TDK = Birleşmiş Milletler'e bağlıdır.
## sb2-dayanisma
? Lösemili çocuklara yardım eden kuruluş hangisidir? | LÖSEV | TEMA | AKUT | PTT = Tedavi ve eğitim desteği verir.
? Sivil toplum kuruluşları ne ile çalışır? | gönüllüler ve bağışlarla | kâr amacıyla | yalnız vergiyle | reklam satarak = Amaçları para kazanmak değildir.
## sb2-muze
? Çingene Kızı mozaiği hangi ilimizdeki müzededir? | Gaziantep | Konya | Ankara | Trabzon = Zeugma Mozaik Müzesi'nde sergilenir.
? Müzede flaş neden kullanılmaz? | eserlerin rengini soldurabilir | ses çıkarır | eseri ısırır | kapıyı kapatır = Güçlü ışık eski boyalara zarar verir.
`),yeniKonu("sosyal",`
# Haklar, Ekonomi, Dünya
## sb3-turk-dunyasi | Türk Dünyası
- Türklerin ana yurdu Orta Asya'dır.
- Orhun Yazıtları, Türk adının geçtiği ilk yazılı belgelerimizdendir.
? Azerbaycan'ın başkenti neresidir? | Bakü | Taşkent | Bişkek | Astana = Hazar Denizi kıyısındadır.
? Türklerin ana yurdu neresidir? | Orta Asya | Afrika | Amerika | Avustralya = Atalarımız oradan batıya göç etmiştir.
? Orhun Yazıtları bugün hangi ülkededir? | Moğolistan | Türkiye | Mısır | Japonya = Yaklaşık 1.300 yıl önce dikilmiştir.
? Nevruz neyin gelişini kutlar? | baharın | kışın | gecenin | okulun = 21 Mart'ta gece ile gündüz eşitlenir.
? Özbekistan'ın başkenti hangisidir? | Taşkent | Aşkabat | Lefkoşa | Bakü = Aşkabat, Türkmenistan'ın başkentidir.
? Hangisi geleneksel Türk sporudur? | cirit | beyzbol | kriket | ragbi = At üstünde değnek atarak oynanır.
d Kırgızistan'ın başkenti Bişkek'tir. | D
b Kuzey Kıbrıs Türk Cumhuriyeti'nin başkenti ___ dır. | Lefkoşa
# Kültür ve Toplum
## sb3-ulasim | Ulaşım Yolları ve Ticaret
- Deniz yolu ağır yükler için en ucuz, hava yolu en hızlı ulaşımdır.
- İpek Yolu Çin'den Avrupa'ya uzanır ve Anadolu'dan geçerdi.
? İpek Yolu nereden başlardı? | Çin | Türkiye | Mısır | İspanya = İpeğin yapıldığı yer Çin'di.
? En hızlı ulaşım hangisidir? | hava yolu | deniz yolu | kara yolu | demir yolu = Ancak öteki yollardan daha pahalıdır.
? Başka ülkeye ürün satmaya ne denir? | ihracat | ithalat | takas | bütçe = İthalat ise başka ülkeden almaktır.
? Asya ile Avrupa'yı deniz altından birleştiren tren hattı hangisidir? | Marmaray | Bağdat Hattı | Metrobüs | Teleferik = İstanbul Boğazı'nın altından geçer.
? Kervanlarda en çok hangi hayvan kullanılırdı? | deve | kaplan | fil | geyik = Uzun süre susuz yürüyebilir ve ağır yük taşır.
? Petrol uzak yerlere en çok neyle taşınır? | boru hattı ve gemiyle | bisikletle | uçurtmayla | atla = Boru hattı kesintisiz taşıma sağlar.
d Deniz yolu, çok ağır yükler için ucuz bir taşımadır. | D
b Baharat Yolu ___ ülkesinden başlardı. | Hindistan
`),ek(`
## en-at-hava
? "Foggy" hangi havayı anlatır? | sisli | karlı | güneşli | rüzgârlı = Fog sis demektir.
? "In winter I make a ___." cümlesine hangisi uygundur? | snowman | kite | sandcastle | flower = Kışın kardan adam (snowman) yapılır.
## en-at-gunluk
? "She ___ breakfast at eight." cümlesine hangisi gelir? | has | have | haves | having = She ile have, has olur.
? "Never" ne demektir? | asla | her zaman | bazen | genellikle = "I never shout." Asla bağırmam.
## en-ar-yer
? "Between the trees" ne demektir? | ağaçların arasında | ağaçların altında | ağacın üstünde | ağacın içinde = Between, iki şeyin arasında demektir.
? "There ___ three books on the desk." cümlesine hangisi gelir? | are | is | am | be = Birden çok varlık için there are kullanılır.
## en-ar-can
? "A penguin can swim but it ___ fly." cümlesine hangisi gelir? | can't | can | is | does = Penguen uçamaz.
? "I can swim very well." ne demektir? | Çok iyi yüzebilirim. | Yüzemem. | Yüzmek isterim. | Yüzmeyi sevmem. = Very well "çok iyi" demektir.
## en-mw-aile
? "Ali's sister" ne demektir? | Ali'nin kız kardeşi | Ali ve kız kardeşi | Ali'nin annesi | Ali bir kardeş = 's sahiplik bildirir.
? "Parents" ne demektir? | anne ve baba | kardeşler | kuzenler | dedeler = İkisini birlikte anlatır.
## en-mw-hayvan
? "Mouse" sözcüğünün çoğulu hangisidir? | mice | mouses | mouse | mices = Kurala uymayan çoğuldur.
? "It's big and grey. It has got a long nose." Bu hangi hayvandır? | elephant | cat | duck | snake = Büyük, gri ve uzun burunlu: fil.
## en2-greet
? Akşam biriyle karşılaşınca ne denir? | Good evening. | Good night. | Good morning. | Goodbye. = Good night ayrılırken ya da yatarken söylenir.
? "Nice to meet you." ne zaman söylenir? | ilk tanışınca | yatarken | yemek yerken | kızınca = "Tanıştığıma memnun oldum." demektir.
## en2-numbers
? 13 sayısının İngilizcesi hangisidir? | thirteen | thirty | three | thirsty = -teen onlu sayılar, -ty onluklar içindir.
? "Six times two is ___." boşluğa hangisi gelir? | twelve | eight | four | twenty = 6 × 2 = 12.
## en2-colors
? "Light blue" ne demektir? | açık mavi | koyu mavi | mavi ışık yok | mor = Light açık, dark koyu demektir.
? "Blue and yellow make ___." boşluğa hangisi gelir? | green | orange | purple | pink = Mavi ile sarı yeşili oluşturur.
## en2-body
? "Foot" sözcüğünün çoğulu hangisidir? | feet | foots | feets | footes = Tooth, teeth gibi içten değişir.
? "I've got a toothache." diyen kişinin neresi ağrıyor? | dişi | başı | ayağı | kulağı = Tooth diş, ache ağrı demektir.
## en2-school
? Uzaktaki birden çok eşya için hangisi kullanılır? | those | this | these | that = That'in çoğulu those'dur.
? "Sharpener" ne demektir? | kalemtıraş | silgi | makas | cetvel = Sharp keskin, sivri demektir.
## en2-animals2
? "Kitten" hangi hayvanın yavrusudur? | kedi | köpek | koyun | inek = Köpek yavrusu ise puppy'dir.
? "Camels live in the ___." boşluğa hangisi gelir? | desert | sea | nest | fridge = Develer çölde yaşar.
## en2-house
? "I cook in the ___." boşluğa hangisi uygundur? | kitchen | bedroom | garden | bathroom = Yemek mutfakta yapılır.
? "Wardrobe" ne demektir? | gardırop | buzdolabı | halı | lamba = Giysilerimizi koyduğumuz dolaptır.
## en2-food2
? "How much is it?" sorusu neyi sorar? | fiyatı | rengi | adı | saati = Alışverişte "Ne kadar?" demektir.
? "Cherry" sözcüğünün çoğulu hangisidir? | cherries | cherrys | cherryes | cherry's = y düşer, -ies gelir.
## en2-time
? 3.15'in İngilizcesi hangisidir? | quarter past three | quarter to three | half past three | three o'clock = Quarter çeyrek, past geçiyor demektir.
? "Watch" isim olarak ne demektir? | kol saati | duvar saati | dakika | takvim = Duvar saati clock'tur.
## en2-days
? "My birthday is ___ July." boşluğa hangisi gelir? | in | on | at | under = Ayların önüne in gelir.
? "Tomorrow" ne demektir? | yarın | dün | bugün | hafta sonu = Dün yesterday, bugün today'dir.
## en2-sports
? "I ___ swimming on Saturday." boşluğa hangisi gelir? | go | play | do | make = -ing ile biten sporlarda go kullanılır.
? "Well done!" ne demektir? | Aferin! | Dikkat et! | Haydi! | Hoşça kal! = Başarılı olan birine söylenir.
## en2-clothes2
? "Striped" ne demektir? | çizgili | puantiyeli | düz | parlak = Stripe çizgi demektir.
? Mağazada giysiyi denemek için ne deriz? | Can I try it on? | How old are you? | Where are you from? | What time is it? = "Deneyebilir miyim?" demektir.
## en2-city
? "Yürüyerek" İngilizcede nasıl söylenir? | on foot | by foot bus | by walk | in foot = Araçlarda by, yürürken on foot kullanılır.
? "Turn left." ne demektir? | Sola dön. | Sağa dön. | Düz git. | Dur. = Left sol, right sağdır.
## en2-feelings
? "I'm happy ___ it's my birthday." boşluğa hangisi gelir? | because | but | or | under = Neden bildirirken because kullanılır.
? "Tired" ne demektir? | yorgun | kızgın | utangaç | heyecanlı = Çok koşunca "I'm tired." deriz.
## en2-classroom2
? "Repeat after me." ne demektir? | Benden sonra tekrar et. | Beni bekle. | Bana bak. | Kitabı kapat. = Repeat tekrar etmek demektir.
? Bir sözcüğün anlamını nasıl sorarız? | What does it mean? | How old is it? | Where is it? | What time is it? = "Ne demek?" sorusudur.
## en2-story
? "Once upon a time" ne demektir? | Bir varmış bir yokmuş | Sonunda | Görüşürüz | Her sabah = Masallar bu sözle başlar.
? Hikâyede köpek nerede bulunmuştur? "Max is in the box!" | kutunun içinde | arabanın altında | ağacın arkasında | parkta = In the box, kutunun içinde demektir.
## en2-wh
? "Which" ne demektir? | hangi | kim | nerede | nasıl = "Which colour?" hangi renk demektir.
? "___ is that man? He is my uncle." boşluğa hangisi gelir? | Who | When | Where | How many = Kişiyi sorarken who kullanılır.
## en2-dialog
? "Thank you." sözüne nasıl karşılık verilir? | You're welcome. | Sorry. | Excuse me. | Hello. = "Rica ederim." demektir.
? Birinin dikkatini çekip yol sorarken önce ne denir? | Excuse me. | Sorry, I can't. | Good night. | The end. = "Affedersiniz." demektir.
`),yeniKonu("ingilizce",`
# Everyday English
## en3-party | My Birthday Party (Doğum Günüm)
- "Happy birthday!" "Doğum günün kutlu olsun!" demektir.
- Ay adında in, tam tarihte on kullanılır: in May, on 14 May.
? "Present" partide ne demektir? | hediye | mum | konuk | balon = Gift de aynı anlama gelir.
? "Make a wish!" ne demektir? | Dilek tut! | Mumları üfle! | Pastayı kes! | Dans et! = Wish dilek demektir.
? "My birthday is ___ 14 May." boşluğa hangisi gelir? | on | in | at | to = Tam tarihlerde on kullanılır.
? "Candle" ne demektir? | mum | pasta | davetiye | kart = Yaşımız kadar mum yakarız.
? "This is for you." cümlesi ne zaman söylenir? | hediye verirken | giderken | yatarken | saat sorarken = "Bu senin için." demektir.
? Partiye çağrı kartına ne denir? | invitation | candle | guest | balloon = Invitation davetiye demektir.
d "Happy birthday!" doğum günü kutlamasıdır. | D
b "Pasta" sözcüğünün İngilizcesi ___ dir. | cake
# Everyday English
## en3-nature | Nature and Environment (Doğa)
- Işık ve televizyon için turn on, turn off; kapı ve pencere için open, close denir.
- Let's "haydi ... yapalım" anlamında öneri bildirir.
? "Recycle paper." ne ister? | Kâğıdı geri dönüştürmeyi | Kâğıdı yırtmayı | Kâğıt almayı | Kâğıda yazmayı = Recycle geri dönüştürmek demektir.
? "Rainbow" ne demektir? | gökkuşağı | gökyüzü | yağmurluk | bulut = Rain yağmur, bow yay demektir.
? "___ clean the park." cümlesine öneri için hangisi gelir? | Let's | Don't | Where | Can't = "Haydi parkı temizleyelim." olur.
? "Island" ne demektir? | ada | göl | dağ | nehir = s harfi okunmaz.
? "Don't pick the flowers." ne demektir? | Çiçekleri koparma. | Çiçekleri sula. | Çiçek dik. | Çiçek al. = Don't olumsuz emir yapar.
? "Save water." ne ister? | suyu boşa harcamamayı | suyu dökmeyi | yüzmeyi | su almayı = Save burada tasarruf etmek demektir.
d "Turn on" bir aleti açmak demektir. | D
b "Ağaç" sözcüğünün İngilizcesi ___ dir. | tree
`),ek(`
## dk-at-nezaket
? Yakınını kaybeden birine ne söylenir? | Başınız sağ olsun. | Afiyet olsun. | Kolay gelsin. | Hayırlı olsun. = Acısını paylaştığımızı gösterir.
? "Teşekkür ederim" sözüne nasıl karşılık verilir? | Rica ederim. | Özür dilerim. | Günaydın. | Afiyet olsun. = Yapılan iyiliğin seve seve yapıldığını anlatır.
## dk-at-paylas
? Sadaka taşlarının yararı neydi? | alan kişi utanmazdı | taş satılırdı | yol gösterirdi | su verirdi = Veren ve alan birbirini görmezdi.
? "Askıda ekmek" ne demektir? | ihtiyacı olan için parası ödenmiş ekmek | bayat ekmek | asılarak pişen ekmek | pahalı ekmek = İhtiyacı olan kişi ekmeği ücretsiz alır.
## dk-gd-emanet
? Ödünç aldığın kitap yırtılırsa ne yapmalısın? | söyleyip telafi etmeliyim | saklamalıyım | başkasını suçlamalıyım | geri vermemeliyim = Dürüst davranmak güveni korur.
? "Yalancı Çoban" hikâyesi ne öğretir? | yalan güveni yok eder | kurtlar iyidir | çobanlık kolaydır | bağırmak eğlencelidir = Doğru söylediğinde bile kimse inanmadı.
## dn2-sukur
? Nimeti israf etmemek şükrün hangi yönüdür? | davranışla şükür | dille şükür | yazıyla şükür | hiçbiri = Nimeti korumak da şükürdür.
? Kanaatkâr kişi nasıl davranır? | çalışır ama açgözlü olmaz | hiç çalışmaz | hep başkasını kıskanır | her şeyi ister = Elindekinin değerini bilir.
## dn2-sabir
? "Gel, ne olursan ol yine gel." sözü kime ait bilinir? | Mevlana | Nasreddin Hoca | Evliya Çelebi | Mimar Sinan = Hoşgörü çağrısı olarak tanınır.
? Zarar veren bir davranışa hoşgörü gösterilir mi? | hayır, durdurmak gerekir | evet, her zaman | yalnız gülünür | saklanır = Hoşgörü zarara göz yummak değildir.
## dn2-komsuluk
? "Ev alma, komşu al." atasözü ne anlatır? | iyi komşunun değerini | evlerin pahalı olduğunu | taşınmanın zorluğunu | evin rengini = İyi komşu, evden bile değerlidir.
? Akrabalarla ilişkiyi sürdürmeye ne denir? | sılairahim | sadaka | hicret | hatim = Ziyaret etmek ve aramak buna örnektir.
## dn2-bayram
? Ramazan Bayramı kaç gün sürer? | 3 | 4 | 7 | 1 = Kurban Bayramı ise 4 gündür.
? Dinî bayramlar neden her yıl yaklaşık 11 gün erken gelir? | hicri yıl daha kısa olduğu için | yaz uzadığı için | okullar kapandığı için | haftalar değiştiği için = Hicri takvim Ay'a göredir ve yaklaşık 354 gündür.
## dn2-cami
? Hutbe caminin hangi bölümünde okunur? | minberde | mihrapta | minarede | şadırvanda = Minber merdivenli, yüksek bir yerdir.
? Namazda dönülen yöne ne denir? | kıble | kürsü | kubbe | kandil = Mekke'deki Kâbe'nin yönüdür.
## dn2-dua
? Kevser suresi kaç ayettir? | 3 | 7 | 10 | 286 = Üç ayetiyle Kur'an'ın en kısa suresidir.
? Sınavı için dua eden öğrenci başka ne yapmalıdır? | çalışmalı | yalnız beklemeli | uyumalı | sınava girmemeli = Dua çalışmanın yerini tutmaz.
## dn2-yardim
? Ramazan ayında verilen yardımın adı nedir? | fitre | hac | ezan | hutbe = İhtiyacı olanlar da bayramı sevinçle karşılar.
? Çeşme yaptırmak neden değerli bir iyiliktir? | yararı uzun süre sürer | çabuk biter | gizli kalır | yalnız yapana yarar = Bunlara sadaka-i cariye denir.
## dn2-emanet2
? Sözünü tutamayacağını anlayınca ne yapmalısın? | haber verip özür dilemeliyim | saklanmalıyım | unuttum demeliyim | başkasını suçlamalıyım = Dürüstçe haber vermek güveni korur.
? Söz vermeden önce ne yapılmalı? | yapıp yapamayacağımız düşünülmeli | hemen evet denmeli | gülünmeli | konu değiştirilmeli = Tutamayacağımız sözü vermemeliyiz.
## dn2-doga
? Osmanlı yapılarının duvarlarına kuşlar için ne yapılırdı? | kuş evi | havuz | tuzak | merdiven = Bugün eski camilerde hâlâ görülebilir.
? Bir hayvan ısırırsa önce ne yapılır? | yara su ve sabunla yıkanır | saklanır | yara bantlanıp unutulur | hayvan kovalanır = Sonra hemen büyüğe söylenir ve doktora gidilir.
## dn2-adab
? Otobüse binerken önce ne yapılır? | inenlere yol verilir | itilerek binilir | bağırılır | kapı kapatılır = Önce inenler inerse herkes rahat eder.
? Yemeği yapan kişiye ne söylenir? | Elinize sağlık. | Geçmiş olsun. | Güle güle. | Başınız sağ olsun. = Emeğine teşekkür etmiş oluruz.
`),yeniKonu("din",`
# Değerlerimiz 2
## dn3-peygamberler | Peygamberler ve Kutsal Kitaplar
- İlk peygamber Hz. Âdem, son peygamber Hz. Muhammed'dir.
- Dört büyük kutsal kitap Tevrat, Zebur, İncil ve Kur'an-ı Kerim'dir.
? İlk peygamber kimdir? | Hz. Âdem | Hz. Nuh | Hz. İsa | Hz. Musa = Son peygamber ise Hz. Muhammed'dir.
? İncil hangi peygambere gönderilmiştir? | Hz. İsa | Hz. Musa | Hz. Davut | Hz. Nuh = Tevrat Hz. Musa'ya gönderilmiştir.
? Sabrıyla tanınan peygamber hangisidir? | Hz. Eyüp | Hz. Nuh | Hz. Davut | Hz. İsmail = "Eyüp sabrı" sözü buradan gelir.
? Hz. Yusuf kardeşlerine ne yaptı? | bağışladı | cezalandırdı | uzaklaştırdı | tanımadı = Affetmenin değerini gösterir.
? Kur'an'da kaç peygamberin adı geçer? | 25 | 5 | 114 | 30 = 114 sure, 30 ise cüz sayısıdır.
? Hz. Nuh neyle tanınır? | gemisiyle | kuyusuyla | asasıyla | bahçesiyle = Tufanda inananları ve hayvanları gemiye almıştır.
d Zebur, Hz. Davut'a gönderilmiştir. | D
b Tevrat, Hz. ___ peygambere gönderilmiştir. | Musa
`),ek(`
## ih2-empati
? "Bunda üzülecek ne var?" sözü neden doğru değildir? | duyguyu küçümser | çok uzundur | soru cümlesidir | naziktir = Karşımızdakinin duygusunu önemsemediğimizi gösterir.
? Empati kurmak aynı fikirde olmak mıdır? | hayır, anlamaktır | evet, her zaman | yalnız dostlarla | yalnız kavgada = Katılmasak da karşımızdakini anlayabiliriz.
## ih2-zorbalik
? Şaka ile zorbalık arasındaki fark nedir? | zorbalıkta biri üzülür | şaka uzun sürer | zorbalık komiktir | fark yoktur = Şakada iki taraf da eğlenir.
? Okulda zorbalık için kimden destek alınır? | rehber öğretmenden | servis şoföründen | kantinciden | kimseden = Bütün öğretmenlere de anlatabilirsin.
## ih2-ozel-hayat
? Seni rahatsız eden bir dokunuş olursa ne yaparsın? | hayır der, büyüğüme anlatırım | sır olarak saklarım | utanır susarım | önemsemem = Bu tür sırlar hiçbir zaman saklanmaz.
? İnternetten silinen fotoğraf için hangisi doğrudur? | kopyası kalabilir | tamamen yok olur | herkes unutur | sahibine döner = Başkaları önceden kaydetmiş olabilir.
## ih2-katilim
? İyi bir görüş neyi içerir? | gerekçe ve öneri | bağırmayı | hakareti | yalnız şikâyeti = Nedenini ve önerini söylemek ikna eder.
? Seçimde oylar nasıl sayılır? | herkesin önünde | gizli odada tek başına | sayılmaz | evde = Açık sayım güven sağlar.
## ih2-engel
? Rehber köpek görevdeyken ne yapılmamalıdır? | okşanmamalı | yol verilmemeli | sessiz olunmamalı | uzak durulmamalı = Dikkati dağılırsa sahibi tehlikeye girebilir.
? İşitme engelli izleyici için televizyonda ne kullanılır? | altyazı | kılavuz yol | rampa | baston = İşaret dili çevirisi de kullanılır.
## ih2-barinma
? Temiz su hangi hakla ilgilidir? | beslenme ve sağlık | oyun | seçme | haberleşme = Temiz su olmadan sağlıklı yaşanamaz.
? Savaş nedeniyle başka ülkeye sığınan kişiye ne denir? | mülteci | turist | sporcu | muhtar = Ülkesinden zorunlu olarak ayrılmıştır.
## ih2-cevre-hak
? Çevreyi korumak kimin ödevidir? | devletin ve vatandaşların | yalnız çiftçilerin | yalnız çocukların | kimsenin = Anayasa'nın 56. maddesinde yazar.
? "Dünyayı çocuklarımızdan ödünç aldık." sözü ne anlatır? | gelecek için korumamız gerektiğini | borç para aldığımızı | dünyanın satıldığını | çocukların zengin olduğunu = Ödünç alınan şey temiz ve sağlam geri verilir.
`),yeniKonu("insan",`
# Haklarımızla Yaşamak
## ih3-duygu | Duygularımı Tanıyorum
- Bütün duygular doğaldır; önemli olan onları kimseye zarar vermeden göstermektir.
- Duygunun adını koymak onu yönetmenin ilk adımıdır.
? Öfkelenince yapılacak en doğru şey hangisidir? | derin nefes almak | vurmak | eşya kırmak | hakaret etmek = Nefes almak bedenimizi sakinleştirir.
? Korkunca bedenimizde ne olur? | kalbimiz hızlanır | boyumuz uzar | saçımız kısalır | sesimiz kaybolur = Beden tehlikeye hazırlanır.
? Duyguyu yönetmenin ilk adımı nedir? | adını koymak | saklamak | başkasını suçlamak | unutmak = "Şu an kızgınım." demek yardımcı olur.
? "Erkekler ağlamaz." sözü nasıldır? | yanlıştır | bilimseldir | bir kuraldır | bir yasadır = Ağlamak herkes için doğaldır.
? Haksızlık karşısında en çok hangi duygu doğar? | öfke | sevinç | uyku | açlık = Öfke bize bir haksızlığı haber verebilir.
? Uzun süre üzgün hisseden bir çocuk ne yapmalıdır? | güvendiği yetişkinle konuşmalı | kimseye söylememeli | okula gitmemeli | gülmeye zorlanmalı = Destek almak iyileştirir.
d Yardım istemek güçlü bir davranıştır. | D
b Beklemediğimiz bir olay karşısında ___ yaşarız. | şaşkınlık
# Haklarımızla Yaşamak
## ih3-baris | Barış ve Arkadaşlık
- Barış, sorunları şiddetle değil konuşarak çözmektir.
- Seni yanlış bir işe zorlayana "Hayır" demek hakkındır.
? "Yurtta sulh, cihanda sulh." sözü kime aittir? | Atatürk | Mevlana | Yunus Emre | Mimar Sinan = Hem ülkede hem dünyada barışı öğütler.
? Zeytin dalı neyin simgesidir? | barışın | savaşın | hızın | korkunun = Beyaz güvercin de barışı simgeler.
? Arkadaşın seni yanlış bir işe zorlarsa ne dersin? | Hayır, istemiyorum. | Tamam, yapalım. | Kimse görmesin. | Sen bilirsin. = "Hayır" demek hakkındır.
? Tartışmada hangisi barışı korur? | sakin konuşmak | bağırmak | itmek | küsüp dedikodu yapmak = Konuşarak anlaşmaya diyalog denir.
? İyi arkadaş yanlış yaptığında ne yapar? | dostça uyarır | alay eder | herkese anlatır | görmezden gelir = Uyarmak, değer vermektir.
? "Sulh" sözcüğü ne demektir? | barış | savaş | oyun | yol = Eski dilden gelen bir sözcüktür.
d Barış, herkesin hakkının korunmasıyla sağlanır. | D
b Barışın simgesi beyaz ___ dir. | güvercin
`),ek(`
## tg2-isaret
? Kahverengi levha neyi gösterir? | turistik yeri | otoyolu | tehlikeyi | yasağı = Müze ve ören yerlerinin yolunu gösterir.
? Ters üçgen levha ne bildirir? | yol ver | dur | park et | okul var = Öteki yoldaki araca öncelik tanınır.
## tg2-servis
? Eşyan servisin altına düşerse ne yaparsın? | rehber personele söylerim | hemen eğilir alırım | altına girerim | servisi iterim = Sürücü aracın altını göremez.
? Servisten hangi yana inilir? | kaldırım tarafına | yolun ortasına | sürücü tarafına | arka camdan = Yola inmek çok tehlikelidir.
## tg2-gorunur
? Sürücünün aynadan göremediği yere ne denir? | kör nokta | yaya geçidi | kavşak | refüj = Büyük araçların hemen yanı buna örnektir.
? Karanlıkta en uzaktan hangisi fark edilir? | reflektör | koyu mont | açık renk giysi | siyah çanta = Yaklaşık 140 metreden parlar.
## tg2-kask
? Çatlayan kask ne yapılmalıdır? | yenisi alınmalı | bantlanmalı | boyanmalı | kullanılmaya devam edilmeli = Çatlak kask darbeyi emmez.
? Elektrikli scooter kullanmak için en az kaç yaşında olmak gerekir? | 15 | 9 | 12 | 7 = Daha küçükler için hem yasak hem tehlikelidir.
## tg2-ilkyardim
? Giysisi tutuşan kişi ne yapmalıdır? | durup yatmalı ve yuvarlanmalı | hızla koşmalı | rüzgâra çıkmalı | zıplamalı = Koşmak alevi büyütür, yuvarlanmak söndürür.
? Yangında dumandan nasıl korunulur? | yere yakın ilerleyerek | ayakta koşarak | asansöre binerek | pencere önünde uyuyarak = Duman yükselir, temiz hava aşağıdadır.
`),yeniKonu("trafik",`
# Trafikte güvenlik
## tg3-isik | Trafik Işıkları ve Trafik Polisi
- Trafik polisinin işareti, trafik ışığından önce gelir.
- Yanıp sönen sarı ışık "yavaşla, dikkatli geç" demektir.
? Işık yeşil ama polis "dur" diyorsa ne yapılır? | durulur | geçilir | korna çalınır | geri dönülür = Trafik polisinin işareti ışıktan önce gelir.
? Yanıp sönen sarı ışık ne bildirir? | yavaşla, dikkatli geç | hızlan | geri git | park et = Çevreyi kontrol ederek geçilir.
? Yaya ışığında yürüyen yeşil adam ne demektir? | geçebilirsin | bekle | koş | otur = Yine de önce iki yana bakılır.
? Polis kolunu yukarı kaldırırsa ne olur? | bütün yönler durur | herkes geçer | yalnız yayalar koşar | ışıklar söner = Hemen ardından yön değişecektir.
? Kırmızı ile sarı birlikte yanarsa sırada hangi renk vardır? | yeşil | mavi | beyaz | mor = Sürücüler harekete hazırlanır.
? Sesli trafik ışığı en çok kime yardım eder? | görme engellilere | sürücülere | bebeklere | kuşlara = Geçiş zamanını sesten anlarlar.
d Trafik ışığında sarı "durmaya hazırlan" demektir. | D
b Trafikte önce trafik ___ işaretine uyulur. | polisi/polisinin
# Trafikte güvenlik
## tg3-okul-yolu | Güvenli Okul Yolu
- En güvenli yol, en kısa yol olmayabilir.
- Evden zamanında çıkmak, acele edip dikkatimizi yitirmemizi önler.
? Okula giderken hangi yol seçilmelidir? | kaldırımı ve ışığı olan | en kısa olan | otopark içinden geçen | inşaatlı olan = Birkaç dakika uzun olsa da daha güvenlidir.
? Yolda biri seni takip ederse ne yaparsın? | kalabalık bir yere ya da dükkâna girerim | ıssız sokağa saparım | beklerim | yanına giderim = İnsanların olduğu yer daha güvenlidir.
? Garaj çıkışı neden tehlikelidir? | araç birden çıkabilir | karanlıktır | ıslaktır | seslidir = Sürücü kaldırımdaki yayayı geç görebilir.
? Başıboş köpek görünce ne yapılmaz? | koşulmaz | sakin yürünmez | uzaklaşılmaz | susulmaz = Koşmak köpeği kovalamaya yöneltebilir.
? Yolunu değiştireceksen önce ne yapmalısın? | aileme haber vermeliyim | koşmalıyım | telefonumu kapatmalıyım | gizlemeliyim = Nerede olduğunu bilmeleri güvenliğin içindir.
? Evden geç çıkmanın zararı nedir? | acele edip dikkati yitirmek | erken varmak | yavaş yürümek | dinlenmek = Aceleyle yola atlamak kazaya yol açar.
d Okul yolunu önce bir büyükle yürümek yararlıdır. | D
b Okul yolunda her zaman ___ üzerinden yürürüz. | kaldırım
`),ek(`
## sn2-geleneksel
? Kilimde "koçboynuzu" motifi neyi anlatır? | gücü | açlığı | yağmuru | uykuyu = Her motif bir duyguyu ya da dileği anlatır.
? Gümüş telleri örerek yapılan sanata ne denir? | telkâri | ebru | hat | çini = Mardin'in ünlü el sanatıdır.
## sn2-calgi
? Orkestrayı kim yönetir? | şef | hakem | ressam | müezzin = Elindeki değnekle hız ve gürlüğü gösterir.
? Karadeniz'e özgü çalgı hangisidir? | tulum | kanun | piyano | arp = Kemençe de Karadeniz'in ünlü çalgısıdır.
## sn2-isinma
? Spor bitince ne yapılır? | yavaş yürüyüp esneme yapılır | hemen yatılır | terli kalınır | hiç su içilmez = Buna soğuma denir.
? Kaybeden bir oyuncuya en uygun davranış hangisidir? | rakibi kutlamak | küsmek | hakeme bağırmak | topu saklamak = Adil oyun saygı gerektirir.
## sn2-renk
? Kırmızının zıt (tamamlayıcı) rengi hangisidir? | yeşil | turuncu | pembe | kahverengi = Yan yana gelince birbirini parlatırlar.
? Gökkuşağında kaç renk vardır? | 7 | 3 | 5 | 12 = Kırmızıyla başlar, morla biter.
`),yeniKonu("sanat",`
# Görsel sanatlar
## sn3-geridonusum | Atıktan Sanata
- Kolaj, farklı kâğıt ve kumaş parçalarını yapıştırarak yapılan resimdir.
- Atık malzemeler sanatta yeniden kullanılabilir.
? Kâğıt ve kumaş parçalarını yapıştırarak yapılan resme ne denir? | kolaj | portre | ebru | hat = Fotoğraf ve gazete de kullanılabilir.
? Küçük parçaları yan yana dizerek yapılan sanat hangisidir? | mozaik | minyatür | heykel | fotoğraf = Zeugma'daki Çingene Kızı buna örnektir.
? Makas arkadaşa nasıl uzatılır? | sap tarafı ona dönük | ucu ona dönük | fırlatılarak | açık hâlde = Sivri uç bizim elimizde kalır.
? Patates baskısında boya nereye sürülür? | patatesin kesik yüzüne | kâğıdın arkasına | masaya | fırçanın sapına = Sonra kâğıda bastırılır.
? Üç boyutlu sanat eseri hangisidir? | heykel | resim | fotoğraf | afiş = Çevresinde dolaşarak bakılabilir.
? Atıktan sanat yapmanın doğaya yararı nedir? | çöpü azaltmak | kâğıdı çoğaltmak | suyu kirletmek | ağacı kesmek = Atılacak malzeme yeniden kullanılır.
d Kozalak ve yaprak da sanat malzemesi olabilir. | D
b Kutulardan yapılan üç boyutlu esere ___ denir. | heykel
# Görsel sanatlar
## sn3-tiyatro | Tiyatro, Karagöz ve Kukla
- Karagöz ve Hacivat, geleneksel gölge oyunumuzun kahramanlarıdır.
- Meddah, bütün rolleri tek başına canlandırır.
? Karagöz nasıl bir oyundur? | gölge oyunu | kart oyunu | top oyunu | zekâ oyunu = Deri figürler ışıkla perdeye yansıtılır.
? Bütün rolleri tek başına oynayan sanatçıya ne denir? | meddah | suflör | yönetmen | dekorcu = Mendili ve sopasıyla rolden role girer.
? Oyuncunun sahnede söylediği söze ne denir? | replik | dekor | kostüm | perde = Unutulursa suflör fısıldar.
? Konuşmadan, yalnız hareketle yapılan gösteri hangisidir? | pandomim | konser | meddah | koro = Oyuncu beden dilini kullanır.
? Orta oyununun kahramanları kimlerdir? | Kavuklu ile Pişekâr | Karagöz ile Hacivat | Kelile ile Dimne | Keloğlan ile Dev = Halkın ortasında oynanır.
? Sahnede yeri gösteren düzenlemeye ne denir? | dekor | kostüm | replik | alkış = Ev, orman ya da sokak canlandırılabilir.
d Hacivat okumuş ve kibar konuşan kişidir. | D
b Oyuncunun sahnede giydiği giysiye ___ denir. | kostüm
# Müzik
## sn3-halk-oyun | Halk Oyunlarımız
- Horon Karadeniz'in, zeybek Ege'nin, halay Doğu ve Güneydoğu'nun halk oyunudur.
- Halk oyunları yörenin yaşamını, müziğini ve giysisini yansıtır.
? Horon hangi bölgemizin oyunudur? | Karadeniz | Ege | İç Anadolu | Akdeniz = Kemençe eşliğinde hızlı oynanır.
? Zeybek hangi yöremize özgüdür? | Ege | Karadeniz | Doğu Anadolu | Trakya = Ağır ve gururlu hareketleri vardır.
? El ele, sıra hâlinde oynanan oyun hangisidir? | halay | zeybek | kaşık oyunu | bale = Baştaki kişi mendil sallar.
? Horonun titrek hareketleri neye benzetilir? | hamsinin çırpınmasına | aslanın koşmasına | karın yağmasına | kuşun uyumasına = Karadeniz'de balıkçılık yaygındır.
? Kaşık oyunu en çok nerede oynanır? | Konya ve Silifke | Rize ve Artvin | Edirne ve Tekirdağ | Van ve Hakkâri = Tahta kaşıklarla tempo tutulur.
? Halk oyunları hangi beceriyi geliştirir? | birlikte hareket etmeyi | yalnız kalmayı | hızlı yazmayı | yüksek sesle okumayı = Herkes aynı ritme uyar.
d Karşılama Trakya yöresinin oyunudur. | D
b Erzurum yöresinin ağırbaşlı halk oyununa ___ denir. | bar
# Beden eğitimi ve oyun
## sn3-spor-dal | Spor Dalları ve Olimpiyatlar
- Olimpiyat Oyunları dört yılda bir yapılır.
- Beş halka, kıtaların dostluğunu simgeler.
? Basketbolda bir takım sahada kaç oyuncuyla oynar? | 5 | 6 | 7 | 11 = Voleybolda 6, futbolda 11 oyuncu vardır.
? Olimpiyat Oyunları kaç yılda bir yapılır? | 4 | 1 | 2 | 10 = Yaz ve kış oyunları ayrı yapılır.
? Olimpiyat bayrağında kaç halka vardır? | 5 | 3 | 4 | 7 = Kıtaların dostluğunu simgeler.
? İkinci olan sporcu hangi madalyayı alır? | gümüş | altın | bronz | demir = Birinciye altın, üçüncüye bronz verilir.
? Voleybolda bir takım topu en çok kaç vuruşta karşıya geçirir? | 3 | 1 | 5 | 10 = Çoğunlukla karşılama, pas ve smaç yapılır.
? Hangisi ata sporlarımızdandır? | güreş | tenis | beyzbol | buz hokeyi = Kırkpınar güreşleri yüzyıllardır sürer.
d Futbolda kaleci, kendi ceza sahasında topa elle dokunabilir. | D
b Üçüncü olan sporcuya ___ madalya verilir. | bronz
# Müzik
## sn3-ritim | Ritim ve Nota Değerleri
- Birlik nota 4, ikilik 2, dörtlük 1 vuruştur.
- Sus işareti, o süre boyunca sessiz kalınacağını gösterir.
? Birlik nota kaç vuruştur? | 4 | 1 | 2 | 8 = En uzun süren temel notadır.
? İki dörtlük nota hangi notaya eşittir? | ikilik | birlik | sekizlik | sus = 1 + 1 = 2 vuruş.
? Müzikte sessiz kalınan süreyi ne gösterir? | sus | porte | anahtar | forte = Susların da değerleri vardır.
? Bir ölçüde 4 dörtlük nota toplam kaç vuruş eder? | 4 | 1 | 8 | 16 = 4 × 1 = 4.
? Marşlarda en çok hangi ölçü kullanılır? | 2/4 | 3/4 | 9/8 | 5/8 = Yürüyüş adımlarına uyar: sol, sağ.
? Sekizlik nota kaç vuruştur? | yarım | bir | iki | dört = İki sekizlik bir dörtlük eder.
d İki ikilik nota bir birlik notaya eşittir. | D
b Dörtlük nota ___ vuruştur. | bir/1
`);const YAZI={},yaziSoz={};function makale(u,p){for(const v of p.split(/^## /m).slice(1)){const E=v.indexOf(`
`);YAZI[v.slice(0,E).trim()]=v.slice(E+1).trim()}}const yaziYukle=u=>yaziSoz[u]||=new Promise(p=>{const v=document.createElement("script");v.src=`makale-${u}.js`,v.onload=()=>p(!0),v.onerror=()=>{delete yaziSoz[u],v.remove(),p(!1)},document.head.append(v)});addEventListener("load",()=>{const u=window.requestIdleCallback||(E=>setTimeout(E,1500)),p=DERS.map(E=>E.id),v=()=>{const E=p.shift();E&&yaziYukle(E).then(()=>u(v))};u(v)});function yaziCiz(u,p){const v=A=>p(A).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");let E="",M=!1;for(const A of u.split(`
`)){const _=A.startsWith("- ");_!==M&&(E+=_?"<ul>":"</ul>",M=_),E+=_?`<li>${v(A.slice(2))}</li>`:`<p>${v(A)}</p>`}return E+(M?"</ul>":"")}const kokler=u=>new Set((u.toLocaleLowerCase("tr").match(/[\p{L}\d]{3,}/gu)||[]).map(p=>p.slice(0,5)));function yeniNotlar(u,p){const v=p.split(`
`).map(kokler),E=kokler(p);return u.filter(M=>{const A=[...kokler(M)];if(!A.length)return!0;const _=o=>A.filter(y=>o.has(y)).length/A.length;return p&&_(E)>=.75||v.some(o=>o.size&&_(o)>=.55)?!1:(v.push(new Set(A)),!0)})}
