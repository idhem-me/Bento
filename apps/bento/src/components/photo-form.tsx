"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import Image from "next/image";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { text, type Locale } from "@/lib/locale";
import { draftPhotoUrl, maxMenuPhotoBytes, type MenuPhoto } from "@/lib/menu-photos";
import { photoCopy, type PhotoState } from "@/lib/photo-editor";
import styles from "./photo-form.module.css";

function AltFields({ photo, locale, prefix, errorId, problem, pending }: {
  photo: MenuPhoto | null; locale: Locale; prefix: string; errorId: string;
  problem: PhotoState["problem"]; pending: boolean;
}) {
  const copy = photoCopy[locale];
  const [french, setFrench] = useState(photo?.alt_fr ?? "");
  const [english, setEnglish] = useState(photo?.alt_en ?? "");

  return <div className="grid">
    <div className="field">
      <label htmlFor={`${prefix}-alt_fr`}>{copy.altFr}</label>
      <Input id={`${prefix}-alt_fr`} name="alt_fr" className="input" value={french} readOnly={pending}
        lang="fr" aria-invalid={problem === "alt_fr" || undefined}
        aria-describedby={problem === "alt_fr" ? errorId : `${prefix}-alt-hint`}
        onChange={(event) => setFrench(event.target.value)} />
    </div>
    <div className="field">
      <label htmlFor={`${prefix}-alt_en`}>{copy.altEn}</label>
      <Input id={`${prefix}-alt_en`} name="alt_en" className="input" value={english} readOnly={pending}
        lang="en" aria-invalid={problem === "alt_en" || undefined}
        aria-describedby={problem === "alt_en" ? errorId : `${prefix}-alt-hint`}
        onChange={(event) => setEnglish(event.target.value)} />
    </div>
  </div>;
}

export function PhotoForm({ action, locale, restaurantId, dishId, photo, href, signIn }: {
  action: (previous: PhotoState, form: FormData) => Promise<PhotoState>;
  locale: Locale; restaurantId: string; dishId: string | null; photo: MenuPhoto | null; href: string; signIn: string;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const [localProblem, setLocalProblem] = useState<"size" | "file">();
  const [unreadableSrc, setUnreadableSrc] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  const intentRef = useRef<HTMLInputElement>(null);
  const prefix = useId();
  const copy = photoCopy[locale];
  const common = text[locale];
  const heading = dishId ? copy.dish : copy.restaurant;
  const problem = pending ? undefined : localProblem ?? state.problem;
  const mustReload = problem === "stale" || problem === "unknown";
  const blocked = mustReload || problem === "denied" || problem === "signIn";
  const fileProblem = problem === "file" || problem === "size";
  const errorId = `${prefix}-error`;
  const success = !problem && state.saved && !pending ? (state.saved === "remove" ? copy.removed : copy.saved) : undefined;
  const photoSrc = photo ? draftPhotoUrl(restaurantId, photo.id) : undefined;
  const alt = locale === "en" ? photo?.alt_en ?? photo?.alt_fr : photo?.alt_fr;
  const altLanguage = locale === "en" && photo?.alt_fr && !photo.alt_en ? "fr" : locale;

  useEffect(() => {
    if (!problem) {
      if (success === copy.removed && document.activeElement === document.body) fileRef.current?.focus();
      return;
    }
    const id = problem === "size" || problem === "file" ? `${prefix}-file`
      : problem === "alt_fr" || problem === "alt_en" ? `${prefix}-${problem}` : errorId;
    document.getElementById(id)?.focus();
  }, [problem, state, prefix, errorId, success, copy.removed]);

  return <section className="surface stack" aria-labelledby={`${prefix}-title`}>
    <h2 id={`${prefix}-title`}>{heading}</h2>
    {photo && photoSrc ? (unreadableSrc === photoSrc ? <p className="notice" role="status">{copy.unreadable}</p> :
      <Image className={styles.preview} src={photoSrc} width={photo.width} height={photo.height}
        alt={alt ?? ""} lang={altLanguage} unoptimized onError={() => setUnreadableSrc(photoSrc)} />) : null}
    <form className="stack" action={submit} onSubmit={(event) => {
      if (pending || blocked) {
        event.preventDefault();
        return;
      }
      const file = fileRef.current?.files?.[0];
      if ((!file && !photo) || (file && file.size > maxMenuPhotoBytes)) {
        event.preventDefault();
        setLocalProblem(file ? "size" : "file");
        fileRef.current?.focus();
        return;
      }
      if (intentRef.current) intentRef.current.value = file ? "save" : "describe";
      setLocalProblem(undefined);
    }}>
      <input ref={intentRef} type="hidden" name="intent" defaultValue="describe" />
      <div className="field">
        <label htmlFor={`${prefix}-file`}>{copy.file}</label>
        <input className="input" ref={fileRef} type="file" name="photo" id={`${prefix}-file`}
          accept="image/jpeg,image/png,image/webp" disabled={pending}
          aria-invalid={fileProblem || undefined}
          aria-describedby={`${prefix}-file-hint${fileProblem ? ` ${errorId}` : ""}`}
          onChange={() => setLocalProblem(undefined)} />
        <p id={`${prefix}-file-hint`}>{copy.format} {photo ? copy.replace : null}</p>
      </div>
      <p id={`${prefix}-alt-hint`}>{copy.altHint}</p>
      <AltFields key={photo?.id ?? "none"} photo={photo} locale={locale} prefix={prefix} errorId={errorId}
        problem={problem} pending={pending} />
      {problem ? <div id={errorId} className="feedback error" role="alert" tabIndex={-1}>
        <p>{copy.problems[problem]}</p>
        {mustReload ? <p><a className="link" href={href}>{common.reload}</a></p> : null}
        {problem === "signIn" ? <p><a className="link" href={signIn}>{common.login}</a></p> : null}
      </div> : null}
      <div className="row">
        <Button type="submit" className="button" aria-disabled={pending || blocked || undefined}>
          {pending ? copy.saving : copy.save}
        </Button>
      </div>
    </form>
    {photo ? <form action={submit} onSubmit={(event) => {
      if (pending || blocked) event.preventDefault();
      setLocalProblem(undefined);
    }}>
      <input type="hidden" name="intent" value="remove" />
      <Button type="submit" className="button-secondary" aria-disabled={pending || blocked || undefined}>{copy.remove}</Button>
    </form> : null}
    <p className={success ? "feedback" : "status-message"} role="status" aria-atomic="true">{success}</p>
  </section>;
}
