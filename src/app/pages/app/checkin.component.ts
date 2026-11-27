import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { searchStudents, todayCheckins } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { FilterBarComponent } from '../../components/gym/filter-bar.component';
import { CheckinRowComponent } from '../../components/gym/checkin-row.component';
import { StatusPillComponent } from '../../components/gym/status-pill.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import type { Student } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-checkin-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    FilterBarComponent,
    CheckinRowComponent,
    StatusPillComponent,
    AvatarComponent,
    IconComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('checkin.title')" [subtitle]="t('checkin.subtitle')" />

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <!-- Search & register -->
        <div class="lg:col-span-2">
          <div class="surface-card rounded-2xl border p-5">
            <app-filter-bar [search]="query()" (searchChange)="query.set($event)" [searchPlaceholder]="t('checkin.searchPlaceholder')" />
            <p class="mb-4 flex items-center gap-2 text-xs text-muted">
              <app-icon name="qr-code" [size]="15" /> {{ t('checkin.scanHint') }}
            </p>

            @if (query().trim() === '') {
              <app-empty-state icon="scan" [title]="t('checkin.title')" [description]="t('checkin.scanHint')" />
            } @else if (results().length === 0) {
              <p class="py-8 text-center text-sm text-muted">{{ t('common.noResults') }}</p>
            } @else {
              <ul class="space-y-2">
                @for (s of results(); track s.id) {
                  <li class="flex items-center gap-3 rounded-xl border border-themed p-3">
                    <app-avatar [src]="s.photo" [name]="s.name" size="md" />
                    <div class="min-w-0 flex-1">
                      <p class="truncate font-medium text-heading">{{ s.name }}</p>
                      <div class="mt-1 flex items-center gap-2">
                        <app-status-pill [status]="s.status" />
                        @if (s.status !== 'ativo') {
                          <span class="text-xs text-warning-600">{{ t('checkin.blockedStatus', { status: statusLower(s) }) }}</span>
                        }
                      </div>
                    </div>
                    <button type="button" (click)="register(s)" class="flex h-10 shrink-0 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
                      <app-icon name="scan" [size]="16" /> {{ t('checkin.register') }}
                    </button>
                  </li>
                }
              </ul>
            }
          </div>
        </div>

        <!-- Today's list -->
        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('checkin.todayTitle') }}</h3>
            <span class="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600 dark:bg-brand-500/15">
              {{ t('checkin.todayCount', { count: today().length }) }}
            </span>
          </div>
          @if (today().length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('checkin.noToday') }}</p>
          } @else {
            <ul class="mt-3 max-h-[28rem] divide-y divide-themed overflow-y-auto no-scrollbar">
              @for (c of today(); track c.id) {
                <app-checkin-row [checkin]="c" [student]="studentById(c.studentId)" [plans]="gym.plans()" />
              }
            </ul>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class CheckinPageComponent {
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  readonly query = signal('');

  readonly results = computed(() => {
    const q = this.query();
    if (!q.trim()) return [];
    return searchStudents(this.gym.students(), q).slice(0, 6);
  });

  readonly today = computed(() => todayCheckins(this.gym.checkins()));

  constructor() {
    usePageTitle('checkin.title');
  }

  statusLower(s: Student) {
    return this.transloco.translate('studentStatus.' + s.status).toLowerCase();
  }

  studentById(id: number) {
    return this.gym.students().find((s) => s.id === id);
  }

  register(s: Student) {
    const blocked = s.status !== 'ativo';
    this.gym.checkIn(s.id);
    this.ui.notify(this.transloco.translate('checkin.done', { name: s.name }), blocked ? 'warning' : 'success');
    this.query.set('');
  }
}
