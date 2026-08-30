import { NextResponse } from "next/server";
import { adminCookie } from "@/lib/admin-auth";
export async function POST() {
  const response = NextResponse.json({ok:true});
  response.cookies.set(adminCookie.name,"",{httpOnly:true,path:"/",maxAge:0,sameSite:"lax",secure:process.env.NODE_ENV === "production"});
  return response;
}
