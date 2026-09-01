const {fetchJson}=require('./liveSources');
let cache={fetchedAt:0,data:[],error:null};const TTL=10*60*1000;
async function getLiveKev(limit=8){const now=Date.now();if(cache.data.length&&now-cache.fetchedAt<TTL)return {...cache,live:true};try{const json=await fetchJson('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json');const data=(json.vulnerabilities||[]).slice(-limit).reverse().map(v=>({cve:v.cveID,vendor:v.vendorProject,product:v.product,name:v.vulnerabilityName,dateAdded:v.dateAdded,dueDate:v.dueDate,ransomware:v.knownRansomwareCampaignUse||'Unknown',source:'CISA KEV'}));cache={fetchedAt:now,data,error:null};return {...cache,live:true}}catch(e){cache.error=e.message;return {...cache,live:false}}}
module.exports={getLiveKev};
