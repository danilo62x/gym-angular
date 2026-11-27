import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, TabItem } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { usePageTitle } from '../../core/page-title';

type NotifKey = 'newStudent' | 'payments' | 'classFull' | 'marketing';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card max-w-3xl rounded-2xl border p-5 md:p-6">
        <app-tabs [tabs]="tabs(t)" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <div class="space-y-4">
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.name') }}</label>
                    <input [(ngModel)]="profile.name" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.email') }}</label>
                    <input type="email" [(ngModel)]="profile.email" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.role') }}</label>
                    <input [(ngModel)]="profile.role" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.profile.phone') }}</label>
                    <input [(ngModel)]="profile.phone" [class]="inputCls" />
                  </div>
                </div>
                <div class="flex justify-end border-t border-themed pt-4">
                  <button type="button" (click)="saveProfile()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('common.save') }}</button>
                </div>
              </div>
            }
            @case (1) {
              <div class="space-y-4">
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.gym.name') }}</label>
                    <input [(ngModel)]="gym.name" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.gym.phone') }}</label>
                    <input [(ngModel)]="gym.phone" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.gym.address') }}</label>
                    <input [(ngModel)]="gym.address" [class]="inputCls" />
                  </div>
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.gym.openHours') }}</label>
                    <input [(ngModel)]="gym.openHours" [class]="inputCls" />
                  </div>
                </div>
                <div class="flex justify-end border-t border-themed pt-4">
                  <button type="button" (click)="saved()" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">{{ t('common.save') }}</button>
                </div>
              </div>
            }
            @case (2) {
              <div class="space-y-1">
                @for (k of notifKeys; track k) {
                  <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + k) }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + k + 'Desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notifs[k]" (changed)="toggleNotif(k, $event)" />
                  </div>
                }
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  private transloco = inject(TranslocoService);
  private auth = inject(AuthService);
  private ui = inject(UiService);

  readonly inputCls = 'h-11 w-full rounded-lg border border-themed bg-card-bg px-3.5 text-sm text-body focus-ring surface-card';
  readonly tab = signal(0);
  readonly notifKeys: NotifKey[] = ['newStudent', 'payments', 'classFull', 'marketing'];

  profile = {
    name: this.auth.user()?.name ?? '',
    email: this.auth.user()?.email ?? '',
    role: this.auth.user()?.role ?? '',
    phone: '(11) 99999-0000',
  };
  gym = {
    name: this.auth.user()?.gym ?? 'Iron Fit Academia',
    address: 'Av. Paulista, 1000 — São Paulo, SP',
    phone: '(11) 4002-8922',
    openHours: '05h30 — 23h00',
  };
  notifs: Record<NotifKey, boolean> = { newStudent: true, payments: true, classFull: false, marketing: false };

  constructor() {
    usePageTitle('settings.title');
  }

  tabs(t: (key: string) => string): TabItem[] {
    return [
      { label: t('settings.tabProfile'), icon: 'user' },
      { label: t('settings.tabGym'), icon: 'dumbbell' },
      { label: t('settings.tabNotifications'), icon: 'bell' },
    ];
  }

  saveProfile() {
    this.auth.updateProfile({ name: this.profile.name, email: this.profile.email, role: this.profile.role });
    this.saved();
  }

  toggleNotif(k: NotifKey, v: boolean) {
    this.notifs = { ...this.notifs, [k]: v };
    this.saved();
  }

  saved() {
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }
}
