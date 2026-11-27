import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import { planName } from '../../data/query';
import type { Plan, Student } from '../../data/types';

@Component({
  selector: 'app-student-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      *transloco="let t"
      (click)="clicked.emit(student)"
      class="flex w-full items-center gap-4 rounded-2xl border border-themed p-4 text-left shadow-theme-sm transition surface-card hover:border-brand-300 hover:shadow-theme-md"
    >
      <app-avatar [src]="student.photo" [name]="student.name" size="lg" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <p class="truncate font-semibold text-heading">{{ student.name }}</p>
          <app-status-pill [status]="student.status" />
        </div>
        <p class="mt-0.5 truncate text-xs text-muted">{{ planName(plans, student.planId) }}</p>
        <div class="mt-2 flex items-center gap-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1">
            <app-icon name="flame" [size]="13" /> {{ t('students.checkinsLast30', { count: student.frequency }) }}
          </span>
          <span class="inline-flex items-center gap-1">
            <app-icon name="target" [size]="13" /> {{ t('goals.' + student.goal) }}
          </span>
        </div>
      </div>
    </button>
  `,
})
export class StudentCardComponent {
  @Input({ required: true }) student!: Student;
  @Input({ required: true }) plans!: Plan[];
  @Output() clicked = new EventEmitter<Student>();

  protected planName = planName;
}
