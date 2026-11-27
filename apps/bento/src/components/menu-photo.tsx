"use client";

import Image from "next/image";
import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { draftPhotoUrl, publishedPhotoUrl, type MenuPhoto as Photo } from "@/lib/menu-photos";
import styles from "./menu-content.module.css";

export type MenuPhotoScope = { slug: string } | { restaurantId: string };

export function MenuPhoto({ photo, scope, locale }: { photo: Photo; scope: MenuPhotoScope; locale: Locale }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const currentAlternative = locale === "fr" ? photo.alt_fr : photo.alt_en;
  const otherAlternative = locale === "fr" ? photo.alt_en : photo.alt_fr;
  const altLanguage = currentAlternative ? locale : locale === "fr" ? "en" : "fr";
  const src = "slug" in scope ? publishedPhotoUrl(scope.slug, photo.id) : draftPhotoUrl(scope.restaurantId, photo.id);

  return <Image src={src} width={photo.width} height={photo.height} alt={currentAlternative ?? otherAlternative ?? ""}
    lang={currentAlternative || otherAlternative ? altLanguage : undefined} unoptimized
    className={styles.menuPhoto} onError={() => setFailed(true)} />;
}
