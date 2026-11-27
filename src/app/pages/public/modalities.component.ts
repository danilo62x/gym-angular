import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { ClassScheduleGridComponent } from '../../components/gym/class-schedule-grid.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-modalities-page',
  standalone: true,
  imports: [TranslocoModule, ClassScheduleGridComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('modalitiesPage.title') }}</h1>
        <p class="mx-auto mt-3 max-w-2xl text-muted">{{ t('modalitiesPage.subtitle') }}</p>
      </div>

      <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        @for (m of gym.modalities(); track m.id) {
          <div class="flex flex-col items-center gap-3 rounded-2xl border border-themed p-5 text-center shadow-theme-sm surface-card">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl" [style.backgroundColor]="m.color + '1f'" [style.color]="m.color">
              <app-icon [name]="m.icon" [size]="24" />
            </span>
            <span class="text-sm font-semibold text-heading">{{ t('modalities.' + m.id) }}</span>
          </div>
        }
      </div>

      <div class="mt-16">
        <h2 class="mb-5 text-xl font-bold text-heading">{{ t('modalitiesPage.scheduleTitle') }}</h2>
        <app-class-schedule-grid [classes]="gym.classes()" [modalities]="gym.modalities()" [instructors]="gym.instructors()" />
      </div>
    </div>
  `,
})
export class ModalitiesPageComponent {
  gym = inject(GymService);

  constructor() {
    usePageTitle('modalitiesPage.title');
  }
}
