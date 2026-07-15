// Source de vérité des projets : la bento grid (section Lab) et les pages
// /projets/[slug] consomment toutes les deux ce fichier. Pour ajouter ou
// modifier un projet, tout se passe ici — le template ne bouge pas.
// Le contenu rédactionnel existe en FR et EN (clé `content`), les champs
// neutres (slug, stack, liens, vignette…) sont partagés.
//
// TODO : renseigner les vraies URLs (github/démo) quand elles sont publiques.

import type { Lang } from "@/lib/i18n";

export type ProjectContent = {
  /** Une phrase (≤ 15 mots) — carte bento + sous-titre de la page. */
  tagline: string;
  /** Nature du projet, affichée en méta : "plateforme web", "projet perso"… */
  type: string;
  /** Rôle tenu sur le projet, affiché en méta de la page. */
  role: string;
  /** État courant, affiché en méta (carte + page) : "en production"… */
  status: string;
  /** Texte alternatif de la vignette. */
  thumbnailAlt: string;
  /** Paragraphes de présentation de la page projet. */
  summary: string[];
  /** Chiffres clés, affichés en tuiles sur la page projet. */
  metrics: { value: string; label: string }[];
  /** Faits marquants, affichés en logs de terminal comme la section Parcours. */
  highlights: { tag: string; text: string }[];
};

export type Project = {
  slug: string;
  name: string;
  year: string;
  stack: string[];
  links: { github?: string; demo?: string };
  /** Carte large (2 colonnes) dans la bento grid. */
  wide: boolean;
  /** Vignette (public/) — SVG stylisé en attendant de vraies captures. */
  thumbnail: string;
  content: Record<Lang, ProjectContent>;
};

