import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { PlanCardComponent } from '../../components/gym/plan-card.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { formatCurrency } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-plans-page',
  standalone: true,
  imports: [TranslocoModule, PlanCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('plansPage.title') }}</h1>
        <p class="mx-auto mt-3 max-w-2xl text-muted">{{ t('plansPage.subtitle') }}</p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        @for (p of gym.plans(); track p.id) {
          <app-plan-card [plan]="p" (choose)="goRegister()" />
        }
      </div>

      <!-- Comparison table -->
      <div class="mt-16 overflow-x-auto rounded-2xl border border-themed surface-card">
        <h2 class="border-b border-themed px-5 py-4 text-base font-semibold text-heading">{{ t('plansPage.compareTitle') }}</h2>
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-themed text-muted">
              <th class="px-5 py-3 font-medium">{{ t('plansPage.includedModalities') }}</th>
              @for (p of gym.plans(); track p.id) {
                <th class="px-5 py-3 text-center font-semibold text-heading">
                  {{ p.name }}
                  <span class="block text-xs font-normal text-muted">{{ money(p.monthly) }}{{ t('common.perMonth') }}</span>
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (m of gym.modalities(); track m.id) {
              <tr class="border-b border-themed last:border-0">
                <td class="px-5 py-3 font-medium text-body">{{ t('modalities.' + m.id) }}</td>
                @for (p of gym.plans(); track p.id) {
                  <td class="px-5 py-3 text-center">
                    @if (p.modalities.includes(m.id)) {
                      <app-icon name="check" [size]="16" class="mx-auto text-success-500" [strokeWidth]="2.5" />
                    } @else {
                      <app-icon name="minus" [size]="16" class="mx-auto text-gray-300 dark:text-gray-600" />
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PlansPageComponent {
  private transloco = inject(TranslocoService);
  private router = inject(Router);
  gym = inject(GymService);

  constructor() {
    usePageTitle('plansPage.title');
  }

  money(value: number) {
    return formatCurrency(value, this.transloco.getActiveLang());
  }

  goRegister() {
    this.router.navigate(['/registro']);
  }
}
