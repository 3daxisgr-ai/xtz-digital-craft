import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { offerResponsePreview, offerResponseConfirm } from "@/lib/api/offer-response.functions";
import { useI18n } from "@/components/xtz/i18n";
export const Route = createFileRoute("/offer-response")({
 ssr: false,
 validateSearch: (s: Record<string,unknown>): { token?: string } => ({ token: typeof s["token"] === "string" ? s["token"] : undefined }),
 head: () => ({ meta: [{ title: "Απάντηση στην προσφορά — TOREO" }, { name: "robots", content: "noindex,nofollow" } , { name: "referrer", content: "no-referrer" }] }),
 component: ResponsePage,
});
function ResponsePage() {
 const { token } = Route.useSearch(); const { lang } = useI18n(); const gr = lang === "GR";
 const preview = useServerFn(offerResponsePreview); const confirm = useServerFn(offerResponseConfirm);
 const [decision,setDecision] = useState<"accepted"|"declined"|null>(null); const [confirmed,setConfirmed] = useState(false);
 const [note,setNote] = useState("");
 const q = useQuery({ queryKey: ["offer-response",token], queryFn: () => preview({ data: { token: token ?? "" } }), enabled: !!token, retry: false });
 const m = useMutation({ mutationFn: () => confirm({ data: { token: token!, decision: decision!, confirmed: true, note } }) });
 const expired = !token || q.isError || (q.data && !q.data.ok) || (m.data && !m.data.ok);
 return <main className="min-h-dvh bg-[#0a0d12] text-white grid place-items-center px-4 py-10"><div className="w-full max-w-lg space-y-6 border border-white/10 rounded p-6">
  <Link to="/" className="font-mono text-amber-300">TOREO</Link>
  <h1 className="text-2xl">{gr ? "Απάντηση στην προσφορά" : "Respond to your offer"}</h1>
  {m.data?.ok ? <p role="status">{gr ? "Η απάντησή σας καταγράφηκε. Ευχαριστούμε!" : "Your response has been saved. Thank you!"}</p> : expired ? <p>{gr ? "Ο σύνδεσμος έληξε, χρησιμοποιήθηκε ή η προσφορά δεν είναι πλέον διαθέσιμη. Επικοινωνήστε με την TOREO." : "This link has expired, was used, or the offer is no longer available. Please contact TOREO."}</p> : q.isPending ? <p>{gr ? "Φόρτωση προσφοράς…" : "Loading offer…"}</p> : <>
   <p>{q.data?.number} · €{q.data?.total?.toLocaleString(gr ? "el-GR" : "en-GB", { minimumFractionDigits: 2 })}</p>
   <p className="text-white/70">{gr ? "Δείτε το PDF που λάβατε. Επιλέξτε την απάντησή σας και επιβεβαιώστε παρακάτω." : "Review the PDF you received. Choose your response and confirm below."}</p>
   <div className="flex gap-3 flex-wrap">{(["accepted","declined"] as const).map((d) => <button key={d} className={`min-h-11 px-5 rounded border ${decision === d ? "border-amber-300 text-amber-300" : "border-white/20"}`} aria-pressed={decision === d} onClick={() => {setDecision(d);setConfirmed(false);}}>{d === "accepted" ? gr ? "Αποδοχή" : "Accept" : gr ? "Απόρριψη" : "Decline"}</button>)}</div>
   {decision && <div className="space-y-4"><label className="block">{gr ? "Σημείωση (προαιρετικά)" : "Note (optional)"}<textarea className="mt-2 w-full bg-black/30 border border-white/20 rounded p-3 text-base" value={note} maxLength={2000} onChange={(e)=>setNote(e.target.value)} /></label><label className="flex items-center gap-3 min-h-11"><input type="checkbox" checked={confirmed} onChange={(e)=>setConfirmed(e.target.checked)} />{gr ? `Επιβεβαιώνω την ${decision === "accepted" ? "αποδοχή" : "απόρριψη"} της προσφοράς.` : `I confirm that I ${decision === "accepted" ? "accept" : "decline"} this offer.`}</label><button className="min-h-11 px-5 rounded bg-amber-300 text-black disabled:opacity-40" disabled={!confirmed || m.isPending} onClick={()=>m.mutate()}>{m.isPending ? gr ? "Αποθήκευση…" : "Saving…" : gr ? "Επιβεβαίωση απάντησης" : "Confirm response"}</button></div>}
   {m.isError && <p role="alert">{m.error.message}</p>}
  </>}
 </div></main>;
}
