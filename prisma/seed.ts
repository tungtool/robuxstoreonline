import { PrismaClient, ProductKind } from '@prisma/client';
const prisma=new PrismaClient();
async function main(){
 await prisma.product.upsert({where:{slug:'roblox-gift-card-placeholder'},update:{},create:{name:'Roblox Gift Card (mẫu)',slug:'roblox-gift-card-placeholder',description:'Sản phẩm mẫu để kiểm thử giao diện. Chỉ thay bằng sản phẩm có quyền phân phối hợp lệ.',kind:ProductKind.GIFT_CARD,priceVnd:100000,active:false}});
 console.log('Seed completed. Placeholder product is inactive by default.');
}
main().finally(()=>prisma.$disconnect());
