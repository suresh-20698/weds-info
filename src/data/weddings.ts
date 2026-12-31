export type WeddingTheme = "starlit" | "lagoon";

export interface CeremonyEvent {
  id: string;
  label: string;
  dateLabel: string;
  timeLabel: string;
  startIso: string;
  endIso: string;
}

export interface WeddingData {
  slug: string;
  title: string;
  groom: string;
  bride: string;
  occasion: string;
  dateSummary: string;
  quote: string;
  blessing: string;
  theme: WeddingTheme;
  venue: {
    name: string;
    mapUrl: string;
  };
  events: CeremonyEvent[];
}

const SHARED_BLESSING =
  "With joyful hearts, we warmly welcome you — your love, presence, and blessings mean the world to us.";

const SHARED_VENUE = {
  name: "Siva Chidambaram Pillai Mandapam, Thanjavur",
  mapUrl: "https://maps.app.goo.gl/vAHAiQAVsVutTS5u5",
};

export const weddings: WeddingData[] = [
  {
    slug: "parkavi-manimaran",
    title: "Parkavi & Manimaran — Engagement & Wedding · Jan 31 – Feb 1, 2027",
    groom: "Manimaran",
    bride: "Parkavi",
    occasion: "Engagement & Wedding Ceremony",
    dateSummary: "Jan 31 – Feb 1, 2027",
    quote:
      "Together with our families, we joyfully invite you to share in our happiness as we begin our forever.",
    blessing: SHARED_BLESSING,
    theme: "starlit",
    venue: SHARED_VENUE,
    events: [
      {
        id: "engagement",
        label: "Engagement",
        dateLabel: "Sunday, Jan 31, 2027",
        timeLabel: "7:00 PM onwards",
        startIso: "2027-01-31T19:00:00+05:30",
        endIso: "2027-01-31T22:00:00+05:30",
      },
      {
        id: "wedding",
        label: "Wedding Ceremony",
        dateLabel: "Monday, Feb 1, 2027",
        timeLabel: "6:30 AM – 7:30 AM",
        startIso: "2027-02-01T06:30:00+05:30",
        endIso: "2027-02-01T07:30:00+05:30",
      },
    ],
  },
  {
    slug: "aishwarya-rajesh",
    title: "Aishwarya & Rajesh — Reception & Wedding · Feb 11 – Feb 12, 2027",
    groom: "Rajesh",
    bride: "Aishwarya",
    occasion: "Reception & Wedding Ceremony",
    dateSummary: "Feb 11 – Feb 12, 2027",
    quote:
      "Two hearts, one journey — come celebrate with us, share your laughter, and bless our new beginning.",
    blessing: SHARED_BLESSING,
    theme: "lagoon",
    venue: SHARED_VENUE,
    events: [
      {
        id: "reception",
        label: "Reception",
        dateLabel: "Thursday, Feb 11, 2027",
        timeLabel: "7:00 PM onwards",
        startIso: "2027-02-11T19:00:00+05:30",
        endIso: "2027-02-11T22:00:00+05:30",
      },
      {
        id: "wedding",
        label: "Wedding Ceremony",
        dateLabel: "Friday, Feb 12, 2027",
        timeLabel: "9:00 AM – 10:30 AM",
        startIso: "2027-02-12T09:00:00+05:30",
        endIso: "2027-02-12T10:30:00+05:30",
      },
    ],
  },
];
