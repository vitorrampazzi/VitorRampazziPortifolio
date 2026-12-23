"use client";

import Link from "next/link";
import { ViewTransition, useRef } from "react";
import { RingArt } from "@/components/growth/RingArt";
import type { ImageAsset, Project } from "@/content/types";
import { progressBetween } from "@/lib/tree/math";
import { useScrollProgress } from "@/lib/use-scroll-progress";
import { PHONE_PAGE_RATIO, PhoneFrame, PhonePage } from "./Frames";

type PhoneTourProps = {
  project: Pick<Project, "slug" | "name">;
  /** Mobile capture; a tall one scrolls inside the phone. */
  image: ImageAsset;
  /** Opens the case page on tap. */
  linked?: boolean;
};

/**
 * The project as seen on phones. The mock-up stays on the screen while the page
 * inside it follows the reader, and the ring around it closes when the page ends
 * (`.phone-tour` in globals.css).
 */
export function PhoneTour({ project, image, linked = false }: PhoneTourProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  // Share of the capture that starts below the edge of the phone.
  const hidden = Math.max(0, 1 - (PHONE_PAGE_RATIO * image.width) / image.height);

  useScrollProgress({ target: trackRef, from: [0, 0], to: [1, 1] }, (progress) => {
    const read = progressBetween(progress, 0.14, 0.96);
    if (pageRef.current) pageRef.current.style.transform = `translateY(${(-100 * hidden * read).toFixed(3)}%)`;
    for (const arc of ringRef.current?.querySelectorAll<SVGPathElement>("[data-ring-arc]") ?? []) {
      arc.style.strokeDashoffset = (1 - progressBetween(progress, 0, 0.96)).toFixed(3);
    }
  });

  const phone = (
    <ViewTransition name={`projeto-${project.slug}-celular`} share="morph" default="none">
      <div>
        <PhoneFrame>
          <div ref={pageRef} className="phone-tour-page">
            <PhonePage image={image} sizes="(max-width: 47.99rem) 62vw, 1px" />
          </div>
        </PhoneFrame>
      </div>
    </ViewTransition>
  );

  return (
    <div ref={trackRef} className="phone-tour">
      <div className="phone-tour-view">
        <div ref={ringRef} className="stage phone-tour-ring">
          <RingArt filled={0} />
        </div>
        {linked ? (
          <Link
            href={`/projetos/${project.slug}`}
            transitionTypes={["nav-forward"]}
            aria-label={`Ver o case ${project.name}`}
            className="phone-tour-device case-open"
          >
            {phone}
          </Link>
        ) : (
          <div className="phone-tour-device case-open">{phone}</div>
        )}
      </div>
    </div>
  );
}
