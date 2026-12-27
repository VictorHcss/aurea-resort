/** Cardápio do Raiz e carta do Bruma. Tudo ilustrativo, inclusive as notas. */

export const moments = {
  cafe: { label: "Café da manhã", hours: "07h às 10h30" },
  almoco: { label: "Almoço", hours: "12h30 às 15h" },
  jantar: { label: "Jantar", hours: "19h às 22h30" },
} as const;
export type Moment = keyof typeof moments;

export const courses = {
  padaria: "Da padaria",
  cozinha: "Da cozinha",
  pomar: "Do pomar e da queijaria",
  entrada: "Entradas",
  principal: "Principais",
  sobremesa: "Sobremesas",
} as const;
export type Course = keyof typeof courses;

export type Allergen = "glúten" | "leite" | "ovos" | "peixe" | "castanhas";

export type Rated = { rating: number; reviews: number };

export type Dish = Rated & {
  name: string;
  text: string;
  moments: Moment[];
  course: Course;
  /** Em centavos. Sem valor, faz parte do café da manhã. */
  priceCents?: number;
  diet?: "vegetariano" | "vegano";
  allergens: Allergen[];
  ingredients: string;
  origin: string;
  wine?: string;
};

/** Café da manhã para quem não está hospedado. */
export const BREAKFAST_CENTS = 9_800;

