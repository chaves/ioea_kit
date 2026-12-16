export interface Coordinator {
  name: string;
  years: string;
  photo: string;
  // Optional line under the years, with links
  note?: { text: string; links: { label: string; href: string }[] };
}

export const coordinators: Coordinator[] = [
  {
    name: "Muriel Faverie",
    years: "2002–2006",
    photo: "/images/organizers/muriel.jpg",
  },
  {
    name: "Maria Breidy",
    years: "2008–2013",
    photo: "/images/organizers/maria.jpg",
  },
  {
    name: "Chiara Caccinelli",
    years: "2015–2019",
    photo: "/images/organizers/chiara.jpg",
  },
  {
    name: "Marie-Hélène Caitucoli",
    years: "2022",
    photo: "/images/organizers/Marie-Helene.jpg",
  },
  {
    name: "Hortense De Chabot-Tramecourt",
    years: "2023",
    photo: "/images/organizers/Hortense.jpg",
  },
  {
    name: "Olga Hein",
    years: "2024-2025",
    photo: "/images/organizers/Olga.jpg",
  },
  {
    name: "Justine Mougenot",
    years: "from 2026",
    photo: "/images/organizers/Justine.jpg",
  },
  {
    name: "Trycia Van Den Berg",
    years: "from 2026",
    photo: "/images/organizers/Trycia.jpg",
  },
  {
    name: "Bruno Chaves Ferreira",
    years: "from 2002",
    photo: "/images/organizers/bruno-chaves-ferreira.jpg",
    note: {
      text: "Designed the technical platforms of",
      links: [
        { label: "IOEA", href: "https://www.ioea.eu/" },
        { label: "SIOE", href: "https://www.sioe.org/" },
        { label: "Learn IOE", href: "https://www.learnioe.org/" },
      ],
    },
  },
];
