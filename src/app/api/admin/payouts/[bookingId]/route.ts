import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
export const runtime = "nodejs";
function text(value: unknown){return typeof value === "string" ? value.trim() : "";}
export async function POST(request: Request,{params}:{params:Promise<{bookingId:string}>}){
  const session=await getAdminSession(); if(!session) return NextResponse.json({error:"Unauthorized"},{status:401});
  const body=await request.json().catch(()=>null); if(!body||typeof body!=="object"||Array.isArray(body)) return NextResponse.json({error:"Payload tidak valid."},{status:400}); const input=body as Record<string,unknown>;
  const bankName=text(input.bankName), bankAccountNumber=text(input.bankAccountNumber), bankAccountHolder=text(input.bankAccountHolder), reference=text(input.reference); if(!bankName||!bankAccountNumber||!bankAccountHolder||!reference) return NextResponse.json({error:"Bank, rekening, nama pemilik, dan referensi transfer wajib diisi."},{status:400});
  const {bookingId}=await params; const {prisma}=await import("@/lib/prisma"); const booking=await prisma.booking.findUnique({where:{id:bookingId},select:{id:true,status:true,propertyId:true,partnerPayable:true,payout:{select:{id:true}}}}); if(!booking) return NextResponse.json({error:"Booking tidak ditemukan."},{status:404}); if(booking.status!=="COMPLETED") return NextResponse.json({error:"Payout hanya dapat dicatat setelah booking COMPLETED."},{status:409}); if(Number(booking.partnerPayable)<=0) return NextResponse.json({error:"Nilai partner payable belum tersedia."},{status:409}); if(booking.payout) return NextResponse.json({error:"Payout booking ini sudah dicatat."},{status:409});
  const payout=await prisma.partnerPayout.create({data:{bookingId:booking.id,propertyId:booking.propertyId,amount:booking.partnerPayable,status:"PAID",bankName,bankAccountNumber,bankAccountHolder,reference,proofImageUrl:text(input.proofImageUrl)||null,notes:[text(input.notes),`Dicatat oleh ${session.email}`].filter(Boolean).join(" · "),paidAt:new Date()},select:{id:true,status:true,paidAt:true}}); return NextResponse.json({ok:true,payout},{status:201});
}