export const dishes: Dish[] = [
  {
    name: "Pão de fermentação natural",
    text: "Casca grossa, miolo úmido e geleia de amora da casa.",
    moments: ["cafe"], course: "padaria", diet: "vegano", allergens: ["glúten"],
    ingredients: "Farinha de trigo, água, sal, amora e açúcar mascavo",
    origin: "Assado no Raiz todas as manhãs",
    rating: 4.8, reviews: 214,
  },
  {
    name: "Pão de queijo da serra",
    text: "Polvilho azedo e queijo meia cura, direto do forno.",
    moments: ["cafe"], course: "padaria", diet: "vegetariano", allergens: ["leite", "ovos"],
    ingredients: "Polvilho, queijo meia cura, leite e ovos caipiras",
    origin: "Queijo de pequenos produtores da serra",
    rating: 4.9, reviews: 302,
  },
  {
    name: "Bolo de fubá com erva-doce",
    text: "Servido morno, com uma colher de goiabada cremosa.",
    moments: ["cafe"], course: "padaria", diet: "vegetariano", allergens: ["glúten", "leite", "ovos"],
    ingredients: "Fubá, farinha de trigo, leite, ovos, erva-doce e goiaba",
    origin: "Fubá de moinho de pedra",
    rating: 4.6, reviews: 158,
  },
  {
    name: "Ovos caipiras mexidos",
    text: "Cremosos, com manteiga e cebolinha da horta.",
    moments: ["cafe"], course: "cozinha", diet: "vegetariano", allergens: ["leite", "ovos"],
    ingredients: "Ovos, manteiga, cebolinha e flor de sal",
    origin: "Ovos de galinhas criadas soltas",
    rating: 4.7, reviews: 187,
  },
  {
    name: "Tapioca de banana-da-terra",
    text: "Banana tostada, castanha-do-pará e melado de cana.",
    moments: ["cafe"], course: "cozinha", diet: "vegano", allergens: ["castanhas"],
    ingredients: "Goma de mandioca, banana-da-terra, castanha-do-pará e melado",
    origin: "Melado de engenho artesanal",
    rating: 4.7, reviews: 121,
  },
  {
    name: "Cogumelos na chapa",
    text: "Com tomate assado lentamente e azeite de alecrim.",
    moments: ["cafe"], course: "cozinha", diet: "vegano", allergens: [],
    ingredients: "Cogumelos paris e shiitake, tomate, azeite e alecrim",
    origin: "Cogumelos cultivados na serra",
    rating: 4.5, reviews: 76,
  },
  {
    name: "Frutas da estação",
    text: "O que o pomar deu hoje, cortado na hora.",
    moments: ["cafe"], course: "pomar", diet: "vegano", allergens: [],
    ingredients: "Seleção do dia",
    origin: "Pomar do resort e vizinhos",
    rating: 4.6, reviews: 143,
  },
  {
    name: "Iogurte da casa com granola",
    text: "Iogurte firme, granola tostada e mel de flor silvestre.",
    moments: ["cafe"], course: "pomar", diet: "vegetariano", allergens: ["glúten", "leite", "castanhas"],
    ingredients: "Leite, aveia, castanha de caju, coco e mel",
    origin: "Mel de apiário da Mantiqueira",
    rating: 4.7, reviews: 132,
  },
  {
    name: "Pinhão na brasa",
    text: "Sal de ervas, limão-cravo e azeite verde.",
    moments: ["almoco", "jantar"], course: "entrada", priceCents: 4_200, diet: "vegano", allergens: [],
    ingredients: "Pinhão, tomilho, sálvia, limão-cravo e azeite",
    origin: "Pinhão colhido entre abril e julho",
    wine: "Chardonnay de altitude, sem madeira",
    rating: 4.8, reviews: 169,
  },
  {
    name: "Queijo de cabra e beterraba",
    text: "Queijo grelhado, beterraba assada na cinza e nozes.",
    moments: ["almoco", "jantar"], course: "entrada", priceCents: 5_400, diet: "vegetariano", allergens: ["leite", "castanhas"],
    ingredients: "Queijo de cabra, beterraba, nozes, mel e rúcula",
    origin: "Queijaria de cabra da região",
    wine: "Sauvignon Blanc",
    rating: 4.6, reviews: 98,
  },
  {
    name: "Salada da horta",
    text: "Folhas colhidas de manhã, picles de rabanete e vinagrete de maracujá.",
    moments: ["almoco"], course: "entrada", priceCents: 3_800, diet: "vegano", allergens: [],
    ingredients: "Folhas, rabanete, pepino, maracujá e azeite",
    origin: "Horta do resort, a 200 metros da cozinha",
    wine: "Espumante brut",
    rating: 4.4, reviews: 87,
  },
  {
    name: "Tartar de truta defumada",
    text: "Defumação leve em araucária, dill e torradas finas.",
    moments: ["jantar"], course: "entrada", priceCents: 6_200, allergens: ["glúten", "peixe"],
    ingredients: "Truta, dill, alcaparra, limão-siciliano e pão de fermentação natural",
    origin: "Truta criada em água de nascente",
    wine: "Espumante nature",
    rating: 4.7, reviews: 134,
  },
  {
    name: "Creme de mandioquinha",
    text: "Alho-poró crocante e um fio de azeite de cebolinha.",
    moments: ["jantar"], course: "entrada", priceCents: 3_900, diet: "vegano", allergens: [],
    ingredients: "Mandioquinha, alho-poró, cebolinha e azeite",
    origin: "Mandioquinha de agricultura familiar",
    wine: "Chardonnay com passagem por madeira",
    rating: 4.5, reviews: 91,
  },
  {
    name: "Truta da serra",
    text: "Pele crocante, manteiga de ervas e legumes da manhã.",
    moments: ["almoco", "jantar"], course: "principal", priceCents: 11_800, allergens: ["leite", "peixe"],
    ingredients: "Truta, manteiga, sálvia, cenoura, vagem e batata-doce",
    origin: "Truta criada em água de nascente",
    wine: "Chardonnay de altitude, sem madeira",
    rating: 4.9, reviews: 276,
  },
  {
    name: "Risoto de cogumelos",
    text: "Três cogumelos, queijo curado e tomilho fresco.",
    moments: ["almoco", "jantar"], course: "principal", priceCents: 9_600, diet: "vegetariano", allergens: ["leite"],
    ingredients: "Arroz carnaroli, shiitake, shimeji, paris, queijo curado e manteiga",
    origin: "Cogumelos cultivados na serra",
    wine: "Pinot Noir",
    rating: 4.8, reviews: 231,
  },
  {
    name: "Costela de porco caipira",
    text: "Oito horas de forno, tutu de feijão e couve rasgada.",
    moments: ["almoco"], course: "principal", priceCents: 10_900, allergens: [],
    ingredients: "Costela suína, feijão, farinha de mandioca, couve e alho",
    origin: "Porco caipira do sul de Minas",
    wine: "Syrah de colheita de inverno",
    rating: 4.8, reviews: 197,
  },
  {
    name: "Galinha com polenta mole",
    text: "Cozida no próprio caldo, com quiabo tostado.",
    moments: ["almoco"], course: "principal", priceCents: 9_200, allergens: ["leite"],
    ingredients: "Galinha caipira, fubá, manteiga, quiabo e urucum",
    origin: "Fubá de moinho de pedra",
    wine: "Merlot jovem",
    rating: 4.6, reviews: 112,
  },
  {
    name: "Filé na brasa",
    text: "Purê de batata-baroa, cebola tostada e molho de vinho.",
    moments: ["jantar"], course: "principal", priceCents: 14_600, allergens: ["leite"],
    ingredients: "Filé-mignon, batata-baroa, manteiga, cebola e vinho tinto",
    origin: "Gado de pasto do sul de Minas",
    wine: "Syrah de colheita de inverno",
    rating: 4.7, reviews: 183,
  },
  {
    name: "Nhoque de batata-doce",
    text: "Tomate assado, manjericão e farofa de pão com alho.",
    moments: ["almoco", "jantar"], course: "principal", priceCents: 7_900, diet: "vegano", allergens: ["glúten"],
    ingredients: "Batata-doce, farinha de trigo, tomate, manjericão e azeite",
    origin: "Tomates da horta do resort",
    wine: "Sangiovese",
    rating: 4.5, reviews: 104,
  },
  {
    name: "Abóbora assada na brasa",
    text: "Creme de grão-de-bico, castanha de caju e folhas amargas.",
    moments: ["jantar"], course: "principal", priceCents: 7_600, diet: "vegano", allergens: ["castanhas"],
    ingredients: "Abóbora, grão-de-bico, castanha de caju, almeirão e limão",
    origin: "Abóbora de agricultura familiar",
    wine: "Rosé seco",
    rating: 4.6, reviews: 88,
  },
  {
    name: "Pudim de baunilha",
    text: "Sem furinhos, com calda escura de caramelo.",
    moments: ["almoco", "jantar"], course: "sobremesa", priceCents: 3_400, diet: "vegetariano", allergens: ["leite", "ovos"],
    ingredients: "Leite, ovos, açúcar e fava de baunilha",
    origin: "Leite de fazenda vizinha",
    wine: "Moscatel de colheita tardia",
    rating: 4.9, reviews: 318,
  },
  {
    name: "Maçã na brasa",
    text: "Farofa de castanhas, canela e creme de coco gelado.",
    moments: ["almoco", "jantar"], course: "sobremesa", priceCents: 3_600, diet: "vegano", allergens: ["castanhas"],
    ingredients: "Maçã, castanha-do-pará, canela, coco e melado",
    origin: "Maçãs de pomar de altitude",
    wine: "Sidra artesanal",
    rating: 4.6, reviews: 95,
  },
  {
    name: "Torta de chocolate e café",
    text: "Chocolate 70%, café da serra e flor de sal.",
    moments: ["jantar"], course: "sobremesa", priceCents: 4_100, diet: "vegetariano", allergens: ["glúten", "leite", "ovos"],
    ingredients: "Chocolate 70%, café, manteiga, ovos e farinha de trigo",
    origin: "Café especial da Mantiqueira",
    wine: "Tinto fortificado",
    rating: 4.7, reviews: 149,
  },
  {
    name: "Sorbet de amora",
    text: "Amora da serra e hortelã. Só fruta, água e açúcar.",
    moments: ["almoco", "jantar"], course: "sobremesa", priceCents: 2_800, diet: "vegano", allergens: [],
    ingredients: "Amora, açúcar, água e hortelã",
    origin: "Amoras colhidas na região",
    rating: 4.5, reviews: 82,
  },
];

