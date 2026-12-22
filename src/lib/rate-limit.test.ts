import {describe,expect,it} from "vitest";
import {checkLimit,LIMITS,rateLimitMessage} from "./rate-limit";
describe("request limits",()=>{
 it("locks admin after five failures in fifteen minutes",async()=>{
  let hits=0;const rpc=async(_fn:string,args:Record<string,unknown>)=>{expect(args["_window_seconds"]).toBe(900);expect(args["_max"]).toBe(5);if(args["_increment"])hits++;return {data:[{allowed:args["_increment"]?hits<=5:hits<5,retry_after:900}],error:null};};
  for(let i=0;i<5;i++)expect((await checkLimit(rpc,"admin_login_fail","hash")).allowed).toBe(true);
  expect((await checkLimit(rpc,"admin_login_fail","hash",false)).allowed).toBe(false);
  expect((await checkLimit(rpc,"admin_login_fail","hash")).allowed).toBe(false);
 });
 it("keeps normal customer budgets generous",()=>{expect(LIMITS.upload_authorize.max).toBe(40);expect(LIMITS.track_order.max).toBe(40);expect(LIMITS.submit_form.max).toBe(10);});
 it("does not block customers on limiter outage",async()=>expect((await checkLimit(async()=>({data:null,error:"down"}),"submit_form","hash")).allowed).toBe(true));
 it("explains retry delay in both languages",()=>{expect(rateLimitMessage(61).GR).toContain("2 λεπτά");expect(rateLimitMessage(61).EN).toContain("2 minutes");});
});
it("fails closed for admin login if the limiter is unavailable",async()=>expect((await checkLimit(async()=>({data:null,error:"down"}),"admin_login_fail","hash")).allowed).toBe(false));
