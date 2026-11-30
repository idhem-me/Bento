import { useLayoutEffect, useRef } from "react";

export function ContentSegmentIndicator({ activeHref }: { activeHref: string }) {
  const track = useRef<HTMLSpanElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const bar = track.current?.parentElement;
    const active = bar?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!bar || !active) return;
    function align() {
      if (!track.current || !surface.current || !active) return;
      const rect = active.getBoundingClientRect();
      surface.current.style.width = rect.width + "px";
      surface.current.style.transform = `translateX(${rect.left - track.current.getBoundingClientRect().left}px)`;
    }
    align();
    const observer = new ResizeObserver(align);
    for (const link of bar.querySelectorAll("a")) observer.observe(link);
    return () => observer.disconnect();
  }, [activeHref]);
  return <span ref={track} className="segment-track" aria-hidden="true"><span ref={surface} /></span>;
}

/** Equal-width segments keep the selected surface aligned through resizing. */
export function SegmentIndicator({ index, count }: { index: number; count: number }) {
  if (index < 0 || !count) return null;
  return <span className="segment-track" aria-hidden="true"><span style={{
    width: `${100 / count}%`, transform: `translateX(${index * 100}%)`,
  }} /></span>;
}
