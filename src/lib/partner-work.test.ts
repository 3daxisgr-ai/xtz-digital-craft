import { describe, expect, it } from "vitest";
import { CLIENTS } from "@/components/xtz/clients";
import { matchesWorkFilter, partnerWork, workFilters, workSchema } from "./partner-work";

describe("partner portfolio data rules", () => {
  it("keeps partners in the owner's requested display order", () => {
    const order = ["metlen", "saridis", "hotemedia", "iegroup", "kartvolan", "thecutman"];
    expect(CLIENTS.map((client) => client.id)).toEqual(order);
    expect(partnerWork().map((work) => work.client.id)).toEqual(order);
  });
  it("shows every partner from the shared catalog without duplicating its data", () => {
    expect(new Set(partnerWork().map((w) => w.client.id))).toEqual(new Set(CLIENTS.map((c) => c.id)));
    for (const work of partnerWork()) expect(CLIENTS).toContain(work.client);
  });
  it("creates one card per project and retains partners without projects", () => {
    const c = CLIENTS.find((c) => c.id === "hotemedia")!;
    const project = c.projects![0]!;
    expect(partnerWork([{ ...c, projects: [project, { ...project, id: "second" }] }])).toHaveLength(2);
    expect(partnerWork([{ ...c, projects: [] }])).toHaveLength(1);
  });
  it("uses only real categories and services for filters", () => {
    const labels = CLIENTS.flatMap((c) => [c.category.EN, ...c.services.map((s) => s.EN)]);
    expect(workFilters().map((f) => f.EN)).toEqual([...new Set(labels)]);
    const ie = CLIENTS.find((c) => c.id === "iegroup")!;
    expect(matchesWorkFilter(ie, "Laser cutting")).toBe(true);
    expect(matchesWorkFilter(ie, "3D printing")).toBe(false);
    expect(matchesWorkFilter(ie, "")).toBe(true);
  });
  it("applies the own-project-photo-or-official-logo rule to every partner", () => {
    for (const client of CLIENTS) {
      const ownPhotos = client.projects?.flatMap((project) => [...project.photos.map((photo) => photo.src), ...(project.cover ? [project.cover.src] : [])]) ?? [];
      if (ownPhotos.length) expect(ownPhotos).toContain(client.image);
      else {
        expect(client.image).toBe(client.logo);
        expect(client.imageFit).toBe("contain");
      }
    }
  });
  it("uses TOREO's Cosmos photo as HOTEMEDIA's banner", () => {
    const client = CLIENTS.find((c) => c.id === "hotemedia")!;
    const cover = client.projects![0]!.photos[0]!;
    expect(client.image).toBe(cover.src);
    expect(client.imageAlt).toEqual(cover.alt);
    expect(client.imageCredit).toBe("");
  });
  it("includes all ten supplied SARIDIS photos in one project with an own-work banner", () => {
    const client = CLIENTS.find((c) => c.id === "saridis")!;
    expect(client.projects).toHaveLength(1);
    const photos = client.projects![0]!.photos;
    expect(photos).toHaveLength(10);
    expect(new Set(photos.map((photo) => photo.src)).size).toBe(10);
    expect(client.image).toBe(client.projects![0]!.cover!.src);
    expect(client.image).toContain("saridis-mounted-component-banner.webp");
    expect(client.imageFit).toBeUndefined();
    expect(client.imageCredit).toBe("");
  });
  it("uses official contain-fit logos when no TOREO project photo exists", () => {
    for (const [id, credit] of [["metlen", "Logo: metlen.com"], ["kartvolan", "Logo: kartvolan.gr"], ["thecutman", ""], ["iegroup", "Logo: iegroup.gr"]] as const) {
      const client = CLIENTS.find((c) => c.id === id)!;
      expect(client.image).toBe(client.logo);
      expect(client.imageFit).toBe("contain");
      expect(client.imageAlt).toEqual({ EN: `${id === "metlen" ? "METLEN" : id === "kartvolan" ? "Kart Volan" : id === "thecutman" ? "THE CUTMAN" : "Intelligent Entertainment"} logo`, GR: `Λογότυπο ${id === "metlen" ? "METLEN" : id === "kartvolan" ? "Kart Volan" : id === "thecutman" ? "THE CUTMAN" : "Intelligent Entertainment"}` });
      expect(client.imageCredit).toBe(credit);
    }
    expect(CLIENTS.find((c) => c.id === "thecutman")!.plate).toBe("dark");
  });
  it("builds structured data from all work cards", () => {
    expect(workSchema().itemListElement).toHaveLength(partnerWork().length);
    expect(workSchema().itemListElement.map((x) => x.item.about.name)).toEqual(partnerWork().map((x) => x.client.name));
  });
});