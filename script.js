const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");
const themeToggle = document.querySelector("#theme-toggle");
const portrait = document.querySelector("#portrait-image");
const portraitFrame = document.querySelector(".portrait-frame");

if (menuToggle && navLinks) {
    const closeMenu = () => {
        navLinks.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
    };

    menuToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        menuToggle.classList.toggle("open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });

    navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });
}

if (themeToggle) {
    const savedTheme = localStorage.getItem("bezawit-portfolio-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
        document.documentElement.dataset.theme = savedTheme;
    }

    const updateThemeLabel = () => {
        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
        themeToggle.title = `Switch to ${nextTheme} theme`;
    };

    updateThemeLabel();

    themeToggle.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = next;
        localStorage.setItem("bezawit-portfolio-theme", next);
        updateThemeLabel();
    });
}

if (portrait && portraitFrame) {
    portrait.addEventListener("error", () => portraitFrame.classList.add("image-missing"));
    if (portrait.complete && portrait.naturalWidth === 0) {
        portraitFrame.classList.add("image-missing");
    }
}

const year = document.querySelector("#current-year");
if (year) year.textContent = new Date().getFullYear();

const projectCards = [...document.querySelectorAll(".project-card[data-category]")];
const filterButtons = [...document.querySelectorAll(".filter-button[data-filter]")];
const projectSearch = document.querySelector("#project-search");
const emptyState = document.querySelector("#empty-state");
const filterResult = document.querySelector("#filter-result");
let activeFilter = "all";

function updateProjects() {
    const query = projectSearch ? projectSearch.value.trim().toLowerCase() : "";
    let count = 0;

    projectCards.forEach((card) => {
        const categoryMatches = activeFilter === "all" || card.dataset.category === activeFilter;
        const textMatches =
            !query ||
            card.dataset.search.includes(query) ||
            card.textContent.toLowerCase().includes(query);
        const visible = categoryMatches && textMatches;

        card.hidden = !visible;
        if (visible) count += 1;
    });

    if (emptyState) emptyState.hidden = count > 0;
    if (filterResult) filterResult.textContent = count + " projects shown";
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;

        filterButtons.forEach((item) => {
            const selected = item === button;
            item.classList.toggle("active", selected);
            item.setAttribute("aria-pressed", String(selected));
        });

        updateProjects();
    });
});

if (projectSearch) projectSearch.addEventListener("input", updateProjects);
if (projectCards.length) updateProjects();

const contactForm = document.querySelector("#contact-form");
const formNote = document.querySelector("#form-note");

if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = contactForm.querySelector('button[type="submit"]');
        const data = new FormData(contactForm);
        const email = String(data.get("email") || "").trim();

        button.disabled = true;
        button.textContent = "Sending...";
        if (formNote) formNote.textContent = "";

        try {
            const response = await fetch("https://formsubmit.co/ajax/bezaayu8@gmail.com", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    name: data.get("name"),
                    email,
                    _replyto: email,
                    _subject: `Portfolio message: ${data.get("subject") || "Contact"}`,
                    message: data.get("message")
                })
            });

            const result = await response.json();

            if (!response.ok || result.success === false || result.success === "false") {
                throw new Error(result.message || "Message could not be sent.");
            }

            if (formNote) formNote.textContent = "Message sent successfully. Thank you!";
            contactForm.reset();
        } catch (error) {
            if (formNote) formNote.textContent = error.message || "Could not send. Please try again.";
        } finally {
            button.disabled = false;
            button.textContent = "Send message";
        }
    });
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    revealItems.forEach((item) => observer.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}