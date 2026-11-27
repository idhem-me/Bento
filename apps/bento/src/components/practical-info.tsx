import type { Locale } from "@/lib/locale";
import { hasPracticalInfo, type PracticalInfo } from "@/lib/practical-info";
import styles from "./menu-content.module.css";

export const practicalInfoAnchor = "visitor-information";

export const practicalInfoTitle = { fr: "Infos pratiques", en: "Visitor information" } as const;

const copy = {
  fr: {
    address: "Adresse", phone: "Téléphone", website: "Site du restaurant", hours: "Horaires",
    closed: "Fermé", closedAfterwards: "Fermé ensuite", unspecified: "Non renseigné",
    overnight: "le lendemain", carriedOver: "suite du créneau de la veille", timezone: "Heure locale",
    weekdays: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  },
  en: {
    address: "Address", phone: "Phone", website: "Restaurant website", hours: "Opening hours",
    closed: "Closed", closedAfterwards: "Closed afterwards", unspecified: "Not provided",
    overnight: "next day", carriedOver: "continued from the previous day", timezone: "Local time",
    weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  },
} as const;

export function PracticalInformation({ info, locale, preview }: {
  info?: PracticalInfo; locale: Locale; preview: boolean;
}) {
  if (!hasPracticalInfo(info)) return null;
  const labels = copy[locale];
  const Heading = preview ? "h3" : "h2";
  const HoursHeading = preview ? "h4" : "h3";
  const formatter = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC",
  });

  function time(value: string) {
    return <time dateTime={value}>{formatter.format(new Date(`2000-01-01T${value}:00Z`))}</time>;
  }

  const dialNumber = info.phone?.replace(/^(\+[0-9]{1,3})[ .-]*\(0\)/, "$1").replace(/[^+0-9]/g, "");

  return (
    <section className="surface stack" id={practicalInfoAnchor} aria-labelledby="visitor-information-title"
      tabIndex={preview ? undefined : -1}>
      <Heading id="visitor-information-title">{practicalInfoTitle[locale]}</Heading>
      {info.address || info.phone || info.website ? <dl className={`grid ${styles.informationList}`}>
        {info.address ? <div className="field">
          <dt><strong>{labels.address}</strong></dt>
          <dd className={styles.composition}>{info.address}</dd>
        </div> : null}
        {info.phone ? <div className="field">
          <dt><strong>{labels.phone}</strong></dt>
          <dd><a className="link" href={`tel:${dialNumber}`}>{info.phone}</a></dd>
        </div> : null}
        {info.website ? <div className="field">
          <dt><strong>{labels.website}</strong></dt>
          <dd><a className={`link ${styles.longLink}`} href={info.website}>{info.website}</a></dd>
        </div> : null}
      </dl> : null}
      {info.days.length > 0 ? <div className="stack">
        <div className="field">
          <HoursHeading>{labels.hours}</HoursHeading>
          {info.timezone ? <p>{labels.timezone} · {info.timezone}</p> : null}
        </div>
        <dl className={`list ${styles.informationList}`}>
          {labels.weekdays.map((weekday, index) => {
            const schedule = info.days.find(({ day }) => day === index + 1);
            const previousDay = index || 7;
            const carryover = info.days.find(({ day }) => day === previousDay)?.slots.find(
              ({ end, overnight }) => overnight && end !== "00:00",
            );
            return <div className="field" key={weekday}>
              <dt><strong>{weekday}</strong></dt>
              <dd>
                {carryover ? <p>{time("00:00")} – {time(carryover.end)} ({labels.carriedOver})</p> : null}
                {schedule?.state === "open" ? <ul className="list" role="list">
                  {schedule.slots.map(({ start, end, overnight }) => <li key={start}>
                    {time(start)} – {time(end)}{overnight ? ` (${labels.overnight})` : ""}
                  </li>)}
                </ul> : <p>{schedule?.state === "closed" ?
                  (carryover ? labels.closedAfterwards : labels.closed) : labels.unspecified}</p>}
              </dd>
            </div>;
          })}
        </dl>
      </div> : null}
    </section>
  );
}
