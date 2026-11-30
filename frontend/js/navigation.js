import { fetchFromSanity, cacheNavigationData } from "./sanity-client.js";
import { TITLE_QUERY, ARTICLE_QUERY } from "./sanity-queries.js";


// NAVIGATION STATE

let isNavigating = false;


// LOADING INDICATOR

const loadingIndicator = document.createElement("div");
loadingIndicator.className = "navigation-loading";
loadingIndicator.setAttribute("aria-hidden", "true");

document.body.appendChild(loadingIndicator);

function showLoadingIndicator() {
    loadingIndicator.classList.add("is-active");
}

function hideLoadingIndicator() {
    loadingIndicator.classList.remove("is-active");
}


// PRELOAD IMAGE

async function preloadImage(url) {
    if (!url) return;

    const image = new Image();
    image.src = url;

    await image.decode();
}


// GET ARTICLE HERO IMAGE

function getArticleHeroImage(article) {
    if (window.matchMedia("(max-width: 767px)").matches) {
        return article.heroMobile || article.heroTablet || article.heroDesktop;
    }

    if (window.matchMedia("(max-width: 991px)").matches) {
        return article.heroTablet || article.heroDesktop;
    }

    return article.heroDesktop;
}


// PREPARE PAGE DATA

async function preparePageData(destination) {
    const slug = destination.searchParams.get("slug");
    const page = destination.pathname.split("/").pop();

    if (!slug) return;

    const isTitle = page === "title.html";
    const query = isTitle ? TITLE_QUERY : ARTICLE_QUERY;
    const cacheKey = `${isTitle ? "title" : "article"}:${slug}`;

    const data = await fetchFromSanity(query, { slug });

    if (!data) return;

    cacheNavigationData(cacheKey, data);

    const heroUrl = isTitle
        ? data.heroUrl
        : getArticleHeroImage(data);

    await preloadImage(heroUrl);
}


// PAGE NAVIGATION

document.addEventListener("click", async (event) => {
    const link = event.target.closest("a[href]");

    if (!link || event.defaultPrevented) return;

    if (
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
    ) return;

    if (link.hasAttribute("download")) return;
    if (link.target && link.target !== "_self") return;

    const destination = new URL(link.href);
    const page = destination.pathname.split("/").pop();

    if (destination.origin !== window.location.origin) return;
    if (page !== "title.html" && page !== "article.html") return;
    if (!destination.searchParams.get("slug")) return;

    event.preventDefault();

    if (isNavigating) return;

    isNavigating = true;
    showLoadingIndicator();

    let timeoutId;

    try {
        await Promise.race([
            preparePageData(destination),
            new Promise((resolve) => {
                timeoutId = setTimeout(resolve, 4000);
            })
        ]);
    } catch (error) {
        console.warn("Page preparation failed:", error);
    } finally {
        clearTimeout(timeoutId);
        window.location.assign(destination.href);
    }
});


// RESET NAVIGATION STATE

window.addEventListener("pageshow", () => {
    isNavigating = false;
    hideLoadingIndicator();
});