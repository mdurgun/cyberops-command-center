const crypto=require("crypto");
exports.hashToken=t=>crypto.createHash("sha256").update(t).digest("hex");
exports.createToken=()=>crypto.randomBytes(32).toString("hex");
exports.riskFromSeverity=s=>({low:25,medium:50,high:75,critical:95}[s]||50);
