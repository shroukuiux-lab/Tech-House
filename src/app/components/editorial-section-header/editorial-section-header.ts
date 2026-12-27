import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-editorial-section-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="th-editorial-header">
      <div class="th-editorial-eyebrow-row">
        <span class="th-editorial-dash" aria-hidden="true"></span>
        <p class="th-editorial-eyebrow m-0">{{ eyebrow() }}</p>
      </div>
      <h2 [id]="headingId()" class="th-editorial-h2 m-0">{{ title() }}</h2>
      @if (intro()) {
        <p class="th-editorial-intro m-0">{{ intro() }}</p>
      }
    </header>
  `,
})
export class EditorialSectionHeaderComponent {
  readonly headingId = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly intro = input<string>('');
}
