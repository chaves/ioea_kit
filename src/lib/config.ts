// IOEA Configuration - migrated from config_perso.php

/**
 * Main configuration object
 */
export const config = {
  // Basic constants
  currentYear: 2027,
  archiveFromYear: 2002,
  // Last edition listed in the archives: move it to the current year once its session is over
  archiveToYear: 2026,
  sessionNumber: 24, // Current session number (2027 = 24th session)

  // Bad sessions (cancelled years)
  badSessions: [2013, 2020, 2021] as number[],
  badPhotos: [2020, 2021] as number[],

  // Session dates
  session: {
    year: 2027,
    startDate: 9,
    endDate: 12,
    month: "June",
    dateRange: "9-12 June",
    fullDateRange: "9-12 June 2027",
    // Length of the session in words, for the texts (editions up to 2026 lasted one week)
    duration: "four days",
    // When the programme starts: participants arrive the day before
    firstSession: "the first lecture starts on 9 June at 9 a.m.",
  },

  // Venue of the current session: Cargèse (Corsica) up to 2026, then alternately Gerzensee (odd
  // years) and Cargèse (even years), see heldInCargese()
  venue: {
    name: "Study Center Gerzensee",
    place: "Gerzensee",
    country: "Switzerland",
    countryCode: "CH",
    // Photos of the venue (static/images/venue/<year>/<name>.webp|.jpg), used by the edition overview
    heroImage: "gerzensee-2",
    aboutImage: "gerzensee-1",
    photoCredit: "Eric Brousseau",
    // Venue websites, linked from the practical information page
    website: "https://www.szgerzensee.ch/",
    locationPage: "https://www.szgerzensee.ch/about/location",
    hotelWebsite: "https://en.hotelschlossgerzensee.com/",
  },

  // Emails
  emails: {
    general: "ioea.coordinator@gmail.com",
    coordination: "ioea.coordinator@gmail.com",
    webmaster: "webmaster@ioea.eu",
  },

  // Deadlines: free text shown as is. Empty = not announced yet (the pages hide it).
  // Fill them in before setting callIsOpen to true.
  deadlines: {
    // When applications start being assessed, e.g. "February 15th" (none announced for 2027)
    assessment: "",
    application: "February 15th, 2027",
    // A date: the pages read it as "notified on <date>"
    notification: "March 1st, 2027",
    // Registration and paper upload
    registration: "April 30th, 2027",
    students: "April 30th, 2027",
  },
  // Status options for call applications
  statusOptions: {
    1: "Ph.D. student",
    2: "Post-doc",
    3: "Academic",
    4: "Other",
  } as Record<number, string>,
  // Call steps
  callSteps: {
    1: "Information about you",
    2: "Affiliation and project",
    3: "Upload your files",
  } as Record<number, string>,
  // Travel options for the student travel form.
  // TODO 2027: these are the Corsican ports/airports of the Cargèse editions; replace them
  // with the Swiss arrival points before opening the student travel form.
  travel: {
    transport: ["", "Plane", "Boat"],
    locations: {
      1: "Ajaccio",
      2: "Bastia",
      3: "Calvi",
      4: "Ile Rousse",
      5: "Propriano",
    } as Record<number, string>,
  },
  // Transfer options
  transfer: {
    arrival: {
      1: "Collective bus (from Ajaccio airport)",
      2: "Car rental",
      3: "Public bus",
      4: "Taxi",
      5: "Personal car",
      6: "Unknown",
    } as Record<number, string>,
    departure: {
      1: "Collective bus (to Ajaccio airport)",
      2: "Car rental",
      3: "Public bus",
      4: "Taxi",
      5: "Personal car",
      6: "Unknown",
    } as Record<number, string>,
  },
  // Students group open
  studentsGroupOpen: false,
  // Show participants in student dashboard
  showParticipants: true,
  // Call for applications status - controls whether applications are open
  callIsOpen: true,
  // Brochure configuration
  brochure: {
    // PDF source (optional - if provided, image will be generated from this)
    pdfName: "IOEABrochure2024.pdf",
    name: "IOEABrochure2024.pdf",
    // Image filename (generated from PDF or manually created)
    imageName: "graphiques/IOEABrochure2024.webp",
  },
  // Program configuration
  program: {
    // PDF source (optional - if provided, image will be generated from this)
    pdfName: `IOEAProgramme2027.pdf`,
    // Image filename (generated from PDF or manually created)
    imageName: `graphiques/IOEAProgramme2027.webp`,
  },
  // Financial information for the current session. Since 2027 a single all-inclusive
  // registration fee (decided 15 Dec 2026). Free text shown as is; empty registration =
  // not announced yet, shown as "To be announced".
  // The organizers do not want the fee broken down (in fact it covers the organization,
  // accommodation and meals): the pages say "all inclusive" and give only the stay.
  prices: {
    registration: "1,200 €",
    // Stay covered by the fee (Study Center: Tuesday evening to Sunday morning). Empty = not shown
    nights: "5 nights, from Tuesday 8 June (evening) to Sunday 13 June (morning)",
  },
} as const;

/** "all inclusive", followed by the stay covered when it is set, e.g. "all inclusive, 5 nights, from…" */
export function feeIncludes(): string {
  const { nights } = config.prices;
  return nights ? `all inclusive, ${nights}` : 'all inclusive';
}

