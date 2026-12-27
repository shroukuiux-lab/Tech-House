import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div
      [class.th-header-row]="hideActionOnMobile()"
      [class.flex]="!hideActionOnMobile()"
      [class.flex-col]="!hideActionOnMobile()"
      [class.gap-4]="!hideActionOnMobile()"
      [class.md:flex-row]="!hideActionOnMobile() && !!actionLabel()"
      [class.md:items-end]="!hideActionOnMobile() && !!actionLabel()"
      [class.md:justify-between]="!hideActionOnMobile() && !!actionLabel()"
      [class.items-center]="centered()"
      [class.text-center]="centered()"
    >
      <div class="flex flex-col gap-2.5 min-w-0" [class.items-center]="centered()">
        <!-- Geometric title ornament -->
        <svg
          width="40"
          height="10"
          viewBox="0 0 40 10"
          fill="none"
          aria-hidden="true"
          class="w-10 h-2.5 shrink-0"
        >
          <rect x="0" y="3" width="22" height="4" rx="2" fill="#ED2924" />
          <rect x="26" y="3" width="6" height="4" rx="2" fill="#000000" fill-opacity="0.25" />
          <circle cx="37" cy="5" r="2" fill="#000000" fill-opacity="0.18" />
        </svg>

        @if (eyebrow()) {
          <p class="th-eyebrow m-0">{{ eyebrow() }}</p>
        }

        <h2 [attr.id]="headingId() || null" class="th-h2 m-0">{{ title() }}</h2>

        @if (subtitle()) {
          <p class="th-body m-0 max-w-2xl" style="color: var(--muted);">
            {{ subtitle() }}
          </p>
        }
      </div>

      @if (actionLabel() && actionRoute()) {
        <a
          [routerLink]="actionRoute()"
          [class]="hideActionOnMobile() ? 'more-link--header' : 'th-link-arrow inline-flex items-center gap-2 font-semibold text-base whitespace-nowrap shrink-0 transition-colors hover:text-[var(--brand)]'"
          [style.color]="hideActionOnMobile() ? null : 'var(--ink)'"
        >
          <span>{{ actionLabel() }}</span>
          <svg
            [class]="hideActionOnMobile() ? 'more-link-arrow' : 'th-arrow w-4 h-4 shrink-0'"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
        </a>
      }
    </div>
  `,
})
export class SectionHeadingComponent {
  readonly headingId = input<string>('');
  readonly title = input.required<string>();
  readonly eyebrow = input<string>('');
  readonly subtitle = input<string>('');
  readonly actionLabel = input<string>('');
  readonly actionRoute = input<string>('');
  readonly centered = input<boolean>(false);
  readonly hideActionOnMobile = input<boolean>(false);
}
