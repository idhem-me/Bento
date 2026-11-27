import "server-only";

import { createClient } from "@supabase/supabase-js";
import { maxMenuPhotoBytes } from "./menu-photos";
import { supabaseRecipeTarget } from "./recipe-target";
import { getSupabaseConfig } from "./supabase";

const acceptedFormats = new Set(["jpeg", "png", "webp"]);
const maxInputPixels = 20_000_000;
const maxPhotoSide = 1_600;

export class MenuPhotoInputError extends Error {}

export function getPhotoStorageClient() {
  const config = getSupabaseConfig();
  const target = config && supabaseRecipeTarget(config.url, process.env.BENTO_HOSTED_SUPABASE_URL);
  if (!config || !target) throw new Error("Photo storage target is not configured");
  const key = (target === "local" ? process.env.BENTO_LOCAL_SUPABASE_SECRET_KEY : process.env.BENTO_HOSTED_SUPABASE_SECRET_KEY)?.trim();
  if (!key?.startsWith("sb_secret_")) throw new Error("Photo storage credentials are not configured");

  return createClient(config.url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", redirect: "error" }) },
  });
}

export async function processMenuPhoto(file: File) {
  if (file.size === 0 || file.size > maxMenuPhotoBytes) throw new MenuPhotoInputError();

  const { default: sharp } = await import("sharp");
  try {
    const image = sharp(await file.arrayBuffer(), { limitInputPixels: maxInputPixels, failOn: "warning" });
    const metadata = await image.metadata();
    if (!metadata.format || !acceptedFormats.has(metadata.format) || (metadata.pages ?? 1) !== 1 ||
      !metadata.width || !metadata.height || metadata.width * metadata.height > maxInputPixels) {
      throw new MenuPhotoInputError();
    }

    const { data, info } = await image.autoOrient()
      .resize({ width: maxPhotoSide, height: maxPhotoSide, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    throw new MenuPhotoInputError();
  }
}
