import { beforeEach, describe, expect, it, vi } from "vitest";
import { canDisableFallback, constantTimeEqual, decideAdminAccess, fallbackCookieOptions, fallbackOriginAllowed, type GuardFacts } from "./guard";
const base: GuardFacts = { user:null,isAdmin:false,aal:null,fallbackSession:false,fallbackEnabled:true,passwordConfigured:true };
describe("admin access rules",()=>{
 it("denies no session",()=>expect(decideAdminAccess(base)).toEqual({ok:false,reason:"no_session"}));
 it("denies a non-admin",()=>expect(decideAdminAccess({...base,user:{id:"u",email:null},aal:"aal2"})).toEqual({ok:false,reason:"not_admin"}));
 it("denies admin without 2FA",()=>expect(decideAdminAccess({...base,user:{id:"u",email:null},isAdmin:true,aal:"aal1"})).toEqual({ok:false,reason:"mfa_required"}));
 it("permits personally signed-in admin with verified 2FA",()=>expect(decideAdminAccess({...base,user:{id:"u",email:"owner"},isAdmin:true,aal:"aal2"})).toEqual({ok:true,via:"mfa",userId:"u",actor:"owner"}));
 it("refuses fallback sessions when ADMIN_PASSWORD is missing",()=>expect(decideAdminAccess({...base,fallbackSession:true,passwordConfigured:false}).ok).toBe(false));
 it("refuses fallback when the owner turns it off",()=>expect(decideAdminAccess({...base,fallbackSession:true,fallbackEnabled:false}).ok).toBe(false));
 it("keeps temporary fallback but does not let it switch itself off",()=>{const d=decideAdminAccess({...base,fallbackSession:true});expect(d.ok).toBe(true);expect(canDisableFallback(d)).toBe(false);});
 it("only a 2FA admin can disable fallback",()=>expect(canDisableFallback(decideAdminAccess({...base,user:{id:"u",email:null},isAdmin:true,aal:"aal2"}))).toBe(true));
 it("compares digest bytes without early exit",()=>{expect(constantTimeEqual(new Uint8Array([1,2,3]),new Uint8Array([1,2,3]))).toBe(true);expect(constantTimeEqual(new Uint8Array([1,2,3]),new Uint8Array([1,2,4]))).toBe(false);expect(constantTimeEqual(new Uint8Array([1]),new Uint8Array([1,0]))).toBe(false);});
});
describe("temporary-session preview cookies",()=>{
 it("uses partitioned SameSite=None cookies only on exact Lovable preview hosts",()=>{
  for(const host of ["id-preview--abc.lovable.app","id-preview--abc.lovable.app:443","project.lovableproject.com"])
   expect(fallbackCookieOptions(host)).toEqual({httpOnly:true,secure:true,sameSite:"none",partitioned:true,path:"/"});
 });
 it("keeps Lax cookies for production, missing hosts and lookalike domains",()=>{
  for(const host of ["www.toreo.gr","toreo.lovable.app","id-preview--x.lovable.app.evil.com","evilid-preview--x.lovable.app","id-preview--x.lovable.app@evil.com",null,undefined,""])
   expect(fallbackCookieOptions(host)).toEqual({httpOnly:true,secure:true,sameSite:"lax",path:"/"});
 });
 it("requires a present Origin on previews to be the request's own origin",()=>{
  const host="id-preview--abc.lovable.app";
  expect(fallbackOriginAllowed(host,null)).toBe(true);
  expect(fallbackOriginAllowed(host,"https://id-preview--abc.lovable.app")).toBe(true);
  expect(fallbackOriginAllowed(host,"https://id-preview--other.lovable.app")).toBe(false);
  expect(fallbackOriginAllowed(host,"https://www.toreo.gr")).toBe(false);
  expect(fallbackOriginAllowed(host,"null")).toBe(false);
  expect(fallbackOriginAllowed("www.toreo.gr","https://example.com")).toBe(true);
 });
});
const mocks=vi.hoisted(()=>({header:"",user:false,admin:false,aal:"aal1",session:false,enabled:true,useSession:vi.fn()}));
vi.mock("@tanstack/react-start/server",()=>({getRequestHeader:(name:string)=>name==="authorization"?mocks.header:null,useSession:mocks.useSession}));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { getClaims: async () => ({ data: mocks.user ? { claims: { sub: "u", email: "owner", aal: mocks.aal } } : null, error: null }), getUser: async () => ({ data: { user: mocks.user ? { id: "u" } : null }, error: null }) },
    from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: mocks.admin ? { role: "admin" } : null }) }) }) }) }),
  }),
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { fallback_password_enabled: mocks.enabled }, error: null }) }) }) }) },
}));

describe("shared server guard",()=>{
 beforeEach(()=>{vi.stubEnv("ADMIN_PASSWORD","test-password-not-a-real-secret");vi.stubEnv("SUPABASE_URL","https://example.invalid");vi.stubEnv("SUPABASE_PUBLISHABLE_KEY","test");mocks.header="";mocks.user=false;mocks.admin=false;mocks.aal="aal1";mocks.session=false;mocks.enabled=true;mocks.useSession.mockReset().mockImplementation(async()=>({data:{authed:mocks.session}}));});
 it("rejects no session on server",async()=>{const {requireAdmin}=await import("./guard.server");await expect(requireAdmin()).rejects.toThrow("Unauthorized");});
 it("rejects non-admin on server",async()=>{mocks.header="Bearer test";mocks.user=true;mocks.aal="aal2";const {requireAdmin}=await import("./guard.server");await expect(requireAdmin()).rejects.toThrow("Unauthorized");});
 it("rejects aal1 admin on server",async()=>{mocks.header="Bearer test";mocks.user=true;mocks.admin=true;const {requireAdmin}=await import("./guard.server");await expect(requireAdmin()).rejects.toThrow("Unauthorized");});
 it("allows aal2 admin on server",async()=>{mocks.header="Bearer test";mocks.user=true;mocks.admin=true;mocks.aal="aal2";const {requireAdmin}=await import("./guard.server");expect((await requireAdmin()).via).toBe("mfa");});
 it("does not even open a session with empty secret",async()=>{vi.stubEnv("ADMIN_PASSWORD","");mocks.session=true;const {requireAdmin}=await import("./guard.server");await expect(requireAdmin()).rejects.toThrow("Unauthorized");expect(mocks.useSession).not.toHaveBeenCalled();});
});
it("rejects fallback sign-in without a secret and never creates a cookie",async()=>{vi.stubEnv("ADMIN_PASSWORD","");mocks.useSession.mockClear();const {loginWithFallback}=await import("./guard.server");expect((await loginWithFallback("anything")).ok).toBe(false);expect(mocks.useSession).not.toHaveBeenCalled();});
