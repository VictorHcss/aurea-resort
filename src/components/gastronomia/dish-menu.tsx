"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icons";
import { Rating } from "@/components/ui/rating";
import { Tabs } from "@/components/ui/tabs";
import { BREAKFAST_CENTS, courses, dishes, moments, type Course, type Dish, type Moment } from "@/content/menu";
import { diets, findDishes, isFavorite, type Diet } from "@/lib/menu";
import { formatBRL } from "@/lib/pricing";

const keysOf = <T extends object>(value: T) => Object.keys(value) as (keyof T)[];
const tabs = keysOf(moments).map((key) => ({ key, label: moments[key].label, hint: moments[key].hours }));

/** Cardápio do Raiz: um momento por vez, com restrições que se somam. */
export function DishMenu() {
  const [moment, setMoment] = useState<Moment>("jantar");
  const [wanted, setWanted] = useState<Diet[]>([]);
  const found = findDishes(dishes, moment, wanted);

  const toggle = (diet: Diet) =>
    setWanted(wanted.includes(diet) ? wanted.filter((item) => item !== diet) : [...wanted, diet]);

  return (
    <Tabs label="Momentos do dia" tabs={tabs} active={moment} onChange={setMoment}>
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Restrições alimentares">
        {keysOf(diets).map((diet) => (
          <Chip key={diet} pressed={wanted.includes(diet)} onClick={() => toggle(diet)}>{diets[diet].label}</Chip>
        ))}
      </div>
      <div className="mt-5 flex min-h-6 flex-wrap items-center justify-between gap-3">
        <p role="status" className="rotulo text-mata">{found.length === 1 ? "1 prato" : `${found.length} pratos`}</p>
        {wanted.length > 0 && (
          <button type="button" className="text-sm font-semibold underline underline-offset-4" onClick={() => setWanted([])}>
            Limpar filtros
          </button>
        )}
      </div>
      {moment === "cafe" && (
        <p className="mt-5 flex items-center gap-2.5 rounded-controle bg-menta p-3.5 text-sm font-medium text-mata">
          <Icon name="check" />
          Incluído em todas as diárias. Para visitantes, {formatBRL(BREAKFAST_CENTS)} por pessoa.
        </p>
      )}
      <div key={moment} className="animate-surgir">
        {keysOf(courses).map((course) => (
          <CourseList key={course} course={course} items={found.filter((dish) => dish.course === course)} />
        ))}
        {found.length === 0 && (
          <p className="painel mt-6 p-6">
            Nenhum prato deste momento atende a todos os filtros. Retire um deles ou fale com a equipe: a cozinha adapta receitas.
          </p>
        )}
      </div>
    </Tabs>
  );
}

function CourseList({ course, items }: { course: Course; items: Dish[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={`curso-${course}`} className="mt-10">
      <h3 id={`curso-${course}`} className="text-[2.125rem]">{courses[course]}</h3>
      <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
        {items.map((dish) => <DishItem key={dish.name} dish={dish} />)}
      </ul>
    </section>
  );
}

function DishItem({ dish }: { dish: Dish }) {
  const facts = [
    ["Ingredientes", dish.ingredients],
    ["Origem", dish.origin],
    ["Para acompanhar", dish.wine],
    ["Contém", dish.allergens.join(", ") || "Nenhum dos alergênicos listados"],
  ];
  return (
    <li className="border-t border-linha py-5">
      <div className="flex items-baseline gap-3">
        <h4 className="font-titulo text-[1.625rem] leading-none font-medium text-mata">{dish.name}</h4>
        {dish.priceCents && (
          <>
            <span aria-hidden="true" className="min-w-4 flex-1 border-b border-dotted border-suave/50" />
            <p className="font-semibold whitespace-nowrap">{formatBRL(dish.priceCents)}</p>
          </>
        )}
      </div>
      <p className="mt-2 text-suave">{dish.text}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Rating rating={dish.rating} reviews={dish.reviews} />
        {isFavorite(dish) && <Tag strong>Favorito dos hóspedes</Tag>}
        {dish.diet && <Tag>{dish.diet === "vegano" ? "Vegano" : "Vegetariano"}</Tag>}
      </div>
      <details className="group mt-1.5 text-sm">
        <summary className="inline-flex min-h-11 list-none items-center gap-1 font-semibold text-mata underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
          Ver detalhes<span className="sr-only"> de {dish.name}</span>
          <Icon name="chevronDown" className="transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <dl className="grid animate-surgir gap-2.5 rounded-controle bg-areia/60 p-4">
          {facts.map(([term, value]) => value && (
            <div key={term} className="grid gap-x-4 sm:grid-cols-[8rem_1fr]">
              <dt className="text-suave">{term}</dt>
              <dd className="font-medium first-letter:uppercase">{value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </li>
  );
}

function Tag({ strong = false, children }: { strong?: boolean; children: React.ReactNode }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${strong ? "bg-aviso-claro text-aviso" : "bg-menta text-mata"}`}>
      {children}
    </span>
  );
}
