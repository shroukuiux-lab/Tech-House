import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';

export type DarkHeroIcon =
  | 'house'
  | 'palette'
  | 'megaphone'
  | 'document'
  | 'target'
  | 'video'
  | 'seo'
  | 'social'
  | 'chip'
  | 'browser'
  | 'smartphone'
  | 'nodes'
  | 'briefcase'
  | 'grid'
  | 'users'
  | 'clock'
  | 'map-pin'
  | 'award'
  | 'sparkles'
  | 'calendar'
  | 'user'
  | 'book'
  | 'layers'
  | 'globe'
  | 'code'
  | 'chat'
  | 'phone'
  | 'mail'
  | 'whatsapp'
  | 'check';

export interface DarkHeroButton {
  label: string;
  variant: 'primary' | 'outline';
  routerLink?: string;
  href?: string;
  external?: boolean;
  scrollTarget?: string;
  hasArrow?: boolean;
}

export interface DarkHeroSatellite {
  icon: DarkHeroIcon;
  label: string;
  ltr?: boolean;
  noTruncate?: boolean;
}

interface PositionedSatellite {
  icon: DarkHeroIcon;
  label: string;
  fullLabel: string;
  ltr: boolean;
  noTruncate: boolean;
  x: number;
  y: number;
  pillPos: 'left' | 'right' | 'below';
  svgPath: string;
  offsetPath: string;
  nodeX: number;
  nodeY: number;
  enterDelay: string;
  floatDelay: string;
  dotDelay: string;
}

