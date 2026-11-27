import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { classTimeSlots, classOccupancy, modalityById } from '../../data/query';
import type { GymClass, Instructor, Modality } from '../../data/types';

/** Weekly schedule grid: time slots (rows) × weekdays (columns) with class
 *  blocks colored per modality and an occupancy bar. */
@Component({
  selector: 'app-class-schedule-grid',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-x-auto rounded-2xl border border-themed surface-card" *transloco="let t">
      <div class="min-w-[760px]">
        <!-- header row -->
        <div
          class="grid border-b border-themed bg-gray-50 text-xs font-semibold text-muted dark:bg-white/5"
          [style.gridTemplateColumns]="gridCols()"
        >
          <div class="px-3 py-3"></div>
          @for (d of weekdays; track d) {
            <div class="px-3 py-3 text-center">{{ shortDays()[d] }}</div>
          }
        </div>

        <!-- body rows -->
        @for (slot of slots(); track slot) {
          <div class="grid border-b border-themed last:border-0" [style.gridTemplateColumns]="gridCols()">
            <div class="flex items-center justify-center border-r border-themed px-2 py-3 text-xs font-medium text-muted">
              {{ slot }}
            </div>
            @for (d of weekdays; track d) {
              @let cls = cellAt(d, slot);
              @if (!cls) {
                <div class="border-r border-themed last:border-0"></div>
              } @else {
                @let mod = modality(cls);
                <button
                  type="button"
                  (click)="select.emit(cls)"
                  class="group m-1.5 flex flex-col gap-1 rounded-lg border-l-4 p-2 text-left transition hover:shadow-theme-sm"
                  [style.borderLeftColor]="mod?.color"
                  [style.backgroundColor]="(mod?.color || '') + '14'"
                >
                  <span class="text-xs font-semibold text-heading">{{ t('modalities.' + cls.modality) }}</span>
                  <span class="truncate text-[11px] text-muted">{{ instructorName(cls.instructorId) }}</span>
                  <div class="mt-1 h-1 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                    <span
                      class="block h-full rounded-full"
                      [style.width]="occ(cls) + '%'"
                      [style.backgroundColor]="isFull(cls) ? 'var(--color-error-500)' : mod?.color"
                    ></span>
                  </div>
                  <span [class]="'text-[10px] ' + (isFull(cls) ? 'text-error-500' : 'text-muted')">
                    {{ cls.enrolled }}/{{ cls.capacity }}
                  </span>
                </button>
              }
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class ClassScheduleGridComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) set classes(v: GymClass[]) {
    this._classes.set(v);
  }
  private _classes = signal<GymClass[]>([]);
  @Input({ required: true }) modalities: Modality[] = [];
  @Input({ required: true }) instructors: Instructor[] = [];
  /** weekdays to render (default Mon–Sat) */
  @Input() weekdays: number[] = [1, 2, 3, 4, 5, 6];
  @Output() select = new EventEmitter<GymClass>();

  private lang = signal(this.transloco.getActiveLang());

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  readonly shortDays = computed<string[]>(() => {
    this.lang();
    return this.transloco.translate('weekdays.short') as unknown as string[];
  });

  readonly slots = computed(() => classTimeSlots(this._classes()));

  private byCell = computed(() => {
    const map = new Map<string, GymClass>();
    for (const c of this._classes()) map.set(`${c.weekday}-${c.start}`, c);
    return map;
  });

  readonly gridCols = computed(() => `72px repeat(${this.weekdays.length}, 1fr)`);

  cellAt(weekday: number, slot: string): GymClass | undefined {
    return this.byCell().get(`${weekday}-${slot}`);
  }

  modality(cls: GymClass) {
    return modalityById(this.modalities, cls.modality);
  }

  instructorName(id: number) {
    return this.instructors.find((i) => i.id === id)?.name ?? '';
  }

  occ(cls: GymClass) {
    return classOccupancy(cls);
  }

  isFull(cls: GymClass) {
    return cls.enrolled >= cls.capacity;
  }
}
