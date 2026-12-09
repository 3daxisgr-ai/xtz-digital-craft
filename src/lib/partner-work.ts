import { CLIENTS, type Client, type ClientProject } from "@/components/xtz/clients";

/** Derived views only: clients.ts remains the single source of partner content. */
export function partnerWork(clients: Client[] = CLIENTS) {
  return clients.flatMap<{ id: string; client: Client; project: ClientProject | undefined }>((client) => client.projects?.length
    ? client.projects.map((project) => ({ id: `${client.id}-${project.id}`, client, project }))
    : [{ id: client.id, client, project: undefined }]);
}

export function workFilters(clients: Client[] = CLIENTS) {
  return [...new Map(clients.flatMap((c) => [c.category, ...c.services]).map((label) => [label.EN, label])).values()];
}

export function matchesWorkFilter(client: Client, filter: string) {
  return !filter || [client.category, ...client.services].some((label) => label.EN === filter);
}

export function workSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: partnerWork().map(({ id, client, project }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "CreativeWork",
        name: project?.title.GR ?? client.name,
        description: project?.description.GR ?? client.description.GR,
        url: `https://www.toreo.gr/portfolio#work-${id}`,
        creator: { "@type": "Organization", name: "TOREO", url: "https://www.toreo.gr" },
        about: { "@type": "Organization", name: client.name, ...(client.website ? { url: client.website } : {}) },
      },
    })),
  };
}