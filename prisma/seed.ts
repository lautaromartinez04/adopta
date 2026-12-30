import { PrismaClient } from "@prisma/client";
import { SAMPLE_PETS, SAMPLE_USERS } from "../src/lib/sample-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Sembrando datos de ejemplo en AdoptaYa...");

  for (const user of SAMPLE_USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        whatsappPhone: user.whatsappPhone,
        city: user.city,
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        // Placeholder hash — usuarios reales se registran con bcrypt en Fase 2
        passwordHash: "$2b$10$seedplaceholderhashnotforlogin000000000000000000000",
        whatsappPhone: user.whatsappPhone,
        city: user.city,
        role: "USER",
      },
    });
  }

  for (const pet of SAMPLE_PETS) {
    await prisma.petPost.upsert({
      where: { slug: pet.slug },
      update: {
        name: pet.name,
        species: pet.species,
        speciesOther: pet.speciesOther,
        status: pet.status,
        ageCategory: pet.ageCategory,
        ageText: pet.ageText,
        size: pet.size,
        sex: pet.sex,
        breed: pet.breed,
        city: pet.city,
        province: pet.province,
        description: pet.description,
        vaccinated: pet.vaccinated,
        neutered: pet.neutered,
        dewormed: pet.dewormed,
        goodWithKids: pet.goodWithKids,
        goodWithDogs: pet.goodWithDogs,
        goodWithCats: pet.goodWithCats,
        whatsappPhone: pet.whatsappPhone,
      },
      create: {
        id: pet.id,
        slug: pet.slug,
        authorId: pet.author.id,
        name: pet.name,
        species: pet.species,
        speciesOther: pet.speciesOther,
        status: pet.status,
        ageCategory: pet.ageCategory,
        ageText: pet.ageText,
        size: pet.size,
        sex: pet.sex,
        breed: pet.breed,
        city: pet.city,
        province: pet.province,
        description: pet.description,
        vaccinated: pet.vaccinated,
        neutered: pet.neutered,
        dewormed: pet.dewormed,
        goodWithKids: pet.goodWithKids,
        goodWithDogs: pet.goodWithDogs,
        goodWithCats: pet.goodWithCats,
        whatsappPhone: pet.whatsappPhone,
        createdAt: pet.createdAt,
        renewedAt: pet.renewedAt,
        photos: {
          create: pet.photos.slice(0, 3).map((photo, index) => ({
            url: photo.url,
            sortOrder: index,
          })),
        },
      },
    });
  }

  console.log(`Listo: ${SAMPLE_USERS.length} usuarios y ${SAMPLE_PETS.length} animales cargados.`);
}

main()
  .catch((e) => {
    console.error("Error al sembrar la base de datos:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
