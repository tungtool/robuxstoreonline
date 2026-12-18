import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export const dynamic='force-dynamic';
export async function GET(){try{const products=await prisma.product.findMany({where:{active:true,kind:{in:['DIGITAL_GOOD','GIFT_CARD']}},select:{id:true,name:true,slug:true,description:true,priceVnd:true},orderBy:{createdAt:'desc'}});return NextResponse.json({data:products});}catch{return NextResponse.json({error:'Database is not ready.'},{status:503});}}
