import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { AuthShellComponent } from '../../components/layout/auth-shell.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslocoModule, AuthShellComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell [title]="t('auth.registerTitle')" [subtitle]="t('auth.registerSubtitle')" [hasFooter]="true" *transloco="let t">
      <form (ngSubmit)="submit()" class="space-y-5">
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.name') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="user" [size]="18" /></span>
            <input required [(ngModel)]="name" name="name" [class]="inputCls" />
          </div>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.email') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="mail" [size]="18" /></span>
            <input required type="email" [(ngModel)]="email" name="email" [class]="inputCls" />
          </div>
        </div>
        <div>
          <label class="mb-2 block text-sm font-medium text-heading">{{ t('auth.password') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="lock" [size]="18" /></span>
            <input required [type]="showPassword() ? 'text' : 'password'" [(ngModel)]="password" name="password"
              class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-10 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900" />
            <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" (click)="showPassword.set(!showPassword())">
              <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="18" />
            </button>
          </div>
        </div>

        <button type="submit" [disabled]="loading()"
          class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-ring disabled:opacity-60">
          @if (loading()) {
            <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
          } @else {
            {{ t('auth.registerCta') }}
          }
        </button>
      </form>

      <ng-container authFooter>
        {{ t('auth.hasAccount') }}
        <a routerLink="/login" class="font-medium text-brand-500 hover:text-brand-600">{{ t('auth.loginHere') }}</a>
      </ng-container>
    </app-auth-shell>
  `,
})
export class RegisterPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  protected transloco = inject(TranslocoService);

  name = '';
  email = '';
  password = '';
  readonly showPassword = signal(false);
  readonly loading = signal(false);

  readonly inputCls =
    'h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900';

  protected t = (k: string) => this.transloco.translate(k);

  constructor() {
    usePageTitle('auth.registerTitle');
  }

  async submit() {
    this.loading.set(true);
    const ok = await this.auth.register(this.name, this.email, this.password);
    this.loading.set(false);
    if (ok) {
      this.ui.notifySuccess(this.transloco.translate('auth.registerSuccess'));
      this.router.navigate(['/app']);
    }
  }
}
