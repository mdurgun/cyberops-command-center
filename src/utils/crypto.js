const crypto=require('crypto');
const key=crypto.createHash('sha256').update(process.env.APP_ENCRYPTION_KEY||process.env.SESSION_SECRET||'cyberops-local-dev-key').digest();
exports.encrypt=(value)=>{if(!value)return null;const iv=crypto.randomBytes(12);const c=crypto.createCipheriv('aes-256-gcm',key,iv);const enc=Buffer.concat([c.update(String(value),'utf8'),c.final()]);return [iv.toString('base64'),c.getAuthTag().toString('base64'),enc.toString('base64')].join('.');};
exports.decrypt=(value)=>{if(!value)return '';try{const [iv,tag,data]=String(value).split('.');const d=crypto.createDecipheriv('aes-256-gcm',key,Buffer.from(iv,'base64'));d.setAuthTag(Buffer.from(tag,'base64'));return Buffer.concat([d.update(Buffer.from(data,'base64')),d.final()]).toString('utf8')}catch{return ''}};
