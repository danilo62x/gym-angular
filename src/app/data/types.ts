// Domain model for the Gym / Fitness template. Human-readable labels render via
// i18n keys (statuses, plan periods, weekdays, modalities); raw values (names,
// numbers, dates) live in the mock data and stores directly.

export type StudentStatus = 'ativo' | 'inadimplente' | 'inativo'

export type Goal = 'emagrecimento' | 'hipertrofia' | 'condicionamento' | 'saude' | 'forca'

export interface Student {
  id: number
  name: string
  email: string
  phone: string
  photo: string
  /** id of the plan this student is enrolled in */
  planId: number
  status: StudentStatus
  /** enrollment date (YYYY-MM-DD) */
  enrolledAt: string
  /** date of birth (YYYY-MM-DD) */
  birthDate: string
  /** monthly due day of the month (1-28) */
  dueDay: number
  /** check-ins in the last 30 days */
  frequency: number
  goal: Goal
  /** id of the assigned workout sheet, if any */
  workoutId: number | null
}

export type PlanPeriod = 'mensal' | 'trimestral' | 'anual'

export interface Plan {
  id: number
  name: string
  period: PlanPeriod
  /** price for the whole period */
  price: number
  /** equivalent monthly price (for comparison) */
  monthly: number
  /** modality ids included */
  modalities: string[]
  /** marketing feature i18n keys (plans.features.<key>) */
  features: string[]
  popular?: boolean
}

/** Modality ids are stable keys; labels resolve via i18n `modalities.<id>`. */
export type ModalityId =
  | 'musculacao'
  | 'crossfit'
  | 'spinning'
  | 'yoga'
  | 'pilates'
  | 'funcional'
  | 'jumpfit'
  | 'natacao'
  | 'boxe'
  | 'danca'

export interface Modality {
  id: ModalityId
  /** hex accent for grid blocks / pills */
  color: string
  icon: string
}

export interface Instructor {
  id: number
  name: string
  photo: string
  /** modality ids they teach */
  specialties: ModalityId[]
  /** i18n key under `instructors.bios.<bioKey>` */
  bioKey: string
  rating: number
}

export interface GymClass {
  id: number
  modality: ModalityId
  instructorId: number
  /** 0 = Sunday … 6 = Saturday */
  weekday: number
  /** start time HH:mm */
  start: string
  /** duration in minutes */
  duration: number
  capacity: number
  enrolled: number
  room: string
}

export interface Exercise {
  name: string
  sets: number
  /** reps as text so "12" or "30s" or "10-12" all work */
  reps: string
  /** rest in seconds */
  rest: number
}

export type WorkoutLevel = 'iniciante' | 'intermediario' | 'avancado'

export interface Workout {
  id: number
  name: string
  /** training focus i18n key under `workouts.focus.<focus>` */
  focus: Goal
  level: WorkoutLevel
  /** split label, e.g. "A" / "Push" */
  split: string
  exercises: Exercise[]
}

export interface CheckIn {
  id: number
  studentId: number
  /** ISO date/time of the check-in */
  at: string
}

export type PaymentStatus = 'pago' | 'pendente' | 'atrasado'

export interface Payment {
  id: number
  studentId: number
  planId: number
  /** competence month, YYYY-MM */
  competence: string
  amount: number
  status: PaymentStatus
  /** due date (YYYY-MM-DD) */
  dueDate: string
  /** payment date when paid (YYYY-MM-DD) */
  paidAt: string | null
}

// ---- Aggregated series shipped with the mock for charts ------------------

export interface FrequencyPoint {
  /** YYYY-MM-DD */
  date: string
  checkins: number
}

export interface PeriodSeries {
  categories: string[]
  newStudents: number[]
  revenue: number[]
}
