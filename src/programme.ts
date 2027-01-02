export const curriculum = "https://uhs.edu.pk/curriculam.php";

export const firstYear = "https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-011.pdf";
export const finalYear = "https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-051.pdf";
export const dateSheets = "https://datesheets.uhs.edu.pk/category/mbbs";

export const clerkships = [
  { label: "Medicine", page: 122, block: "A" },
  { label: "Paediatrics", page: 163, block: "A" },
  { label: "Surgery", page: 19, block: "B" },
  { label: "Obstetrics & Gynaecology", page: 71, block: "B" },
];

function block(id: string, topics: string) {
  return { label: "Block " + id, topics };
}

// Short navigation cues for the UHS 2K23 framework, not a syllabus or resource list.
export const years = [
  {
    id: "first-professional", ordinal: "First", number: 1, summary: "Blocks I–III",
    groups: [
      block("I", "Foundations, blood and lymph"),
      block("II", "Muscles, bones and movement"),
      block("III", "Heart and lungs"),
    ],
  },
  {
    id: "second-professional", ordinal: "Second", number: 2, summary: "Blocks IV–VI",
    groups: [
      block("IV", "Digestion, nutrition and kidneys"),
      block("V", "Hormones, reproduction, head and neck, special senses"),
      block("VI", "Neurosciences and inflammation"),
    ],
  },
  {
    id: "third-professional", ordinal: "Third", number: 3, summary: "Blocks VII–IX",
    groups: [
      block("VII", "Foundations, pharmacology, blood, immunity, transplantation, forensic medicine and neoplasia"),
      block("VIII", "Infections, movement and forensic medicine"),
      block("IX", "Heart, lungs, community health and forensic medicine"),
    ],
  },
  {
    id: "fourth-professional", ordinal: "Fourth", number: 4, summary: "Blocks X–XII",
    groups: [
      block("X", "Community health, digestion, nutrition, eye and ENT"),
      block("XI", "Neurosciences, psychiatry, behaviour, kidneys, eye and ENT"),
      block("XII", "Hormones, reproduction, dermatology, eye and ENT"),
    ],
  },
  {
    id: "final-professional", ordinal: "Final", number: 5, summary: "Clerkships",
    groups: clerkships.map(({ label, block }) => ({ label, topics: "Block " + block })),
  },
];
export const thirdYear = "https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-031.pdf";
export const fourthYear = "https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-041.pdf";
