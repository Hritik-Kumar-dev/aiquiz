export type Subject = "Physics" | "Biology" | "Computer Science"
export type Difficulty = "Foundation" | "Balanced" | "Challenge"

export type QuizConfig = {
  subject: Subject
  topic: string
  difficulty: Difficulty
  questionCount: number
}

export type QuizOption = { id: string; label: string }

export type QuizQuestion = {
  id: string
  concept: string
  prompt: string
  options: readonly QuizOption[]
  correctOptionId: string
  explanation: string
}

const physics: readonly QuizQuestion[] = [
  {
    id: "physics-velocity",
    concept: "Motion",
    prompt: "A cyclist travels 120 metres in 8 seconds at a constant speed. What is the cyclist’s velocity?",
    options: [
      { id: "a", label: "12 m/s" },
      { id: "b", label: "15 m/s" },
      { id: "c", label: "18 m/s" },
      { id: "d", label: "960 m/s" },
    ],
    correctOptionId: "b",
    explanation: "Velocity is displacement divided by time: 120 ÷ 8 = 15 m/s.",
  },
  {
    id: "physics-force",
    concept: "Forces",
    prompt: "Which change would double the acceleration of an object if its mass stays constant?",
    options: [
      { id: "a", label: "Halve the net force" },
      { id: "b", label: "Double the net force" },
      { id: "c", label: "Double the mass" },
      { id: "d", label: "Remove all forces" },
    ],
    correctOptionId: "b",
    explanation: "Newton’s second law is F = ma. With constant mass, acceleration changes in direct proportion to net force.",
  },
  {
    id: "physics-energy",
    concept: "Energy",
    prompt: "A ball is held still above the ground. Which store contains most of its energy?",
    options: [
      { id: "a", label: "Kinetic" },
      { id: "b", label: "Thermal" },
      { id: "c", label: "Gravitational potential" },
      { id: "d", label: "Elastic potential" },
    ],
    correctOptionId: "c",
    explanation: "Because the ball is elevated in a gravitational field, it has gravitational potential energy.",
  },
  {
    id: "physics-circuit",
    concept: "Electricity",
    prompt: "Two identical resistors are connected in series. What happens to the total resistance?",
    options: [
      { id: "a", label: "It halves" },
      { id: "b", label: "It stays the same" },
      { id: "c", label: "It doubles" },
      { id: "d", label: "It becomes zero" },
    ],
    correctOptionId: "c",
    explanation: "Resistances in series add together, so two identical resistors produce twice the resistance of one.",
  },
  {
    id: "physics-wave",
    concept: "Waves",
    prompt: "A wave has a frequency of 5 Hz. How many complete cycles pass a point in 4 seconds?",
    options: [
      { id: "a", label: "1.25 cycles" },
      { id: "b", label: "9 cycles" },
      { id: "c", label: "20 cycles" },
      { id: "d", label: "25 cycles" },
    ],
    correctOptionId: "c",
    explanation: "Frequency is cycles per second. In 4 seconds, 5 × 4 = 20 complete cycles pass the point.",
  },
]

