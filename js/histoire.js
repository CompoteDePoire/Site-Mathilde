/* ==========================================================
   VERSION MOBILE de "Notre histoire"
   - Ne s'active que sur petit écran (<= 780px)
   - Transforme chaque souvenir en carte "Aperçu du souvenir"
   - Le texte + la galerie apparaissent dans la même carte
   - Utilise des photos allégées (assets/images/m/) pour aller vite
   ========================================================== */
(function () {
    // Cartes sur tous les écrans. Pour les limiter au téléphone : mets 780px à la place de 99999px (et dans style2.css)
    const ecranMobile = window.matchMedia("(max-width: 99999px)");
    // Si on change de taille d'écran (ex: mode téléphone du navigateur), on recharge la page
    ecranMobile.addEventListener("change", () => location.reload());
    if (!ecranMobile.matches) return;
    if (!document.querySelector(".souvenir-titre")) return;

    document.documentElement.classList.add("mobile-cartes");

    /* ---- Réglages de chaque carte : à modifier comme tu veux ---- */
    // cover = photo de couverture, teaser = petite phrase, pos = cadrage de la photo
    const CARTES = {
        rencontre:     { cover: "jura1.jpg",       teaser: "Là où tout a commencé…",                   pos: "center" },
        dijon:         { cover: "premiere3.jpg",   teaser: "Le début de notre histoire",               pos: "center 15%" },
        chateau:       { cover: "chateau5.jpg",    teaser: "Quelle balade n'empêche",                  pos: "center 25%" },
        concert:       { cover: "concert1.jpg",    teaser: "Le magnifique concert",                    pos: "center 30%" },
        europapark:    { cover: "europa1.jpg",     teaser: "Le fun… et la mort absolue",               pos: "center 50%" },
        anniversaires: { cover: "anniv1.jpg",      teaser: "Le 10 mai, c'est toi",                     pos: "center 20%" },
        photo:         { cover: "photo3.jpg",      teaser: "Celle qu'on a tant galéré à prendre x)",   pos: "center 60%" },
        quotidien:     { cover: "BK1.jpg",         teaser: "Nos petits moments de tous les jours",     pos: "center 10%" },
        selfies:       { cover: "selfie3.jpg",     teaser: "Tes sourires, ton visage, ta beauté",      pos: "center 10%" },
        preferer:      { cover: "magnifique2.jpg", teaser: "Celles que je garde au fond du cœur.",     pos: "center 20%" }
    };

    /* ---- Photos allégées ---- */
    const EN_PNG = ["jura2", "repo1", "repo2"];
    function versionLegere(src) {
        const m = src.match(/assets\/images\/([^\/?#]+)\.(jpe?g|png|webp|gif)(?:[?#].*)?$/i);
        if (!m) return src;
        const ext = EN_PNG.includes(m[1]) ? "png" : "jpg";
        return src.replace(m[0], "assets/images/m/" + m[1] + "." + ext);
    }
    document.querySelectorAll(".souvenir-media img").forEach((img) => {
        const original = img.getAttribute("src");
        img.setAttribute("loading", "lazy");
        img.onerror = () => { img.onerror = null; img.src = original; };
        img.src = versionLegere(original);
    });

    /* ---- Vidéos : on ne charge qu'à l'ouverture de la carte ---- */
    document.querySelectorAll(".souvenir-media iframe").forEach((f) => {
        f.dataset.src = f.getAttribute("src");
        f.removeAttribute("src");
    });

    /* ---- Construction des cartes ---- */
    const titres = Array.from(document.querySelectorAll(".souvenir-titre"));
    const navTitres = {};
    document.querySelectorAll(".fil-conducteur a").forEach((a) => {
        navTitres[a.getAttribute("href").slice(1)] = a.dataset.nav;
    });

    function el(tag, cls, html) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html !== undefined) e.innerHTML = html;
        return e;
    }

    const liste = el("main", "cartes");
    titres[0].before(liste);

    titres.forEach((titre) => {
        const cfg = CARTES[titre.id] || {};

        // toutes les sections qui suivent ce titre jusqu'au prochain titre
        const sections = [];
        let suivant = titre.nextElementSibling;
        while (suivant && !suivant.classList.contains("souvenir-titre") && suivant.classList.contains("souvenir")) {
            sections.push(suivant);
            suivant = suivant.nextElementSibling;
        }

        const premiereImg = sections.length ? sections[0].querySelector("img") : null;
        const coverSrc = cfg.cover
            ? "assets/images/m/" + cfg.cover
            : (premiereImg ? premiereImg.src : "");

        const carte = el("article", "carte");
        carte.id = "carte-" + titre.id;


        const cover = el("div", "carte-cover");
        const img = el("img");
        img.src = coverSrc;
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => { img.onerror = null; img.src = coverSrc.replace("images/m/", "images/"); };
        img.style.objectPosition = cfg.pos || "center";
        cover.append(img);
        cover.append(el("span", "carte-tag", navTitres[titre.id] || ""));

        titre.classList.add("carte-titre");
        const teaser = el("p", "carte-teaser", cfg.teaser || "");

        const bouton = el("button", "carte-bouton", "Découvrir ce souvenir ↓");
        bouton.type = "button";
        bouton.setAttribute("aria-expanded", "false");


        const corps = el("div", "carte-corps");
        const interieur = el("div", "carte-corps-interieur");
        sections.forEach((s) => interieur.append(s));
        corps.append(interieur);

        carte.append(titre, cover, teaser, bouton, corps);
        liste.append(carte);

        bouton.addEventListener("click", () => {
            const ouvert = carte.classList.toggle("ouverte");
            bouton.setAttribute("aria-expanded", String(ouvert));
            bouton.textContent = ouvert ? "Refermer ce souvenir ↑" : "Découvrir ce souvenir ↓";

            if (ouvert) {
                carte.querySelectorAll("iframe[data-src]").forEach((f) => {
                    if (!f.getAttribute("src")) f.src = f.dataset.src;
                });
            } else {
                carte.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    // Un lien #ancre ouvre directement la bonne carte
    function ouvrirDepuisHash() {
        const id = location.hash.slice(1);
        const carte = id && document.getElementById("carte-" + id);
        if (carte && !carte.classList.contains("ouverte")) carte.querySelector(".carte-bouton").click();
    }
    window.addEventListener("hashchange", ouvrirDepuisHash);
    ouvrirDepuisHash();
})();


/* ==========================================================
   VERSION ORDINATEUR (code d'origine)
   ========================================================== */
const souvenirs = document.querySelectorAll(".souvenir");

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
});

souvenirs.forEach((souvenir) => {
    observer.observe(souvenir);
});

const sections = document.querySelectorAll(".souvenir");
const points = document.querySelectorAll(".fil-conducteur a");

function mettrePointActif() {
    let sectionLaPlusProche = null;
    let distanceLaPlusPetite = Infinity;

    sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const centreSection = rect.top + rect.height / 2;
        const centreEcran = window.innerHeight / 2;

        const distance = Math.abs(centreSection - centreEcran);

        if (distance < distanceLaPlusPetite) {
            distanceLaPlusPetite = distance;
            sectionLaPlusProche = section;
            }
        });

        points.forEach((point) => {
            point.classList.remove("actif");
        });

        if (sectionLaPlusProche) {

        let idSection = sectionLaPlusProche.id;

        if (sectionLaPlusProche.classList.contains("quotidien")) {
            idSection = "quotidien";
        } else if (!idSection) {
         const titre = sectionLaPlusProche.previousElementSibling;

        if (titre && titre.classList.contains("souvenir-titre")) {
            idSection = titre.id;
        }
        }

        const pointActif = document.querySelector(
            `.fil-conducteur a[href="#${idSection}"]`
        );

        if (pointActif) {
        pointActif.classList.add("actif");
        }
    }
}

window.addEventListener("scroll", mettrePointActif);

mettrePointActif();

const boutonLettre = document.querySelector(".bouton-lettre");

if (boutonLettre) {
    boutonLettre.addEventListener("click", (event) => {
        event.preventDefault();

        const destination = boutonLettre.href;

        document.body.classList.add("page-transition");

        setTimeout(() => {
            window.location.href = destination;
        }, 600);
    });
}

document.addEventListener("DOMContentLoaded", () => {

    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const lightboxVideo = document.getElementById("lightbox-video");
    const fermer = document.querySelector(".lightbox-fermer");

    const photos = document.querySelectorAll(".souvenir-media img");

    photos.forEach((photo) => {

        photo.addEventListener("click", () => {

            lightboxImage.src = photo.src;
            lightboxImage.alt = photo.alt;

            lightboxImage.style.display = "block";
            lightboxVideo.style.display = "none";

            lightbox.style.display = "flex";
        });

    });

    fermer.addEventListener("click", () => {

        lightbox.style.display = "none";

        lightboxImage.src = "";
        lightboxVideo.src = "";

    });

    lightbox.addEventListener("click", (event) => {

        if (event.target === lightbox) {

            lightbox.style.display = "none";

            lightboxImage.src = "";
            lightboxVideo.src = "";

        }

    });

    const boutonsVideo = document.querySelectorAll(".video-agrandir");

    boutonsVideo.forEach((bouton) => {

        bouton.addEventListener("click", () => {

            const video = bouton.parentElement.querySelector("iframe");

            lightboxVideo.src = video.src;

            lightboxVideo.style.display = "block";
            lightboxImage.style.display = "none";

            lightbox.style.display = "flex";
        });

    });

});


/* ==========================================================
   POINTS DE NAVIGATION (mobile + ordinateur)
   Un clic sur un point = la page glisse doucement jusqu'à la carte
   (au lieu de sauter d'un coup)
   ========================================================== */
(function () {
    const points = document.querySelectorAll(".fil-conducteur a");
    if (!points.length) return;
    const cartes = Array.from(document.querySelectorAll(".carte"));
    const surMobile = cartes.length > 0;

    /* ---- Glissement doux ---- */
    // Durée : plus la distance est grande, plus le trajet est long (entre 0,7 s et 2,2 s)
    const DUREE_MIN = 700;      // en millisecondes
    const DUREE_MAX = 2200;
    let animation = null;

    function arreter() {
        if (animation) { cancelAnimationFrame(animation); animation = null; }
    }

    function glisserVers(cible) {
        arreter();
        const depart = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const arrivee = Math.max(0, Math.min(cible, maxScroll));
        const distance = arrivee - depart;
        if (Math.abs(distance) < 2) return;

        const duree = Math.min(DUREE_MAX, DUREE_MIN + Math.abs(distance) * 0.35);
        const debut = performance.now();
        // démarre doucement, accélère, puis ralentit à l'arrivée
        const adoucir = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

        function pas(maintenant) {
            const t = Math.min(1, (maintenant - debut) / duree);
            window.scrollTo({ top: depart + distance * adoucir(t), behavior: "instant" });
            animation = t < 1 ? requestAnimationFrame(pas) : null;
        }
        animation = requestAnimationFrame(pas);
    }

    // Si on touche l'écran ou la molette pendant le trajet, on reprend la main
    ["wheel", "touchstart", "keydown"].forEach((evenement) => {
        window.addEventListener(evenement, arreter, { passive: true });
    });

    /* ---- Point allumé (mobile) : la carte qui est vers le haut de l'écran ---- */
    function majPoints() {
        const centre = window.innerHeight * 0.35;
        let meilleure = null;
        let dMin = Infinity;

        cartes.forEach((carte) => {
            const r = carte.getBoundingClientRect();
            const d = centre < r.top ? r.top - centre : centre > r.bottom ? centre - r.bottom : 0;
            if (d < dMin) { dMin = d; meilleure = carte; }
        });

        points.forEach((point) => {
            const id = point.getAttribute("href").slice(1);
            point.classList.toggle("actif", !!meilleure && meilleure.id === "carte-" + id);
        });
    }

    if (surMobile) {
        window.addEventListener("scroll", majPoints, { passive: true });
        majPoints();
    }

    /* ---- Clic sur un point ---- */
    points.forEach((point) => {
        point.addEventListener("click", (event) => {
            event.preventDefault();
            const id = point.getAttribute("href").slice(1);
            const cible = surMobile ? document.getElementById("carte-" + id) : document.getElementById(id);
            if (cible) {
                const marge = surMobile ? 12 : 80;   // espace laissé au-dessus de la cible
                glisserVers(cible.getBoundingClientRect().top + window.scrollY - marge);
            }
            point.classList.add("montre");
            setTimeout(() => point.classList.remove("montre"), 1400);
        });
    });
})();


/* ==========================================================
   SUR ORDINATEUR : LE TEXTE SUIT LE CENTRE DE L'ÉCRAN
   Dans une carte ouverte, le texte reste à sa place au début ;
   quand le centre de l'écran arrive sur lui, il se met à suivre
   pendant qu'on descend dans les photos.
   (Si le texte est plus grand que l'écran, on suit sa fin pour pouvoir tout lire.)
   ========================================================== */
(function () {
    const grandEcran = window.matchMedia("(min-width: 1100px)");
    const MARGE = 24;   // espace laissé en haut et en bas de l'écran

    function regler(texte) {
        if (!grandEcran.matches) { texte.style.top = ""; return; }
        const h = texte.offsetHeight;
        const H = window.innerHeight;
        const top = h <= H - 2 * MARGE ? (H - h) / 2 : H - h - MARGE;
        texte.style.top = Math.round(top) + "px";
    }

    const textes = document.querySelectorAll(".carte .souvenir-texte");
    if (!textes.length) return;

    // se met à jour tout seul quand la taille du texte change (ouverture de la carte, redimensionnement)
    const observateur = new ResizeObserver((entrees) => entrees.forEach((e) => regler(e.target)));
    textes.forEach((texte) => { observateur.observe(texte); regler(texte); });

    const toutRegler = () => textes.forEach(regler);
    window.addEventListener("resize", toutRegler);
    grandEcran.addEventListener("change", toutRegler);
})();
