import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-page-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section
      #heroSection
      class="page-hero"
      [class.is-animating]="isAnimating()"
      [attr.aria-labelledby]="headingId()"
    >
      <div class="th-container">
        <div class="page-hero-inner">
          <!-- Breadcrumb -->
          <nav
            aria-label="مسار التنقل"
            class="page-hero-nav page-hero-enter"
            style="--ph-delay: 0ms;"
          >
            <ol class="page-hero-breadcrumb">
              <li class="page-hero-crumb-item">
                <a routerLink="/" class="page-hero-crumb-link">الرئيسية</a>
              </li>
              <li class="page-hero-crumb-sep" aria-hidden="true">/</li>
              @if (parentLabel() && parentRoute()) {
                <li class="page-hero-crumb-item">
                  <a [routerLink]="parentRoute()" class="page-hero-crumb-link">
                    {{ parentLabel() }}
                  </a>
                </li>
                <li class="page-hero-crumb-sep" aria-hidden="true">/</li>
              }
              <li aria-current="page" class="page-hero-crumb-current">
                {{ breadcrumbCurrent() || title() }}
              </li>
            </ol>
          </nav>

          <!-- Optional Category Pill (e.g. Article Detail) -->
          @if (categoryPill()) {
            <div
              class="page-hero-pill-wrap page-hero-enter"
              style="--ph-delay: 70ms;"
            >
              <span class="page-hero-pill">
                <span class="page-hero-pill-dot" aria-hidden="true"></span>
                <span>{{ categoryPill() }}</span>
              </span>
            </div>
          }

          <!-- H1 (the only H1 on the page) -->
          <h1
            [attr.id]="headingId()"
            class="page-hero-title page-hero-enter m-0"
            [class.has-pill]="!!categoryPill()"
            [style.--ph-delay]="titleDelay()"
          >
            {{ title() }}
          </h1>

          <!-- Intro line -->
          @if (intro()) {
            <p
              class="page-hero-intro page-hero-enter m-0"
              [style.--ph-delay]="introDelay()"
            >
              {{ intro() }}
            </p>
          }

          <!-- Optional secondary tagline (e.g. Service Detail) -->
          @if (tagline()) {
            <p
              class="page-hero-tagline page-hero-enter m-0"
              [style.--ph-delay]="taglineDelay()"
            >
              {{ tagline() }}
            </p>
          }

          <!-- Optional Actions Row -->
          @if (hasActions()) {
            <div
              class="page-hero-actions page-hero-enter"
              [style.--ph-delay]="actionsDelay()"
            >
              <ng-content select="[hero-actions]" />
            </div>
          }

          <!-- Optional Meta Row -->
          @if (hasMeta()) {
            <div
              class="page-hero-meta page-hero-enter"
              [style.--ph-delay]="metaDelay()"
            >
              <ng-content select="[hero-meta]" />
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class PageHeroComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly heroElement = viewChild<ElementRef<HTMLElement>>('heroSection');

  readonly title = input.required<string>();
  readonly breadcrumbCurrent = input<string>('');
  readonly parentLabel = input<string>('');
  readonly parentRoute = input<string>('');
  readonly categoryPill = input<string>('');
  readonly intro = input<string>('');
  readonly tagline = input<string>('');
  readonly headingId = input<string>('page-hero-title');
  readonly hasActions = input<boolean>(false);
  readonly hasMeta = input<boolean>(false);

  protected readonly isAnimating = signal(true);

  protected readonly titleDelay = computed(() => (this.categoryPill() ? '140ms' : '70ms'));

  protected readonly introDelay = computed(() => {
    const step = this.categoryPill() ? 3 : 2;
    return `${step * 70}ms`;
  });

  protected readonly taglineDelay = computed(() => {
    let step = this.categoryPill() ? 3 : 2;
    if (this.intro()) step += 1;
    return `${step * 70}ms`;
  });

  protected readonly actionsDelay = computed(() => {
    let step = this.categoryPill() ? 3 : 2;
    if (this.intro()) step += 1;
    if (this.tagline()) step += 1;
    return `${step * 70}ms`;
  });

  protected readonly metaDelay = computed(() => {
    let step = this.categoryPill() ? 3 : 2;
    if (this.intro()) step += 1;
    if (this.tagline()) step += 1;
    if (this.hasActions()) step += 1;
    return `${step * 70}ms`;
  });

  private isReducedMotion = false;
  private mounted = false;
  private lastUrl = this.router.url;
  private rafId: number | null = null;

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

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.lastUrl = this.router.url;
      this.mounted = true;
    });

    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    });
  }
}
