import type { Dish, Drink, Flavor, Moment, Rated } from "@/content/menu";

/** Restrições que a pessoa pode somar. "Sem" sai sempre dos alergênicos. */
export const diets = {
  vegetariano: { label: "Vegetariano", accepts: (dish: Dish) => Boolean(dish.diet) },
  vegano: { label: "Vegano", accepts: (dish: Dish) => dish.diet === "vegano" },
  semGluten: { label: "Sem glúten", accepts: (dish: Dish) => !dish.allergens.includes("glúten") },
  semLeite: { label: "Sem leite", accepts: (dish: Dish) => !dish.allergens.includes("leite") },
  semCastanhas: { label: "Sem castanhas", accepts: (dish: Dish) => !dish.allergens.includes("castanhas") },
} as const;
export type Diet = keyof typeof diets;

export const findDishes = (dishes: Dish[], moment: Moment, wanted: Diet[]) =>
  dishes.filter((dish) => dish.moments.includes(moment) && wanted.every((diet) => diets[diet].accepts(dish)));

export type Taste = Flavor | "todos" | "semAlcool";

export const findDrinks = (drinks: Drink[], taste: Taste) =>
  drinks.filter((drink) =>
    taste === "todos" || (taste === "semAlcool" ? drink.strength === 0 : drink.flavors.includes(taste)),
  );

/** Nota alta só vale o selo quando muita gente avaliou. */
export const isFavorite = ({ rating, reviews }: Rated) => rating >= 4.8 && reviews >= 200;

export const topRated = <T extends Rated>(items: T[], amount: number): T[] =>
  [...items].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, amount);

export const formatRating = (rating: number) => rating.toFixed(1).replace(".", ",");
