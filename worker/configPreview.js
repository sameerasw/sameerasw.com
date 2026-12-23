const CONFIG_PATH = /^\/(?:essentials|island)\/open\/config\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Gives links that open a config in the app the same preview as its gallery page. */
export default async function withConfigPreview(page, url, env) {
  const id = CONFIG_PATH.exec(url.pathname)?.[1];
  if (!id || !page.ok) return page;
  const index = await env.ASSETS.fetch(new URL("/essentials/configs/data/index.json", url));
  const config = index.ok && (await index.json()).configs.find((c) => c.id === id);
  if (!config) return page;

  const title = `${config.title} - Essentials Configs`;
  const description = config.description || `${config.feature} config by ${config.author.login}`;
  const image = new URL(`/essentials/configs/${id}/card.jpg`, url).href;
  const tags = [
    ["property", "og:type", "website"],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:url", new URL(`/essentials/configs/${id}`, url).href],
    ["property", "og:image", image],
    ["property", "og:image:width", "1200"],
    ["property", "og:image:height", "630"],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
    ["name", "twitter:image", image],
  ];
  const html = tags.map(([kind, name, content]) => `<meta ${kind}="${name}" content="${escapeHtml(content)}"/>`).join("");
  const remove = { element: (element) => element.remove() };

  const response = new Response(page.body, page);
  response.headers.delete("ETag");
  return new HTMLRewriter()
    .on('meta[property^="og:"]', remove)
    .on('meta[name^="twitter:"]', remove)
    .on("head", { element: (element) => element.append(html, { html: true }) })
    .transform(response);
}
