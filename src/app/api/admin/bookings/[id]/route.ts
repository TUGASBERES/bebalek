import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { parseBookingAdminUpdate } from "@/lib/admin/booking-validation";
export const runtime="nodejs";
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  const session=await getAdminSession();if(!session)return NextResponse.json({error:"Unauthorized"},{status:401});const {id}=await params;const {prisma}=await import("@/lib/prisma");const booking=await prisma.booking.findUnique({where:{id},select:{id:true,status:true}});if(!booking)return NextResponse.json({error:"Booking tidak ditemukan."},{status:404});
  const body=await request.json().catch(()=>null);if(!body||typeof body!=="object"||Array.isArray(body))return NextResponse.json({error:"Payload tidak valid."},{status:400});const parsed=parseBookingAdminUpdate(body as Record<string,unknown>,booking.status);if(!parsed.ok)return NextResponse.json({error:parsed.error},{status:409});const now=new Date();
  const extra=parsed.data.status==="VERIFIED"?{verifiedAt:now,verifiedBy:session.email}:parsed.data.status==="COMPLETED"?{}:parsed.data.status==="CANCELLED"?{cancelledAt:now,cancellationReason:"Dibatalkan dari Admin Center"}:{};
  const updated=await prisma.booking.update({where:{id},data:{status:parsed.data.status,...extra},select:{id:true,status:true,updatedAt:true}});return NextResponse.json({ok:true,booking:updated});
}
