import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import { STATUS_BADGE } from '../../data/query';
import type { StudentStatus } from '../../data/types';

/** Member status pill: ativo / inadimplente / inativo. */
@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="color" [dot]="true">{{ 'studentStatus.' + status | transloco }}</app-badge>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: StudentStatus;
  get color() {
    return STATUS_BADGE[this.status];
  }
}
