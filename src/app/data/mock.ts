import type {
  CheckIn,
  GymClass,
  Instructor,
  Modality,
  Payment,
  Plan,
  PeriodSeries,
  Student,
  Workout,
} from './types'

// Curated Unsplash sets por tema (IDs verificados). Fitness: academias/treinos.
// People: instrutores/alunos. Determinístico por seed.
const IMG: Record<string, string[]> = {
  fitness: ['1534438327276-14e5300c3a48', '1571019614242-c5c5dee9f50b', '1517836357463-d25dfeac3438', '1583454110551-21f2fa2afe61', '1605296867304-46d5465a13f1', '1526506118085-60ce8714f8c5', '1594737625785-a6cbdabd333c', '1574680096145-d05b474e2155', '1506629082955-511b1aa562c8', '1581009137042-c552e485697a', '1489944440615-453fc2b6a9a9', '1540497077202-7c8a3999166f'],
  people: ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
}
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function imgCategory(seed: string): string {
  const s = seed.toLowerCase()
  if (/instructor|student|person|team|member|author|testi|review|avatar|profile|staff|inst|tutor/.test(s)) return 'people'
  return 'fitness'
}
function unsplash(id: string, w: number, h: number): string {
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`
}
export function photoUrl(slug: string, i: number, w = 160, h = 160): string {
  const ids = IMG[imgCategory(slug)] ?? IMG.fitness
  return unsplash(ids[imgHash(`${slug}-${i}`) % ids.length], w, h)
}
const photo = (seed: string) => photoUrl(seed, 0, 160, 160)

/** Reference date used so the seed data lines up with "today" in the demo. */
export const TODAY = new Date()
const iso = (d: Date) => d.toISOString().slice(0, 10)
const daysAgo = (n: number) => {
  const d = new Date(TODAY)
  d.setDate(d.getDate() - n)
  return iso(d)
}
const monthsAgo = (n: number) => {
  const d = new Date(TODAY)
  d.setMonth(d.getMonth() - n)
  return iso(d)
}

// ---- Modalities ---------------------------------------------------------

export const MODALITIES: Modality[] = [
  { id: 'musculacao', color: '#465fff', icon: 'dumbbell' },
  { id: 'crossfit', color: '#f04438', icon: 'flame' },
  { id: 'spinning', color: '#f79009', icon: 'heart-pulse' },
  { id: 'yoga', color: '#12b76a', icon: 'heart-pulse' },
  { id: 'pilates', color: '#0ba5ec', icon: 'target' },
  { id: 'funcional', color: '#7592ff', icon: 'activity' },
  { id: 'jumpfit', color: '#dc6803', icon: 'flame' },
  { id: 'natacao', color: '#0086c9', icon: 'activity' },
  { id: 'boxe', color: '#b42318', icon: 'target' },
  { id: 'danca', color: '#9333ea', icon: 'heart-pulse' },
]

// ---- Plans --------------------------------------------------------------

export const PLANS: Plan[] = [
  {
    id: 1,
    name: 'Mensal Fit',
    period: 'mensal',
    price: 129,
    monthly: 129,
    modalities: ['musculacao', 'funcional'],
    features: ['gym', 'app', 'lockers'],
  },
  {
    id: 2,
    name: 'Trimestral Plus',
    period: 'trimestral',
    price: 327,
    monthly: 109,
    modalities: ['musculacao', 'funcional', 'spinning', 'crossfit'],
    features: ['gym', 'app', 'lockers', 'classes', 'assessment'],
    popular: true,
  },
  {
    id: 3,
    name: 'Anual Black',
    period: 'anual',
    price: 1068,
    monthly: 89,
    modalities: ['musculacao', 'funcional', 'spinning', 'crossfit', 'yoga', 'pilates', 'jumpfit', 'natacao', 'boxe', 'danca'],
    features: ['gym', 'app', 'lockers', 'classes', 'assessment', 'personal', 'nutrition'],
  },
  {
    id: 4,
    name: 'Aulas Coletivas',
    period: 'mensal',
    price: 99,
    monthly: 99,
    modalities: ['spinning', 'yoga', 'pilates', 'jumpfit', 'danca'],
    features: ['classes', 'app', 'lockers'],
  },
]

// ---- Instructors --------------------------------------------------------

export const INSTRUCTORS: Instructor[] = [
  { id: 1, name: 'Rafael Lima', photo: photo('inst1'), specialties: ['musculacao', 'funcional'], bioKey: 'rafael', rating: 4.9 },
  { id: 2, name: 'Camila Souza', photo: photo('inst2'), specialties: ['yoga', 'pilates'], bioKey: 'camila', rating: 4.8 },
  { id: 3, name: 'Bruno Carvalho', photo: photo('inst3'), specialties: ['crossfit', 'funcional'], bioKey: 'bruno', rating: 4.7 },
  { id: 4, name: 'Patrícia Gomes', photo: photo('inst4'), specialties: ['spinning', 'jumpfit'], bioKey: 'patricia', rating: 4.9 },
  { id: 5, name: 'Diego Martins', photo: photo('inst5'), specialties: ['boxe', 'funcional'], bioKey: 'diego', rating: 4.6 },
  { id: 6, name: 'Letícia Alves', photo: photo('inst6'), specialties: ['danca', 'jumpfit'], bioKey: 'leticia', rating: 4.8 },
]

// ---- Weekly classes (grade semanal) -------------------------------------
// weekday: 1=Mon … 6=Sat. Spread across the week and time slots.

export const CLASSES: GymClass[] = [
  { id: 1, modality: 'crossfit', instructorId: 3, weekday: 1, start: '06:00', duration: 60, capacity: 16, enrolled: 14, room: 'Box 1' },
  { id: 2, modality: 'spinning', instructorId: 4, weekday: 1, start: '07:00', duration: 45, capacity: 20, enrolled: 20, room: 'Sala Bike' },
  { id: 3, modality: 'yoga', instructorId: 2, weekday: 1, start: '18:00', duration: 60, capacity: 18, enrolled: 11, room: 'Studio 2' },
  { id: 4, modality: 'funcional', instructorId: 1, weekday: 2, start: '06:00', duration: 50, capacity: 22, enrolled: 17, room: 'Área Funcional' },
  { id: 5, modality: 'pilates', instructorId: 2, weekday: 2, start: '09:00', duration: 50, capacity: 12, enrolled: 9, room: 'Studio 2' },
  { id: 6, modality: 'boxe', instructorId: 5, weekday: 2, start: '19:00', duration: 60, capacity: 16, enrolled: 13, room: 'Ringue' },
  { id: 7, modality: 'jumpfit', instructorId: 4, weekday: 3, start: '07:00', duration: 45, capacity: 24, enrolled: 19, room: 'Studio 1' },
  { id: 8, modality: 'crossfit', instructorId: 3, weekday: 3, start: '18:00', duration: 60, capacity: 16, enrolled: 16, room: 'Box 1' },
  { id: 9, modality: 'danca', instructorId: 6, weekday: 4, start: '19:00', duration: 55, capacity: 24, enrolled: 21, room: 'Studio 1' },
  { id: 10, modality: 'spinning', instructorId: 4, weekday: 4, start: '06:00', duration: 45, capacity: 20, enrolled: 12, room: 'Sala Bike' },
  { id: 11, modality: 'funcional', instructorId: 1, weekday: 5, start: '18:00', duration: 50, capacity: 22, enrolled: 18, room: 'Área Funcional' },
  { id: 12, modality: 'yoga', instructorId: 2, weekday: 6, start: '09:00', duration: 60, capacity: 18, enrolled: 8, room: 'Studio 2' },
]

// ---- Workout sheets (fichas) --------------------------------------------

export const WORKOUTS: Workout[] = [
  {
    id: 1, name: 'Treino A — Peito e Tríceps', focus: 'hipertrofia', level: 'intermediario', split: 'A',
    exercises: [
      { name: 'Supino reto', sets: 4, reps: '10-12', rest: 90 },
      { name: 'Supino inclinado halteres', sets: 3, reps: '12', rest: 60 },
      { name: 'Crucifixo máquina', sets: 3, reps: '15', rest: 45 },
      { name: 'Tríceps corda', sets: 4, reps: '12-15', rest: 45 },
      { name: 'Tríceps francês', sets: 3, reps: '12', rest: 45 },
    ],
  },
  {
    id: 2, name: 'Treino B — Costas e Bíceps', focus: 'hipertrofia', level: 'intermediario', split: 'B',
    exercises: [
      { name: 'Puxada frente', sets: 4, reps: '10-12', rest: 90 },
      { name: 'Remada curvada', sets: 4, reps: '10', rest: 90 },
      { name: 'Remada unilateral', sets: 3, reps: '12', rest: 60 },
      { name: 'Rosca direta', sets: 4, reps: '12', rest: 45 },
      { name: 'Rosca martelo', sets: 3, reps: '12-15', rest: 45 },
    ],
  },
  {
    id: 3, name: 'Treino C — Pernas Completo', focus: 'hipertrofia', level: 'avancado', split: 'C',
    exercises: [
      { name: 'Agachamento livre', sets: 4, reps: '8-10', rest: 120 },
      { name: 'Leg press 45°', sets: 4, reps: '12', rest: 90 },
      { name: 'Cadeira extensora', sets: 3, reps: '15', rest: 45 },
      { name: 'Mesa flexora', sets: 3, reps: '12', rest: 60 },
      { name: 'Panturrilha em pé', sets: 4, reps: '20', rest: 30 },
    ],
  },
  {
    id: 4, name: 'Full Body Iniciante', focus: 'condicionamento', level: 'iniciante', split: 'Full',
    exercises: [
      { name: 'Agachamento livre', sets: 3, reps: '12', rest: 60 },
      { name: 'Supino máquina', sets: 3, reps: '12', rest: 60 },
      { name: 'Puxada frente', sets: 3, reps: '12', rest: 60 },
      { name: 'Desenvolvimento máquina', sets: 3, reps: '12', rest: 60 },
      { name: 'Prancha', sets: 3, reps: '30s', rest: 30 },
    ],
  },
  {
    id: 5, name: 'Emagrecimento HIIT', focus: 'emagrecimento', level: 'intermediario', split: 'HIIT',
    exercises: [
      { name: 'Burpees', sets: 4, reps: '15', rest: 30 },
      { name: 'Mountain climbers', sets: 4, reps: '40s', rest: 30 },
      { name: 'Kettlebell swing', sets: 4, reps: '20', rest: 40 },
      { name: 'Box jump', sets: 4, reps: '12', rest: 40 },
      { name: 'Corrida na esteira', sets: 1, reps: '15min', rest: 0 },
    ],
  },
  {
    id: 6, name: 'Força Powerlifting', focus: 'forca', level: 'avancado', split: 'Força',
    exercises: [
      { name: 'Agachamento', sets: 5, reps: '5', rest: 180 },
      { name: 'Supino reto', sets: 5, reps: '5', rest: 180 },
      { name: 'Levantamento terra', sets: 5, reps: '3', rest: 180 },
      { name: 'Barra fixa', sets: 4, reps: '6-8', rest: 120 },
    ],
  },
  {
    id: 7, name: 'Push (Empurrar)', focus: 'hipertrofia', level: 'intermediario', split: 'Push',
    exercises: [
      { name: 'Desenvolvimento militar', sets: 4, reps: '8-10', rest: 90 },
      { name: 'Supino inclinado', sets: 4, reps: '10', rest: 90 },
      { name: 'Elevação lateral', sets: 4, reps: '15', rest: 45 },
      { name: 'Tríceps testa', sets: 3, reps: '12', rest: 45 },
    ],
  },
  {
    id: 8, name: 'Pull (Puxar)', focus: 'hipertrofia', level: 'intermediario', split: 'Pull',
    exercises: [
      { name: 'Levantamento terra', sets: 4, reps: '6-8', rest: 120 },
      { name: 'Barra fixa', sets: 4, reps: '8-10', rest: 90 },
      { name: 'Remada cavalinho', sets: 3, reps: '12', rest: 60 },
      { name: 'Rosca scott', sets: 3, reps: '12', rest: 45 },
    ],
  },
  {
    id: 9, name: 'Condicionamento Funcional', focus: 'condicionamento', level: 'iniciante', split: 'Func',
    exercises: [
      { name: 'Agachamento com salto', sets: 3, reps: '15', rest: 45 },
      { name: 'Flexão de braço', sets: 3, reps: '12', rest: 45 },
      { name: 'Afundo alternado', sets: 3, reps: '20', rest: 45 },
      { name: 'Abdominal remador', sets: 3, reps: '20', rest: 30 },
    ],
  },
  {
    id: 10, name: 'Saúde & Mobilidade', focus: 'saude', level: 'iniciante', split: 'Mob',
    exercises: [
      { name: 'Caminhada inclinada', sets: 1, reps: '20min', rest: 0 },
      { name: 'Alongamento dinâmico', sets: 2, reps: '10', rest: 30 },
      { name: 'Glúteo na máquina', sets: 3, reps: '15', rest: 45 },
      { name: 'Prancha lateral', sets: 3, reps: '30s', rest: 30 },
    ],
  },
]

// ---- Students (~30) -----------------------------------------------------

const FIRST = ['Lucas', 'Mariana', 'Pedro', 'Juliana', 'Gabriel', 'Beatriz', 'Felipe', 'Carla', 'Rodrigo', 'Amanda', 'Thiago', 'Larissa', 'André', 'Fernanda', 'Marcelo', 'Vanessa', 'Gustavo', 'Priscila', 'Eduardo', 'Renata', 'Vinícius', 'Aline', 'Leonardo', 'Bianca', 'Ricardo', 'Tatiane', 'Daniel', 'Carolina', 'Henrique', 'Isabela']
const LAST = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Costa', 'Pereira', 'Almeida', 'Ferreira', 'Rodrigues', 'Gomes', 'Martins', 'Araújo', 'Ribeiro', 'Carvalho', 'Lima']

const GOALS = ['emagrecimento', 'hipertrofia', 'condicionamento', 'saude', 'forca'] as const
const STATUSES = ['ativo', 'ativo', 'ativo', 'ativo', 'ativo', 'ativo', 'inadimplente', 'inadimplente', 'inativo'] as const

export const STUDENTS: Student[] = Array.from({ length: 30 }, (_, i) => {
  const first = FIRST[i % FIRST.length]
  const last = LAST[(i * 3) % LAST.length]
  const name = `${first} ${last}`
  const planId = PLANS[(i * 7) % PLANS.length].id
  const status = STATUSES[i % STATUSES.length]
  const goal = GOALS[i % GOALS.length]
  const dueDay = ((i * 5) % 27) + 1
  const birthMonth = (i % 12) + 1
  const birthDay = ((i * 3) % 27) + 1
  const birthYear = 1980 + (i % 25)
  // Frequency: active students train more; inactive barely.
  const frequency = status === 'ativo' ? 8 + ((i * 3) % 18) : status === 'inadimplente' ? 2 + (i % 6) : i % 2
  const workoutId = status === 'inativo' ? null : WORKOUTS[(i * 2) % WORKOUTS.length].id
  return {
    id: i + 1,
    name,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@email.com`,
    phone: `(11) 9${String(40000000 + i * 137911).slice(0, 4)}-${String(1000 + i * 31).slice(0, 4)}`,
    photo: photo(`s${i + 1}`),
    planId,
    status,
    enrolledAt: monthsAgo((i % 18) + 1),
    birthDate: `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`,
    dueDay,
    frequency,
    goal,
    workoutId,
  }
})

