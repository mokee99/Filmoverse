const preloader = document.querySelector(".preloader");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function hidePreloader() {
    if (!preloader || !document.documentElement.classList.contains("show-preloader")) return;

    await delay(reducedMotion ? 0 : 1500);

    preloader.classList.add("is-exiting");

    await delay(reducedMotion ? 0 : 600);

    preloader.classList.add("is-hidden");

    await delay(reducedMotion ? 0 : 400);

    document.documentElement.classList.remove("show-preloader");

    try {
        sessionStorage.setItem("filmoverse:visited", "true");
    } catch (error) {
        console.warn("Session storage unavailable:", error);
    }

    preloader.remove();
}

if (document.readyState === "complete") {
    hidePreloader();
} else {
    window.addEventListener("load", hidePreloader, { once: true });
}