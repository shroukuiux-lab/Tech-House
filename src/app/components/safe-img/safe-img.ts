import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-safe-img',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!failed()) {
      <img
        [src]="src()"
        [alt]="alt()"
        [class]="imgClass()"
        referrerpolicy="no-referrer"
        (error)="failed.set(true)"
      />
    } @else {
      <div
        class="w-full h-full flex items-center justify-center p-6 text-center rounded-[inherit]"
        style="background-color: var(--bg-soft); color: var(--muted);"
        role="img"
        [attr.aria-label]="alt()"
      >
        <span class="th-small font-medium leading-relaxed">{{ alt() }}</span>
      </div>
    }
  `,
})
export class SafeImgComponent {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly imgClass = input<string>('w-full h-full object-cover');
  protected readonly failed = signal(false);
}