export const tasting = {
  priceCents: 32_000,
  steps: [
    { name: "Pinhão, sal e fumaça", text: "Pinhão na brasa e caldo de cogumelos tostados.", wine: "Espumante nature", soft: "Kombucha de capim-limão" },
    { name: "Truta e maçã verde", text: "Truta curada, maçã, dill e coalhada.", wine: "Sauvignon Blanc", soft: "Suco clarificado de maçã" },
    { name: "Mandioquinha e queijo", text: "Creme de mandioquinha e queijo curado ralado na mesa.", wine: "Chardonnay com madeira", soft: "Chá frio de erva-mate" },
    { name: "Cordeiro e raízes", text: "Cordeiro de cocção lenta, raízes glaceadas e jus.", wine: "Syrah de colheita de inverno", soft: "Uva tinta, louro e pimenta" },
    { name: "Café, cacau e baunilha", text: "Chocolate 70%, sorvete de café e baunilha.", wine: "Moscatel de colheita tardia", soft: "Cold brew com casca de laranja" },
  ],
  pairings: {
    nenhuma: { label: "Só o menu", hint: "Cinco tempos", extraCents: 0 },
    vinhos: { label: "Com vinhos", hint: "Uma taça por tempo", extraCents: 18_000 },
    semAlcool: { label: "Sem álcool", hint: "Bebidas da casa", extraCents: 9_500 },
  },
} as const;
export type Pairing = keyof typeof tasting.pairings;

export const flavors = {
  citrico: "Cítrico",
  herbal: "Herbal",
  defumado: "Defumado",
  frutado: "Frutado",
} as const;
export type Flavor = keyof typeof flavors;

export type Glass = "baixo" | "alto" | "coupe" | "vinho";
export const glasses: Record<Glass, string> = {
  baixo: "Copo baixo",
  alto: "Copo alto",
  coupe: "Taça coupe",
  vinho: "Taça de vinho",
};

export const strengths = ["Sem álcool", "Leve", "Média", "Forte"] as const;

export type Drink = Rated & {
  name: string;
  text: string;
  priceCents: number;
  flavors: Flavor[];
  strength: 0 | 1 | 2 | 3;
  glass: Glass;
  /** Cor da bebida no desenho do copo. */
  tint: string;
  botanicals: string;
};

