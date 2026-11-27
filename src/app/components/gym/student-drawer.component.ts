import { ChangeDetectionStrategy, Component, EventEmitter, HostListener, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { TabsComponent, TabItem } from '../ui/tabs.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { formatCurrency, formatDate } from '../../lib/format';
import { paymentsForStudent, planName } from '../../data/query';
import type { PaymentStatus, Student } from '../../data/types';

const PAY_COLOR: Record<PaymentStatus, 'success' | 'warning' | 'error'> = {
  pago: 'success',
  pendente: 'warning',
  atrasado: 'error',
};

@Component({
  selector: 'app-student-drawer',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, TabsComponent, IconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (student) {
      <div
        class="fixed inset-0 z-[80] flex justify-end bg-gray-900/60 backdrop-blur-sm"
        (click)="onBackdrop($event)"
        *transloco="let t"
      >
        <div class="surface-card flex h-full w-full max-w-md flex-col border-l shadow-theme-xl">
          <header class="flex items-center justify-between border-b border-themed px-5 py-4">
            <h3 class="text-base font-semibold text-heading">{{ t('drawer.profile') }}</h3>
            <button
              type="button"
              [attr.aria-label]="t('common.close')"
              (click)="closed.emit()"
              class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <app-icon name="x" [size]="20" />
            </button>
          </header>

          <div class="flex items-center gap-4 border-b border-themed px-5 py-5">
            <app-avatar [src]="student.photo" [name]="student.name" size="xl" />
            <div class="min-w-0">
              <p class="truncate text-lg font-bold text-heading">{{ student.name }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t('drawer.member', { date: dateFmt(student.enrolledAt) }) }}</p>
              <div class="mt-2"><app-status-pill [status]="student.status" /></div>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto px-5 py-5">
            <app-tabs [tabs]="tabs(t)" [value]="tab()" (onChange)="tab.set($event)">
              @switch (tab()) {
                @case (0) {
                  <div class="space-y-4">
                    <div class="grid grid-cols-2 gap-3">
                      <div class="rounded-xl border border-themed p-3">
                        <span class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="target" [size]="14" /> {{ t('drawer.goal') }}</span>
                        <p class="mt-1 text-sm font-semibold text-heading">{{ t('goals.' + student.goal) }}</p>
                      </div>
                      <div class="rounded-xl border border-themed p-3">
                        <span class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="award" [size]="14" /> {{ t('drawer.plan') }}</span>
                        <p class="mt-1 text-sm font-semibold text-heading">{{ planName(gym.plans(), student.planId) }}</p>
                      </div>
                      <div class="rounded-xl border border-themed p-3">
                        <span class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="calendar" [size]="14" /> {{ t('drawer.dueDay') }}</span>
                        <p class="mt-1 text-sm font-semibold text-heading">{{ t('dashboard.dueOn', { day: student.dueDay }) }}</p>
                      </div>
                      <div class="rounded-xl border border-themed p-3">
                        <span class="flex items-center gap-1.5 text-xs text-muted"><app-icon name="flame" [size]="14" /> {{ t('drawer.frequency') }}</span>
                        <p class="mt-1 text-sm font-semibold text-heading">{{ student.frequency }}</p>
                      </div>
                    </div>
                    <div class="rounded-xl border border-themed p-3 text-sm">
                      <p class="flex items-center gap-2 text-muted"><app-icon name="mail" [size]="15" /> {{ student.email }}</p>
                      <p class="mt-1.5 flex items-center gap-2 text-muted"><app-icon name="phone" [size]="15" /> {{ student.phone }}</p>
                    </div>
                  </div>
                }
                @case (1) {
                  @if (workout(); as w) {
                    <div class="space-y-3">
                      <div class="flex items-center justify-between">
                        <h4 class="font-semibold text-heading">{{ w.name }}</h4>
                        <app-badge color="brand">{{ t('workoutLevel.' + w.level) }}</app-badge>
                      </div>
                      <ul class="divide-y divide-themed rounded-xl border border-themed">
                        @for (ex of w.exercises; track ex.name) {
                          <li class="flex items-center justify-between px-3 py-2.5 text-sm">
                            <span class="text-body">{{ ex.name }}</span>
                            <span class="text-xs text-muted">{{ ex.sets }} × {{ ex.reps }}</span>
                          </li>
                        }
                      </ul>
                    </div>
                  } @else {
                    <div class="space-y-3 text-center">
                      <p class="py-6 text-sm text-muted">{{ t('drawer.noWorkout') }}</p>
                      <select
                        class="focus-ring h-10 w-full rounded-lg border border-themed bg-card-bg px-3 text-sm text-body surface-card"
                        (change)="assign($event)"
                      >
                        <option value="">{{ t('drawer.assignWorkout') }}</option>
                        @for (wk of gym.workouts(); track wk.id) {
                          <option [value]="wk.id">{{ wk.name }}</option>
                        }
                      </select>
                    </div>
                  }
                }
                @case (2) {
                  @if (studentCheckins().length === 0) {
                    <p class="py-6 text-center text-sm text-muted">{{ t('drawer.noCheckinsStudent') }}</p>
                  } @else {
                    <ul class="divide-y divide-themed">
                      @for (c of studentCheckins(); track c.id) {
                        <li class="flex items-center justify-between py-2.5 text-sm">
                          <span class="flex items-center gap-2 text-body">
                            <app-icon name="scan" [size]="15" class="text-brand-500" />
                            {{ dateFmt(c.at) }}
                          </span>
                          <span class="text-xs text-muted">{{ timeFmt(c.at) }}</span>
                        </li>
                      }
                    </ul>
                  }
                }
                @case (3) {
                  <ul class="divide-y divide-themed">
                    @for (p of studentPayments(); track p.id) {
                      <li class="flex items-center justify-between py-2.5 text-sm">
                        <div>
                          <p class="text-body">{{ p.competence }}</p>
                          <p class="text-xs text-muted">{{ money(p.amount) }}</p>
                        </div>
                        <app-badge [color]="payColor(p.status)">{{ t('paymentStatus.' + p.status) }}</app-badge>
                      </li>
                    }
                  </ul>
                }
              }
            </app-tabs>
          </div>
        </div>
      </div>
    }
  `,
})
export class StudentDrawerComponent {
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  @Input() set student(v: Student | null) {
    this._student.set(v);
    if (v) this.tab.set(0);
  }
  get student() {
    return this._student();
  }
  private _student = signal<Student | null>(null);
  @Output() closed = new EventEmitter<void>();

  readonly tab = signal(0);
  protected planName = planName;
  protected payColor = (s: PaymentStatus) => PAY_COLOR[s];

  readonly workout = computed(() => {
    const s = this._student();
    if (!s) return null;
    return this.gym.workouts().find((w) => w.id === s.workoutId) ?? null;
  });

  readonly studentCheckins = computed(() => {
    const s = this._student();
    if (!s) return [];
    return this.gym
      .checkins()
      .filter((c) => c.studentId === s.id)
      .sort((a, b) => +new Date(b.at) - +new Date(a.at))
      .slice(0, 8);
  });

  readonly studentPayments = computed(() => {
    const s = this._student();
    if (!s) return [];
    return paymentsForStudent(this.gym.payments(), s.id);
  });

  tabs(t: (key: string) => string): TabItem[] {
    return [
      { label: t('drawer.tabOverview'), icon: 'user' },
      { label: t('drawer.tabWorkout'), icon: 'dumbbell' },
      { label: t('drawer.tabFrequency'), icon: 'flame' },
      { label: t('drawer.tabFinance'), icon: 'dollar' },
    ];
  }

  dateFmt(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }
  timeFmt(iso: string) {
    return new Date(iso).toLocaleTimeString(this.transloco.getActiveLang(), { hour: '2-digit', minute: '2-digit' });
  }
  money(value: number) {
    return formatCurrency(value, this.transloco.getActiveLang());
  }

  assign(e: Event) {
    const value = (e.target as HTMLSelectElement).value;
    const s = this._student();
    if (!value || !s) return;
    this.gym.assignWorkout(s.id, Number(value));
    this.ui.notifySuccess(this.transloco.translate('workouts.assigned'));
  }

  onBackdrop(e: MouseEvent) {
    if (e.target === e.currentTarget) this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this._student()) this.closed.emit();
  }
}
