"use strict";

// ---------- Helper ----------
// Finds an element. If it's missing, stops with a clear error message.
function must(selector) {
    const el = document.querySelector(selector);
    if (!el) {
        throw new Error(`Element not found: ${selector}`);
    }
    return el;
}

// true if the visitor asked their device to cut down on motion
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


// ---------- Nav: transparent at the top, dark once you scroll ----------
const nav = must("nav");

function updateNav() {
    nav.classList.toggle("scrolled", window.scrollY > 50);
}

window.addEventListener("scroll", updateNav);
updateNav(); // run once on load, in case the page opens already scrolled


// ---------- Starry hero background ----------
const canvas = must("#stars");
const hero = must("#home");

const ctx = canvas.getContext("2d");
if (!ctx) {
    throw new Error("Canvas 2D is not supported");
}

let stars = [];
let animationId = null; // remembers the running animation, so we can stop it

function createStars() {
    // match the drawing size to the size it's displayed at
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // bigger screen = more stars
    const count = Math.floor((canvas.width * canvas.height) / 1100); // smaller number = more stars

    stars = [];
    for (let i = 0; i < count; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.4 + 0.3,
            speed: Math.random() * 0.0015 + 0.0005, // how fast it twinkles
            offset: Math.random() * Math.PI * 2 // so they don't all twinkle together
        });
    }

    if (reduceMotion) {
        drawStars(0); // with reduced motion there is no animation loop, so paint the stars once
    }
}

