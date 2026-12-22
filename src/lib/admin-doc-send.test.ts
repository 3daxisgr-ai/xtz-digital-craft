import {beforeEach,describe,expect,it,vi} from "vitest";
const m=vi.hoisted(()=>({row:{id:"d",order_id:"o",order_code:"TR-2026-0001",doc_type:"offer",status:"draft",pdf_sha256:"hash",approved_pdf_sha256:"hash",approved_at:"today",pdf_path:"file",send_attempts:0,fields:{}},claims:0,send:vi.fn(),allowed:true}));
vi.mock("@/lib/admin/guard.server",()=>({requireAdmin:async()=>{if(!m.allowed)throw new Error("Unauthorized");return {via:"mfa"};}}));
vi.mock("@/integrations/supabase/client.server",()=>({supabaseAdmin:{
 from:()=>{let update=false;const q:any={select:()=>q,eq:()=>q,in:()=>q,update:()=>{update=true;return q;},single:async()=>({data:m.row}),maybeSingle:async()=>{if(update)m.claims++;return {data:{id:"d"}};},then:(resolve:any)=>resolve({data:null,error:null})};return q;},
 storage:{from:()=>({download:async()=>({data:{arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer}})})},
}}));
vi.mock("@/lib/admin-docs.server",()=>({sha256Hex:async()=>"hash",toBase64:()=>"test"}));
vi.mock("@/lib/automation/links.server",()=>({createOfferLink:async()=>"https://www.toreo.gr/offer-response?token=test"}));
vi.mock("@/lib/email/template.server",()=>({sendBrandedEmail:m.send}));
describe("approved original PDF sending",()=>{
 beforeEach(()=>{m.allowed=true;m.row.status="draft";m.row.approved_at="today";m.row.approved_pdf_sha256="hash";m.claims=0;m.send.mockReset().mockResolvedValue({ok:true,messageId:"test"});});
 it("no session means no email",async()=>{m.allowed=false;const {sendApprovedDocument}=await import("./admin-doc-send.server");await expect(sendApprovedDocument({id:"d",recipient:"fake@example.invalid",pdf_sha256:"hash"})).rejects.toThrow("Unauthorized");expect(m.send).not.toHaveBeenCalled();});
 it("draft can never send",async()=>{const {sendApprovedDocument}=await import("./admin-doc-send.server");await expect(sendApprovedDocument({id:"d",recipient:"fake@example.invalid",pdf_sha256:"hash"})).rejects.toThrow("not approved");expect(m.claims).toBe(0);expect(m.send).not.toHaveBeenCalled();});
 it("a changed PDF cannot send",async()=>{m.row.status="approved";m.row.approved_pdf_sha256="old";const {sendApprovedDocument}=await import("./admin-doc-send.server");await expect(sendApprovedDocument({id:"d",recipient:"fake@example.invalid",pdf_sha256:"hash"})).rejects.toThrow("not approved");expect(m.send).not.toHaveBeenCalled();});
 it("only an approved exact PDF is claimed and sent, with provider idempotency",async()=>{m.row.status="approved";const {sendApprovedDocument}=await import("./admin-doc-send.server");expect((await sendApprovedDocument({id:"d",recipient:"fake@example.invalid",pdf_sha256:"hash"})).ok).toBe(true);expect(m.claims).toBe(1);expect(m.send).toHaveBeenCalledOnce();expect(m.send.mock.calls[0][0].idempotencyKey).toBe("toreo-doc-d-hash");});
});