// Export for backward compatibility
export const staticConfig = {
  currentYear: config.currentYear,
  archiveFromYear: config.archiveFromYear,
  archiveToYear: config.archiveToYear,
  sessionNumber: config.sessionNumber,
  badSessions: config.badSessions,
  badPhotos: config.badPhotos,
} as const;

// Backward compatibility function
export function getConfig() {
  return config;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// ISO date (YYYY-MM-DD) of the current session's start/end day
export function sessionIsoDate(day: number): string {
  const month = MONTHS.indexOf(config.session.month) + 1;
  return `${config.session.year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// True once the current session's last day is over: switches the site to past tense
// until the config is moved to the next year.
export function isSessionOver(now: Date = new Date()): boolean {
  return now > new Date(`${sessionIsoDate(config.session.endDate)}T23:59:59`);
}

// Accepted range for a PhD student's expected year of completion in the call form
export const phdCompletionYears = {
  min: config.currentYear - 3,
  max: config.currentYear + 8,
} as const;

// Where a given edition was held: every session up to 2026 took place in Cargèse; since 2027
// the school alternates, at the Study Center Gerzensee (Switzerland) in odd years and back in
// Cargèse in even years. Remember to update config.venue (and session.duration) each year.
export function heldInCargese(year: number): boolean {
  return year <= 2026 || year % 2 === 0;
}

export function venueLabel(year: number): string {
  return heldInCargese(year) ? "Cargèse, Corsica" : "the Study Center Gerzensee, Switzerland";
}

// Menu configuration
const Y = config.currentYear;

export const menus = {
  main: [
    { href: "/", label: "Home", title: "Home" },
    { href: `/${Y}`, label: `IOEA ${Y}`, title: `IOEA ${Y}` },
    { href: "/news", label: "News", title: "News" },
    { href: "/project", label: "The project", title: "The project" },
    { href: "/community", label: "The community", title: "The community" },
    { href: "/archives", label: "Past editions", title: "Past editions" },
    { href: "/videos", label: "Videos", title: "Videos" },
    // Sister site of the IOE network: free video lectures, opens in a new tab
    { href: "https://www.learnioe.org/", label: "Learn IOE", title: "Learn IOE: free video lectures in institutional and organizational economics", external: true },
  ] as Array<{ href: string; label: string; title: string; external?: boolean }>,
  // Pages of the current edition, in the header menu and the edition bar.
  // `requires`: shown only once that part has content (see src/lib/edition.ts).
  currentEdition: [
    { href: `/${Y}`, label: "Overview", title: `IOEA ${Y}` },
    { href: `/${Y}/lectures`, label: "Lectures", title: `Lectures - IOEA ${Y}` },
    { href: `/${Y}/workshops`, label: "Workshops", title: `Workshops - IOEA ${Y}` },
    { href: `/${Y}/seminars`, label: "Seminars", title: `Seminars - IOEA ${Y}`, requires: "seminars" },
    { href: `/${Y}/lunch-sessions`, label: "Lunch sessions", title: `Lunch Sessions - IOEA ${Y}` },
    { href: `/${Y}/students`, label: "Participants", title: `Participants - IOEA ${Y}`, requires: "participants" },
    { href: `/${Y}/meetings`, label: "Meetings", title: `Meetings - IOEA ${Y}` },
    { href: `/${Y}/informations`, label: "Practical info", title: `Practical information - IOEA ${Y}` },
  ] as Array<{ href: string; label: string; title: string; requires?: "seminars" | "participants" }>,
  project: [
    {
      href: "/project",
      label: "Goals of the IOEA",
      title: "Goals of the IOEA",
    },
    {
      href: "/project/research",
      label: "Research areas",
      title: "Research areas",
    },
    {
      href: "/project/organization",
      label: "Organization",
      title: "Organization",
    },
  ],
  community: [
    { href: "/community", label: "The Community", title: "The Community" },
    {
      href: "/community/testimonials",
      label: "Testimonials",
      title: "Testimonials",
    },
    { href: "/community/faculty", label: "The Faculty", title: "The Faculty" },
    {
      href: "/community/organizers",
      label: "The Organizers",
      title: "The Organizers",
    },
    {
      href: "/community/audience",
      label: "The Audience",
      title: "The Audience",
    },
    { href: "/community/alumni", label: "Alumni", title: "Alumni" },
    {
      href: "/community/awards",
      label: "Prize winners",
      title: "Prize winners",
    },
    { href: "/community/join", label: "Join", title: "Join the community" },
    { href: "/community/photos", label: "Photos", title: "Photos" },
  ],
} as const;

// Generate archive years
export function getArchiveYears(): number[] {
  const years: number[] = [];
  for (let i = config.archiveToYear; i >= config.archiveFromYear; i--) {
    if (!config.badSessions.includes(i)) {
      years.push(i);
    }
  }
  return years;
}

// Generate photo years
export function getPhotoYears(): number[] {
  const years: number[] = [];
  for (let i = config.archiveToYear; i >= config.archiveFromYear; i--) {
    if (!config.badPhotos.includes(i)) {
      years.push(i);
    }
  }
  return years;
}
