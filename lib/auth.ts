import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const secret = new TextEncoder().encode(process.env.CAAP_SESSION_SECRET || process.env.NEON_AUTH_COOKIE_SECRET || "change-this-caap-secret-before-production-please");
export async function createSession(userId:number){const token=await new SignJWT({userId}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(secret);(await cookies()).set("caap_session",token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:604800});}
export async function currentUserId():Promise<number|null>{const token=(await cookies()).get("caap_session")?.value;if(!token)return null;try{const {payload}=await jwtVerify(token,secret);return Number(payload.userId)||null}catch{return null}}
export async function clearSession(){(await cookies()).delete("caap_session")}