import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AvatarComponent } from '../ui/avatar.component';
import { planName } from '../../data/query';
import type { CheckIn, Plan, Student } from '../../data/types';

@Component({
  selector: 'app-checkin-row',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (student) {
      <li class="flex items-center gap-3 py-3" *transloco="let t">
        <app-avatar [src]="student.photo" [name]="student.name" size="sm" status="online" />
        <div class="flex-1 min-w-0">
          <p class="truncate text-sm font-medium text-heading">{{ student.name }}</p>
          <p class="truncate text-xs text-muted">{{ planName(plans, student.planId) }}</p>
        </div>
        <span class="shrink-0 text-xs text-muted">{{ t('checkin.at', { time: time }) }}</span>
      </li>
    }
  `,
})
export class CheckinRowComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) checkin!: CheckIn;
  @Input() student: Student | undefined;
  @Input({ required: true }) plans!: Plan[];

  protected planName = planName;

  get time() {
    return new Date(this.checkin.at).toLocaleTimeString(this.transloco.getActiveLang(), {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
