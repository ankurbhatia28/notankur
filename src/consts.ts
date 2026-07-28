import type { Metadata, Site, Socials } from "@types";

export const SITE: Site = {
  TITLE: "notankur",
  DESCRIPTION: "Writing and projects by Ankur Bhatia.",
  EMAIL: "ankur87@gmail.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
};

export const HOME: Metadata = {
  TITLE: "Home",
  DESCRIPTION: "Writing and projects by Ankur Bhatia.",
};

export const BLOG: Metadata = {
  TITLE: "Writing",
  DESCRIPTION: "Short posts and notes on things I'm thinking about.",
};

export const PROJECTS: Metadata = {
  TITLE: "Projects",
  DESCRIPTION: "Things I've built, with links to repos and live demos.",
};

export const SOCIALS: Socials = [
  {
    NAME: "GitHub",
    HREF: "https://github.com/ankurbhatia28",
  },
  {
    NAME: "X",
    HREF: "https://x.com/ankurbhatia28",
  },
];
