import { writeFile } from "node:fs/promises";
import { fetchFromSanity } from "../frontend/js/sanity-client.js";


// CONFIGURATION

const baseUrl = "https://filmoverse.net";
const sitemapPath = new URL("../frontend/sitemap.xml", import.meta.url);


// GENERATE SITEMAP

async function generateSitemap() {
    const documents = await fetchFromSanity(`
        *[
            _type in ["movie", "blogPost"] &&
            defined(slug.current) &&
            !(_id in path("drafts.**"))
        ] | order(_type asc, slug.current asc) {
            _type,
            "slug": slug.current,
            _updatedAt
        }
    `);

    const urls = [
        `    <url>
        <loc>${baseUrl}/</loc>
    </url>`
    ];

    for (const document of documents) {
        const page = document._type === "movie"
            ? "title.html"
            : "article.html";

        const url = `${baseUrl}/${page}?slug=${encodeURIComponent(document.slug)}`;

        urls.push(`    <url>
        <loc>${url}</loc>
        <lastmod>${document._updatedAt}</lastmod>
    </url>`);
    }

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;

    await writeFile(sitemapPath, sitemap, "utf8");

    console.log(`Sitemap generated successfully: ${urls.length} URLs.`);
}


// INITIALIZE

generateSitemap().catch((error) => {
    console.error("Failed to generate sitemap:", error);
    process.exitCode = 1;
});