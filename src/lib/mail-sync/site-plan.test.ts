import {describe,expect,it} from "vitest";
import {intakeThenMirror,storedCheckpoint} from "./site-plan";
describe("site-first intake",()=>{
 it("stores intake when Notion returns 401",async()=>{let stored=false;const r=await intakeThenMirror(async()=>{stored=true;return {stored:10,pending:0};},async()=>{expect(stored).toBe(true);throw new Error("Notion [401] unauthorized");});expect(r.stored).toBe(10);expect(r.mirrorOk).toBe(false);expect(r.mirrorError).toBe("Notion [401] unauthorized");});
 it("does not mirror when site storage fails",async()=>{let mirror=false;await expect(intakeThenMirror(async()=>{throw new Error("database down");},async()=>{mirror=true;})).rejects.toThrow("database down");expect(mirror).toBe(false);});
 it("never passes an unstored message",()=>{expect(storedCheckpoint(100,[102,101,103],new Set([101,103]))).toBe(101);expect(storedCheckpoint(100,[101,102,103],new Set([101,102,103]))).toBe(103);});
});
