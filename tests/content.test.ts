import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { about } from "@/content/about";
import { journey } from "@/content/journey";
import { getAdjacentProject, getProject, projects } from "@/content/projects";
import { githubHandle, linkedinHandle, sections, site } from "@/content/site";
import { skillFilters, skillLayers } from "@/content/skills";
import type { ImageAsset } from "@/content/types";

const publicDir = join(process.cwd(), "public");

function expectHttpsUrl(value: string) {
  const url = new URL(value);
  expect(url.protocol).toBe("https:");
}

function expectImage(image: ImageAsset) {
  expect(image.src.startsWith("/")).toBe(true);
  expect(existsSync(join(publicDir, image.src))).toBe(true);
  expect(image.alt.trim().length).toBeGreaterThan(10);
  expect(image.width).toBeGreaterThan(0);
  expect(image.height).toBeGreaterThan(0);
}

describe("site", () => {
  it("has the required identity and contact links", () => {
    expect(site.name).toBe("Vitor Rampazzi");
    expect(site.headline.length).toBeGreaterThan(0);
    expectHttpsUrl(site.contact.linkedin);
    expectHttpsUrl(site.contact.github);
    if (site.repository) expectHttpsUrl(site.repository);
  });

  it("only accepts a valid e-mail when one is configured", () => {
    if (site.contact.email) {
      expect(site.contact.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    }
  });

  it("points the photo to an existing file when configured", () => {
    if (site.photo) expectImage(site.photo);
  });

  it("formats the contact handles", () => {
    expect(linkedinHandle("https://www.linkedin.com/in/fulano/")).toBe("in/fulano");
    expect(githubHandle("https://github.com/fulano")).toBe("@fulano");
  });

  it("has unique section anchors", () => {
    const ids = sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("projects", () => {
  it("has unique, URL-safe slugs", () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("fills every field shown on the case page", () => {
    for (const project of projects) {
      for (const field of [project.name, project.type, project.summary, project.overview, project.context, project.problem, project.role]) {
        expect(field.trim().length).toBeGreaterThan(0);
      }
      expect(project.stack.length).toBeGreaterThan(0);
      if (project.links.demo) expectHttpsUrl(project.links.demo);
      if (project.links.repository) expectHttpsUrl(project.links.repository);
    }
  });

  it("references images that exist in /public", () => {
    for (const project of projects) {
      expectImage(project.cover);
      if (project.mobile) expectImage(project.mobile);
      if (project.mobilePage) expectImage(project.mobilePage);
      if (project.fullPage) expectImage(project.fullPage);
      for (const image of project.gallery) {
        expectImage(image);
        if (image.mobile) expectImage(image.mobile);
      }
    }
  });

  it("finds projects by slug", () => {
    const first = projects[0];
    expect(getProject(first.slug)).toBe(first);
    expect(getProject("nao-existe")).toBeUndefined();
    if (projects.length < 2) expect(getAdjacentProject(first.slug)).toBeUndefined();
  });
});

describe("skills", () => {
  const names = skillLayers.flatMap((layer) => layer.skills.map((skill) => skill.name));

  it("includes every technology from the brief", () => {
    const required = ["Salesforce", "Apex", "LWC", "Aura", "Salesforce Flow", "SOQL", "Java", "JavaScript", "HTML", "CSS", "Git", "SQL", "React", "Tailwind CSS", "Spring Boot", "Node.js", "Python", "MySQL", "MongoDB", "Agentforce", "Service Cloud"];
    for (const name of required) expect(names).toContain(name);
  });

  it("lists each technology once", () => {
    expect(new Set(names).size).toBe(names.length);
  });

  it("only uses groups that have a filter", () => {
    const groups = new Set(skillFilters.map((filter) => filter.id));
    for (const layer of skillLayers) {
      for (const skill of layer.skills) expect(groups.has(skill.group)).toBe(true);
    }
  });
});

describe("journey and about", () => {
  it("has unique ids and internal links that resolve", () => {
    const ids = journey.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of journey) {
      if (item.link?.href.startsWith("/projetos/")) {
        expect(getProject(item.link.href.replace("/projetos/", ""))).toBeDefined();
      }
    }
  });

  it("has the about texts filled", () => {
    expect(about.lead.length).toBeGreaterThan(0);
    expect(about.paragraphs.length).toBeGreaterThan(0);
    expect(about.facts.length).toBeGreaterThan(0);
  });
});
