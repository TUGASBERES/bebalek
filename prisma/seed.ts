import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { regions } from "../src/data/regions";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL belum diatur.");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const propertyTypes = [
    ["Hotel", "hotel"],
    ["Villa", "villa"],
    ["Homestay", "homestay"],
    ["Guest House", "guest-house"],
  ] as const;

  for (const [name, slug] of propertyTypes) {
    await prisma.propertyType.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }

  const categories = [
    ["Nature", "nature"],
    ["Beach", "beach"],
    ["Culture", "culture"],
    ["Food", "food"],
    ["Adventure", "adventure"],
  ] as const;

  for (const [name, slug] of categories) {
    await prisma.destinationCategory.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }

  for (const [index, item] of regions.entries()) {
    const region = await prisma.region.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        shortName: item.shortName,
        sortOrder: index + 1,
        isActive: true,
      },
      create: {
        name: item.name,
        slug: item.slug,
        shortName: item.shortName,
        description: item.tagline,
        sortOrder: index + 1,
      },
    });

    for (const areaName of item.areas) {
      const slug = areaName.toLowerCase().replaceAll(" ", "-");
      await prisma.area.upsert({
        where: { regionId_slug: { regionId: region.id, slug } },
        update: { name: areaName, isActive: true },
        create: {
          regionId: region.id,
          name: areaName,
          slug,
          isPopular: true,
        },
      });
    }
  }
}

main()
  .then(async () => {
    console.log("Seed Bebalek selesai.");
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
