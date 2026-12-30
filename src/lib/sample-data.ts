import type {
  AgeCategory,
  PetSex,
  PetSize,
  PetStatus,
  Species,
} from "@prisma/client";

export interface PetWithRelations {
  id: string;
  slug: string;
  name: string | null;
  species: Species;
  speciesOther: string | null;
  status: PetStatus;
  ageCategory: AgeCategory;
  ageText: string | null;
  size: PetSize;
  sex: PetSex;
  breed: string | null;
  city: string;
  province: string;
  description: string;
  vaccinated: boolean;
  neutered: boolean;
  dewormed: boolean;
  goodWithKids: boolean;
  goodWithDogs: boolean;
  goodWithCats: boolean;
  whatsappPhone: string;
  createdAt: Date;
  renewedAt: Date;
  author: {
    id: string;
    name: string;
    city: string | null;
    shelterProfile?: {
      slug: string;
      displayName: string;
      avatarUrl: string | null;
      verified: boolean;
    } | null;
  };
  photos: {
    id: string;
    url: string;
    sortOrder: number;
  }[];
}

export const SAMPLE_USERS = [
  {
    id: "seed-user-1",
    name: "Camila Fernández",
    email: "camila@adoptaya.local",
    whatsappPhone: "5491155551001",
    city: "Palermo, CABA",
  },
  {
    id: "seed-user-2",
    name: "Martín Gómez",
    email: "martin@adoptaya.local",
    whatsappPhone: "5493515552002",
    city: "Córdoba",
  },
  {
    id: "seed-user-3",
    name: "Sofía Pereyra",
    email: "sofia@adoptaya.local",
    whatsappPhone: "5493415553003",
    city: "Rosario",
  },
];

const now = new Date();
const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

