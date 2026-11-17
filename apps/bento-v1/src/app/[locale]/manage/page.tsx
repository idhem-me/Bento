import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createRestaurant, signIn, signOut } from "@/app/actions";
import { CommandForm, DraftForm, LoginForm } from "@/components/forms";
import { Notice, Shell } from "@/components/shell";
import { isLocale, serviceText, text } from "@/lib/locale";
import type { Restaurant } from "@/lib/menu";
import { manageReturnPath } from "@/lib/menu-values";
import { createSupabaseServerClient, getSupabaseUser, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function ManagePage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ resume?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = text[locale];
  const path = "/manage";

  if (!isSupabaseConfigured()) {
    return <Shell locale={locale} path={path}><Notice title={copy.manage} message={copy.configured} locale={locale} /></Shell>;
  }

  let restaurants: Pick<Restaurant, "id" | "name">[] | null = null;
  try {
    const client = await createSupabaseServerClient();
    const user = await getSupabaseUser(client);
    if (user) {
      const result = await client.from("restaurants").select("id,name")
        .eq("owner_id", user.id).order("name").order("id").returns<Pick<Restaurant, "id" | "name">[]>();
      if (result.error) throw new Error("Unable to read restaurants");
      restaurants = result.data;
    }
  } catch {
    return <Shell locale={locale} path={path}>
      <Notice title={copy.manage} message={copy.offline} locale={locale} href={`/${locale}${path}`} />
    </Shell>;
  }
  if (!restaurants) {
    return (
      <Shell locale={locale} path={path}>
        <section className="surface stack">
          <h1 className="page-heading">{copy.signIn}</h1>
          <p className="intro">{copy.signInHint}</p>
          <LoginForm action={signIn.bind(null, locale, manageReturnPath((await searchParams).resume))} locale={locale} />
        </section>
      </Shell>
    );
  }

  return (
    <Shell locale={locale} path={path}>
        <div className="row">
          <h1 className="page-heading">{copy.restaurants}</h1>
          <CommandForm kind="logout" action={signOut.bind(null, locale)} locale={locale} />
        </div>
        {restaurants.length > 0 ? (
          <ul className="list stack" role="list">
            {restaurants.map((restaurant) => (
              <li className="surface stack" key={restaurant.id}>
                <h2 lang="fr">{restaurant.name}</h2>
                <div className="row">
                  <Link className="link" href={`/${locale}${path}/${restaurant.id}`}>{copy.resume}</Link>
                  <Link className="link" href={`/${locale}${path}/${restaurant.id}/service`}>{serviceText[locale].title}</Link>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <section className="surface stack">
          <p className="eyebrow">{copy.stepOne}</p>
          <h2>{copy.newRestaurant}</h2>
          <DraftForm action={createRestaurant.bind(null, locale, randomUUID())} locale={locale}
            initial={{ restaurantName: "" }} reload={`/${locale}${path}`} />
        </section>
    </Shell>
  );
}
