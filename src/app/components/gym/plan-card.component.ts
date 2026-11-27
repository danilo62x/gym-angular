import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { formatCurrency } from '../../lib/format';
import type { Plan } from '../../data/types';

@Component({
  selector: 'app-plan-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      *transloco="let t"
      [class]="
        'relative flex flex-col rounded-2xl border p-6 shadow-theme-sm surface-card ' +
        (plan.popular ? 'border-brand-500 ring-1 ring-brand-500' : 'border-themed')
      "
    >
      @if (plan.popular) {
        <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white shadow-theme-sm">
          {{ t('plansPage.popular') }}
        </span>
      }

      <div class="flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <app-icon name="award" [size]="22" />
        </span>
        <div>
          <h3 class="text-lg font-bold text-heading">{{ plan.name }}</h3>
          <p class="text-xs text-muted">{{ t('planPeriods.' + plan.period) }}</p>
        </div>
      </div>

      <div class="mt-5">
        <span class="text-title-sm font-bold text-heading">{{ money(plan.monthly) }}</span>
        <span class="text-sm text-muted">{{ t('common.perMonth') }}</span>
        @if (plan.period !== 'mensal') {
          <p class="mt-1 text-xs text-muted">
            {{ t('plansPage.billedPeriod', { value: money(plan.price), period: periodLower(t) }) }}
          </p>
        }
      </div>

      <ul class="mt-5 flex-1 space-y-3 text-sm">
        @for (f of plan.features; track f) {
          <li class="flex items-center gap-2.5 text-body">
            <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 dark:bg-success-500/15">
              <app-icon name="check" [size]="13" [strokeWidth]="2.5" />
            </span>
            {{ t('plans.features.' + f) }}
          </li>
        }
      </ul>

      <button
        type="button"
        (click)="choose.emit(plan)"
        [class]="
          'mt-6 flex h-11 w-full items-center justify-center rounded-lg text-sm font-medium transition ' +
          (plan.popular
            ? 'bg-brand-500 text-white hover:bg-brand-600'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
        "
      >
        {{ cta || t('plansPage.choose') }}
      </button>
    </div>
  `,
})
export class PlanCardComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) plan!: Plan;
  @Input() cta?: string;
  @Output() choose = new EventEmitter<Plan>();

  money(value: number) {
    return formatCurrency(value, this.transloco.getActiveLang());
  }

  periodLower(t: (key: string) => string) {
    return t('planPeriods.' + this.plan.period).toLowerCase();
  }
}
