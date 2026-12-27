import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function fix() {
  await prisma.blogPost.updateMany({ where: { slug: 'introduction-rtos-embedded' }, data: { featuredImage: 'https://cdn.abacus.ai/images/51903cc2-ac2f-4055-a9ad-586548a8e1de.png' } });
  await prisma.blogPost.updateMany({ where: { slug: 'bluetooth-low-energy-esp32' }, data: { featuredImage: 'https://cdn.abacus.ai/images/2fbf1b85-637f-4d13-a0ec-6409104b28f6.png' } });
  await prisma.mediaGallery.updateMany({ where: { title: 'Community Meetup' }, data: { imageUrl: 'https://cdn.abacus.ai/images/4b819206-ade8-40ca-95ac-a210f9a68855.png' } });
  console.log('Fixed duplicate images');
  await prisma.$disconnect();
}
fix();
