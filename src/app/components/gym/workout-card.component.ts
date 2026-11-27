import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';
import type { Workout, WorkoutLevel } from '../../data/types';

const LEVEL_COLOR: Record<WorkoutLevel, 'success' | 'warning' | 'error'> = {
  iniciante: 'success',
  intermediario: 'warning',
  avancado: 'error',
};

@Component({
  selector: 'app-workout-card',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col rounded-2xl border border-themed p-5 shadow-theme-sm surface-card" *transloco="let t">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="dumbbell" [size]="22" />
          </span>
          <div>
            <h3 class="font-semibold text-heading">{{ workout.name }}</h3>
            <p class="text-xs text-muted">{{ t('goals.' + workout.focus) }}</p>
          </div>
        </div>
        <app-badge [color]="levelColor">{{ t('workoutLevel.' + workout.level) }}</app-badge>
      </div>

      <div class="mt-4 flex items-center gap-4 text-xs text-muted">
        <span class="inline-flex items-center gap-1.5">
          <app-icon name="list" [size]="14" /> {{ workout.exercises.length }} {{ t('workouts.exercises') }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <app-icon name="layers" [size]="14" /> {{ workout.split }}
        </span>
      </div>

      <ul class="mt-4 flex-1 space-y-1.5 text-sm">
        @for (ex of workout.exercises.slice(0, 3); track ex.name) {
          <li class="flex items-center justify-between text-body">
            <span class="truncate">{{ ex.name }}</span>
            <span class="shrink-0 text-xs text-muted">{{ ex.sets }}×{{ ex.reps }}</span>
          </li>
        }
        @if (workout.exercises.length > 3) {
          <li class="text-xs text-muted">+{{ workout.exercises.length - 3 }} {{ t('workouts.exercises') }}</li>
        }
      </ul>

      <div class="mt-5 flex gap-2">
        <button
          type="button"
          (click)="view.emit(workout)"
          class="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <app-icon name="eye" [size]="15" /> {{ t('workouts.viewExercises') }}
        </button>
        <button
          type="button"
          (click)="assign.emit(workout)"
          class="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="user" [size]="15" /> {{ t('workouts.assignTo') }}
        </button>
      </div>
    </div>
  `,
})
export class WorkoutCardComponent {
  @Input({ required: true }) workout!: Workout;
  @Output() view = new EventEmitter<Workout>();
  @Output() assign = new EventEmitter<Workout>();

  get levelColor() {
    return LEVEL_COLOR[this.workout.level];
  }
}
