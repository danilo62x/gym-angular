import { ChangeDetectionStrategy, Component, ViewChild, TemplateRef, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { filterStudents, planName } from '../../data/query';
import type { Student, StudentStatus } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { FilterBarComponent } from '../../components/gym/filter-bar.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { StatusPillComponent } from '../../components/gym/status-pill.component';
import { StudentModalComponent } from '../../components/gym/student-modal.component';
import { StudentDrawerComponent } from '../../components/gym/student-drawer.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-students-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    FilterBarComponent,
    AvatarComponent,
    IconComponent,
    StatusPillComponent,
    StudentModalComponent,
    StudentDrawerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('students.title')" [subtitle]="t('students.subtitle')" [hasAction]="true">
        <button
          type="button"
          (click)="openCreate()"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <app-icon name="plus" [size]="16" /> {{ t('students.new') }}
        </button>
      </app-page-header>

      <app-filter-bar
        [search]="gym.studentFilters().query"
        (searchChange)="gym.setStudentFilters({ query: $event })"
        [searchPlaceholder]="t('common.search')"
      >
        <select [value]="gym.studentFilters().status" (change)="gym.setStudentFilters({ status: asValue($event) })" [class]="selectCls">
          <option value="">{{ t('students.filters.allStatuses') }}</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ t('studentStatus.' + s) }}</option>
          }
        </select>
        <select [value]="gym.studentFilters().planId" (change)="gym.setStudentFilters({ planId: asValue($event) })" [class]="selectCls">
          <option value="">{{ t('students.filters.allPlans') }}</option>
          @for (p of gym.plans(); track p.id) {
            <option [value]="p.id">{{ p.name }}</option>
          }
        </select>
      </app-filter-bar>

      <app-data-table [columns]="columns(t)" [data]="rows()" [pageSize]="10" [searchable]="false" />

      <app-student-modal [open]="modalOpen()" [student]="editing()" (closed)="modalOpen.set(false)" />
      <app-student-drawer [student]="drawerStudent()" (closed)="drawerStudent.set(null)" />

      <ng-template #nameCell let-s>
        <button type="button" (click)="drawerStudent.set(s)" class="flex items-center gap-3 text-left">
          <app-avatar [src]="s.photo" [name]="s.name" size="sm" />
          <div>
            <p class="font-medium text-heading hover:text-brand-600">{{ s.name }}</p>
            <p class="text-xs text-muted">{{ s.email }}</p>
          </div>
        </button>
      </ng-template>
      <ng-template #planCell let-s><span class="text-muted">{{ planName(gym.plans(), s.planId) }}</span></ng-template>
      <ng-template #statusCell let-s><app-status-pill [status]="s.status" /></ng-template>
      <ng-template #freqCell let-s>
        <span class="inline-flex items-center gap-1.5 text-body"><app-icon name="flame" [size]="14" class="text-warning-500" /> {{ s.frequency }}</span>
      </ng-template>
      <ng-template #goalCell let-s><span class="text-muted">{{ goalLabel(s.goal) }}</span></ng-template>
      <ng-template #actionsCell let-s>
        <div class="flex justify-end gap-1">
          <button type="button" (click)="openEdit(s)" class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" [attr.aria-label]="transloco.translate('common.edit')">
            <app-icon name="edit" [size]="16" />
          </button>
          <button type="button" (click)="remove(s)" class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10" [attr.aria-label]="transloco.translate('common.delete')">
            <app-icon name="trash" [size]="16" />
          </button>
        </div>
      </ng-template>
    </ng-container>
  `,
})
export class StudentsPageComponent {
  protected transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  readonly selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';
  readonly statuses: StudentStatus[] = ['ativo', 'inadimplente', 'inativo'];

  readonly modalOpen = signal(false);
  readonly editing = signal<Student | null>(null);
  readonly drawerStudent = signal<Student | null>(null);

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Student }>;
  @ViewChild('planCell', { static: true }) planCell!: TemplateRef<{ $implicit: Student }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Student }>;
  @ViewChild('freqCell', { static: true }) freqCell!: TemplateRef<{ $implicit: Student }>;
  @ViewChild('goalCell', { static: true }) goalCell!: TemplateRef<{ $implicit: Student }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Student }>;

  protected planName = planName;

  readonly rows = computed(() => {
    const f = this.gym.studentFilters();
    return filterStudents(this.gym.students(), { query: f.query, status: f.status, planId: f.planId });
  });

  constructor() {
    usePageTitle('students.title');
  }

  columns(t: (key: string) => string): DataColumn<Student>[] {
    return [
      { key: 'name', header: t('students.columns.name'), cell: this.nameCell },
      { key: 'planId', header: t('students.columns.plan'), cell: this.planCell },
      { key: 'status', header: t('students.columns.status'), cell: this.statusCell },
      { key: 'frequency', header: t('students.columns.frequency'), cell: this.freqCell },
      { key: 'goal', header: t('students.columns.goal'), cell: this.goalCell },
      { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell },
    ];
  }

  goalLabel(goal: string) {
    return this.transloco.translate('goals.' + goal);
  }

  asValue(e: Event) {
    return (e.target as HTMLSelectElement).value;
  }

  openCreate() {
    this.editing.set(null);
    this.modalOpen.set(true);
  }

  openEdit(s: Student) {
    this.editing.set(s);
    this.modalOpen.set(true);
  }

  remove(s: Student) {
    this.gym.removeStudent(s.id);
    this.ui.notifySuccess(this.transloco.translate('students.removed'));
  }
}
