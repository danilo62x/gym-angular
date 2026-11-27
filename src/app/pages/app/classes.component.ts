import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { classOccupancy, modalityById } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { ClassScheduleGridComponent } from '../../components/gym/class-schedule-grid.component';
import { ClassModalComponent } from '../../components/gym/class-modal.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import type { GymClass } from '../../data/types';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-classes-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    ClassScheduleGridComponent,
    ClassModalComponent,
    ModalComponent,
    BadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('classes.title')" [subtitle]="t('classes.subtitle')" [hasAction]="true">
        <button type="button" (click)="createOpen.set(true)" class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('classes.new') }}
        </button>
      </app-page-header>

      <app-class-schedule-grid [classes]="gym.classes()" [modalities]="gym.modalities()" [instructors]="gym.instructors()" (select)="selectedId.set($event.id)" />

      <app-class-modal [open]="createOpen()" (closed)="createOpen.set(false)" />

      <app-modal [open]="liveSelected() !== null" (closed)="selectedId.set(null)" [title]="t('classes.detailTitle')">
        @if (liveSelected(); as cls) {
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl" [style.backgroundColor]="(mod()?.color || '') + '1f'" [style.color]="mod()?.color">
                <app-icon [name]="mod()?.icon ?? 'dumbbell'" [size]="24" />
              </span>
              <div>
                <h3 class="text-lg font-bold text-heading">{{ t('modalities.' + cls.modality) }}</h3>
                <p class="text-sm text-muted">{{ longDays()[cls.weekday] }} · {{ cls.start }} · {{ cls.duration }}{{ t('common.min') }}</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3 text-sm">
              <div class="rounded-xl border border-themed p-3">
                <p class="text-xs text-muted">{{ t('classes.instructor') }}</p>
                <p class="mt-1 font-medium text-heading">{{ instructorName(cls.instructorId) }}</p>
              </div>
              <div class="rounded-xl border border-themed p-3">
                <p class="text-xs text-muted">{{ t('classes.room') }}</p>
                <p class="mt-1 font-medium text-heading">{{ cls.room }}</p>
              </div>
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between text-sm">
                <span class="text-muted">{{ t('classes.occupancy', { enrolled: cls.enrolled, capacity: cls.capacity }) }}</span>
                @if (cls.enrolled >= cls.capacity) { <app-badge color="error">{{ t('modalitiesPage.full') }}</app-badge> }
              </div>
              <div class="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                <span class="block h-full rounded-full"
                  [style.width]="occ(cls) + '%'"
                  [style.backgroundColor]="cls.enrolled >= cls.capacity ? 'var(--color-error-500)' : mod()?.color"></span>
              </div>
            </div>

            <div class="flex gap-2 pt-2">
              <button type="button" (click)="cancel(cls)" class="flex h-10 flex-1 items-center justify-center rounded-lg border border-themed text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('classes.cancel') }}
              </button>
              <button type="button" (click)="book(cls)" class="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white hover:bg-brand-600">
                <app-icon name="plus" [size]="16" /> {{ t('classes.book') }}
              </button>
            </div>
          </div>
        }
      </app-modal>
    </ng-container>
  `,
})
export class ClassesPageComponent {
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  readonly createOpen = signal(false);
  readonly selectedId = signal<number | null>(null);
  private lang = signal(this.transloco.getActiveLang());

  // Re-read the live class from the store so booking reflects immediately.
  readonly liveSelected = computed<GymClass | null>(() => {
    const id = this.selectedId();
    if (id === null) return null;
    return this.gym.classes().find((c) => c.id === id) ?? null;
  });

  readonly mod = computed(() => {
    const cls = this.liveSelected();
    return cls ? modalityById(this.gym.modalities(), cls.modality) : undefined;
  });

  readonly longDays = computed<string[]>(() => {
    this.lang();
    return this.transloco.translate('weekdays.long') as unknown as string[];
  });

  constructor() {
    usePageTitle('classes.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  instructorName(id: number) {
    return this.gym.instructors().find((i) => i.id === id)?.name ?? '';
  }

  occ(cls: GymClass) {
    return classOccupancy(cls);
  }

  cancel(cls: GymClass) {
    this.gym.cancelClass(cls.id);
    this.ui.notify(this.transloco.translate('classes.canceled'), 'info');
  }

  book(cls: GymClass) {
    if (this.gym.bookClass(cls.id)) this.ui.notify(this.transloco.translate('classes.booked'), 'success');
    else this.ui.notify(this.transloco.translate('classes.full'), 'warning');
  }
}