export const PROJECTS: Project[] = [
  {
    slug: "front-esg-ratings",
    name: "front-esg-ratings",
    year: "2025",
    stack: ["Next.js 15", "TypeScript", "Tailwind", "PHP", "Docker"],
    links: {},
    wide: true,
    thumbnail: "/projects/ethifinance-platform.svg",
    content: {
      fr: {
        tagline:
          "Plateforme de gestion d'émetteurs, portefeuilles et données financières.",
        type: "plateforme web",
        role: "développeur frontend — architecture & performance",
        status: "en production · ethifinance",
        thumbnailAlt:
          "Tableau de bord financier : table de données paginée, badges de filtres et graphique ApexCharts.",
        summary: [
          "Front.ethifinance.com : application web de gestion d'émetteurs, de portefeuilles et de données financières développée chez EthiFinance. Le frontend Next.js 15 (App Router) consomme un backend PHP existant via une couche d'authentification JWT.",
          "La contrainte structurante : le backend PHP n'était pas modifiable. Toutes les optimisations — pagination, mémoïsation, tri et filtrage de gros volumes — devaient être pensées côté frontend, en s'appuyant sur les Server Components et un state client maîtrisé avec Zustand.",
          "L'interface gère des tableaux de plus de 2 000 lignes avec filtres avancés (sélections multiples, badges, tri, recherche), des visualisations ApexCharts, et une authentification robuste : rafraîchissement automatique des JWT et gestion des cookies serveur. Le tout opère dans le cadre de la plateforme ESG Ratings EthiFinance (conditions d'utilisation publiées sur le front).",
        ],
        metrics: [
          { value: "2 000+", label: "lignes par vue, filtrées & triées" },
          { value: "0", label: "modification backend — tout côté front" },
          { value: "JWT", label: "refresh auto + cookies serveur" },
        ],
        highlights: [
          {
            tag: "ARCHI",
            text: "Architecture front pensée pour un backend PHP figé : Server Components, cache et pagination côté client.",
          },
          {
            tag: "PERF",
            text: "Tableaux de 2 000+ lignes fluides malgré les gros volumes renvoyés par certaines API.",
          },
          {
            tag: "FEAT",
            text: "Filtres avancés : sélections multiples, badges, tri multi-colonnes et recherche.",
          },
          {
            tag: "SECU",
            text: "Auth complète : rafraîchissement automatique des JWT et cookies serveur.",
          },
        ],
      },
      en: {
        tagline: "Platform to manage issuers, portfolios and financial data.",
        type: "web platform",
        role: "frontend developer — architecture & performance",
        status: "in production · ethifinance",
        thumbnailAlt:
          "Financial dashboard: paginated data table, filter badges and an ApexCharts graph.",
        summary: [
          "Front.ethifinance.com: a web application to manage issuers, portfolios and financial data, built at EthiFinance. The Next.js 15 (App Router) frontend consumes an existing PHP backend through a JWT authentication layer.",
          "The defining constraint: the PHP backend could not be modified. Every optimization — pagination, memoization, sorting and filtering of large volumes — had to be designed on the frontend, leaning on Server Components and tightly controlled client state with Zustand.",
          "The interface handles tables of 2,000+ rows with advanced filters (multi-select, badges, sorting, search), ApexCharts visualizations, and robust authentication: automatic JWT refresh and server-side cookie handling. It all operates within EthiFinance's ESG Ratings platform (terms of use published on the frontend).",
        ],
        metrics: [
          { value: "2,000+", label: "rows per view, filtered & sorted" },
          { value: "0", label: "backend change — all on the frontend" },
          { value: "JWT", label: "auto refresh + server cookies" },
        ],
        highlights: [
          {
            tag: "ARCHI",
            text: "Frontend architecture designed around a frozen PHP backend: Server Components, client-side caching and pagination.",
          },
          {
            tag: "PERF",
            text: "Smooth 2,000+ row tables despite the large payloads returned by some APIs.",
          },
          {
            tag: "FEAT",
            text: "Advanced filters: multi-select, badges, multi-column sorting and search.",
          },
          {
            tag: "SECU",
            text: "Full auth: automatic JWT refresh and server-side cookie management.",
          },
        ],
      },
    },
  },
  {
    slug: "devops-pipeline",
    name: "ci-cd-pipeline",
    year: "2024",
    stack: ["GitLab CI", "Docker", "AWS ECR", "BuildKit"],
    links: {},
    wide: false,
    thumbnail: "/projects/devops-pipeline.svg",
    content: {
      fr: {
        tagline:
          "Pipeline de déploiement multi-environnements standardisé sur GitLab CI/CD.",
        type: "industrialisation devops",
        role: "devops — conception & mise en place",
        status: "en production · multi-projets",
        thumbnailAlt:
          "Pipeline CI/CD : étapes build → test → deploy, images Docker et environnements test/préprod/prod.",
        summary: [
          "Infrastructure de déploiement standardisée pour plusieurs applications, construite autour de GitLab CI/CD. L'objectif : passer de déploiements manuels (ssh, git clone, reload Apache) à des pipelines reproductibles et déclenchés uniquement via l'interface GitLab.",
          "Chaque application a été dockerisée pour unifier les déploiements, dans un contexte où le CTO ne souhaitait pas introduire Kubernetes / K3s (surcoût de gestion non justifié, pas de besoin de zero-downtime). Les pipelines couvrent test, préprod et production, avec des déploiements prod protégés déclenchés par tags Git.",
          "L'infrastructure est passée d'un serveur de production unique (MySQL local, tout en dur) à une architecture AWS : séparation des données par VPC, bases RDS pour la haute disponibilité et la résilience. Les jobs intègrent tests, lint et scans de sécurité pour fiabiliser les livraisons.",
        ],
        metrics: [
          { value: "3 envs", label: "test · préprod · production" },
          { value: "tags only", label: "déploiements prod protégés" },
          { value: "BuildKit", label: "images réutilisables, cache optimisé" },
        ],
        highlights: [
          {
            tag: "OPS",
            text: "Pipelines multi-environnements (test, préprod, prod) standardisés et reproductibles.",
          },
          {
            tag: "INFRA",
            text: "Migration d'un serveur unique (Apache + MySQL local) vers une infra AWS : VPC segmentés et RDS hautement disponibles.",
          },
          {
            tag: "SECU",
            text: "Déploiements en production protégés, déclenchés uniquement par tags Git.",
          },
          {
            tag: "ARCHI",
            text: "Variables dynamiques par serveur cible (ESG, Ethica…), images Docker réutilisables.",
          },
          {
            tag: "PERF",
            text: "Cache BuildKit optimisé : temps de build fortement réduits.",
          },
        ],
      },
      en: {
        tagline:
          "Standardized multi-environment deployment pipeline on GitLab CI/CD.",
        type: "devops tooling",
        role: "devops — design & implementation",
        status: "in production · multi-project",
        thumbnailAlt:
          "CI/CD pipeline: build → test → deploy stages, Docker images and test/staging/prod environments.",
        summary: [
          "A standardized deployment infrastructure for several applications, built around GitLab CI/CD. The goal: move from manual deployments (ssh, git clone, Apache reload) to reproducible pipelines triggered solely through the GitLab interface.",
          "Each application was dockerized to unify deployments, in a context where the CTO did not want to bring in Kubernetes / K3s (unjustified management overhead, no zero-downtime requirement). The pipelines cover test, staging and production, with protected prod deployments triggered by Git tags.",
          "The infrastructure moved from a single production server (local MySQL, everything hard-wired) to an AWS architecture: data separated by VPC, RDS databases for high availability and resilience. Jobs run tests, linting and security scans to make releases more reliable.",
        ],
        metrics: [
          { value: "3 envs", label: "test · staging · production" },
          { value: "tags only", label: "protected prod deployments" },
          { value: "BuildKit", label: "reusable images, optimized cache" },
        ],
        highlights: [
          {
            tag: "OPS",
            text: "Standardized, reproducible multi-environment pipelines (test, staging, prod).",
          },
          {
            tag: "INFRA",
            text: "Migration from a single server (Apache + local MySQL) to an AWS setup: segmented VPCs and highly available RDS databases.",
          },
          {
            tag: "SECU",
            text: "Protected production deployments, triggered only by Git tags.",
          },
          {
            tag: "ARCHI",
            text: "Dynamic variables per target server (ESG, Ethica…), reusable Docker images.",
          },
          {
            tag: "PERF",
            text: "Optimized BuildKit cache: dramatically reduced build times.",
          },
        ],
      },
    },
  },
  {
    slug: "mythic-pulse",
    name: "mythic-pulse",
    year: "2025",
    stack: ["Rust", "Next.js", "TypeScript", "Monte-Carlo"],
    links: {},
    wide: false,
    thumbnail: "/projects/mythic-pulse.svg",
    content: {
      fr: {
        tagline:
          "Simulateur de DPS : comparer et optimiser des builds par simulation probabiliste.",
        type: "projet personnel",
        role: "conception & développement — solo",
        status: "projet perso · en cours",
        thumbnailAlt:
          "Simulateur de DPS : distribution de dégâts, comparaison de builds et compteur d'itérations Monte-Carlo.",
        summary: [
          "Plateforme de simulation de DPS (Damage Per Second) : comparer et optimiser des builds de personnages via des simulations probabilistes. Un projet personnel qui mêle web moderne et calcul haute performance.",
          "Concrètement, l'outil sert de raidbot pour les guildes : il permet de simuler le DPS de chaque membre du raid, d'intégrer les buffs de raid et de déterminer si un boss est tombable, avec une estimation du pourcentage de vie restant.",
          "Le moteur de calcul est écrit en Rust et exécute des simulations Monte-Carlo — des milliers, voire des millions de combats — en gérant de nombreuses variables aléatoires : coups critiques, procs, buffs, rotations. Chaque joueur peut lancer ses simulations gratuitement côté client.",
          "Le frontend Next.js/React communique avec ce moteur via une API et offre une interface réactive pour visualiser et comparer les résultats. L'enjeu : des simulations quasi instantanées malgré un très grand nombre d'itérations.",
        ],
        metrics: [
          { value: "10⁶", label: "combats simulés (Monte-Carlo)" },
          { value: "Rust", label: "moteur de calcul haute performance" },
          { value: "~instant", label: "restitution des résultats" },
        ],
        highlights: [
          {
            tag: "PERF",
            text: "Moteur Rust : simulations intensives bien plus rapides qu'une implémentation JavaScript.",
          },
          {
            tag: "ALGO",
            text: "Monte-Carlo : des millions d'itérations avec critiques, procs, buffs et rotations.",
          },
          {
            tag: "ARCHI",
            text: "Frontend Next.js ↔ moteur Rust via API : web réactif et calcul lourd découplés.",
          },
          {
            tag: "UX",
            text: "Comparaison et optimisation de builds en temps quasi réel.",
          },
        ],
      },
      en: {
        tagline:
          "DPS simulator: compare and optimize builds through probabilistic simulation.",
        type: "personal project",
        role: "design & development — solo",
        status: "personal project · ongoing",
        thumbnailAlt:
          "DPS simulator: damage distribution, build comparison and a Monte-Carlo iteration counter.",
        summary: [
          "A DPS (Damage Per Second) simulation platform: compare and optimize character builds through probabilistic simulation. A personal project blending modern web and high-performance computing.",
          "In practice, the tool acts as a raidbot for guilds: it simulates the DPS of each raid member, factors in raid buffs, and determines whether a boss is killable, with an estimate of the remaining health percentage.",
          "The compute engine is written in Rust and runs Monte-Carlo simulations — thousands, even millions of fights — handling many random variables: critical hits, procs, buffs, rotations. Each player can run their own simulations for free, client-side.",
          "The Next.js/React frontend talks to that engine through an API and offers a reactive interface to visualize and compare results. The challenge: near-instant simulations despite a very high iteration count.",
        ],
        metrics: [
          { value: "10⁶", label: "fights simulated (Monte-Carlo)" },
          { value: "Rust", label: "high-performance compute engine" },
          { value: "~instant", label: "results turnaround" },
        ],
        highlights: [
          {
            tag: "PERF",
            text: "Rust engine: intensive simulations far faster than a JavaScript implementation.",
          },
          {
            tag: "ALGO",
            text: "Monte-Carlo: millions of iterations with crits, procs, buffs and rotations.",
          },
          {
            tag: "ARCHI",
            text: "Next.js frontend ↔ Rust engine via API: reactive web and heavy compute decoupled.",
          },
          {
            tag: "UX",
            text: "Build comparison and optimization in near real time.",
          },
        ],
      },
    },
  },
  {
    slug: "portfolio-v2",
    name: "portfolio.v2",
    year: "2026",
    stack: ["Next.js", "GSAP", "Tailwind"],
    links: { github: "https://github.com/jbessa/portfolio" },
    wide: true,
    thumbnail: "/projects/portfolio-v2.svg",
    content: {
      fr: {
        tagline:
          "Ce site : preloader signature animé, esthétique terminal, animations GSAP.",
        type: "site vitrine",
        role: "design & développement",
        status: "vous êtes ici",
        thumbnailAlt:
          "Aperçu du portfolio : signature vectorielle, titre terminal et curseur clignotant.",
        summary: [
          "Le site que vous êtes en train de parcourir. Un preloader qui dessine ma signature en SVG, une navigation fullpage pilotée par GSAP Observer, et une esthétique terminal assumée du hero jusqu'au formulaire de contact.",
          "Chaque section tient exactement dans l'écran, les entrées sont orchestrées par événements pendant les transitions, et le formulaire est protégé par Cloudflare Turnstile.",
          "La grille de projets utilise des cartes spotlight : le halo suit le curseur sur le fond et la bordure, au-dessus d'une vignette par projet. Tout le contenu existe en français et en anglais, commutable sans rechargement.",
        ],
        metrics: [
          { value: "100 svh", label: "par section, du mobile à l'ultra-wide" },
          { value: "2 langues", label: "fr / en, sans rechargement" },
          { value: "0 scroll", label: "natif — GSAP Observer" },
        ],
        highlights: [
          {
            tag: "ANIM",
            text: "Signature vectorisée dessinée trait par trait avec DrawSVGPlugin.",
          },
          {
            tag: "ARCHI",
            text: "Scroll fullpage : Observer + événements de sections, zéro scroll natif.",
          },
          {
            tag: "UX",
            text: "Sections calibrées 100svh du mobile à l'ultra-wide, reduced-motion respecté.",
          },
          {
            tag: "I18N",
            text: "Contenu intégral FR/EN : dictionnaires typés, préférence persistée, zéro rechargement.",
          },
        ],
      },
      en: {
        tagline:
          "This site: animated signature preloader, terminal aesthetic, GSAP motion.",
        type: "showcase site",
        role: "design & development",
        status: "you are here",
        thumbnailAlt:
          "Portfolio preview: vector signature, terminal-style title and blinking cursor.",
        summary: [
          "The site you are browsing right now. A preloader that draws my signature in SVG, fullpage navigation driven by GSAP Observer, and an unapologetic terminal aesthetic from the hero down to the contact form.",
          "Every section fits exactly within the screen, entrances are orchestrated by events during transitions, and the form is protected by Cloudflare Turnstile.",
          "The project grid uses spotlight cards: the glow follows the cursor across the background and the border, above a thumbnail per project. All content exists in French and English, switchable without a reload.",
        ],
        metrics: [
          { value: "100 svh", label: "per section, mobile to ultra-wide" },
          { value: "2 languages", label: "fr / en, no reload" },
          { value: "0 native", label: "scroll — GSAP Observer" },
        ],
        highlights: [
          {
            tag: "ANIM",
            text: "Vectorized signature drawn stroke by stroke with DrawSVGPlugin.",
          },
          {
            tag: "ARCHI",
            text: "Fullpage scroll: Observer + section events, zero native scrolling.",
          },
          {
            tag: "UX",
            text: "Sections calibrated to 100svh from mobile to ultra-wide, reduced-motion respected.",
          },
          {
            tag: "I18N",
            text: "Full FR/EN content: typed dictionaries, persisted preference, no reload.",
          },
        ],
      },
    },
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
