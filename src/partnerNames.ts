/** Pool of English full names; 22 shown in random order on each page load. */
const PARTNER_NAME_POOL = [
  "James Wilson",
  "Emma Anderson",
  "Oliver Brown",
  "Sophia Davis",
  "Liam Miller",
  "Ava Garcia",
  "Noah Martinez",
  "Mia Rodriguez",
  "Ethan Lee",
  "Isabella Walker",
  "Lucas Hall",
  "Charlotte Young",
  "Mason King",
  "Amelia Wright",
  "Logan Scott",
  "Harper Green",
  "Aiden Baker",
  "Evelyn Adams",
  "Jackson Nelson",
  "Abigail Carter",
  "Henry Mitchell",
  "Ella Perez",
  "Sebastian Roberts",
  "Scarlett Turner",
  "Jack Phillips",
  "Victoria Campbell",
  "Owen Parker",
  "Grace Evans",
  "Wyatt Edwards",
  "Chloe Collins",
  "Daniel Stewart",
  "Luna Sanchez",
  "Matthew Morris",
  "Nora Rogers",
  "Ryan Reed",
];

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function getRandomPartnerNames(count: number): string[] {
  return shuffle(PARTNER_NAME_POOL).slice(0, count);
}
