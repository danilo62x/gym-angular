import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { GymService } from '../../core/services/gym.service';
import {
  computeMetrics,
  frequencySeries,
  popularModalities,
  dueSoon,
  birthdaysSoon,
  todayCheckins,
} from '../../data/query';
import { formatCurrency, formatDate } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/gym/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { CheckinRowComponent } from '../../components/gym/checkin-row.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    ApexChartComponent,
    AvatarComponent,
    IconComponent,
    CheckinRowComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.activeStudents')" [value]="metrics().activeStudents" icon="users" accent="brand" trend="up" trendValue="6%" />
        <app-kpi-card [title]="t('dashboard.kpis.checkinsToday')" [value]="metrics().checkinsToday" icon="scan" accent="info" trend="up" trendValue="12%" />
        <app-kpi-card [title]="t('dashboard.kpis.revenue')" [value]="money(metrics().revenue)" icon="dollar" accent="success" trend="up" trendValue="9%" />
        <app-kpi-card [title]="t('dashboard.kpis.retention')" [value]="metrics().retention + '%'" icon="heart-pulse" accent="warning" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.frequencyTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="freqSeries(t)" [options]="freqOptions()" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.modalitiesTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="donutSeries()" [options]="donutOptions(t)" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <!-- Due soon -->
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.dueSoonTitle') }}</h3>
            <a routerLink="/app/financeiro" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          @if (due().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noDueSoon') }}</p>
          } @else {
            <ul class="mt-4 divide-y divide-themed">
              @for (d of due(); track d.student.id) {
                <li class="flex items-center gap-3 py-3">
                  <app-avatar [src]="d.student.photo" [name]="d.student.name" size="sm" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-heading">{{ d.student.name }}</p>
                    <p class="text-xs text-muted">{{ t('dashboard.dueOn', { day: d.student.dueDay }) }}</p>
                  </div>
                  <app-icon name="calendar" [size]="16" class="text-warning-500" />
                </li>
              }
            </ul>
          }
        </div>

        <!-- Birthdays -->
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.birthdaysTitle') }}</h3>
          @if (birthdays().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noBirthdays') }}</p>
          } @else {
            <ul class="mt-4 divide-y divide-themed">
              @for (b of birthdays(); track b.student.id) {
                <li class="flex items-center gap-3 py-3">
                  <app-avatar [src]="b.student.photo" [name]="b.student.name" size="sm" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-heading">{{ b.student.name }}</p>
                    <p class="text-xs text-muted">{{ dateFmt(b.date) }}</p>
                  </div>
                  <app-icon name="cake" [size]="16" class="text-brand-500" />
                </li>
              }
            </ul>
          }
        </div>

        <!-- Recent check-ins -->
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentCheckins') }}</h3>
            <a routerLink="/app/checkin" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          @if (recentCheckins().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noCheckins') }}</p>
          } @else {
            <ul class="mt-4 divide-y divide-themed">
              @for (c of recentCheckins(); track c.id) {
                <app-checkin-row [checkin]="c" [student]="studentById(c.studentId)" [plans]="gym.plans()" />
              }
            </ul>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  private transloco = inject(TranslocoService);
  auth = inject(AuthService);
  gym = inject(GymService);

  readonly metrics = computed(() => computeMetrics(this.gym.students(), this.gym.checkins(), this.gym.payments()));
  private freq = computed(() => frequencySeries(this.gym.checkins(), 14));
  readonly popular = computed(() => popularModalities(this.gym.classes()).slice(0, 6));
  readonly due = computed(() => dueSoon(this.gym.students(), 7).slice(0, 5));
  readonly birthdays = computed(() => birthdaysSoon(this.gym.students(), 30).slice(0, 5));
  readonly recentCheckins = computed(() => todayCheckins(this.gym.checkins()).slice(0, 6));

  readonly donutSeries = computed(() => this.popular().map((p) => p.enrolled));

  readonly freqOptions = computed<ApexOptions>(() => ({
    chart: { type: 'area' },
    xaxis: { categories: this.freq().categories },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
  }));

  constructor() {
    usePageTitle('dashboard.title');
  }

  freqSeries(t: (key: string) => string) {
    return [{ name: t('dashboard.frequencyLegend'), data: this.freq().data }];
  }

  donutOptions(t: (key: string) => string): ApexOptions {
    return {
      labels: this.popular().map((p) => t('modalities.' + p.modality)),
      legend: { position: 'bottom' },
      colors: ['#465fff', '#f04438', '#f79009', '#12b76a', '#0ba5ec', '#7592ff'],
      dataLabels: { enabled: true },
      plotOptions: { pie: { donut: { size: '62%' } } },
    };
  }

  studentById(id: number) {
    return this.gym.students().find((s) => s.id === id);
  }

  money(value: number) {
    return formatCurrency(value, this.transloco.getActiveLang());
  }

  dateFmt(date: Date) {
    return formatDate(date.toISOString(), this.transloco.getActiveLang());
  }
}