// ---- Check-ins ----------------------------------------------------------
// A spread across the last 30 days plus a batch for today.

let checkSeq = 0
const activeStudents = STUDENTS.filter((s) => s.status !== 'inativo')

export const CHECKINS: CheckIn[] = (() => {
  const out: CheckIn[] = []
  // Historical: random-ish over the last 30 days
  for (let d = 30; d >= 1; d--) {
    const count = 12 + ((d * 7) % 18)
    for (let k = 0; k < count; k++) {
      const stu = activeStudents[(d * 3 + k) % activeStudents.length]
      const hour = 6 + ((d + k) % 16)
      const min = (k * 7) % 60
      const date = new Date(TODAY)
      date.setDate(date.getDate() - d)
      date.setHours(hour, min, 0, 0)
      out.push({ id: ++checkSeq, studentId: stu.id, at: date.toISOString() })
    }
  }
  // Today: 24 check-ins so the dashboard KPI reads well
  for (let k = 0; k < 24; k++) {
    const stu = activeStudents[(k * 5) % activeStudents.length]
    const hour = 6 + (k % 15)
    const min = (k * 11) % 60
    const date = new Date(TODAY)
    date.setHours(hour, min, 0, 0)
    out.push({ id: ++checkSeq, studentId: stu.id, at: date.toISOString() })
  }
  return out
})()

