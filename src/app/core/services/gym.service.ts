import { Injectable, effect, signal } from '@angular/core';
import {
  CHECKINS,
  CLASSES,
  INSTRUCTORS,
  MODALITIES,
  PAYMENTS,
  PLANS,
  STUDENTS,
  WORKOUTS,
  photoUrl,
} from '../../data/mock';
import type {
  CheckIn,
  GymClass,
  Instructor,
  Modality,
  Payment,
  Plan,
  Student,
  Workout,
} from '../../data/types';

const photo = (seed: string) => photoUrl(seed, 0, 160, 160);

export interface StudentFilterState {
  query: string;
  status: string;
  planId: string;
}

const STORAGE_KEY = 'gy-gym';

interface Persisted {
  students: Student[];
  plans: Plan[];
  classes: GymClass[];
  workouts: Workout[];
  checkins: CheckIn[];
  payments: Payment[];
  studentFilters: StudentFilterState;
}

let seq = 1000;
const nextId = () => ++seq;

@Injectable({ providedIn: 'root' })
export class GymService {
  readonly students = signal<Student[]>(STUDENTS);
  readonly plans = signal<Plan[]>(PLANS);
  readonly classes = signal<GymClass[]>(CLASSES);
  // Mock-derived, code-side only (not persisted).
  readonly instructors = signal<Instructor[]>(INSTRUCTORS);
  readonly modalities = signal<Modality[]>(MODALITIES);
  readonly workouts = signal<Workout[]>(WORKOUTS);
  readonly checkins = signal<CheckIn[]>(CHECKINS);
  readonly payments = signal<Payment[]>(PAYMENTS);

  /** persisted student list filters */
  readonly studentFilters = signal<StudentFilterState>({ query: '', status: '', planId: '' });

  constructor() {
    this.hydrate();
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            students: this.students(),
            plans: this.plans(),
            classes: this.classes(),
            workouts: this.workouts(),
            checkins: this.checkins(),
            payments: this.payments(),
            studentFilters: this.studentFilters(),
          })
        );
      } catch {}
    });
  }

  private hydrate() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      if (s.students) this.students.set(s.students);
      if (s.plans) this.plans.set(s.plans);
      if (s.classes) this.classes.set(s.classes);
      if (s.workouts) this.workouts.set(s.workouts);
      if (s.checkins) this.checkins.set(s.checkins);
      if (s.payments) this.payments.set(s.payments);
      if (s.studentFilters) this.studentFilters.set(s.studentFilters);
    } catch {}
  }

  // Students
  addStudent(s: Omit<Student, 'id' | 'photo' | 'frequency' | 'workoutId'>): Student {
    const id = nextId();
    const student: Student = { ...s, id, photo: photo(`s${id}`), frequency: 0, workoutId: null };
    this.students.update((arr) => [student, ...arr]);
    return student;
  }

  updateStudent(id: number, patch: Partial<Student>) {
    this.students.update((arr) => arr.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  removeStudent(id: number) {
    this.students.update((arr) => arr.filter((s) => s.id !== id));
  }

  setStudentFilters(patch: Partial<StudentFilterState>) {
    this.studentFilters.update((f) => ({ ...f, ...patch }));
  }

  // Plans / enrollment
  enroll(studentId: number, planId: number) {
    this.students.update((arr) =>
      arr.map((s) =>
        s.id === studentId ? { ...s, planId, status: s.status === 'inativo' ? 'ativo' : s.status } : s
      )
    );
  }

  addPlan(p: Omit<Plan, 'id'>): Plan {
    const id = nextId();
    const plan: Plan = { ...p, id };
    this.plans.update((arr) => [...arr, plan]);
    return plan;
  }

  updatePlan(id: number, patch: Partial<Plan>) {
    this.plans.update((arr) => arr.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  // Classes
  addClass(c: Omit<GymClass, 'id' | 'enrolled'>): GymClass {
    const id = nextId();
    const gymClass: GymClass = { ...c, id, enrolled: 0 };
    this.classes.update((arr) => [...arr, gymClass]);
    return gymClass;
  }

  bookClass(classId: number): boolean {
    const cls = this.classes().find((c) => c.id === classId);
    if (!cls || cls.enrolled >= cls.capacity) return false;
    this.classes.update((arr) =>
      arr.map((c) => (c.id === classId ? { ...c, enrolled: c.enrolled + 1 } : c))
    );
    return true;
  }

  cancelClass(classId: number) {
    this.classes.update((arr) =>
      arr.map((c) => (c.id === classId ? { ...c, enrolled: Math.max(0, c.enrolled - 1) } : c))
    );
  }

  // Workouts
  addWorkout(w: Omit<Workout, 'id'>): Workout {
    const id = nextId();
    const workout: Workout = { ...w, id };
    this.workouts.update((arr) => [workout, ...arr]);
    return workout;
  }

  updateWorkout(id: number, patch: Partial<Workout>) {
    this.workouts.update((arr) => arr.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  assignWorkout(studentId: number, workoutId: number | null) {
    this.students.update((arr) => arr.map((s) => (s.id === studentId ? { ...s, workoutId } : s)));
  }

  // Check-in
  checkIn(studentId: number): CheckIn {
    const check: CheckIn = { id: nextId(), studentId, at: new Date().toISOString() };
    this.checkins.update((arr) => [check, ...arr]);
    this.students.update((arr) =>
      arr.map((s) => (s.id === studentId ? { ...s, frequency: s.frequency + 1 } : s))
    );
    return check;
  }

  // Payments
  registerPayment(paymentId: number) {
    const today = new Date().toISOString().slice(0, 10);
    const pay = this.payments().find((p) => p.id === paymentId);
    this.payments.update((arr) =>
      arr.map((p) => (p.id === paymentId ? { ...p, status: 'pago', paidAt: today } : p))
    );
    // Clearing an overdue payment reactivates a defaulting student.
    if (pay) {
      this.students.update((arr) =>
        arr.map((s) =>
          s.id === pay.studentId && s.status === 'inadimplente' ? { ...s, status: 'ativo' } : s
        )
      );
    }
  }

  reset() {
    this.students.set(STUDENTS);
    this.plans.set(PLANS);
    this.classes.set(CLASSES);
    this.instructors.set(INSTRUCTORS);
    this.modalities.set(MODALITIES);
    this.workouts.set(WORKOUTS);
    this.checkins.set(CHECKINS);
    this.payments.set(PAYMENTS);
    this.studentFilters.set({ query: '', status: '', planId: '' });
  }
}
