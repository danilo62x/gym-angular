import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { WorkoutCardComponent } from '../../components/gym/workout-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { Goal, Workout, WorkoutLevel } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

const GOALS: Goal[] = ['emagrecimento', 'hipertrofia', 'condicionamento', 'saude', 'forca'];
const LEVELS: WorkoutLevel[] = ['iniciante', 'intermediario', 'avancado'];

@Component({
  selector: 'app-workouts-page',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    WorkoutCardComponent,
    ModalComponent,
    FormFieldComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('workouts.title')" [subtitle]="t('workouts.subtitle')" [hasAction]="true">
        <button type="button" (click)="createOpen.set(true)" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('workouts.new') }}
        </button>
      </app-page-header>

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        @for (w of gym.workouts(); track w.id) {
          <app-workout-card [workout]="w" (view)="viewing.set($event)" (assign)="openAssign($event)" />
        }
      </div>

      <!-- Create sheet -->
      <app-modal [open]="createOpen()" (closed)="createOpen.set(false)" [title]="t('workouts.new')" size="lg">
        <form [formGroup]="form" (ngSubmit)="create()" class="space-y-4">
          <app-form-field [control]="ctrl('name')" name="name" [label]="t('workouts.form.name')" />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <app-form-field control-type="select" [control]="ctrl('focus')" name="focus" [label]="t('workouts.form.focus')">
              @for (g of goals; track g) { <option [value]="g">{{ t('goals.' + g) }}</option> }
            </app-form-field>
            <app-form-field control-type="select" [control]="ctrl('level')" name="level" [label]="t('workouts.form.level')">
              @for (l of levels; track l) { <option [value]="l">{{ t('workoutLevel.' + l) }}</option> }
            </app-form-field>
            <app-form-field [control]="ctrl('split')" name="split" [label]="t('workouts.form.split')" />
          </div>
          <div class="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" (click)="createOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('common.create') }}</button>
          </div>
        </form>
      </app-modal>

      <!-- View exercises -->
      <app-modal [open]="viewing() !== null" (closed)="viewing.set(null)" [title]="viewing()?.name" [subtitle]="t('workouts.exerciseList')">
        @if (viewing(); as v) {
          <ul class="divide-y divide-themed rounded-xl border border-themed">
            @for (ex of v.exercises; track ex.name) {
              <li class="flex items-center justify-between px-4 py-3 text-sm">
                <span class="text-body">{{ ex.name }}</span>
                <span class="flex items-center gap-3 text-xs text-muted">
                  <span>{{ ex.sets }} {{ t('workouts.sets') }}</span>
                  <span>{{ ex.reps }} {{ t('workouts.reps') }}</span>
                  <span class="hidden sm:inline">{{ t('workouts.rest', { sec: ex.rest }) }}</span>
                </span>
              </li>
            }
          </ul>
        }
      </app-modal>

      <!-- Assign -->
      <app-modal [open]="assigning() !== null" (closed)="assigning.set(null)" [title]="t('workouts.assignTo')" [subtitle]="assigning()?.name" [hasFooter]="true">
        <select [(ngModel)]="assignTo" class="focus-ring h-11 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body surface-card">
          @for (s of gym.students(); track s.id) { <option [ngValue]="s.id">{{ s.name }}</option> }
        </select>
        <ng-container modalFooter>
          <button type="button" (click)="assigning.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="confirmAssign()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('common.save') }}</button>
        </ng-container>
      </app-modal>
    </ng-container>
  `,
})
export class WorkoutsPageComponent {
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  readonly goals = GOALS;
  readonly levels = LEVELS;

  readonly createOpen = signal(false);
  readonly viewing = signal<Workout | null>(null);
  readonly assigning = signal<Workout | null>(null);
  assignTo = this.gym.students()[0]?.id ?? 1;

  form = this.fb.group({
    name: ['', Validators.required],
    focus: ['hipertrofia', Validators.required],
    level: ['intermediario', Validators.required],
    split: ['A', Validators.required],
  });

  constructor() {
    usePageTitle('workouts.title');
  }

  ctrl(name: string) {
    return this.form.get(name) as any;
  }

  create() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.gym.addWorkout({
      name: v.name!,
      focus: v.focus as Goal,
      level: v.level as WorkoutLevel,
      split: v.split!,
      exercises: [
        { name: 'Agachamento livre', sets: 4, reps: '10-12', rest: 90 },
        { name: 'Supino reto', sets: 4, reps: '10', rest: 90 },
        { name: 'Remada curvada', sets: 3, reps: '12', rest: 60 },
      ],
    });
    this.ui.notifySuccess(this.transloco.translate('workouts.added'));
    this.createOpen.set(false);
    this.form.reset({ name: '', focus: 'hipertrofia', level: 'intermediario', split: 'A' });
  }

  openAssign(w: Workout) {
    this.assigning.set(w);
    this.assignTo = this.gym.students()[0]?.id ?? 1;
  }

  confirmAssign() {
    const w = this.assigning();
    if (w) this.gym.assignWorkout(Number(this.assignTo), w.id);
    this.ui.notifySuccess(this.transloco.translate('workouts.assigned'));
    this.assigning.set(null);
  }
}
