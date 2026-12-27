export const suiteSlugs = [
  "suite-jardim",
  "suite-horizonte",
  "villa-mata",
  "villa-aurea",
] as const;

export type SuiteSlug = (typeof suiteSlugs)[number];

export type Suite = {
  slug: SuiteSlug;
  name: string;
  category: "suite" | "villa";
  photo: "jardim" | "horizonte" | "mata" | "aurea";
  short: string;
  area: number;
  maxGuests: number;
  /** Diária base, em centavos de real. */
  nightlyCents: number;
  /** Números das unidades físicas. São elas que o banco reserva. */
  units: string[];
  amenities: string[];
};

export const suites: Suite[] = [
  {
    slug: "suite-jardim",
    name: "Suíte Jardim",
    category: "suite",
    photo: "jardim",
    short: "Terraço privativo, cama king e um jardim de samambaias à janela.",
    area: 42,
    maxGuests: 2,
    nightlyCents: 128_000,
    units: ["J-101", "J-102", "J-103", "J-104", "J-105", "J-106"],
    amenities: ["Wi-Fi", "Ar-condicionado", "Roupas de cama em algodão", "Amenidades botânicas", "Cafeteira", "Serviço de quarto"],
  },
  {
    slug: "suite-horizonte",
    name: "Suíte Horizonte",
    category: "suite",
    photo: "horizonte",
    short: "Janelas amplas para a serra, banheira de imersão e varanda panorâmica.",
    area: 58,
    maxGuests: 2,
    nightlyCents: 168_000,
    units: ["H-205", "H-206", "H-207", "H-208"],
    amenities: ["Wi-Fi", "Ar-condicionado", "Banheira de imersão", "Varanda panorâmica", "Cafeteira", "Serviço de quarto"],
  },
  {
    slug: "villa-mata",
    name: "Villa Mata",
    category: "villa",
    photo: "mata",
    short: "Dois quartos entre as copas, lareira e deck privativo.",
    area: 92,
    maxGuests: 4,
    nightlyCents: 276_000,
    units: ["M-301", "M-302", "M-303"],
    amenities: ["Wi-Fi", "Dois quartos", "Lareira", "Deck privativo", "Cafeteira", "Serviço de quarto"],
  },
  {
    slug: "villa-aurea",
    name: "Villa Áurea",
    category: "villa",
    photo: "aurea",
    short: "Três suítes, piscina aquecida e serviço de concierge dedicado.",
    area: 140,
    maxGuests: 6,
    nightlyCents: 425_000,
    units: ["A-401", "A-402"],
    amenities: ["Wi-Fi", "Três suítes", "Piscina aquecida", "Concierge dedicado", "Cafeteira", "Serviço de quarto"],
  },
];

export function getSuite(slug: string): Suite | undefined {
  return suites.find((suite) => suite.slug === slug);
}
