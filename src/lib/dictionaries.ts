// Dictionnaires UI FR/EN. Le contenu des projets vit dans lib/projects.ts
// (même principe : un bloc par langue). Les composants lisent la langue via
// useLang() puis piochent ici : DICTIONARIES[lang].

import type { Lang } from "@/lib/i18n";

export type Dictionary = {
  nav: {
    main: string;
    links: { home: string; parcours: string; projets: string; stack: string };
    contact: string;
    availability: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    titleLines: string[];
    sub: string;
    details: string[];
    status: string;
    scroll: string;
  };
  parcours: {
    title: string;
    permanent: string;
    /** Mot « expériences/experiences » utilisé dans le chemin du terminal. */
    experiences: string;
    services: {
      role: string;
      period: string;
      /** Faits marquants propres à ce poste, affichés dans le terminal. */
      logs: { tag: string; text: string }[];
    }[];
  };
  projects: {
    title: string;
  };
  contact: {
    title: string;
    name: string;
    email: string;
    message: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
    successTitle: string;
    successMessage: string;
    errorTitle: string;
    errorMessage: string;
    footerStatus: string;
  };
  project: {
    back: string;
    source: string;
    demo: string;
    otherProjects: string;
  };
};

const fr: Dictionary = {
  nav: {
    main: "Navigation principale",
    links: {
      home: "Accueil",
      parcours: "Parcours",
      projets: "Projets",
      stack: "Stack",
    },
    contact: "Me contacter",
    availability: "à l'écoute · cdi",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
  },
  hero: {
    titleLines: [
      "Bâtir des architectures résilientes.",
      "Coder des interfaces fluides.",
    ],
    sub: "Développeur fullstack & DevOps — j'automatise l'infrastructure qui fait tourner le web, et je construis les interfaces qui le rendent agréable.",
    details: [
      "infra : linux · docker · ci/cd · reverse proxy",
      "produit : typescript · react/next.js · node · rust",
    ],
    status: "statut : en poste — ouvert aux opportunités cdi",
    scroll: "scroll to execute",
  },
  parcours: {
    title: "Parcours",
    permanent: "cdi",
    experiences: "expériences",
    services: [
      {
        role: "Dev Fullstack / DevOps",
        period: "2023 → aujourd'hui",
        logs: [
          {
            tag: "ARCHI",
            text: "Refactoring d'un monolithe vers des composants découplés.",
          },
          {
            tag: "PERF",
            text: "Mise en place de reverse proxies & automatisation des pipelines CI/CD.",
          },
          {
            tag: "DATA",
            text: "Conception d'un moteur d'anonymisation haute performance pour la conformité RGPD.",
          },
          {
            tag: "OPS",
            text: "Administration et supervision d'un parc de serveurs Linux.",
          },
        ],
      },
      {
        role: "Dev Fullstack",
        period: "2021 → 2023",
        logs: [
          {
            tag: "FEAT",
            text: "Développement de fonctionnalités fullstack sur des applications web métier.",
          },
          {
            tag: "UI",
            text: "Intégration d'interfaces réactives et de composants réutilisables.",
          },
          {
            tag: "API",
            text: "Conception et consommation d'APIs REST, côté front comme back.",
          },
          {
            tag: "DATA",
            text: "Modélisation et requêtage de bases de données relationnelles.",
          },
        ],
      },
    ],
  },
  projects: {
    title: "Projets",
  },
  contact: {
    title: "Stack & contact",
    name: "$ nom",
    email: "$ email",
    message: "$ message",
    namePlaceholder: "jane doe",
    emailPlaceholder: "jane@exemple.dev",
    messagePlaceholder: "un projet, un poste, une question ?",
    send: "envoyer",
    sending: "envoi…",
    successTitle: "message envoyé",
    successMessage: "Merci ! Je reviens vers vous rapidement.",
    errorTitle: "échec de l'envoi",
    errorMessage: "Réessayez dans un instant.",
    footerStatus: "à l'écoute · CDI",
  },
  project: {
    back: "cd ../projets",
    source: "code source",
    demo: "voir la démo",
    otherProjects: "Autres projets",
  },
};

const en: Dictionary = {
  nav: {
    main: "Main navigation",
    links: {
      home: "Home",
      parcours: "Experience",
      projets: "Projects",
      stack: "Stack",
    },
    contact: "Get in touch",
    availability: "open to offers · Permanent",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  hero: {
    titleLines: [
      "Building resilient architectures.",
      "Crafting fluid interfaces.",
    ],
    sub: "Fullstack & DevOps engineer — I automate the infrastructure that keeps the web running, and build the interfaces that make it enjoyable.",
    details: [
      "infra: linux · docker · ci/cd · reverse proxy",
      "product: typescript · react/next.js · node · rust",
    ],
    status: "status: employed — open to permanent opportunities",
    scroll: "scroll to execute",
  },
  parcours: {
    title: "Experience",
    permanent: "permanent",
    experiences: "experiences",
    services: [
      {
        role: "Fullstack Developer / DevOps",
        period: "2023 → today",
        logs: [
          {
            tag: "ARCHI",
            text: "Refactored a monolith into decoupled components.",
          },
          {
            tag: "PERF",
            text: "Set up reverse proxies & automated CI/CD pipelines.",
          },
          {
            tag: "DATA",
            text: "Designed a high-performance anonymization engine for GDPR compliance.",
          },
          {
            tag: "OPS",
            text: "Administration and monitoring of a fleet of Linux servers.",
          },
        ],
      },
      {
        role: "Fullstack Developer",
        period: "2021 → 2023",
        logs: [
          {
            tag: "FEAT",
            text: "Built fullstack features across business web applications.",
          },
          {
            tag: "UI",
            text: "Integrated reactive interfaces and reusable components.",
          },
          {
            tag: "API",
            text: "Designed and consumed REST APIs, on both the front and back ends.",
          },
          {
            tag: "DATA",
            text: "Modeled and queried relational databases.",
          },
        ],
      },
    ],
  },
  projects: {
    title: "Projects",
  },
  contact: {
    title: "Stack & contact",
    name: "$ name",
    email: "$ email",
    message: "$ message",
    namePlaceholder: "jane doe",
    emailPlaceholder: "jane@example.dev",
    messagePlaceholder: "a project, a role, a question?",
    send: "send",
    sending: "sending…",
    successTitle: "message sent",
    successMessage: "Thanks! I'll get back to you shortly.",
    errorTitle: "sending failed",
    errorMessage: "Please try again in a moment.",
    footerStatus: "open to offers · permanent",
  },
  project: {
    back: "cd ../projets",
    source: "source code",
    demo: "live demo",
    otherProjects: "Other projects",
  },
};

export const DICTIONARIES: Record<Lang, Dictionary> = { fr, en };
