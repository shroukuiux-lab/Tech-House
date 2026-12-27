import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMPARISON_ROWS } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import { SectionHeadingComponent } from '../section-heading/section-heading';

@Component({
  selector: 'app-comparison-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RevealDirective, SectionHeadingComponent],
  template: `
    @if (variant() === 'editorial') {
      <section class="srv-comp-section" aria-labelledby="srv-comp-title">
        <div class="th-container flex flex-col gap-10">
          <div appReveal class="th-editorial-header">
            <div class="th-editorial-eyebrow-row">
              <span class="th-editorial-dash srv-dash-reveal" aria-hidden="true"></span>
              <p class="th-editorial-eyebrow m-0">لماذا بيت التكنولوجيا؟</p>
            </div>
            <h2 id="srv-comp-title" class="th-editorial-h2 m-0">ما الذي يميّزنا؟</h2>
            <p class="th-editorial-intro m-0">
              مقارنة صريحة بين طريقة عملنا والطريقة المعتادة لدى الوكالات التقليدية.
            </p>
          </div>

          <div appReveal class="srv-comp-card">
            <div class="srv-comp-scroll">
              <table class="srv-comp-table">
                <thead>
                  <tr class="srv-comp-head-row">
                    <th scope="col" class="srv-comp-th srv-comp-sticky-col is-head w-[24%]">
                      البند
                    </th>
                    <th scope="col" class="srv-comp-th srv-comp-th-brand w-[40%]">
                      <span class="inline-flex items-center gap-2">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
                        </svg>
                        <span>بيت التكنولوجيا</span>
                      </span>
                    </th>
                    <th scope="col" class="srv-comp-th srv-comp-th-muted w-[36%]">
                      الوكالة التقليدية
                    </th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of rows; track row.feature) {
                    <tr class="srv-comp-row">
                      <th scope="row" class="srv-comp-cell srv-comp-sticky-col srv-comp-label-col">
                        {{ row.feature }}
                      </th>
                      <td class="srv-comp-cell srv-comp-tech-col">
                        <div class="srv-comp-cell-inner">
                          <span class="srv-comp-badge is-ok" aria-hidden="true">✓</span>
                          <span class="srv-comp-tech-text">{{ row.techHouse }}</span>
                        </div>
                      </td>
                      <td class="srv-comp-cell srv-comp-agency-col">
                        <div class="srv-comp-cell-inner">
                          <span class="srv-comp-badge is-bad" aria-hidden="true">–</span>
                          <span class="srv-comp-agency-text">{{ row.traditional }}</span>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    } @else {
      <section
        class="th-section"
        [class.th-tech-band]="patterned()"
        [class.th-tech-band--comparison]="patterned()"
      >
        @if (patterned()) {
          <div class="th-tech-band__hex-corner th-tech-band__hex-corner--tr" aria-hidden="true"></div>
          <div class="th-tech-band__hex-corner th-tech-band__hex-corner--bl" aria-hidden="true"></div>
          <svg
            class="th-tech-band__circuit th-tech-band__circuit--comp-tr"
            viewBox="0 0 320 220"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M320 34 H244 L204 74 H132"
              stroke="#1A1A1A"
              stroke-opacity="0.11"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M320 92 H258 L224 126 H172"
              stroke="#ED2924"
              stroke-opacity="0.24"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M244 34 V0"
              stroke="#1A1A1A"
              stroke-opacity="0.08"
              stroke-width="1.25"
              stroke-linecap="round"
            />
            <circle cx="132" cy="74" r="3.5" fill="#FFFFFF" stroke="#1A1A1A" stroke-opacity="0.22" stroke-width="1.25" />
            <circle cx="172" cy="126" r="3.5" fill="#FFFFFF" stroke="#ED2924" stroke-opacity="0.45" stroke-width="1.25" />
            <circle cx="172" cy="126" r="1.4" fill="#ED2924" fill-opacity="0.55" />
            <circle cx="244" cy="34" r="2.25" fill="#1A1A1A" fill-opacity="0.16" />
          </svg>
          <svg
            class="th-tech-band__circuit th-tech-band__circuit--comp-bl"
            viewBox="0 0 320 220"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M320 42 H240 L198 84 H118"
              stroke="#1A1A1A"
              stroke-opacity="0.1"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M320 108 H254 L222 140 H164"
              stroke="#ED2924"
              stroke-opacity="0.22"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M254 108 V0"
              stroke="#1A1A1A"
              stroke-opacity="0.075"
              stroke-width="1.25"
              stroke-linecap="round"
            />
            <circle cx="118" cy="84" r="3.5" fill="#FFFFFF" stroke="#1A1A1A" stroke-opacity="0.2" stroke-width="1.25" />
            <circle cx="164" cy="140" r="3.5" fill="#FFFFFF" stroke="#ED2924" stroke-opacity="0.42" stroke-width="1.25" />
            <circle cx="164" cy="140" r="1.4" fill="#ED2924" fill-opacity="0.52" />
            <circle cx="254" cy="108" r="2.25" fill="#ED2924" fill-opacity="0.35" />
          </svg>
        }
        <div class="th-container flex flex-col gap-12 relative z-[1]">
          <div appReveal>
            <app-section-heading
              eyebrow="لماذا بيت التكنولوجيا؟"
              title="ما الذي يميّزنا؟"
              subtitle="مقارنة صريحة بين طريقة عملنا والطريقة المعتادة لدى الوكالات التقليدية."
            />
          </div>

          <!-- Comparison Table (scrolls horizontally on phone with sticky first column) -->
          <div
            appReveal
            class="overflow-x-auto rounded-[1.25rem] border bg-white"
            style="border-color: var(--border); box-shadow: var(--shadow-card);"
          >
            <table class="w-full min-w-[40rem] border-collapse text-right">
              <thead>
                <tr class="border-b" style="border-color: var(--border);">
                  <th
                    scope="col"
                    class="sticky right-0 z-10 bg-white px-5 py-4 text-sm font-bold w-[24%]"
                    style="color: var(--ink);"
                  >
                    البند
                  </th>
                  <th
                    scope="col"
                    class="px-5 py-4 text-sm font-bold w-[40%]"
                    style="background-color: var(--brand); color: #ffffff;"
                  >
                    بيت التكنولوجيا
                  </th>
                  <th
                    scope="col"
                    class="px-5 py-4 text-sm font-bold w-[36%]"
                    style="color: var(--muted);"
                  >
                    الوكالة التقليدية
                  </th>
                </tr>
              </thead>
              <tbody>
                @for (row of rows; track row.feature) {
                  <tr class="border-b last:border-b-0" style="border-color: var(--border);">
                    <th
                      scope="row"
                      class="sticky right-0 z-10 bg-white px-5 py-4 text-sm font-semibold align-top"
                      style="color: var(--ink);"
                    >
                      {{ row.feature }}
                    </th>
                    <td
                      class="px-5 py-4 text-sm align-top"
                      style="background-color: rgba(237, 41, 36, 0.05); color: var(--ink);"
                    >
                      <div class="flex items-start gap-2.5">
                        <span
                          class="font-bold text-base leading-none mt-0.5 shrink-0"
                          style="color: var(--ok);"
                          aria-hidden="true"
                          >✓</span
                        >
                        <span class="font-medium leading-relaxed">{{ row.techHouse }}</span>
                      </div>
                    </td>
                    <td class="px-5 py-4 text-sm align-top" style="color: var(--muted);">
                      <div class="flex items-start gap-2.5">
                        <span
                          class="font-bold text-base leading-none mt-0.5 shrink-0"
                          style="color: var(--bad);"
                          aria-hidden="true"
                          >–</span
                        >
                        <span class="leading-relaxed">{{ row.traditional }}</span>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (showActions()) {
            <div appReveal class="flex flex-wrap items-center gap-4">
              <a routerLink="/الخدمات" class="th-btn th-btn-primary">
                <span>احصل على خدماتنا</span>
                <svg
                  class="th-arrow w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </a>
              <a routerLink="/اتصل-بنا" class="th-btn th-btn-outline">
                <span>احجز موعدك</span>
              </a>
            </div>
          }
        </div>
      </section>
    }
  `,
})
export class ComparisonBlockComponent {
  readonly showActions = input<boolean>(true);
  readonly variant = input<'default' | 'editorial'>('default');
  readonly patterned = input<boolean>(false);
  protected readonly rows = COMPARISON_ROWS;
}
