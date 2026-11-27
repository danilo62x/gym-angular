import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../ui/icon-base.component';

/** Reusable filter toolbar: optional search box + projected select children. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-4 flex flex-wrap items-center gap-3">
      @if (searchable) {
        <div class="relative w-full max-w-xs">
          <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="search"
            (ngModelChange)="searchChange.emit($event)"
            [placeholder]="searchPlaceholder"
            class="focus-ring h-10 w-full rounded-lg border border-themed bg-card-bg py-2 pr-3 pl-9 text-sm text-body surface-card"
          />
        </div>
      }
      <ng-content />
    </div>
  `,
})
export class FilterBarComponent {
  @Input() search = '';
  @Input() searchPlaceholder = '';
  /** Set false to hide the search box (a filter-only toolbar). */
  @Input() searchable = true;
  @Output() searchChange = new EventEmitter<string>();
}