// ---- Payments (mensalidades) --------------------------------------------
// Last 6 competence months per student (paid history) + current month status.

let paySeq = 0
export const PAYMENTS: Payment[] = (() => {
  const out: Payment[] = []
  for (const stu of STUDENTS) {
    const plan = PLANS.find((p) => p.id === stu.planId)!
    for (let m = 5; m >= 0; m--) {
      const d = new Date(TODAY)
      d.setMonth(d.getMonth() - m)
      const competence = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const dueDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(stu.dueDay).padStart(2, '0')}`
      let status: Payment['status'] = 'pago'
      let paidAt: string | null = dueDate
      if (m === 0) {
        // current month reflects the student's status
        if (stu.status === 'inadimplente') {
          status = 'atrasado'
          paidAt = null
        } else if (stu.status === 'inativo') {
          status = 'pendente'
          paidAt = null
        } else {
          // some active students simply haven't paid yet this month
          const pending = stu.id % 4 === 0
          status = pending ? 'pendente' : 'pago'
          paidAt = pending ? null : dueDate
        }
      }
      out.push({
        id: ++paySeq,
        studentId: stu.id,
        planId: plan.id,
        competence,
        amount: plan.monthly,
        status,
        dueDate,
        paidAt,
      })
    }
  }
  return out
})()

// ---- Period series for charts (last 8 months) ---------------------------

export const PERIOD_SERIES: PeriodSeries = {
  categories: (() => {
    const months: string[] = []
    for (let m = 7; m >= 0; m--) {
      const d = new Date(TODAY)
      d.setMonth(d.getMonth() - m)
      months.push(d.toLocaleDateString('pt-BR', { month: 'short' }))
    }
    return months
  })(),
  newStudents: [9, 12, 8, 15, 11, 18, 14, 21],
  revenue: [18900, 21300, 19800, 24100, 22600, 27800, 25400, 30200],
}

export const DASHBOARD_NOTIFICATIONS = [
  { id: 1, key: 'payment', name: 'Lucas Silva', time: 'Há 6 min', read: false },
  { id: 2, key: 'newStudent', name: 'Isabela Lima', time: 'Há 38 min', read: false },
  { id: 3, key: 'classFull', name: 'CrossFit 18h', time: 'Há 1 hora', read: false },
]