function drawStars(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach(function (star) {
        // sin() gives a smooth wave between -1 and 1; this turns it into 0.25 to 1
        const twinkle = 0.5 + 0.5 * Math.sin(time * star.speed + star.offset);
        const opacity = 0.25 + 0.75 * twinkle;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210, 235, 255, ${opacity})`;
        ctx.fill();
    });

    if (!reduceMotion) {
        animationId = requestAnimationFrame(drawStars); // keep the id so we can cancel it
    }
}

function startStars() {
    if (!reduceMotion && animationId === null) {
        animationId = requestAnimationFrame(drawStars);
    }
}

function stopStars() {
    cancelAnimationFrame(animationId);
    animationId = null;
}

createStars();

// run the animation only while the hero is on screen
const heroObserver = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
        startStars();
    } else {
        stopStars();
    }
});
heroObserver.observe(hero);

// Rebuild the stars if the window width changes.
// (Checking the width avoids re-randomizing when a phone's address bar hides while scrolling.)
let lastWidth = window.innerWidth;

window.addEventListener("resize", function () {
    if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        createStars();
    }
});


// ---------- Hero: typewriter roles ----------
const roles = ["Developer", "Frontend Enthusiast", "Problem Solver"];
const roleText = must(".typewriter span");

let roleIndex = 0;
let charIndex = roles[0].length; // start with the first word already showing
let deleting = true; // so the first thing it does is delete it

function typeRole() {
    const current = roles[roleIndex];
    charIndex += deleting ? -1 : 1;

    // the invisible character keeps the line height (and cursor) when the text is empty
    roleText.textContent = current.slice(0, charIndex) || "​";

    let delay = deleting ? 50 : 100;

    if (!deleting && charIndex === current.length) {
        delay = 1500; // pause on the finished word
        deleting = true;
    } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length; // next role, back to the first at the end
        delay = 400;
    }

    setTimeout(typeRole, delay);
}

if (!reduceMotion) {
    setTimeout(typeRole, 1500); // let "Developer" show for a moment first
}


// ---------- Nav: mobile menu ----------
const menuToggle = must("#menu-toggle");
const navLinks = document.querySelectorAll("#nav-links a");

function setMenu(open) {
    nav.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", open);
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
}

menuToggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("menu-open"));
});

// close after picking a link
navLinks.forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
});

// close when tapping anywhere outside the nav
document.addEventListener("click", function (event) {
    if (!nav.contains(event.target)) {
        setMenu(false);
    }
});

// close with the Escape key
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        setMenu(false);
    }
});

// if the window grows back to desktop size, reset the menu
window.addEventListener("resize", function () {
    if (window.innerWidth > 700) {
        setMenu(false);
    }
});


// ---------- Projects ----------
// Each project becomes one card. "image" is optional; "links" can have one or more buttons.
const projects = [
    {
        title: "Lost & Found",
        tech: "UX/UI · Figma · UML",
        description: "A web platform for reporting, searching and recovering lost belongings. I ran user research, wrote the system analysis (use cases, UML diagrams) and designed the full interface in Figma.",
        links: [
            { label: "View PDF", url: "files/lost-found.pdf" },
            { label: "View Project", url: "https://www.figma.com/make/5PD8HD3XCH0hRCjiW28YVw/Lost---Found-Platform?code-node-id=0-9&p=f&t=eRY3FWClJTMOMmp6-0&fullscreen=1" }
        ],
        image: "images/lostfound.png"
    },
    {
        title: "forkd",
        tech: "JavaScript · HTML/CSS · TypeScript · React · Vite",
        description: "A bilingual (English / Albanian) recipe discovery and cooking companion. Switch languages anywhere on the site, search with forgiving spelling, filter recipes by category, difficulty, time and diet, and follow any recipe step by step in cooking mode. Favorites, collections and a React grocery list are saved in the browser with localStorage.",
        links: [
            { label: "Live Demo", url: "https://forkd-recipes.netlify.app/"},
            { label: "View Project", url: "https://github.com/yllkaejupi/forkd" }
        ],
        image: "images/forkd.png"
    },
    {
        title: "Kosovo Hiking Trips",
        tech: "Python · BeautifulSoup · JavaScript · HTML/CSS",
        description: "My first web scraping project. Hiking clubs in Kosovo post their weekend trips across websites, Instagram and Facebook, so I built a Python scraper that collects them into one clean JSON feed, with data cleaning, duplicate checks and error handling. A JavaScript page shows the trips as cards you can filter by difficulty and date.",
        links: [
            { label: "Live Demo", url: "https://yllkaejupi.github.io/kosovo-hiking-trips/" },
            { label: "View Project", url: "https://github.com/yllkaejupi/kosovo-hiking-trips" }
        ],
        image: "images/hiking.png"
    },
    {
        title: "IMDb Movie Analysis",
        tech: "Python · scikit-learn · pandas · K-Means · Apriori",
        description: "A data analysis project on IMDb movies, from data cleaning to models. It classifies movies into low, average and good ratings, groups them with K-Means and finds patterns with Apriori association rules. The focus is on how preprocessing changes the results: fairer classification and balanced clusters.",
        links: [
            { label: "View PDF", url: "files/imdb_movie_analysis.pdf" },
            { label: "View Project", url: "https://github.com/yllkaejupi/imdb-movie-analysis" }
        ],
        image: "images/imdb.png"
    },
    {
        title: "JavaFX Chat Room",
        tech: "Java · JavaFX · Sockets · Multithreading",
        description: "A real-time, multi-client chat application in Java with a client-server architecture. Users create and join rooms and message each other, while the server handles every client on its own thread and distributes messages through BlockingQueues.",
        links: [
            { label: "View Project", url: "https://github.com/yllkaejupi/JavaFX-Chat-Room" }
        ],
        image: "images/chatroom.png"
    }
];

const projectsGrid = must("#projects-grid");

projects.forEach(function (project) {
    const card = document.createElement("div");
    card.classList.add("project-card");
    card.setAttribute("data-aos", "fade-up");

    // build one <a> per link
    const linksHTML = project.links.map(function (link) {
        return `<a href="${link.url}" target="_blank" rel="noopener" aria-label="${link.label}: ${project.title}">${link.label} →</a>`;
    }).join("");

    card.innerHTML = `
        ${project.image ? `<img src="${project.image}" alt="${project.title}" loading="lazy">` : ""}
        <span class="tech">${project.tech}</span>
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <div class="project-links">${linksHTML}</div>
    `;

    projectsGrid.appendChild(card);
});


// ---------- Contact: copy email button ----------
const copyBtn = must("#copy-email");

copyBtn.addEventListener("click", function () {
    navigator.clipboard.writeText("yllkaejupi123@gmail.com").then(function () {
        copyBtn.textContent = "Copied!";
        setTimeout(function () { copyBtn.textContent = "Copy email"; }, 2000);
    }).catch(function () {
        copyBtn.textContent = "Copy failed";
    });
});


// ---------- Skills: grouped boxes ----------
// Each group becomes one box; each skill becomes a small "chip". "icon" is optional.
const skillGroups = [
    {
        name: "Languages",
        subtitle: "What I write code in",
        skills: [
            { name: "Java", icon: "fa-brands fa-java" },
            { name: "Python", icon: "fa-brands fa-python" },
            { name: "JavaScript", icon: "fa-brands fa-js" },
            { name: "TypeScript", icon: "devicon-typescript-plain" },
            { name: "SQL", icon: "devicon-azuresqldatabase-plain" }
        ]
    },
    {
        name: "Web",
        subtitle: "Building for the browser",
        skills: [
            { name: "HTML", icon: "fa-brands fa-html5" },
            { name: "CSS", icon: "fa-brands fa-css3-alt" },
            { name: "React", icon: "fa-brands fa-react" },
            { name: "Vite", icon: "devicon-vitejs-plain" },
            { name: "Netlify", icon: "devicon-netlify-plain" }
        ]
    },
    {
        name: "Data",
        subtitle: "Storing & making sense of it",
        skills: [
            { name: "MySQL", icon: "devicon-mysql-plain" },
            { name: "PostgreSQL", icon: "devicon-postgresql-plain" },
            { name: "pandas", icon: "devicon-pandas-plain" },
            { name: "scikit-learn", icon: "devicon-scikitlearn-plain" },
            { name: "BeautifulSoup" }
        ]
    },
    {
        name: "Design & tools",
        subtitle: "Planning and everyday workflow",
        skills: [
            { name: "Figma", icon: "fa-brands fa-figma" },
            { name: "Canva", icon: "devicon-canva-original" },
            { name: "VS Code", icon: "devicon-vscode-plain" },
            { name: "GitHub", icon: "fa-brands fa-github" }
        ]
    }
];

const skillGroupsBox = must("#skill-groups");

skillGroups.forEach(function (group, groupIndex) {
    const box = document.createElement("div");
    box.classList.add("skill-group");
    box.setAttribute("data-aos", "fade-up");
    box.setAttribute("data-aos-delay", groupIndex * 100); // the boxes appear one after another

    // build one chip per skill; add the icon only if the skill has one
    const chipsHTML = group.skills.map(function (skill) {
        const icon = skill.icon ? `<i class="${skill.icon}" aria-hidden="true"></i>` : "";
        return `<li class="chip">${icon}${skill.name}</li>`;
    }).join("");

    box.innerHTML = `
        <div class="skill-group-head">
            <h3>${group.name}</h3>
            <span class="skill-group-num">${String(groupIndex + 1).padStart(2, "0")}</span>
        </div>
        <p>${group.subtitle}</p>
        <ul class="chips">${chipsHTML}</ul>
    `;

    skillGroupsBox.appendChild(box);
});

// the skill boxes and project cards were added after AOS first scanned the page, so tell it to look again.
AOS.refreshHard();


// ---------- Scorpius: the hero constellation ----------
// x / y are percentages inside the round map box (#sco-map).
// Stars with a "section" are clickable and take you to that part of the page.
// "stretch" says where the star goes when the constellation spreads down the page:
//   at: "about"              → next to that section's anchor point
//   between: [...], t: 0.5   → part of the way from one section to the next
//   dx / dy                  → nudge in pixels (keeps the scorpion's wiggle)
const SCORPIUS = [
    { greek: "β", x: 70, y: 8, stretch: { at: "home", dx: 34, dy: -104 } },
    { greek: "ν", x: 78, y: 17, stretch: { at: "home", dx: 81, dy: -47 } },
    { greek: "δ", x: 66, y: 18, section: "home", label: "Home", stretch: { at: "home", dx: 0 } },
    { greek: "π", x: 63, y: 27, stretch: { between: ["home", "about"], t: 0.5, dx: -16 } },
    { greek: "σ", x: 57, y: 31, section: "about", label: "About", stretch: { at: "about", dx: -29 } },
    { greek: "α", x: 51, y: 39, section: "skills", label: "Skills", stretch: { at: "skills", dx: -44 }, antares: true },
    { greek: "τ", x: 47, y: 46, stretch: { between: ["skills", "projects"], t: 0.35, dx: -60 } },
    { greek: "ε", x: 45, y: 55, stretch: { between: ["skills", "projects"], t: 0.68, dx: -73 } },
    { greek: "μ", x: 43, y: 63, stretch: { at: "projects", dx: -81, dy: -234 } },
    { greek: "ζ", x: 40, y: 71, section: "projects", label: "Projects", stretch: { at: "projects", dx: -83 } },
    { greek: "η", x: 39, y: 80, stretch: { between: ["projects", "contact"], t: 0.55, dx: -86 } },
    { greek: "θ", x: 45, y: 88, stretch: { at: "contact", dx: -60, dy: 104 } },
    { greek: "ι", x: 55, y: 91, stretch: { at: "contact", dx: -8, dy: 138 } },
    { greek: "κ", x: 63, y: 85, stretch: { at: "contact", dx: 39, dy: 86 } },
    { greek: "λ", x: 61, y: 77, section: "contact", label: "Contact", stretch: { at: "contact", dx: 29 } } // Shaula, the stinger
];

// each pair = a line between two stars (by their position in the list above)
const SCORPIUS_LINES = [
    [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
    [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14]
];

const scorpiusLayer = must("#scorpius");
const scorpiusMap = must("#sco-map");

// 1) Build the elements once. Lines first, so the stars sit on top of them.
const lineEls = SCORPIUS_LINES.map(function () {
    const line = document.createElement("div");
    line.className = "sco-line";
    line.setAttribute("aria-hidden", "true");
    scorpiusLayer.appendChild(line);
    return line;
});

SCORPIUS.forEach(function (star) {
    let el;

    if (star.section) {
        // a real link, so it works with the keyboard and without JavaScript tricks
        el = document.createElement("a");
        el.href = "#" + star.section;
        el.className = "sco-star";
        el.setAttribute("aria-label", "Go to " + star.label);
        el.innerHTML = `<span class="sco-dot"></span><span class="sco-label">${star.label}</span>`;

        if (star.section === "home") {
            el.classList.add("home");
        }
        if (star.antares) {
            el.classList.add("antares");
        }
    } else {
        el = document.createElement("span");
        el.className = "sco-star minor";
        el.setAttribute("aria-hidden", "true");
    }

    scorpiusLayer.appendChild(el);
    star.el = el; // remember the element on the star object
    star.pos = { x: 0, y: 0 };
});

// 2) Draw a line from point a to point b:
//    put a thin div at a, make it as long as the distance, and rotate it toward b
function placeLine(line, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy); // Pythagoras: √(dx² + dy²)
    const angle = Math.atan2(dy, dx) * 180 / Math.PI; // radians → degrees

    line.style.left = a.x + "px";
    line.style.top = a.y + "px";
    line.style.width = length + "px";
    line.style.transform = `rotate(${angle}deg)`;
}

// ---- state: which shape are we in, and which section is on screen? ----
let heroVisible = true; // is the hero mostly on screen?
let forced = false; // true for a moment after a click, while the page scrolls
let pulsing = false; // the little zoom before the stretch
let activeSection = "home";

// the stretch needs room on the right, so it only happens on wide screens
function isWide() { return window.innerWidth >= 1000; }
function isStretched() { return isWide() && (forced || !heroVisible); }

// page position of a section's anchor point (a bit below its top edge)
function anchorY(id) {
    const section = document.getElementById(id);
    return section.getBoundingClientRect().top + window.scrollY + 160;
}

// 3a) compact: positions inside the hero map
function compactPositions() {
    const box = scorpiusMap.getBoundingClientRect();
    const left = box.left + window.scrollX;
    const top = box.top + window.scrollY;
    const zoom = pulsing ? 1.12 : 1; // the small zoom before stretching
    const cx = left + box.width / 2;
    const cy = top + box.height / 2;

    return SCORPIUS.map(function (star) {
        const x = left + (star.x / 100) * box.width;
        const y = top + (star.y / 100) * box.height;
        // zooming = moving every point away from the center by the same factor
        return { x: cx + (x - cx) * zoom, y: cy + (y - cy) * zoom };
    });
}

// 3b) stretched: positions down the right side of the page
function stretchedPositions() {
    const sideX = document.documentElement.clientWidth - 110;

    return SCORPIUS.map(function (star) {
        const s = star.stretch;
        let y;

        if (s.at) {
            y = anchorY(s.at);
        } else {
            // "lerp": start + (end - start) * t  → a point t of the way between them
            const start = anchorY(s.between[0]);
            const end = anchorY(s.between[1]);
            y = start + (end - start) * s.t;
        }

        return { x: sideX + (s.dx || 0), y: y + (s.dy || 0) };
    });
}

// 4) Move everything to the right place. The CSS transitions on .sco-star and
//    .sco-line animate the change, which is what makes it look like a stretch.
function layoutScorpius() {
    const stretched = isStretched();
    const positions = stretched ? stretchedPositions() : compactPositions();
    const activeIndex = SCORPIUS.findIndex(function (star) { return star.section === activeSection; });

    scorpiusLayer.classList.toggle("stretched", stretched);

    SCORPIUS.forEach(function (star, i) {
        star.pos = positions[i];
        star.el.style.left = star.pos.x + "px";
        star.el.style.top = star.pos.y + "px";

        if (star.section) {
            const isActive = star.section === activeSection;
            star.el.classList.toggle("active", stretched && isActive);

            // the active star says "You are here", the others just show their name
            const label = star.el.querySelector(".sco-label");
            label.textContent = (stretched && isActive) ? "You are here · " + star.label : star.label;
        }
    });

    SCORPIUS_LINES.forEach(function (pair, i) {
        placeLine(lineEls[i], SCORPIUS[pair[0]].pos, SCORPIUS[pair[1]].pos);
        // light up the part of the path you've already travelled
        lineEls[i].classList.toggle("lit", !stretched || pair[1] <= activeIndex);
    });
}

// 5) Clicking a star in the hero map: zoom a little, then stretch while scrolling
SCORPIUS.forEach(function (star) {
    if (!star.section) {
        return;
    }

    star.el.addEventListener("click", function (event) {
        const target = document.getElementById(star.section);

        // only do the animation from the compact map, on wide screens
        if (isStretched() || !isWide() || star.section === "home") {
            return; // normal link behaviour
        }

        event.preventDefault(); // we'll do the scrolling ourselves

        if (reduceMotion) {
            target.scrollIntoView();
            return;
        }

        pulsing = true;
        layoutScorpius(); // step 1: small zoom

        setTimeout(function () {
            pulsing = false;
            forced = true; // stay stretched even though the hero is still visible
            layoutScorpius(); // step 2: stretch...
            target.scrollIntoView({ behavior: "smooth" }); // ...while the page scrolls

            setTimeout(function () {
                forced = false; // from now on, scrolling decides
                layoutScorpius();
            }, 1800);
        }, 380);
    });
});

// 6) Watch the page
// is the hero at least half on screen? → compact map, otherwise stretched
const heroHalfObserver = new IntersectionObserver(function (entries) {
    heroVisible = entries[0].intersectionRatio >= 0.5;
    layoutScorpius();
}, { threshold: [0, 0.5, 1] });
heroHalfObserver.observe(hero);

// which section crosses the middle of the screen? → that's "you are here"
// (rootMargin shrinks the watched area to a thin band around the middle)
const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            activeSection = entry.target.id;
            layoutScorpius();
        }
    });
}, { rootMargin: "-45% 0px -50% 0px" });

SCORPIUS.forEach(function (star) {
    if (star.section) {
        sectionObserver.observe(document.getElementById(star.section));
    }
});

// re-measure whenever the page changes size: window resize, images loading,
// fonts arriving, project cards being added...
new ResizeObserver(layoutScorpius).observe(document.body);
document.fonts.ready.then(layoutScorpius);
layoutScorpius();