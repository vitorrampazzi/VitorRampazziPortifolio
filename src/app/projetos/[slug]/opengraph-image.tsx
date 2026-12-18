import { ImageResponse } from "next/og";
import { getProject } from "@/content/projects";
import { site } from "@/content/site";
import { OgCard, loadOgFonts, ogSize } from "@/lib/og";

export const alt = `Case de projeto no portfólio de ${site.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);

  return new ImageResponse(
    (
      <OgCard
        kicker={project ? `case / ${project.type.toLowerCase()}` : "case"}
        title={project?.name ?? site.name}
        footer={project?.summary ?? site.role}
      />
    ),
    { ...ogSize, fonts: await loadOgFonts() },
  );
}
