import type {
  AgeCategory,
  PetSex,
  PetSize,
  Species,
} from "@prisma/client";
import { prisma } from "./prisma";
import type { PetWithRelations } from "./sample-data";

export interface PetFilters {
  q?: string;
  species?: Species;
  location?: string;
  size?: PetSize;
  age?: AgeCategory;
  sex?: PetSex;
  vaccinated?: boolean;
  neutered?: boolean;
  goodWithKids?: boolean;
  goodWithDogs?: boolean;
  goodWithCats?: boolean;
  includeAdopted?: boolean;
}

export async function getAllPetsForCatalog(): Promise<{
  pets: PetWithRelations[];
  source: "db";
}> {
  const pets = await prisma.petPost.findMany({
    include: {
      author: { select: { id: true, name: true, city: true } },
      photos: { orderBy: { sortOrder: "asc" }, take: 3 },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return { pets, source: "db" };
}

export async function getPetBySlug(slug: string): Promise<{
  pet: PetWithRelations | null;
  source: "db";
}> {
  const pet = await prisma.petPost.findUnique({
    where: { slug },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          city: true,
          shelterProfile: {
            select: {
              slug: true,
              displayName: true,
              avatarUrl: true,
              verified: true,
            },
          },
        },
      },
      photos: { orderBy: { sortOrder: "asc" }, take: 3 },
    },
  });

  return { pet, source: "db" };
}
