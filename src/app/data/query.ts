import type {
  CheckIn,
  GymClass,
  Modality,
  ModalityId,
  Payment,
  Plan,
  Student,
  StudentStatus,
} from './types'

/** YYYY-MM-DD key for a date (local). */
export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function isToday(iso: string): boolean {
  return new Date(iso).toDateString() === new Date().toDateString()
}

// ---- Students -----------------------------------------------------------

export interface StudentFilters {
  query?: string
  status?: string
  planId?: string
}

export function searchStudents(list: Student[], query: string): Student[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q))
}

export function filterStudents(list: Student[], f: StudentFilters): Student[] {
  let out = list
  if (f.query) out = searchStudents(out, f.query)
  if (f.status) out = out.filter((s) => s.status === f.status)
  if (f.planId) out = out.filter((s) => String(s.planId) === f.planId)
  return out
}

export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}

export function planById(plans: Plan[], id: number): Plan | undefined {
  return plans.find((p) => p.id === id)
}

export function planName(plans: Plan[], id: number): string {
  return plans.find((p) => p.id === id)?.name ?? '—'
}

// ---- Classes (weekly grid) ----------------------------------------------

/** Map of weekday (0-6) -> classes, each sorted by start time. */
export function classesByWeekday(list: GymClass[]): Record<number, GymClass[]> {
  const out: Record<number, GymClass[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
  for (const c of list) (out[c.weekday] ??= []).push(c)
  for (const k of Object.keys(out)) out[+k].sort((a, b) => a.start.localeCompare(b.start))
  return out
}

/** Distinct sorted start times present in the schedule (rows of the grid). */
export function classTimeSlots(list: GymClass[]): string[] {
  return Array.from(new Set(list.map((c) => c.start))).sort((a, b) => a.localeCompare(b))
}

export function classOccupancy(c: GymClass): number {
  return Math.round((c.enrolled / c.capacity) * 100)
}

export function modalityById(mods: Modality[], id: ModalityId): Modality | undefined {
  return mods.find((m) => m.id === id)
}

// ---- Check-ins ----------------------------------------------------------

/** Today's check-ins, most recent first. */
export function todayCheckins(list: CheckIn[]): CheckIn[] {
  return list.filter((c) => isToday(c.at)).sort((a, b) => +new Date(b.at) - +new Date(a.at))
}

/** Check-in count series for the last `days` days (area chart). */
export function frequencySeries(list: CheckIn[], days = 14): { categories: string[]; data: number[] } {
  const buckets: Record<string, number> = {}
  const order: string[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = ymd(d)
    buckets[key] = 0
    order.push(key)
  }
  for (const c of list) {
    const key = ymd(new Date(c.at))
    if (key in buckets) buckets[key]++
  }
  return {
    categories: order.map((k) => {
      const [, m, day] = k.split('-')
      return `${day}/${m}`
    }),
    data: order.map((k) => buckets[k]),
  }
}

/** Average check-ins by weekday (0=Sun…6=Sat) over the provided history. */
export function frequencyByWeekday(list: CheckIn[]): { weekday: number; total: number }[] {
  const totals = [0, 0, 0, 0, 0, 0, 0]
  for (const c of list) totals[new Date(c.at).getDay()]++
  return totals.map((total, weekday) => ({ weekday, total }))
}

// ---- Modalities popularity ----------------------------------------------

/** Popularity of modalities by total enrolled across weekly classes. */
export function popularModalities(classes: GymClass[]): { modality: ModalityId; enrolled: number }[] {
  const map = new Map<ModalityId, number>()
  for (const c of classes) map.set(c.modality, (map.get(c.modality) ?? 0) + c.enrolled)
  return Array.from(map.entries())
    .map(([modality, enrolled]) => ({ modality, enrolled }))
    .sort((a, b) => b.enrolled - a.enrolled)
}

// ---- Payments / financials ----------------------------------------------

/** Current competence key, YYYY-MM. */
export function currentCompetence(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function paymentsForCompetence(list: Payment[], competence: string): Payment[] {
  return list.filter((p) => p.competence === competence)
}

export function revenueThisMonth(list: Payment[]): number {
  return paymentsForCompetence(list, currentCompetence())
    .filter((p) => p.status === 'pago')
    .reduce((sum, p) => sum + p.amount, 0)
}

export function overdueAmount(list: Payment[]): number {
  return list.filter((p) => p.status === 'atrasado').reduce((sum, p) => sum + p.amount, 0)
}

export function paymentsForStudent(list: Payment[], studentId: number): Payment[] {
  return list
    .filter((p) => p.studentId === studentId)
    .sort((a, b) => b.competence.localeCompare(a.competence))
}

// ---- Due soon & birthdays -----------------------------------------------

/** Students whose monthly due date falls within the next `days` days. */
export function dueSoon(students: Student[], days = 7): { student: Student; due: Date }[] {
  const now = new Date()
  const out: { student: Student; due: Date }[] = []
  for (const s of students) {
    if (s.status === 'inativo') continue
    const due = new Date(now.getFullYear(), now.getMonth(), s.dueDay)
    if (due < now) due.setMonth(due.getMonth() + 1)
    const diff = (due.getTime() - now.getTime()) / 86400000
    if (diff <= days) out.push({ student: s, due })
  }
  return out.sort((a, b) => +a.due - +b.due)
}

/** Students with a birthday within the next `days` days. */
export function birthdaysSoon(students: Student[], days = 30): { student: Student; date: Date }[] {
  const now = new Date()
  const out: { student: Student; date: Date }[] = []
  for (const s of students) {
    const [, m, d] = s.birthDate.split('-').map(Number)
    let date = new Date(now.getFullYear(), m - 1, d)
    if (date < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      date = new Date(now.getFullYear() + 1, m - 1, d)
    }
    const diff = (date.getTime() - now.getTime()) / 86400000
    if (diff <= days) out.push({ student: s, date })
  }
  return out.sort((a, b) => +a.date - +b.date)
}

// ---- Dashboard metrics --------------------------------------------------

export interface GymMetrics {
  activeStudents: number
  checkinsToday: number
  revenue: number
  /** retention % = active / (active + inactive recently) */
  retention: number
  overdueStudents: number
}

export function computeMetrics(students: Student[], checkins: CheckIn[], payments: Payment[]): GymMetrics {
  const active = students.filter((s) => s.status === 'ativo').length
  const inactive = students.filter((s) => s.status === 'inativo').length
  const total = students.length || 1
  return {
    activeStudents: active,
    checkinsToday: todayCheckins(checkins).length,
    revenue: revenueThisMonth(payments),
    retention: Math.round(((total - inactive) / total) * 100),
    overdueStudents: students.filter((s) => s.status === 'inadimplente').length,
  }
}

export const STATUS_BADGE: Record<StudentStatus, 'success' | 'warning' | 'gray'> = {
  ativo: 'success',
  inadimplente: 'warning',
  inativo: 'gray',
}
