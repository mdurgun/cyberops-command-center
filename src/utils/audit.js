const db=require("../config/db");
exports.writeAudit=async(req,action,type,id,details="")=>{if(!req.session.user)return;await db.query(`INSERT INTO audit_logs (organization_id,user_id,action,entity_type,entity_id,details,ip_address) VALUES (?,?,?,?,?,?,?)`,[req.session.user.organizationId,req.session.user.id,action,type,id||null,details,req.ip]);};
