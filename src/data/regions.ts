export type RegionSeed = {
  name: string;
  slug: string;
  shortName: string;
  tagline: string;
  areas: string[];
};

export const regions: RegionSeed[] = [
  {
    name: "Lombok Tengah",
    slug: "lombok-tengah",
    shortName: "Tengah",
    tagline: "South coast state of mind.",
    areas: ["Mandalika", "Kuta", "Selong Belanak", "Praya"],
  },
  {
    name: "Lombok Timur",
    slug: "lombok-timur",
    shortName: "Timur",
    tagline: "Highlands, village & east coast.",
    areas: ["Sembalun", "Tetebatu", "Jerowaru", "Ekas"],
  },
  {
    name: "Lombok Utara",
    slug: "lombok-utara",
    shortName: "Utara",
    tagline: "Island days & mountain mornings.",
    areas: ["Senaru", "Bayan", "Tanjung", "Gili"],
  },
  {
    name: "Lombok Barat",
    slug: "lombok-barat",
    shortName: "Barat",
    tagline: "Sunset lives here.",
    areas: ["Senggigi", "Sekotong", "Narmada"],
  },
  {
    name: "Mataram",
    slug: "mataram",
    shortName: "Mataram",
    tagline: "Food, heritage & city life.",
    areas: ["Mataram", "Ampenan", "Cakranegara"],
  },
];
