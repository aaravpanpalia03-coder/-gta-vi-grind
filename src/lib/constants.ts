export const GTA_RELEASE_DATE = new Date("2026-11-18T00:00:00");
export const GTA_ULTIMATE_PRICE = 7499;

export const MOTIVATIONAL_MESSAGES = [
  "Every rupee gets you closer to Vice City! 🌴",
  "Stack that cash like a Leonida kingpin! 💰",
  "Your savings are looking WASTED... in a good way! 🎮",
  "Keep grinding — the streets of Leonida await! 🏙️",
  "You're on a 5-star savings streak! ⭐",
  "GTA VI won't buy itself. Keep stacking! 💪",
  "Mission: Save Money — Status: In Progress 🎯",
  "Every deposit brings you closer to launch day! 🚀",
  "The heist is simple: save daily, play Day One! 🏦",
  "Your bank account is leveling up! 📈",
  "Vice City dreams, savings reality! 🌆",
  "Your savings just hit 6 stars! ⭐⭐⭐⭐⭐⭐",
  "Lucia would be proud of your hustle! 🔥",
  "From penny pincher to Vice City player! 🎰",
  "The grind never stops. Neither should your savings! 💵",
];

export const MOTIVATIONAL_QUOTES = [
  { quote: "Money isn't everything, but it sure keeps you in touch with your children.", author: "J. Paul Getty" },
  { quote: "The art is not in making money, but in keeping it.", author: "Proverb" },
  { quote: "A penny saved is a penny earned.", author: "Benjamin Franklin" },
  { quote: "Do not save what is left after spending, but spend what is left after saving.", author: "Warren Buffett" },
  { quote: "It's not about how much money you make, but how much money you keep.", author: "Robert Kiyosaki" },
  { quote: "The habit of saving is itself an education.", author: "T.T. Munger" },
  { quote: "Small daily improvements are the key to staggering long-term results.", author: "Robin Sharma" },
  { quote: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { quote: "Every big accomplishment is a series of little accomplishments.", author: "David Joseph Schwartz" },
  { quote: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { quote: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { quote: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { quote: "Don't wait to buy real estate. Buy real estate and wait.", author: "Will Rogers" },
  { quote: "Hustle in silence and let your Grand Theft Auto collection do the talking.", author: "The Grind" },
];

export function getRandomMotivation(): string {
  return MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
}

export function getRandomQuote() {
  return MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
}

/**
 * Format a number as INR with Indian comma grouping.
 * Always rounds to whole rupees.
 */
export function fmtINR(amount: number): string {
  const rounded = Math.round(amount);
  const negative = rounded < 0;
  const s = String(Math.abs(rounded));
  if (s.length <= 3) return (negative ? "-" : "") + "₹" + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const formattedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return (negative ? "-" : "") + "₹" + formattedRest + "," + last3;
}

/** Calendar days from today to release (inclusive of today as day 1) */
export function getDaysRemaining(): number {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const releaseStart = new Date(GTA_RELEASE_DATE.getFullYear(), GTA_RELEASE_DATE.getMonth(), GTA_RELEASE_DATE.getDate());
  return Math.max(0, Math.round((releaseStart.getTime() - todayStart.getTime()) / 864e5));
}
