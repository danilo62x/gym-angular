import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../core/services/ui.service';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('contact.title') }}</h1>
        <p class="mx-auto mt-3 max-w-xl text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <form (ngSubmit)="submit()" class="space-y-4 rounded-2xl border border-themed p-6 shadow-theme-sm surface-card">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.name') }}</label>
              <input required [(ngModel)]="form.name" name="name" [class]="inputCls" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.phone') }}</label>
              <input [(ngModel)]="form.phone" name="phone" [class]="inputCls" />
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.email') }}</label>
            <input required type="email" [(ngModel)]="form.email" name="email" [class]="inputCls" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.message') }}</label>
            <textarea required rows="5" [(ngModel)]="form.message" name="message"
              class="w-full rounded-lg border border-themed bg-card-bg px-3.5 py-2.5 text-sm text-body focus-ring surface-card placeholder:text-muted"></textarea>
          </div>
          <button type="submit" class="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600">
            <app-icon name="mail" [size]="18" /> {{ t('contact.send') }}
          </button>
        </form>

        <div class="space-y-6">
          <div class="rounded-2xl border border-themed p-6 shadow-theme-sm surface-card">
            <h2 class="text-base font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
            <ul class="mt-4 space-y-4">
              @for (info of infos(); track info.icon) {
                <li class="flex items-center gap-3 text-sm text-body">
                  <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <app-icon [name]="info.icon" [size]="18" />
                  </span>
                  {{ info.text }}
                </li>
              }
            </ul>
          </div>
          <div class="overflow-hidden rounded-2xl border border-themed shadow-theme-sm">
            <img src="https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=720&h=360&fit=crop&q=70&auto=format" alt="" class="h-56 w-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private transloco = inject(TranslocoService);
  private ui = inject(UiService);

  readonly inputCls =
    'h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body focus-ring surface-card placeholder:text-muted';

  form = { name: '', email: '', phone: '', message: '' };

  private lang = signal(this.transloco.getActiveLang());
  readonly infos = computed(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { icon: 'map-pin', text: t('landing.hours.address') },
      { icon: 'phone', text: t('landing.hours.phone') },
      { icon: 'clock', text: `${t('landing.hours.weekdays')}: ${t('landing.hours.weekdaysHours')}` },
    ];
  });

  constructor() {
    usePageTitle('contact.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  submit() {
    this.ui.notifySuccess(this.transloco.translate('contact.sent'));
    this.form = { name: '', email: '', phone: '', message: '' };
  }
}
