import {describe,expect,it} from "vitest";
import {approvedForSend,draftPrice,reminderDue,reviewDue,eventAfterActivation,mayRespond,MAX_ATTEMPTS} from "./rules";
const now=Date.parse("2026-12-22T15:00:00Z"),sentAt="2026-12-19T15:00:00Z";
const setting={key:"offer_reminder" as const,enabled:true,enabled_at:"2026-12-18T15:00:00Z",delay_days:3,emails_customer:true};
const reminder={setting,sentAt,documentStatus:"sent",orderStatus:"quote_sent",hasReply:false,hasDecision:false,approvedHash:"hash",pdfHash:"hash",now};
describe("approval-only workflow",()=>{
 it("reminds after three days and not before",()=>{expect(reminderDue(reminder)).toBe(true);expect(reminderDue({...reminder,now:now-1})).toBe(false);});
 it("final reminder waits seven days",()=>expect(reminderDue({...reminder,setting:{...setting,delay_days:7}})).toBe(false));
 it("stops immediately on customer reply",()=>expect(reminderDue({...reminder,hasReply:true})).toBe(false));
 it("stops on customer acceptance or decline",()=>expect(reminderDue({...reminder,hasDecision:true})).toBe(false));
 for(const status of ["cancelled","rejected","production","delivered"])it(`stops in ${status}`,()=>expect(reminderDue({...reminder,orderStatus:status})).toBe(false));
 it("does not backfill old orders when enabled",()=>expect(eventAfterActivation(setting,"2026-12-17T00:00:00Z")).toBe(false));
 it("disabled automations never send",()=>expect(reminderDue({...reminder,setting:{...setting,enabled:false}})).toBe(false));
 it("never sends a draft or changed PDF",()=>{const d={status:"approved",approved_at:sentAt,pdf_sha256:"hash",approved_pdf_sha256:"hash"};expect(approvedForSend(d,"hash")).toBe(true);expect(approvedForSend({...d,status:"draft"},"hash")).toBe(false);expect(approvedForSend({...d,approved_at:null},"hash")).toBe(false);expect(approvedForSend(d,"changed")).toBe(false);expect(approvedForSend({...d,price_missing:true},"hash")).toBe(false);});
 it("AI-only price is always empty",()=>{expect(draftPrice({quote_price_eur:123},"2")).toBeNull();expect(draftPrice({pricing_engine_version:"v2",quote_price_eur:100},"2")).toBe(50);expect(draftPrice({pricing_engine_version:"v2",quote_price_eur:100},null)).toBeNull();});
 it("review request waits five days and never repeats a review",()=>{const p={setting:{...setting,key:"review_request" as const,delay_days:5},deliveredAt:"2026-12-18T15:00:00Z",hasReview:false,orderStatus:"delivered",now};expect(reviewDue(p)).toBe(false);expect(reviewDue({...p,now:now+86400000})).toBe(true);expect(reviewDue({...p,now:now+86400000,hasReview:true})).toBe(false);});
 it("limits retries",()=>expect(MAX_ATTEMPTS).toBe(3));
});
describe("offer response links",()=>{
 const link={purpose:"offer_response",expires_at:"2026-12-23T15:00:00Z",used_at:null};
 it("GET can never accept",()=>expect(mayRespond("GET",true,link,now)).toBe(false));
 it("POST requires explicit confirmation",()=>{expect(mayRespond("POST",false,link,now)).toBe(false);expect(mayRespond("POST",true,link,now)).toBe(true);});
 it("refuses expired, used and wrong-purpose links",()=>{expect(mayRespond("POST",true,{...link,expires_at:sentAt},now)).toBe(false);expect(mayRespond("POST",true,{...link,used_at:sentAt},now)).toBe(false);expect(mayRespond("POST",true,{...link,purpose:"other"},now)).toBe(false);});
});

it("never prepares production from an admin's price approval",async()=>{
 const {isCustomerAcceptance}=await import("./rules");
 expect(isCustomerAcceptance({new_status:"accepted",decision_origin:"admin"})).toBe(false);
 expect(isCustomerAcceptance({new_status:"accepted",decision_origin:"customer"})).toBe(true);
 expect(isCustomerAcceptance({new_status:"declined",decision_origin:"customer"})).toBe(false);
});
