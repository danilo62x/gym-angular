import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { formatCurrency, formatDate } from '../../lib/format';
import { planName } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, TabItem } from '../../components/ui/tabs.component';
import { PlanCardComponent } from '../../components/gym/plan-card.component';
import { StatusPillComponent } from '../../components/gym/status-pill.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { ModalComponent } from '../../components/ui/modal.component';
import type { Student } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-plans-admin-page',
  standalone: true,
  imports: [
    FormsModule,
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    PlanCardComponent,
    StatusPillComponent,
    AvatarComponent,
    ModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('plansAdmin.title')" [subtitle]="t('plansAdmin.subtitle')" />

      <app-tabs [tabs]="tabs(t)" [value]="tab()" (onChange)="tab.set($event)">
        @switch (tab()) {
          @case (0) {
            <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              @for (p of gym.plans(); track p.id) {
                <app-plan-card [plan]="p" [cta]="t('plansAdmin.activeStudents', { count: studentsByPlan().get(p.id) ?? 0 })" />
              }
            </div>
          }
          @case (1) {
            <div class="overflow-x-auto rounded-2xl border border-themed surface-card">
              <table class="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr class="border-b border-themed text-muted">
                    <th class="px-5 py-3 font-medium">{{ t('students.columns.name') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('students.columns.plan') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('students.columns.status') }}</th>
                    <th class="px-5 py-3 font-medium">{{ t('students.form.enrolledAt') }}</th>
                    <th class="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of gym.students().slice(0, 14); track s.id) {
                    <tr class="border-b border-themed last:border-0">
                      <td class="px-5 py-3">
                        <div class="flex items-center gap-3">
                          <app-avatar [src]="s.photo" [name]="s.name" size="sm" />
                          <span class="font-medium text-heading">{{ s.name }}</span>
                        </div>
                      </td>
                      <td class="px-5 py-3 text-muted">{{ planName(gym.plans(), s.planId) }}</td>
                      <td class="px-5 py-3"><app-status-pill [status]="s.status" /></td>
                      <td class="px-5 py-3 text-muted">{{ dateFmt(s.enrolledAt) }}</td>
                      <td class="px-5 py-3 text-right">
                        <button type="button" (click)="openEnroll(s)" class="rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                          {{ t('plansAdmin.changePlan') }}
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </app-tabs>

      <app-modal [open]="enrolling() !== null" (closed)="enrolling.set(null)" [title]="t('plansAdmin.enrollTitle')" [subtitle]="enrolling()?.name" [hasFooter]="true">
        <label class="mb-2 block text-sm font-medium text-heading">{{ t('plansAdmin.changePlan') }}</label>
        <select [(ngModel)]="selectedPlan" class="focus-ring h-11 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body surface-card">
          @for (p of gym.plans(); track p.id) {
            <option [ngValue]="p.id">{{ p.name }} — {{ money(p.monthly) }}{{ t('common.perMonth') }}</option>
          }
        </select>

        <ng-container modalFooter>
          <button type="button" (click)="enrolling.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="confirmEnroll()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </ng-container>
      </app-modal>
    </ng-container>
  `,
})
export class PlansAdminPageComponent {
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  readonly tab = signal(0);
  readonly enrolling = signal<Student | null>(null);
  selectedPlan = this.gym.plans()[0]?.id ?? 1;

  protected planName = planName;

  readonly studentsByPlan = computed(() => {
    const map = new Map<number, number>();
    for (const s of this.gym.students()) map.set(s.planId, (map.get(s.planId) ?? 0) + 1);
    return map;
  });

  constructor() {
    usePageTitle('plansAdmin.title');
  }

  tabs(t: (key: string) => string): TabItem[] {
    return [
      { label: t('plansAdmin.tabPlans'), icon: 'award' },
      { label: t('plansAdmin.tabEnrollments'), icon: 'users' },
    ];
  }

  openEnroll(s: Student) {
    this.enrolling.set(s);
    this.selectedPlan = s.planId;
  }

  confirmEnroll() {
    const s = this.enrolling();
    if (s) this.gym.enroll(s.id, Number(this.selectedPlan));
    this.ui.notifySuccess(this.transloco.translate('plansAdmin.enrolled'));
    this.enrolling.set(null);
  }

  money(value: number) {
    return formatCurrency(value, this.transloco.getActiveLang());
  }

  dateFmt(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }
}