export const drinks: Drink[] = [
  {
    name: "Negroni da Serra", text: "Gim, vermute e bitter descansados com lascas de araucária.",
    priceCents: 4_800, flavors: ["herbal", "defumado"], strength: 3, glass: "baixo", tint: "#b8452b",
    botanicals: "Zimbro, araucária e casca de laranja", rating: 4.9, reviews: 241,
  },
  {
    name: "Bruma Collins", text: "Gim, limão-siciliano e uma nuvem de capim-limão.",
    priceCents: 4_400, flavors: ["citrico", "herbal"], strength: 2, glass: "alto", tint: "#dfe3a4",
    botanicals: "Capim-limão, zimbro e manjericão", rating: 4.8, reviews: 226,
  },
  {
    name: "Alecrim em Brasa", text: "Cachaça envelhecida, mel e alecrim queimado na mesa.",
    priceCents: 4_600, flavors: ["defumado"], strength: 3, glass: "baixo", tint: "#c98a34",
    botanicals: "Alecrim, cumaru e casca de limão", rating: 4.7, reviews: 153,
  },
  {
    name: "Amora Brava", text: "Vodca, amora da serra e espuma leve de limão.",
    priceCents: 4_400, flavors: ["frutado", "citrico"], strength: 2, glass: "coupe", tint: "#9a3658",
    botanicals: "Amora, hortelã e limão", rating: 4.6, reviews: 118,
  },
  {
    name: "Caipirinha de Limão-Cravo", text: "Cachaça branca, limão-cravo e açúcar mascavo.",
    priceCents: 3_800, flavors: ["citrico"], strength: 2, glass: "baixo", tint: "#e3b25a",
    botanicals: "Limão-cravo e folha de limoeiro", rating: 4.8, reviews: 207,
  },
  {
    name: "Pôr do Sol", text: "Espumante, bitter leve e laranja. Para a varanda.",
    priceCents: 4_200, flavors: ["frutado", "citrico"], strength: 1, glass: "vinho", tint: "#e58a3f",
    botanicals: "Laranja, genciana e tomilho", rating: 4.7, reviews: 176,
  },
  {
    name: "Kombucha de Capim-Limão", text: "Fermentada na casa por dez dias, seca e gelada.",
    priceCents: 2_400, flavors: ["herbal", "citrico"], strength: 0, glass: "alto", tint: "#d9cf86",
    botanicals: "Chá verde, capim-limão e gengibre", rating: 4.6, reviews: 131,
  },
  {
    name: "Jardim sem Pressa", text: "Pepino, maçã verde, manjericão e tônica.",
    priceCents: 2_800, flavors: ["herbal", "frutado"], strength: 0, glass: "vinho", tint: "#b9d08b",
    botanicals: "Manjericão, pepino e flor de sabugueiro", rating: 4.5, reviews: 94,
  },
  {
    name: "Mate na Brasa", text: "Erva-mate tostada, melado e limão, com fumaça de canela.",
    priceCents: 2_600, flavors: ["defumado"], strength: 0, glass: "baixo", tint: "#8a5a2e",
    botanicals: "Erva-mate, canela e limão", rating: 4.4, reviews: 67,
  },
];

export type Snack = {
  name: string;
  text: string;
  priceCents: number;
  allergens: Allergen[];
  /** Nome do drink da carta que acompanha. */
  drink: string;
};

export const snacks: Snack[] = [
  { name: "Bolinho de truta", text: "Com maionese de limão-cravo.", priceCents: 4_600, allergens: ["glúten", "ovos", "peixe"], drink: "Pôr do Sol" },
  { name: "Mandioca crocante", text: "Queijo curado e mel picante.", priceCents: 3_600, allergens: ["leite"], drink: "Caipirinha de Limão-Cravo" },
  { name: "Pinhão defumado", text: "Manteiga de garrafa e sálvia.", priceCents: 3_400, allergens: ["leite"], drink: "Negroni da Serra" },
  { name: "Tábua da Mantiqueira", text: "Três queijos, geleia de amora e castanhas.", priceCents: 7_800, allergens: ["leite", "castanhas"], drink: "Jardim sem Pressa" },
];

export const wines = [
  { name: "Syrah de colheita de inverno", text: "Tinto de altitude, pimenta-preta e fruta madura", priceCents: 4_900 },
  { name: "Chardonnay de altitude", text: "Branco sem madeira, maçã verde e final mineral", priceCents: 4_400 },
  { name: "Espumante nature", text: "Método tradicional, seco e cremoso", priceCents: 4_600 },
  { name: "Rosé seco", text: "Morango fresco e boa acidez", priceCents: 3_900 },
] as const;