function truncateLabel(raw: string, maxLen = 18): string {
  const clean = raw.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function buildCircuitGeometry(
  sx: number,
  sy: number,
  scale = 1,
): { svgPath: string; offsetPath: string; nodeX: number; nodeY: number } {
  const cx = 50;
  const cy = 50;
  const dx = sx - cx;
  const dy = sy - cy;
  const dist = Math.hypot(dx, dy) || 1;
  const nodeBack = 8.8;
  const nx = Number((sx - (dx / dist) * nodeBack).toFixed(2));
  const ny = Number((sy - (dy / dist) * nodeBack).toFixed(2));

  const ndx = nx - cx;
  const ndy = ny - cy;
  const adx = Math.abs(ndx);
  const ady = Math.abs(ndy);

  const pts: [number, number][] = [[cx, cy]];

  if (adx < 1.5) {
    // Vertical line with subtle 45° PCB jog
    const dirY = ndy >= 0 ? 1 : -1;
    const jogX = cx + (sy < cy ? 4 : -4);
    const j1Y = Number((cy + dirY * 10).toFixed(2));
    const j2Y = Number((j1Y + dirY * 4).toFixed(2));
    const j3Y = Number((ny - dirY * 4).toFixed(2));
    pts.push([cx, j1Y], [jogX, j2Y], [jogX, j3Y], [nx, ny]);
  } else if (ady < 1.5) {
    // Horizontal line with subtle 45° PCB jog
    const dirX = ndx >= 0 ? 1 : -1;
    const jogY = cy + (sx > cx ? -4 : 4);
    const j1X = Number((cx + dirX * 10).toFixed(2));
    const j2X = Number((j1X + dirX * 4).toFixed(2));
    const j3X = Number((nx - dirX * 4).toFixed(2));
    pts.push([j1X, cy], [j2X, jogY], [j3X, jogY], [nx, ny]);
  } else if (Math.abs(adx - ady) < 1.5) {
    // Pure 45° diagonal
    pts.push([nx, ny]);
  } else if (adx > ady) {
    const mx = Number((cx + Math.sign(ndx) * (adx - ady)).toFixed(2));
    pts.push([mx, cy], [nx, ny]);
  } else {
    const my = Number((cy + Math.sign(ndy) * (ady - adx)).toFixed(2));
    pts.push([cx, my], [nx, ny]);
  }

  const toCmd = (factor: number): string =>
    pts
      .map(([px, py], idx) => {
        const vx = (px * factor).toFixed(1);
        const vy = (py * factor).toFixed(1);
        return idx === 0 ? `M ${vx} ${vy}` : `L ${vx} ${vy}`;
      })
      .join(' ');

  return {
    svgPath: toCmd(1),
    offsetPath: `path('${toCmd(scale / 100)}')`,
    nodeX: nx,
    nodeY: ny,
  };
}

@Component({
  selector: 'app-dark-page-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section
      #heroSection
      class="page-hero--dark"
      [class.is-overlap-hero]="overlapPadding()"
      [class.is-animating]="isAnimating()"
      [attr.aria-labelledby]="headingId()"
    >
      <!-- Decorative background layers (glow, hexagon grid, circuit traces) -->
      <div class="dph-glow" aria-hidden="true"></div>
      <div class="dph-hex" aria-hidden="true"></div>

      <svg
        class="dph-bg-circuit"
        viewBox="0 0 520 320"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 70 H140 L185 115 H275"
          stroke="#ffffff"
          stroke-opacity="0.14"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="283" cy="115" r="5" stroke="#ffffff" stroke-opacity="0.14" stroke-width="2" />

        <path
          d="M0 155 H95 L135 195 H215"
          stroke="#ffffff"
          stroke-opacity="0.14"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="223" cy="195" r="5" stroke="#ffffff" stroke-opacity="0.14" stroke-width="2" />

        <path
          d="M0 245 H170 L210 285 H320"
          stroke="#ffffff"
          stroke-opacity="0.14"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="328" cy="285" r="5" stroke="#ffffff" stroke-opacity="0.14" stroke-width="2" />
      </svg>

      <div class="th-container dph-container">
        <div class="dph-grid" [class.has-no-art]="!showArt()">
          <!-- Text Column (Right in RTL) -->
          <div class="dph-text" [class.is-full-width]="!showArt()">
            <!-- Breadcrumb -->
            <nav
              aria-label="مسار التنقل"
              class="dph-nav dph-enter"
              style="--dph-delay: 0ms;"
            >
              <ol class="dph-breadcrumb">
                <li class="dph-crumb-item">
                  <a routerLink="/" class="dph-crumb-link">الرئيسية</a>
                </li>
                <li class="dph-crumb-sep" aria-hidden="true">/</li>
                @if (parentLabel() && parentRoute()) {
                  <li class="dph-crumb-item">
                    <a [routerLink]="parentRoute()" class="dph-crumb-link">
                      {{ parentLabel() }}
                    </a>
                  </li>
                  <li class="dph-crumb-sep" aria-hidden="true">/</li>
                }
                <li aria-current="page" class="dph-crumb-current">
                  {{ breadcrumbCurrent() || title() }}
                </li>
              </ol>
            </nav>

            <!-- Optional Status Pill -->
            @if (pill()) {
              <div class="dph-pill-wrap dph-enter" style="--dph-delay: 70ms;">
                <span class="dph-pill">
                  <span class="dph-pill-dot" aria-hidden="true"></span>
                  <span>{{ pill() }}</span>
                </span>
              </div>
            }

            <!-- H1 (Only H1 on the page) -->
            <h1
              [attr.id]="headingId()"
              class="dph-title dph-enter m-0"
              [class.has-pill]="!!pill()"
              [style.--dph-delay]="titleDelay()"
            >
              {{ title() }}
            </h1>

            <!-- Primary Intro Line -->
            @if (intro()) {
              <p
                class="dph-intro dph-enter m-0"
                [style.--dph-delay]="introDelay()"
              >
                {{ intro() }}
              </p>
            }

            <!-- Optional Secondary Text (e.g. Service Tagline) -->
            @if (secondary()) {
              <p
                class="dph-secondary dph-enter m-0"
                [style.--dph-delay]="secondaryDelay()"
              >
                {{ secondary() }}
              </p>
            }

            <!-- Optional Actions Row -->
            @if (buttons().length > 0) {
              <div
                class="dph-actions dph-enter"
                [style.--dph-delay]="actionsDelay()"
              >
                @for (btn of buttons(); track btn.label) {
                  @if (btn.routerLink) {
                    <a
                      [routerLink]="btn.routerLink"
                      class="dph-btn"
                      [class.dph-btn-primary]="btn.variant === 'primary'"
                      [class.dph-btn-outline]="btn.variant === 'outline'"
                    >
                      <span>{{ btn.label }}</span>
                      @if (btn.variant === 'primary' || btn.hasArrow) {
                        <svg
                          class="dph-arrow w-4 h-4 shrink-0"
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
                      }
                    </a>
                  } @else if (btn.href) {
                    <a
                      [href]="btn.href"
                      [attr.target]="btn.external ? '_blank' : null"
                      [attr.rel]="btn.external ? 'noopener noreferrer' : null"
                      class="dph-btn"
                      [class.dph-btn-primary]="btn.variant === 'primary'"
                      [class.dph-btn-outline]="btn.variant === 'outline'"
                    >
                      <span>{{ btn.label }}</span>
                      @if (btn.variant === 'primary' || btn.hasArrow) {
                        <svg
                          class="dph-arrow w-4 h-4 shrink-0"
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
                      }
                    </a>
                  } @else {
                    <button
                      type="button"
                      (click)="onButtonClick(btn, $event)"
                      class="dph-btn"
                      [class.dph-btn-primary]="btn.variant === 'primary'"
                      [class.dph-btn-outline]="btn.variant === 'outline'"
                    >
                      <span>{{ btn.label }}</span>
                      @if (btn.variant === 'primary' || btn.hasArrow) {
                        <svg
                          class="dph-arrow w-4 h-4 shrink-0"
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
                      }
                    </button>
                  }
                }
              </div>
            }

            <!-- Optional Chips Row -->
            @if (chips().length > 0) {
              <div
                class="dph-chips dph-enter"
                [style.--dph-delay]="chipsDelay()"
              >
                @for (chip of chips(); track chip) {
                  <span class="dph-chip">{{ chip }}</span>
                }
              </div>
            }
          </div>

          <!-- Art Stage (Left Column in RTL) -->
          @if (showArt()) {
            <div #artStage class="dph-art" aria-hidden="true">
              <!-- Circuit Lines & Ring-Nodes -->
              <svg class="dph-art-svg" viewBox="0 0 100 100" fill="none">
                @for (sat of positionedSatellites(); track $index) {
                  <path
                    [attr.d]="sat.svgPath"
                    stroke="#ffffff"
                    stroke-opacity="0.18"
                    stroke-width="0.45"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle
                    [attr.cx]="sat.nodeX"
                    [attr.cy]="sat.nodeY"
                    r="1.35"
                    fill="#141414"
                    stroke="#ffffff"
                    stroke-opacity="0.36"
                    stroke-width="0.45"
                  />
                }
              </svg>

              <!-- Travelling Red Dots along Circuit Lines -->
              @for (sat of positionedSatellites(); track $index) {
                <span
                  class="dph-dot"
                  [style.offset-path]="sat.offsetPath"
                  [style.--dot-delay]="sat.dotDelay"
                ></span>
              }

              <!-- Central Red Square with White Line Icon -->
              <div class="dph-center-box">
                <div class="dph-center-icon" [class.has-image]="!!centerImage()">
                  @if (centerImage()) {
                    <img
                      [src]="centerImage()"
                      [alt]="centerImageAlt()"
                      referrerpolicy="no-referrer"
                    />
                  } @else {
                  @switch (icon()) {
                    @case ('house') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 10.5 12 3l9 7.5" />
                        <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
                      </svg>
                    }
                    @case ('palette') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2z" />
                        <circle cx="8" cy="10" r="1" />
                        <circle cx="12" cy="7" r="1" />
                        <circle cx="16.5" cy="10.5" r="1" />
                        <circle cx="7.5" cy="14.5" r="1" />
                      </svg>
                    }
                    @case ('megaphone') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m3 11 18-5v12L3 14v-3z" />
                        <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                      </svg>
                    }
                    @case ('document') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <path d="M14 2v6h6" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <line x1="10" y1="9" x2="8" y2="9" />
                      </svg>
                    }
                    @case ('target') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="9" />
                        <circle cx="12" cy="12" r="5" />
                        <circle cx="12" cy="12" r="1.5" />
                      </svg>
                    }
                    @case ('video') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="6" width="14" height="12" rx="2" />
                        <path d="m22 8-6 4 6 4V8Z" />
                      </svg>
                    }
                    @case ('seo') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="10.5" cy="10.5" r="7.5" />
                        <path d="m21 21-5.2-5.2" />
                        <path d="m7 12.5 2-2 1.5 1.5 3-3.5" />
                      </svg>
                    }
                    @case ('social') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
                        <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
                      </svg>
                    }
                    @case ('chip') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                        <path d="M12 9.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                      </svg>
                    }
                    @case ('browser') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2.5" />
                        <line x1="2" y1="9" x2="22" y2="9" />
                        <path d="m10 13-2 2 2 2" />
                        <path d="m14 13 2 2-2 2" />
                      </svg>
                    }
                    @case ('smartphone') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="6" y="2" width="12" height="20" rx="2.5" />
                        <line x1="10" y1="18.5" x2="14" y2="18.5" />
                      </svg>
                    }
                    @case ('nodes') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="6" height="6" rx="1.5" />
                        <rect x="15" y="3" width="6" height="6" rx="1.5" />
                        <rect x="9" y="15" width="6" height="6" rx="1.5" />
                        <path d="M9 6h6" />
                        <path d="M6 9v3l3 3" />
                        <path d="M18 9v3l-3 3" />
                      </svg>
                    }
                    @case ('briefcase') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="2" y="7" width="20" height="14" rx="2" />
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                      </svg>
                    }
                    @case ('grid') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="7" height="7" rx="1.5" />
                        <rect x="14" y="3" width="7" height="7" rx="1.5" />
                        <rect x="3" y="14" width="7" height="7" rx="1.5" />
                        <rect x="14" y="14" width="7" height="7" rx="1.5" />
                      </svg>
                    }
                    @case ('users') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    }
                    @case ('chat') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                        <path d="M8.5 11.5h7" />
                        <path d="M8.5 14.5h4.5" />
                      </svg>
                    }
                    @case ('layers') {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                    }
                    @default {
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="4" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    }
                  }
                  }
                </div>
              </div>

              <!-- Satellite Squares with Icon + White Pill Label -->
              @for (sat of positionedSatellites(); track $index) {
                <div
                  class="dph-sat-anchor"
                  [style.left.%]="sat.x"
                  [style.top.%]="sat.y"
                  [style.--sat-enter]="sat.enterDelay"
                  [style.--sat-float]="sat.floatDelay"
                >
                  <div class="dph-sat-float">
                    <div class="dph-sat-box">
                      <span class="dph-sat-icon">
                        @switch (sat.icon) {
                          @case ('palette') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2z" />
                              <circle cx="8" cy="10" r="1" />
                              <circle cx="12" cy="7" r="1" />
                            </svg>
                          }
                          @case ('megaphone') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="m3 11 18-5v12L3 14v-3z" />
                              <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                            </svg>
                          }
                          @case ('document') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                              <path d="M14 2v6h6" />
                              <line x1="16" y1="13" x2="8" y2="13" />
                            </svg>
                          }
                          @case ('target') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="12" cy="12" r="9" />
                              <circle cx="12" cy="12" r="4" />
                            </svg>
                          }
                          @case ('video') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="6" width="14" height="12" rx="2" />
                              <path d="m22 8-6 4 6 4V8Z" />
                            </svg>
                          }
                          @case ('seo') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="10.5" cy="10.5" r="7.5" />
                              <path d="m21 21-5.2-5.2" />
                            </svg>
                          }
                          @case ('social') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
                            </svg>
                          }
                          @case ('chip') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="6" y="6" width="12" height="12" rx="2" />
                              <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                            </svg>
                          }
                          @case ('browser') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="4" width="20" height="16" rx="2.5" />
                              <line x1="2" y1="9" x2="22" y2="9" />
                            </svg>
                          }
                          @case ('smartphone') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="6" y="2" width="12" height="20" rx="2.5" />
                              <line x1="10" y1="18.5" x2="14" y2="18.5" />
                            </svg>
                          }
                          @case ('nodes') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="6" cy="6" r="3" />
                              <circle cx="18" cy="6" r="3" />
                              <circle cx="12" cy="18" r="3" />
                              <path d="M8.5 7.5 11 15M15.5 7.5 13 15" />
                            </svg>
                          }
                          @case ('briefcase') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="7" width="20" height="14" rx="2" />
                              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                          }
                          @case ('users') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                              <circle cx="9" cy="7" r="4" />
                            </svg>
                          }
                          @case ('clock') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="12" cy="12" r="9" />
                              <polyline points="12 7 12 12 15.5 14" />
                            </svg>
                          }
                          @case ('map-pin') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                          }
                          @case ('award') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="12" cy="9" r="6" />
                              <path d="m15.5 14 1.5 8-5-3-5 3 1.5-8" />
                            </svg>
                          }
                          @case ('sparkles') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
                            </svg>
                          }
                          @case ('calendar') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="3" y="4" width="18" height="18" rx="2" />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                          }
                          @case ('user') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                          }
                          @case ('layers') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <polygon points="12 2 2 7 12 12 22 7 12 2" />
                              <polyline points="2 17 12 22 22 17" />
                              <polyline points="2 12 12 17 22 12" />
                            </svg>
                          }
                          @case ('code') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <polyline points="16 18 22 12 16 6" />
                              <polyline points="8 6 2 12 8 18" />
                            </svg>
                          }
                          @case ('phone') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                          }
                          @case ('mail') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="4" width="20" height="16" rx="2" />
                              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                          }
                          @case ('whatsapp') {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                              <path d="M9.5 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.5-.1.7l-.5.6c-.1.1-.1.3 0 .5.6.9 1.3 1.6 2.2 2.2.2.1.4.1.5 0l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.4.5-2.5.2-1.3-.4-2.8-1.3-4.1-2.6-1.3-1.3-2.2-2.8-2.6-4.1-.3-1.1-.1-2 .2-2.5z" />
                            </svg>
                          }
                          @default {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <circle cx="12" cy="12" r="9" />
                              <path d="m9 12 2 2 4-4" />
                            </svg>
                          }
                        }
                      </span>
                    </div>
                    <span
                      [attr.dir]="sat.ltr ? 'ltr' : 'rtl'"
                      [attr.title]="sat.fullLabel"
                      class="dph-sat-pill"
                      [class.is-left]="sat.pillPos === 'left'"
                      [class.is-right]="sat.pillPos === 'right'"
                      [class.is-below]="sat.pillPos === 'below'"
                      [class.is-ltr]="sat.ltr"
                      [class.is-untruncated]="sat.noTruncate"
                    >
                      {{ sat.label }}
                    </span>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class DarkPageHeroComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly documentRef = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly heroElement = viewChild<ElementRef<HTMLElement>>('heroSection');
  private readonly artStageEl = viewChild<ElementRef<HTMLElement>>('artStage');

  readonly headingId = input<string>('dark-hero-title');
  readonly breadcrumbCurrent = input<string>('');
  readonly parentLabel = input<string>('');
  readonly parentRoute = input<string>('');
  readonly pill = input<string>('');
  readonly overlapPadding = input<boolean>(false);
  readonly title = input.required<string>();
  readonly intro = input<string>('');
  readonly secondary = input<string>('');
  readonly buttons = input<DarkHeroButton[]>([]);
  readonly chips = input<string[]>([]);
  readonly icon = input<DarkHeroIcon>('house');
  readonly centerImage = input<string>('');
  readonly centerImageAlt = input<string>('');
  readonly satellites = input<DarkHeroSatellite[]>([]);
  readonly artMode = input<'auto' | 'constellation-6'>('auto');

  readonly actionClick = output<DarkHeroButton>();

  protected readonly isAnimating = signal(true);
  private readonly stageWidth = signal(416);

  protected readonly validSatellites = computed(() => {
    const limit = this.artMode() === 'constellation-6' ? 6 : 4;
    return this.satellites()
      .filter((s) => s.label && s.label.trim().length > 0)
      .slice(0, limit);
  });

  protected readonly showArt = computed(() => this.validSatellites().length >= 2);

  protected readonly positionedSatellites = computed<PositionedSatellite[]>(() => {
    const list = this.validSatellites();
    const count = list.length;
    if (count < 2) return [];

    const size = this.stageWidth();

    let slots: { x: number; y: number; pillPos: 'left' | 'right' | 'below' }[];

    if (this.artMode() === 'constellation-6' || count === 6) {
      slots = [
        { x: 50, y: 15, pillPos: 'right' },
        { x: 80, y: 33, pillPos: 'below' },
        { x: 80, y: 67, pillPos: 'below' },
        { x: 50, y: 85, pillPos: 'right' },
        { x: 20, y: 67, pillPos: 'below' },
        { x: 20, y: 33, pillPos: 'below' },
      ];
    } else if (count === 4) {
      slots = [
        { x: 71.5, y: 27, pillPos: 'right' },
        { x: 28.5, y: 27, pillPos: 'left' },
        { x: 28.5, y: 73, pillPos: 'left' },
        { x: 71.5, y: 73, pillPos: 'right' },
      ];
    } else if (count === 3) {
      slots = [
        { x: 50, y: 18, pillPos: 'right' },
        { x: 75, y: 67, pillPos: 'right' },
        { x: 25, y: 67, pillPos: 'left' },
      ];
    } else {
      // count === 2
      slots = [
        { x: 28.5, y: 28.5, pillPos: 'left' },
        { x: 71.5, y: 71.5, pillPos: 'right' },
      ];
    }

    const floatDelays = ['0s', '1.4s', '2.8s', '0.7s', '2.1s', '3.5s'];

    return list.map((sat, idx) => {
      const slot = slots[idx] ?? slots[0];
      const geo = buildCircuitGeometry(slot.x, slot.y, size);
      return {
        icon: sat.icon,
        label: sat.noTruncate ? sat.label.trim() : truncateLabel(sat.label, 18),
        fullLabel: sat.label.trim(),
        ltr: !!sat.ltr,
        noTruncate: !!sat.noTruncate,
        x: slot.x,
        y: slot.y,
        pillPos: slot.pillPos,
        svgPath: geo.svgPath,
        offsetPath: geo.offsetPath,
        nodeX: geo.nodeX,
        nodeY: geo.nodeY,
        enterDelay: `${160 + idx * 80}ms`,
        floatDelay: floatDelays[idx % floatDelays.length],
        dotDelay: `${(idx * 0.75).toFixed(2)}s`,
      };
    });
  });

  protected readonly titleDelay = computed(() => (this.pill() ? '140ms' : '70ms'));

  protected readonly introDelay = computed(() => (this.pill() ? '210ms' : '140ms'));

  protected readonly secondaryDelay = computed(() => {
    let step = this.pill() ? 3 : 2;
    if (this.intro()) step += 1;
    return `${step * 70}ms`;
  });

  protected readonly actionsDelay = computed(() => {
    let step = this.pill() ? 3 : 2;
    if (this.intro()) step += 1;
    if (this.secondary()) step += 1;
    return `${step * 70}ms`;
  });

  protected readonly chipsDelay = computed(() => {
    let step = this.pill() ? 3 : 2;
    if (this.intro()) step += 1;
    if (this.secondary()) step += 1;
    if (this.buttons().length > 0) step += 1;
    return `${step * 70}ms`;
  });

  private isReducedMotion = false;
  private mounted = false;
  private lastUrl = this.router.url;
  private rafId: number | null = null;
  private readonly browserReady = signal(false);

  constructor() {
    this.router.events
      .pipe(
        filter((ev): ev is NavigationEnd => ev instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((ev) => {
        if (!this.mounted || this.isReducedMotion) return;
        const nextUrl = ev.urlAfterRedirects || ev.url;
        if (nextUrl === this.lastUrl) return;
        this.lastUrl = nextUrl;

        this.isAnimating.set(false);
        if (this.rafId !== null) cancelAnimationFrame(this.rafId);
        this.rafId = requestAnimationFrame(() => {
          this.rafId = null;
          this.isAnimating.set(true);
        });
      });

    effect((onCleanup) => {
      if (!this.browserReady()) return;
      const stage = this.artStageEl()?.nativeElement;
      if (!stage) return;

      const w = stage.clientWidth;
      if (w > 0) this.stageWidth.set(w);

      if (typeof ResizeObserver === 'undefined') return;
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const nw = entry.contentRect.width;
          if (nw > 0) this.stageWidth.set(Math.round(nw));
        }
      });
      ro.observe(stage);
      onCleanup(() => ro.disconnect());
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.lastUrl = this.router.url;
      this.mounted = true;
      this.browserReady.set(true);
    });

    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    });
  }

  protected onButtonClick(btn: DarkHeroButton, event: Event): void {
    event.preventDefault();
    this.actionClick.emit(btn);
    if (!isPlatformBrowser(this.platformId) || !btn.scrollTarget) return;
    const target = this.documentRef.getElementById(btn.scrollTarget);
    if (!target) return;
    target.scrollIntoView({
      behavior: this.isReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }
}
