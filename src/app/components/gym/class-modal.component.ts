import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GymService } from '../../core/services/gym.service';
import { UiService } from '../../core/services/ui.service';
import { ModalComponent } from '../ui/modal.component';
import { FormFieldComponent } from '../ui/form-field.component';
import type { GymClass, ModalityId } from '../../data/types';

@Component({
  selector: 'app-class-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, ModalComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [open]="open" (closed)="onClose()" [title]="title()" size="lg" *transloco="let t">
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <app-form-field control-type="select" [control]="ctrl('modality')" name="modality" [label]="t('classes.form.modality')">
            @for (m of gym.modalities(); track m.id) {
              <option [value]="m.id">{{ t('modalities.' + m.id) }}</option>
            }
          </app-form-field>
          <app-form-field control-type="select" [control]="ctrl('instructorId')" name="instructorId" [label]="t('classes.form.instructor')">
            @for (i of gym.instructors(); track i.id) {
              <option [value]="i.id">{{ i.name }}</option>
            }
          </app-form-field>
          <app-form-field control-type="select" [control]="ctrl('weekday')" name="weekday" [label]="t('classes.form.weekday')">
            @for (d of weekdayOptions; track d) {
              <option [value]="d">{{ longDays()[d] }}</option>
            }
          </app-form-field>
          <app-form-field [control]="ctrl('start')" name="start" type="time" [label]="t('classes.form.start')" />
          <app-form-field [control]="ctrl('duration')" name="duration" type="number" [min]="15" [label]="t('classes.form.duration')" />
          <app-form-field [control]="ctrl('capacity')" name="capacity" type="number" [min]="1" [label]="t('classes.form.capacity')" />
          <app-form-field [control]="ctrl('room')" name="room" [label]="t('classes.form.room')" />
        </div>

        <div class="flex justify-end gap-2 border-t border-themed pt-4">
          <button
            type="button"
            (click)="onClose()"
            class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.create') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class ClassModalComponent {
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  gym = inject(GymService);
  private ui = inject(UiService);

  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  readonly weekdayOptions = [1, 2, 3, 4, 5, 6, 0];
  private lang = signal(this.transloco.getActiveLang());

  readonly title = computed(() => {
    this.lang();
    return this.transloco.translate('classes.new');
  });
  readonly longDays = computed<string[]>(() => {
    this.lang();
    return this.transloco.translate('weekdays.long') as unknown as string[];
  });

  form = this.fb.group({
    modality: ['musculacao', Validators.required],
    instructorId: [this.gym.instructors()[0]?.id ?? 1, Validators.required],
    weekday: [1, Validators.required],
    start: ['07:00', Validators.required],
    duration: [60, [Validators.required, Validators.min(15)]],
    capacity: [20, [Validators.required, Validators.min(1)]],
    room: ['Sala 1', Validators.required],
  });

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  ctrl(name: string) {
    return this.form.get(name) as any;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.gym.addClass({
      modality: v.modality as ModalityId,
      instructorId: Number(v.instructorId),
      weekday: Number(v.weekday),
      start: v.start!,
      duration: Number(v.duration),
      capacity: Number(v.capacity),
      room: v.room!,
    } as Omit<GymClass, 'id' | 'enrolled'>);
    this.ui.notifySuccess(this.transloco.translate('classes.added'));
    this.onClose();
  }

  onClose() {
    this.closed.emit();
  }
}
