import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { ModalComponent } from '../ui/modal.component';
import { FormFieldComponent } from '../ui/form-field.component';
import type { Goal, Student, StudentStatus } from '../../data/types';

const GOALS: Goal[] = ['emagrecimento', 'hipertrofia', 'condicionamento', 'saude', 'forca'];
const STATUSES: StudentStatus[] = ['ativo', 'inadimplente', 'inativo'];

@Component({
  selector: 'app-student-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, ModalComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [open]="open" (closed)="onClose()" [title]="title()" size="lg" *transloco="let t">
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <app-form-field [control]="ctrl('name')" name="name" [label]="t('students.form.name')" />
          <app-form-field [control]="ctrl('email')" name="email" type="email" [label]="t('students.form.email')" />
          <app-form-field [control]="ctrl('phone')" name="phone" [label]="t('students.form.phone')" />
          <app-form-field [control]="ctrl('birthDate')" name="birthDate" type="date" [label]="t('students.form.birthDate')" />
          <app-form-field control-type="select" [control]="ctrl('planId')" name="planId" [label]="t('students.form.plan')">
            @for (p of gym.plans(); track p.id) {
              <option [value]="p.id">{{ p.name }}</option>
            }
          </app-form-field>
          <app-form-field control-type="select" [control]="ctrl('status')" name="status" [label]="t('students.form.status')">
            @for (s of statuses; track s) {
              <option [value]="s">{{ t('studentStatus.' + s) }}</option>
            }
          </app-form-field>
          <app-form-field control-type="select" [control]="ctrl('goal')" name="goal" [label]="t('students.form.goal')">
            @for (g of goals; track g) {
              <option [value]="g">{{ t('goals.' + g) }}</option>
            }
          </app-form-field>
          <app-form-field [control]="ctrl('dueDay')" name="dueDay" type="number" [min]="1" [label]="t('students.form.dueDay')" />
        </div>

        <div class="flex justify-end gap-2 border-t border-themed pt-4">
          <button
            type="button"
            (click)="onClose()"
            class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class StudentModalComponent {
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  @Input() open = false;
  @Input() set student(v: Student | null) {
    this._student.set(v);
    this.reset(v);
  }
  private _student = signal<Student | null>(null);
  @Output() closed = new EventEmitter<void>();

  readonly goals = GOALS;
  readonly statuses = STATUSES;
  private lang = signal(this.transloco.getActiveLang());

  readonly title = computed(() => {
    this.lang();
    return this._student()
      ? this.transloco.translate('students.editTitle')
      : this.transloco.translate('students.newTitle');
  });

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    planId: [this.gym.plans()[0]?.id ?? 1, Validators.required],
    status: ['ativo', Validators.required],
    goal: ['hipertrofia', Validators.required],
    dueDay: [5, [Validators.required, Validators.min(1), Validators.max(28)]],
    birthDate: ['2000-01-01', Validators.required],
  });

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  private reset(s: Student | null) {
    this.form.reset({
      name: s?.name ?? '',
      email: s?.email ?? '',
      phone: s?.phone ?? '',
      planId: s?.planId ?? this.gym.plans()[0]?.id ?? 1,
      status: s?.status ?? 'ativo',
      goal: s?.goal ?? 'hipertrofia',
      dueDay: s?.dueDay ?? 5,
      birthDate: s?.birthDate ?? '2000-01-01',
    });
  }

  ctrl(name: string) {
    return this.form.get(name) as any;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = { ...v, planId: Number(v.planId), dueDay: Number(v.dueDay) };
    const editing = this._student();
    if (editing) {
      this.gym.updateStudent(editing.id, payload as Partial<Student>);
      this.ui.notifySuccess(this.transloco.translate('students.updated'));
    } else {
      this.gym.addStudent({
        ...payload,
        enrolledAt: new Date().toISOString().slice(0, 10),
      } as Omit<Student, 'id' | 'photo' | 'frequency' | 'workoutId'>);
      this.ui.notifySuccess(this.transloco.translate('students.added'));
    }
    this.onClose();
  }

  onClose() {
    this.closed.emit();
  }
}
