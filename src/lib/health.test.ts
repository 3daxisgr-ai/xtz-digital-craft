import {describe,expect,it} from "vitest";
import {healthTransition,backoffMs,ALERT_REPEAT_MS,type HealthRow} from "./health";
const now=Date.parse("2026-12-22T15:00:00Z"),p:HealthRow={component:"notion",ok:null,consecutive_failures:0,last_success_at:null,last_failure_at:null,last_error:null,next_attempt_at:null,alert_open:false,last_alert_at:null};
describe("owner health alerts",()=>{
 it("alerts on the third consecutive failure only",()=>{let row=p;for(let i=1;i<=3;i++){const r=healthTransition(row,false,"401",now);expect(r.alert).toBe(i===3?"failure":null);row={...row,...r.patch};}});
 it("does not repeat more than once daily",()=>expect(healthTransition({...p,consecutive_failures:4,last_alert_at:new Date(now-ALERT_REPEAT_MS+1).toISOString()},false,"401",now).alert).toBeNull());
 it("sends one recovery notice",()=>{const r=healthTransition({...p,alert_open:true},true,null,now);expect(r.alert).toBe("recovery");expect(healthTransition({...p,...r.patch},true,null,now).alert).toBeNull();});
 it("backs off with a cap",()=>{expect(backoffMs(1)).toBe(300000);expect(backoffMs(20)).toBe(21600000);});
});
