import { ChangeDetectionStrategy, Component, ViewChild, TemplateRef, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { formatCurrency, formatDate } from '../../lib/format';
import { revenueThisMonth, overdueAmount, currentCompetence } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/gym/kpi-card.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { FilterBarComponent } from '../../components/gym/filter-bar.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { Payment, PaymentStatus } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

const PAY_COLOR: Record<PaymentStatus, 'success' | 'warning' | 'error'> = {
  pago: 'success',
  pendente: 'warning',
  atrasado: 'error',
};

@Component({
  selector: 'app-finance-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    DataTableComponent,
    FilterBarComponent,
    AvatarComponent,
    BadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('finance.title')" [subtitle]="t('finance.subtitle')" />

      <div class="mb-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <app-kpi-card [title]="t('finance.kpis.received')" [value]="money(revenue())" icon="dollar" accent="success" />
        <app-kpi-card [title]="t('finance.kpis.pending')" [value]="money(pending())" icon="clock" accent="warning" />
        <app-kpi-card [title]="t('finance.kpis.overdue')" [value]="money(overdue())" icon="trending-down" accent="error" />
      </div>

      <app-filter-bar [searchable]="false">
        <select [value]="statusFilter()" (change)="statusFilter.set(asValue($event))" [class]="selectCls">
          <option value="">{{ t('finance.filters.allStatuses') }}</option>
          @for (s of payStatuses; track s) { <option [value]="s">{{ t('paymentStatus.' + s) }}</option> }
        </select>
      </app-filter-bar>

      <app-data-table [columns]="columns(t)" [data]="rows()" [pageSize]="10" [searchable]="false" />

      <ng-template #studentCell let-p>
        <div class="flex items-center gap-3">
          <app-avatar [src]="studentById(p.studentId)?.photo" [name]="studentById(p.studentId)?.name" size="sm" />
          <span class="font-medium text-heading">{{ studentById(p.studentId)?.name ?? '—' }}</span>
        </div>
      </ng-template>
      <ng-template #competenceCell let-p><span class="text-muted">{{ p.competence }}</span></ng-template>
      <ng-template #dueCell let-p><span class="text-muted">{{ dateFmt(p.dueDate) }}</span></ng-template>
      <ng-template #amountCell let-p><span class="font-semibold text-heading">{{ money(p.amount) }}</span></ng-template>
      <ng-template #statusCell let-p><app-badge [color]="payColor(p.status)">{{ transloco.translate('paymentStatus.' + p.status) }}</app-badge></ng-template>
      <ng-template #actionsCell let-p>
        @if (p.status !== 'pago') {
          <div class="flex justify-end">
            <button type="button" (click)="register(p)" class="flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body hover:bg-success-50 hover:text-success-600 dark:hover:bg-success-500/10">
              <app-icon name="check" [size]="14" /> {{ transloco.translate('finance.registerPayment') }}
            </button>
          </div>
        }
      </ng-template>
    </ng-container>
  `,
})
export class FinancePageComponent {
  protected transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  readonly selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';
  readonly payStatuses: PaymentStatus[] = ['pago', 'pendente', 'atrasado'];
  readonly statusFilter = signal('');
  private competence = currentCompetence();

  protected payColor = (s: PaymentStatus) => PAY_COLOR[s];

  readonly revenue = computed(() => revenueThisMonth(this.gym.payments()));
  readonly overdue = computed(() => overdueAmount(this.gym.payments()));
  readonly pending = computed(() =>
    this.gym
      .payments()
      .filter((p) => p.competence === this.competence && p.status === 'pendente')
      .reduce((s, p) => s + p.amount, 0)
  );

  readonly rows = computed(() => {
    let out = this.gym.payments().filter((p) => p.competence === this.competence);
    const f = this.statusFilter();
    if (f) out = out.filter((p) => p.status === f);
    return out;
  });

  @ViewChild('studentCell', { static: true }) studentCell!: TemplateRef<{ $implicit: Payment }>;
  @ViewChild('competenceCell', { static: true }) competenceCell!: TemplateRef<{ $implicit: Payment }>;
  @ViewChild('dueCell', { static: true }) dueCell!: TemplateRef<{ $implicit: Payment }>;
  @ViewChild('amountCell', { static: true }) amountCell!: TemplateRef<{ $implicit: Payment }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Payment }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Payment }>;

  constructor() {
    usePageTitle('finance.title');
  }

  columns(t: (key: string) => string): DataColumn<Payment>[] {
    return [
      { key: 'student', header: t('finance.columns.student'), sortable: false, cell: this.studentCell },
      { key: 'competence', header: t('finance.columns.competence'), cell: this.competenceCell },
      { key: 'dueDate', header: t('finance.columns.due'), cell: this.dueCell },
      { key: 'amount', header: t('finance.columns.amount'), cell: this.amountCell },
      { key: 'status', header: t('finance.columns.status'), cell: this.statusCell },
      { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell },
    ];
  }

  asValue(e: Event) {
    return (e.target as HTMLSelectElement).value;
  }

  studentById(id: number) {
    return this.gym.students().find((s) => s.id === id);
  }

  money(value: number) {
    return formatCurrency(value, this.transloco.getActiveLang());
  }

  dateFmt(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }

  register(p: Payment) {
    this.gym.registerPayment(p.id);
    this.ui.notifySuccess(this.transloco.translate('finance.received'));
  }
}