export const SAMPLE_PETS: PetWithRelations[] = [
  {
    id: "seed-pet-1",
    slug: "milo-perro-palermo",
    name: "Milo",
    species: "DOG",
    speciesOther: null,
    status: "AVAILABLE",
    ageCategory: "YOUNG",
    ageText: "1 año y medio",
    size: "MEDIUM",
    sex: "MALE",
    breed: "Mestizo",
    city: "Palermo",
    province: "CABA",
    description:
      "Milo es un perro súper cariñoso, juguetón y muy compañero. Fue rescatado de la calle hace unos meses, ya se recuperó por completo y está listo para una familia definitiva. Le encanta pasear con correa, dormir al sol y se lleva genial con chicos y otros perros.",
    vaccinated: true,
    neutered: true,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: true,
    goodWithCats: false,
    whatsappPhone: "5491155551001",
    createdAt: daysAgo(3),
    renewedAt: daysAgo(3),
    author: {
      id: "seed-user-1",
      name: "Camila Fernández",
      city: "Palermo, CABA",
    },
    photos: [
      {
        id: "seed-photo-1a",
        url: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
      {
        id: "seed-photo-1b",
        url: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 1,
      },
      {
        id: "seed-photo-1c",
        url: "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 2,
      },
    ],
  },
  {
    id: "seed-pet-2",
    slug: "nala-gata-cordoba",
    name: "Nala",
    species: "CAT",
    speciesOther: null,
    status: "AVAILABLE",
    ageCategory: "BABY",
    ageText: "4 meses",
    size: "SMALL",
    sex: "FEMALE",
    breed: "Atigrada común",
    city: "Nueva Córdoba",
    province: "Córdoba",
    description:
      "Nala es una gatita curiosa y ronroneadora que ya usa las piedritas perfectamente. Busca un hogar seguro con redes en balcones/ventanas. Es muy dócil y se adapta rápido a otros gatos.",
    vaccinated: true,
    neutered: false,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: false,
    goodWithCats: true,
    whatsappPhone: "5493515552002",
    createdAt: daysAgo(5),
    renewedAt: daysAgo(5),
    author: {
      id: "seed-user-2",
      name: "Martín Gómez",
      city: "Córdoba",
    },
    photos: [
      {
        id: "seed-photo-2a",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
      {
        id: "seed-photo-2b",
        url: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 1,
      },
    ],
  },
  {
    id: "seed-pet-3",
    slug: "copito-conejo-rosario",
    name: "Copito",
    species: "RABBIT",
    speciesOther: null,
    status: "AVAILABLE",
    ageCategory: "YOUNG",
    ageText: "8 meses",
    size: "SMALL",
    sex: "MALE",
    breed: "Cabeza de león",
    city: "Rosario",
    province: "Santa Fe",
    description:
      "Copito es un conejito muy tranquilo acostumbrado a andar suelto por ambientes interiores seguros. Come heno, verduras frescas y alimento balanceado. Buscamos una familia que conozca o quiera aprender sobre el cuidado responsable de conejos.",
    vaccinated: false,
    neutered: true,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: false,
    goodWithCats: false,
    whatsappPhone: "5493415553003",
    createdAt: daysAgo(7),
    renewedAt: daysAgo(7),
    author: {
      id: "seed-user-3",
      name: "Sofía Pereyra",
      city: "Rosario",
    },
    photos: [
      {
        id: "seed-photo-3a",
        url: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
      {
        id: "seed-photo-3b",
        url: "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 1,
      },
    ],
  },
  {
    id: "seed-pet-4",
    slug: "perro-rescatado-la-plata",
    name: null,
    species: "DOG",
    speciesOther: null,
    status: "IN_PROCESS",
    ageCategory: "ADULT",
    ageText: "4 años aprox.",
    size: "LARGE",
    sex: "FEMALE",
    breed: "Mestiza",
    city: "La Plata",
    province: "Buenos Aires",
    description:
      "Todavía no le pusimos nombre para que se lo elija su nueva familia. Es una perra grandota, serena y sumamente agradecida. Ideal para casa con patio cerrado o departamento amplio con paseos diarios.",
    vaccinated: true,
    neutered: true,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: true,
    goodWithCats: true,
    whatsappPhone: "5491155551001",
    createdAt: daysAgo(10),
    renewedAt: daysAgo(10),
    author: {
      id: "seed-user-1",
      name: "Camila Fernández",
      city: "Palermo, CABA",
    },
    photos: [
      {
        id: "seed-photo-4a",
        url: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
    ],
  },
  {
    id: "seed-pet-5",
    slug: "kiwi-ave-mendoza",
    name: "Kiwi",
    species: "BIRD",
    speciesOther: null,
    status: "AVAILABLE",
    ageCategory: "YOUNG",
    ageText: "1 año",
    size: "SMALL",
    sex: "UNKNOWN",
    breed: "Periquito australiano",
    city: "Godoy Cruz",
    province: "Mendoza",
    description:
      "Kiwi es un periquito muy alegre y sociable. Se entrega en adopción gratuita con recomendación de jaula amplia de vuelo y alimentación variada. No se entrega a criadores ni para reventa.",
    vaccinated: false,
    neutered: false,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: false,
    goodWithCats: false,
    whatsappPhone: "5493515552002",
    createdAt: daysAgo(12),
    renewedAt: daysAgo(12),
    author: {
      id: "seed-user-2",
      name: "Martín Gómez",
      city: "Córdoba",
    },
    photos: [
      {
        id: "seed-photo-5a",
        url: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
    ],
  },
  {
    id: "seed-pet-6",
    slug: "canela-cobayo-rosario",
    name: "Canela",
    species: "OTHER",
    speciesOther: "Cobayo",
    status: "AVAILABLE",
    ageCategory: "ADULT",
    ageText: "2 años",
    size: "SMALL",
    sex: "FEMALE",
    breed: null,
    city: "Rosario",
    province: "Santa Fe",
    description:
      "Canela es una cobaya mansa y curiosa que disfruta muchísimo de la verdura fresca (especialmente morrón y hojas verdes). Ideal para alguien que ya tenga otra cobaya hembra o quiera brindarle un recinto amplio y seguro.",
    vaccinated: false,
    neutered: false,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: false,
    goodWithCats: false,
    whatsappPhone: "5493415553003",
    createdAt: daysAgo(14),
    renewedAt: daysAgo(14),
    author: {
      id: "seed-user-3",
      name: "Sofía Pereyra",
      city: "Rosario",
    },
    photos: [
      {
        id: "seed-photo-6a",
        url: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
    ],
  },
  {
    id: "seed-pet-7",
    slug: "toto-gato-senior-caba",
    name: "Toto",
    species: "CAT",
    speciesOther: null,
    status: "ADOPTED",
    ageCategory: "SENIOR",
    ageText: "9 años",
    size: "MEDIUM",
    sex: "MALE",
    breed: "Siamés mestizo",
    city: "Caballito",
    province: "CABA",
    description:
      "Toto ya encontró su familia para siempre. Dejamos su historia visible como inspiración para adoptar animales adultos y seniors.",
    vaccinated: true,
    neutered: true,
    dewormed: true,
    goodWithKids: true,
    goodWithDogs: true,
    goodWithCats: true,
    whatsappPhone: "5491155551001",
    createdAt: daysAgo(20),
    renewedAt: daysAgo(20),
    author: {
      id: "seed-user-1",
      name: "Camila Fernández",
      city: "Palermo, CABA",
    },
    photos: [
      {
        id: "seed-photo-7a",
        url: "https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&w=1000&q=80",
        sortOrder: 0,
      },
    ],
  },
];
