import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { adminLogin, adminCheck } from "@/lib/api/admin.functions";
import { adminPersonalLogin, adminPersonalCheck, adminReportLoginFailure } from "@/lib/api/admin-security.functions";
const inp="w-full min-h-11 rounded border border-white/15 bg-black/30 px-3 py-2 text-base focus:border-amber-300";
const COOKIE_BLOCKED="Ο browser μπλόκαρε το cookie σύνδεσης. Ανοίξτε τη διαχείριση σε νέα καρτέλα.";
export function AdminSignIn({ onSuccess, notice }: {onSuccess:()=>void;notice?:string|null}) {
 const login=useServerFn(adminPersonalLogin); const check=useServerFn(adminPersonalCheck);const fallback=useServerFn(adminLogin);const status=useServerFn(adminCheck);const report=useServerFn(adminReportLoginFailure);
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [code,setCode]=useState("");
 const [step,setStep]=useState<"login"|"enroll"|"verify">("login");const [factor,setFactor]=useState<string|null>(null);const [qr,setQr]=useState<string|null>(null);const [secret,setSecret]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);const [error,setError]=useState<string|null>(null);const [temporary,setTemporary]=useState(false);const [allowed,setAllowed]=useState(false);
 async function mfaStep() {
  const verified=await check(); if(verified.ok){onSuccess();return;}
  if(!verified.isAdmin){setError("Ο λογαριασμός δεν έχει πρόσβαση στη διαχείριση.");return;}
  const f=await supabase.auth.mfa.listFactors();if(f.error)throw f.error;
  const existing=f.data.totp.find((x)=>x.status==="verified");
  if(existing){setFactor(existing.id);setStep("verify");}else setStep("enroll");
 }
 useEffect(()=>{status().then((r)=>setAllowed(r.fallbackEnabled)).catch(()=>{});supabase.auth.getSession().then(({data})=>{if(data.session)mfaStep().catch((e)=>setError(e.message));});},[]); // existing account only; no signup or role changes
 async function signIn(e:React.FormEvent){e.preventDefault();setBusy(true);setError(null);try{
  if(temporary){const r=await fallback({data:{password}});if(r.ok){const session=await status().catch(()=>null);if(session?.authed)onSuccess();else setError(COOKIE_BLOCKED);}else setError(r.reason==="locked"?"Πολλές αποτυχημένες προσπάθειες. Δοκιμάστε ξανά σε 15 λεπτά.":r.reason==="disabled"?"Η προσωρινή είσοδος δεν είναι διαθέσιμη.":"Ο κωδικός δεν είναι σωστός.");}
  else{const r=await login({data:{email,password}});if(!r.ok||!r.session){setError(r.error);return;}const session=await supabase.auth.setSession(r.session);if(session.error)throw session.error;setPassword("");await mfaStep();}
 }catch(e){setError(e instanceof Error?e.message:"Δεν ήταν δυνατή η σύνδεση.");}finally{setBusy(false);}}
 async function enroll(){setBusy(true);setError(null);try{
  // An abandoned enrolment is not a verified factor; remove only this account's unverified attempts.
  const f=await supabase.auth.mfa.listFactors();for(const x of f.data?.all??[])if(x.factor_type==="totp"&&x.status==="unverified")await supabase.auth.mfa.unenroll({factorId:x.id});
  const r=await supabase.auth.mfa.enroll({factorType:"totp",friendlyName:"TOREO διαχείριση",issuer:"TOREO"});if(r.error)throw r.error;
  setFactor(r.data.id);setQr(r.data.totp.qr_code);setSecret(r.data.totp.secret);setStep("verify");
 }catch(e){setError(e instanceof Error?e.message:"Δεν ήταν δυνατή η ενεργοποίηση 2FA.");}finally{setBusy(false);}}
 async function verify(e:React.FormEvent){e.preventDefault();if(!factor)return;setBusy(true);setError(null);try{
  const r=await supabase.auth.mfa.challengeAndVerify({factorId:factor,code});if(r.error){await report({data:{reason:"totp"}});throw new Error("Ο κωδικός δεν είναι σωστός ή έληξε. Δοκιμάστε τον επόμενο εξαψήφιο κωδικό.");}
  const result=await check();if(!result.ok)throw new Error("Δεν επιβεβαιώθηκε η πρόσβαση στη διαχείριση.");setQr(null);setSecret(null);onSuccess();
 }catch(e){setError(e instanceof Error?e.message:"Δεν επιβεβαιώθηκε ο κωδικός.");}finally{setBusy(false);}}
 return <main className="min-h-dvh bg-[#0a0d12] text-white grid place-items-center px-4 py-8"><div className="w-full max-w-md">
  <Link to="/" className="block text-center mb-7 text-amber-300 font-mono">← TOREO</Link><div className="border border-white/10 rounded p-5 sm:p-8 space-y-5 bg-[#0f131a]">
  <h1 className="text-2xl font-semibold">Σύνδεση διαχείρισης</h1>{notice&&<p role="alert" className="text-sm text-amber-200">{notice}</p>}
  {step==="login"?<><p className="text-sm text-white/60">Συνδεθείτε με τον προσωπικό σας λογαριασμό. Η πρόσβαση ολοκληρώνεται με δεύτερο κωδικό (2FA).</p>
   {temporary&&<p className="rounded border border-amber-300/30 p-3 text-sm text-amber-200">Προσωρινή εφεδρική είσοδος — κοινός κωδικός. Παραμένει ενεργή μέχρι να την απενεργοποιήσετε με προσωπικό λογαριασμό και 2FA.</p>}
   <form onSubmit={signIn} className="space-y-4">{!temporary&&<label className="block text-sm">Email<input className={inp+" mt-2"} type="email" autoComplete="username" required value={email} onChange={(e)=>setEmail(e.target.value)}/></label>}
    <label className="block text-sm">{temporary?"Προσωρινός κοινός κωδικός":"Κωδικός πρόσβασης"}<input className={inp+" mt-2"} type="password" autoComplete="current-password" required value={password} onChange={(e)=>setPassword(e.target.value)}/></label>
    <button disabled={busy} className="w-full min-h-11 bg-amber-300 text-black rounded disabled:opacity-40">{busy?"Σύνδεση…":"Σύνδεση"}</button>
   </form>{allowed&&<button onClick={()=>{setTemporary(!temporary);setError(null);setPassword("");}} className="min-h-11 text-sm underline text-white/60">{temporary?"Χρήση προσωπικού λογαριασμού":"Προσωρινή εφεδρική είσοδος"}</button>}
  </>:step==="enroll"?<><h2 className="text-lg">Ενεργοποίηση δεύτερου κωδικού (2FA)</h2><p className="text-white/70 text-sm">Χρησιμοποιήστε μια εφαρμογή κωδικών στο κινητό σας, όπως Google Authenticator ή Microsoft Authenticator. Θα σαρώσετε έναν κωδικό QR και θα πληκτρολογήσετε τον εξαψήφιο κωδικό.</p><button className="min-h-11 px-5 bg-amber-300 text-black rounded" disabled={busy} onClick={enroll}>{busy?"Προετοιμασία…":"Εμφάνιση QR για 2FA"}</button></>:<><h2 className="text-lg">Επιβεβαίωση δεύτερου κωδικού</h2>{qr&&<><p className="text-sm text-white/70">Σαρώστε το QR με την εφαρμογή κωδικών στο κινητό σας.</p><img src={qr} alt="QR ενεργοποίησης δεύτερου κωδικού TOREO" width={240} height={240} className="mx-auto bg-white rounded p-3 max-w-full"/>{secret&&<details className="text-sm"><summary className="min-h-11 cursor-pointer">Δεν μπορώ να σαρώσω το QR</summary><p className="text-white/60">Προσθέστε αυτό το κλειδί στην εφαρμογή κωδικών. Μην το μοιράζεστε.</p><code className="block break-all mt-2">{secret}</code></details>}</>}
   <form onSubmit={verify} className="space-y-4"><label className="block text-sm">Εξαψήφιος κωδικός<input className={inp+" mt-2 tracking-widest"} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e)=>setCode(e.target.value.replace(/\D/g,""))}/></label><button disabled={busy||code.length!==6} className="w-full min-h-11 bg-amber-300 text-black rounded disabled:opacity-40">{busy?"Έλεγχος…":"Επιβεβαίωση & είσοδος"}</button></form>
  </>}
  {error&&<p role="alert" className="text-sm text-red-300">{error}{error===COOKIE_BLOCKED&&<> <Link to="/admin" target="_blank" rel="noreferrer" className="underline">Άνοιγμα σε νέα καρτέλα</Link></>}</p>}
 </div></div></main>;
}
