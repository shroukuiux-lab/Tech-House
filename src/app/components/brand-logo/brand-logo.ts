import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { CONFIG } from '../../data/tech-house.data';

@Component({
  selector: 'app-brand-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'color') {
      @if (!colorImgFailed()) {
        <img
          [src]="src() || config.logo"
          alt="بيت التكنولوجيا - Technology House"
          [class]="heightClass() + ' w-auto object-contain'"
          referrerpolicy="no-referrer"
          (error)="colorImgFailed.set(true)"
        />
      } @else {
        <!-- Crisp vertical lockup matching TEH_V_1.png (red house with circuit nodes, black Arabic, red English) -->
        <svg
          viewBox="0 0 116 144"
          fill="none"
          role="img"
          aria-label="بيت التكنولوجيا - Technology House"
          [class]="heightClass() + ' w-auto shrink-0'"
        >
          <!-- Red House with Circuit Nodes -->
          <path
            d="M22 48L58 18L94 48V86H74V57H42V86H22V48Z"
            stroke="#ED2924"
            stroke-width="6"
            stroke-linejoin="round"
          />
          <path d="M58 18V39M58 39H72M58 39L46 49" stroke="#ED2924" stroke-width="4" stroke-linecap="round" />
          <circle cx="58" cy="39" r="4.5" fill="#ED2924" />
          <circle cx="72" cy="39" r="4" fill="#ED2924" />
          <circle cx="46" cy="49" r="4" fill="#ED2924" />
          <!-- Black Arabic wordmark -->
          <text
            x="58"
            y="112"
            text-anchor="middle"
            fill="#000000"
            font-family="IBM Plex Sans Arabic, Tahoma, sans-serif"
            font-size="17"
            font-weight="700"
          >
            بيت التكنولوجيا
          </text>
          <!-- Red English subtitle -->
          <text
            x="58"
            y="132"
            text-anchor="middle"
            fill="#ED2924"
            font-family="IBM Plex Sans Arabic, sans-serif"
            font-size="8.8"
            font-weight="700"
          >
            TECHNOLOGY HOUSE
          </text>
        </svg>
      }
    } @else {
      <!-- Light variant for black surfaces: try logoLight, else color logo inside a white rounded chip -->
      @if (!lightImgFailed()) {
        <img
          [src]="src() || config.logoLight"
          alt="بيت التكنولوجيا - Technology House"
          [class]="heightClass() + ' w-auto object-contain'"
          referrerpolicy="no-referrer"
          (error)="lightImgFailed.set(true)"
        />
      } @else {
        <span
          class="inline-flex items-center justify-center bg-white"
          style="padding: 0.75rem; border-radius: 0.75rem;"
        >
          @if (!colorImgFailed()) {
            <img
              [src]="config.logo"
              alt="بيت التكنولوجيا - Technology House"
              [class]="heightClass() + ' w-auto object-contain'"
              referrerpolicy="no-referrer"
              (error)="colorImgFailed.set(true)"
            />
          } @else {
            <svg
              viewBox="0 0 116 144"
              fill="none"
              role="img"
              aria-label="بيت التكنولوجيا - Technology House"
              [class]="heightClass() + ' w-auto shrink-0'"
            >
              <path
                d="M22 48L58 18L94 48V86H74V57H42V86H22V48Z"
                stroke="#ED2924"
                stroke-width="6"
                stroke-linejoin="round"
              />
              <path d="M58 18V39M58 39H72M58 39L46 49" stroke="#ED2924" stroke-width="4" stroke-linecap="round" />
              <circle cx="58" cy="39" r="4.5" fill="#ED2924" />
              <circle cx="72" cy="39" r="4" fill="#ED2924" />
              <circle cx="46" cy="49" r="4" fill="#ED2924" />
              <text
                x="58"
                y="112"
                text-anchor="middle"
                fill="#000000"
                font-family="IBM Plex Sans Arabic, Tahoma, sans-serif"
                font-size="17"
                font-weight="700"
              >
                بيت التكنولوجيا
              </text>
              <text
                x="58"
                y="132"
                text-anchor="middle"
                fill="#ED2924"
                font-family="IBM Plex Sans Arabic, sans-serif"
                font-size="8.8"
                font-weight="700"
              >
                TECHNOLOGY HOUSE
              </text>
            </svg>
          }
        </span>
      }
    }
  `,
})
export class BrandLogoComponent {
  readonly variant = input<'color' | 'light'>('color');
  readonly heightClass = input<string>('h-12 sm:h-14');
  readonly src = input<string>('');

  protected readonly config = CONFIG;
  protected readonly colorImgFailed = signal(false);
  protected readonly lightImgFailed = signal(false);
}