const biology: readonly QuizQuestion[] = [
  {
    id: "biology-cell",
    concept: "Cells",
    prompt: "Which cell structure controls what enters and leaves the cell?",
    options: [
      { id: "a", label: "Nucleus" },
      { id: "b", label: "Cell membrane" },
      { id: "c", label: "Cytoplasm" },
      { id: "d", label: "Ribosome" },
    ],
    correctOptionId: "b",
    explanation: "The selectively permeable cell membrane regulates movement of substances into and out of the cell.",
  },
  {
    id: "biology-photosynthesis",
    concept: "Photosynthesis",
    prompt: "Which two raw materials are required for photosynthesis?",
    options: [
      { id: "a", label: "Glucose and oxygen" },
      { id: "b", label: "Water and oxygen" },
      { id: "c", label: "Carbon dioxide and water" },
      { id: "d", label: "Glucose and carbon dioxide" },
    ],
    correctOptionId: "c",
    explanation: "Plants use carbon dioxide and water to produce glucose and oxygen using light energy.",
  },
  {
    id: "biology-genetics",
    concept: "Genetics",
    prompt: "What name is given to different versions of the same gene?",
    options: [
      { id: "a", label: "Alleles" },
      { id: "b", label: "Chromatids" },
      { id: "c", label: "Proteins" },
      { id: "d", label: "Gametes" },
    ],
    correctOptionId: "a",
    explanation: "Alleles are alternative forms of a gene found at the same position on homologous chromosomes.",
  },
  {
    id: "biology-enzymes",
    concept: "Enzymes",
    prompt: "Why can a very high temperature stop an enzyme from working?",
    options: [
      { id: "a", label: "The substrate evaporates" },
      { id: "b", label: "The active site changes shape" },
      { id: "c", label: "The enzyme gains energy forever" },
      { id: "d", label: "The pH always becomes neutral" },
    ],
    correctOptionId: "b",
    explanation: "High temperatures can denature an enzyme, changing the active site so the substrate no longer fits.",
  },
  {
    id: "biology-ecosystem",
    concept: "Ecology",
    prompt: "In a food chain, approximately how much energy is commonly transferred to the next trophic level?",
    options: [
      { id: "a", label: "1%" },
      { id: "b", label: "10%" },
      { id: "c", label: "50%" },
      { id: "d", label: "100%" },
    ],
    correctOptionId: "b",
    explanation: "Only about 10% is typically passed on; most energy is lost through respiration, movement, and waste.",
  },
]

const computerScience: readonly QuizQuestion[] = [
  {
    id: "cs-binary",
    concept: "Data representation",
    prompt: "What is the decimal value of the binary number 1010?",
    options: [
      { id: "a", label: "8" },
      { id: "b", label: "10" },
      { id: "c", label: "12" },
      { id: "d", label: "14" },
    ],
    correctOptionId: "b",
    explanation: "1010₂ equals 8 + 0 + 2 + 0, which gives the decimal value 10.",
  },
  {
    id: "cs-algorithm",
    concept: "Algorithms",
    prompt: "Which search algorithm repeatedly divides a sorted list in half?",
    options: [
      { id: "a", label: "Linear search" },
      { id: "b", label: "Depth-first search" },
      { id: "c", label: "Binary search" },
      { id: "d", label: "Bubble sort" },
    ],
    correctOptionId: "c",
    explanation: "Binary search compares the middle value and eliminates half of a sorted list after each comparison.",
  },
  {
    id: "cs-variable",
    concept: "Programming",
    prompt: "What is the main purpose of a variable in a program?",
    options: [
      { id: "a", label: "To store a value that can be used or changed" },
      { id: "b", label: "To permanently delete code" },
      { id: "c", label: "To connect the computer to Wi-Fi" },
      { id: "d", label: "To draw every user interface" },
    ],
    correctOptionId: "a",
    explanation: "A variable gives a named storage location to a value so the program can read or update it.",
  },
  {
    id: "cs-network",
    concept: "Networks",
    prompt: "Which device forwards data packets between different networks?",
    options: [
      { id: "a", label: "Keyboard" },
      { id: "b", label: "Router" },
      { id: "c", label: "Monitor" },
      { id: "d", label: "Printer" },
    ],
    correctOptionId: "b",
    explanation: "A router reads packet addressing information and forwards packets between networks.",
  },
  {
    id: "cs-database",
    concept: "Databases",
    prompt: "What uniquely identifies each record in a relational database table?",
    options: [
      { id: "a", label: "A foreign key" },
      { id: "b", label: "A primary key" },
      { id: "c", label: "A query" },
      { id: "d", label: "A report" },
    ],
    correctOptionId: "b",
    explanation: "A primary key has a unique value for every record, allowing each row to be identified reliably.",
  },
]

const questionBank: Record<Subject, readonly QuizQuestion[]> = {
  Physics: physics,
  Biology: biology,
  "Computer Science": computerScience,
}

export const subjects: readonly Subject[] = ["Physics", "Biology", "Computer Science"]
export const difficulties: readonly Difficulty[] = ["Foundation", "Balanced", "Challenge"]

export function getQuestions(config: QuizConfig): readonly QuizQuestion[] {
  return questionBank[config.subject].slice(0, config.questionCount)
}

export function getScore(
  questions: readonly QuizQuestion[],
  answers: Readonly<Record<string, string>>,
): number {
  return questions.reduce(
    (score, question) => answers[question.id] === question.correctOptionId ? score + 1 : score,
    0,
  )
}
