import { fetchFromSanity, getNavigationData } from "./sanity-client.js";
import { TITLE_QUERY } from "./sanity-queries.js";


// HELPERS

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) element.textContent = value ?? "";
}

function formatRuntime(minutes) {
    if (minutes == null) return "";

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) return `${remainingMinutes} min`;
    if (remainingMinutes === 0) return `${hours} h`;

    return `${hours} h ${remainingMinutes} min`;
}


// LOAD TITLE

async function loadTitle() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");

    if (!slug) {
        console.error("Missing title slug.");
        return;
    }

    try {
        const title = getNavigationData(`title:${slug}`)
            ?? await fetchFromSanity(TITLE_QUERY, { slug });

        if (!title) {
            console.error("Movie or TV show not found.");
            return;
        }

        renderTitle(title);
        loadRelatedTitles(title);

    } catch (error) {
        console.error("Failed to load title:", error);
    }
}

// RENDER TITLE

function renderTitle(title) {

    // HERO IMAGE

    const heroImage = document.getElementById("title-hero-image");

    if (heroImage && title.heroUrl) {
        heroImage.fetchPriority = "high";
        heroImage.loading = "eager";
        heroImage.src = title.heroUrl;
        heroImage.alt = title.name;
    }


    // HERO TEXT

    setText("title-name", title.name);
    setText("title-summary", title.summary);
    setText("title-year", title.year);
    setText("title-rating", title.imdbRating != null
        ? Number(title.imdbRating).toFixed(1)
        : "N/A");


    // RUNTIME AND EPISODES

    const duration = title.contentType === "series"
        ? `${title.episodes} episodes`
        : formatRuntime(title.runtime);

    setText("title-runtime", duration);


    // TRAILER

    const trailer = document.getElementById("title-trailer");

    if (trailer) {
        if (title.trailerUrl) {
            trailer.href = title.trailerUrl;
            trailer.hidden = false;
        } else {
            trailer.hidden = true;
        }
    }


    // GENRES

    renderGenres(title.genres || []);


    // STORY PARAGRAPHS

    setText("title-description-one", title.paragraphOne);
    setText("title-description-two", title.paragraphTwo);
    setText("title-description-three", title.paragraphThree);


    // CREATORS AND CAST

    setText("title-directors", title.credits?.directors);
    setText("title-writers", title.credits?.writers);
    setText("title-stars", title.credits?.stars);


    // PAGE METADATA

    const pageTitle = title.name?.trim()
        ? `${title.name} | Filmoverse`
        : document.title;

    const description = document.querySelector('meta[name="description"]');
    const pageDescription = title.summary?.trim()
        || description?.content
        || "";

    const socialDescription = pageDescription.length > 124
        ? `${pageDescription.slice(0, 121).trimEnd()}...`
        : pageDescription;

    document.title = pageTitle;

    if (description) {
        description.content = pageDescription;
    }

    if (title.slug?.current) {
        const pageUrl = `https://filmoverse.net/title.html?slug=${encodeURIComponent(title.slug.current)}`;

        let canonical = document.querySelector('link[rel="canonical"]');

        if (!canonical) {
            canonical = document.createElement("link");
            canonical.rel = "canonical";
            document.head.appendChild(canonical);
        }

        canonical.href = pageUrl;

        let ogUrl = document.querySelector('meta[property="og:url"]');

        if (!ogUrl) {
            ogUrl = document.createElement("meta");
            ogUrl.setAttribute("property", "og:url");
            document.head.appendChild(ogUrl);
        }

        ogUrl.content = pageUrl;
    }

    document.querySelector('meta[property="og:title"]')
        ?.setAttribute("content", pageTitle);

    document.querySelector('meta[property="og:description"]')
        ?.setAttribute("content", socialDescription);

    document.querySelector('meta[name="twitter:title"]')
        ?.setAttribute("content", pageTitle);

    document.querySelector('meta[name="twitter:description"]')
        ?.setAttribute("content", socialDescription);

}


// RENDER GENRES

function renderGenres(genres) {
    const container = document.getElementById("title-genres");

    if (!container) return;

    container.innerHTML = "";

    genres.forEach((genre, index) => {
        if (index > 0) {
            const separator = document.createElement("span");
            separator.className = "title-hero__separator";
            separator.textContent = "|";
            container.append(separator);
        }

        const link = document.createElement("a");

        link.href = `index.html?genre=${encodeURIComponent(genre.toLowerCase())}#search`;
        link.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);

        container.append(link);
    });
}


// LOAD RELATED TITLES

async function loadRelatedTitles(currentTitle) {
    const heading = document.getElementById("title-related-heading");

    if (heading) {
        heading.textContent = currentTitle.contentType === "series"
            ? "Related TV Shows"
            : "Related Movies";
    }

    try {
        const related = await fetchFromSanity(`
            *[
                _type == "movie" &&
                contentType == $contentType &&
                _id != $currentId
            ] | order(year desc, name asc)[0...10] {
                _id,
                name,
                slug,
                year,
                imdbRating,
                "coverUrl": coverImage.asset->url
            }
        `, {
            contentType: currentTitle.contentType,
            currentId: currentTitle._id
        });

        renderRelatedTitles(related || []);

    } catch (error) {
        console.error("Failed to load related titles:", error);
    }
}


// RENDER RELATED TITLES

const relatedLandscape = window.matchMedia("(max-width: 767px) and (orientation: landscape)");

let relatedTitles = [];

function renderRelatedTitles(titles) {
    const container = document.getElementById("title-related-grid");

    if (!container) return;

    relatedTitles = titles;

    const visibleCount = relatedLandscape.matches ? 9 : 10;

    container.innerHTML = "";

    for (const movie of titles.slice(0, visibleCount)) {
        const card = document.createElement("a");
        card.className = "movie-card";

        if (movie.slug?.current) {
            card.href = `title.html?slug=${encodeURIComponent(movie.slug.current)}`;
        } else {
            card.removeAttribute("href");
        }

        const image = document.createElement("img");
        image.className = "movie-card__image";
        image.src = movie.coverUrl || "";
        image.alt = movie.name;
        image.loading = "lazy";

        const name = document.createElement("h3");
        name.className = "movie-card__title";
        name.textContent = movie.name;

        const details = document.createElement("div");
        details.className = "movie-card__details";

        const year = document.createElement("span");
        year.className = "movie-card__year";
        year.textContent = movie.year ?? "";

        const rating = document.createElement("div");
        rating.className = "movie-card__rating";

        const star = document.createElement("img");
        star.src = "./assets/icons/star-icon.svg";
        star.alt = "";
        star.setAttribute("aria-hidden", "true");

        const ratingValue = document.createElement("span");
        ratingValue.textContent = movie.imdbRating != null
            ? Number(movie.imdbRating).toFixed(1)
            : "N/A";

        rating.append(star, ratingValue);
        details.append(year, rating);
        card.append(image, name, details);

        container.append(card);
    }
}

relatedLandscape.addEventListener("change", () => {
    renderRelatedTitles(relatedTitles);
});



loadTitle();
