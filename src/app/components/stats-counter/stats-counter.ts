import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CONFIG } from '../../data/tech-house.data';

@Component({
  selector: 'app-stats-counter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #statsRow class="grid grid-cols-3 gap-2.5 sm:gap-4">
      <div
        class="rounded-2xl border bg-white p-3 sm:p-5 flex flex-col items-start gap-1 text-right min-w-0"
        style="border-color: var(--border); box-shadow: var(--shadow-card);"
      >
        <span class="text-xl sm:text-3xl font-bold tabular-nums w-fit text-right" style="color: var(--brand);" dir="ltr">
          {{ projectsCount() }}+
        </span>
        <span class="th-small font-semibold leading-snug" style="color: var(--ink);">مشاريع قيد التنفيذ</span>
      </div>

      <div
        class="rounded-2xl border bg-white p-3 sm:p-5 flex flex-col items-start gap-1 text-right min-w-0"
        style="border-color: var(--border); box-shadow: var(--shadow-card);"
      >
        <span class="text-xl sm:text-3xl font-bold tabular-nums w-fit text-right" style="color: var(--brand);" dir="ltr">
          {{ clientsCount() }}+
        </span>
        <span class="th-small font-semibold leading-snug" style="color: var(--ink);">عملاء سعداء</span>
      </div>

      <div
        class="rounded-2xl border bg-white p-3 sm:p-5 flex flex-col items-start gap-1 text-right min-w-0"
        style="border-color: var(--border); box-shadow: var(--shadow-card);"
      >
        <span class="text-xl sm:text-3xl font-bold tabular-nums w-fit text-right" style="color: var(--brand);" dir="ltr">
          {{ solutionsCount() }}+
        </span>
        <span class="th-small font-semibold leading-snug" style="color: var(--ink);">حلول مبتكرة</span>
      </div>
    </div>
  `,
})
export class StatsCounterComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly statsRow = viewChild<ElementRef<HTMLElement>>('statsRow');

  protected readonly projectsCount = signal(0);
  protected readonly clientsCount = signal(0);
  protected readonly solutionsCount = signal(0);

  private rafId: number | null = null;
  private hasAnimated = false;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.setFinalValues();
        return;
      }

      const target = this.statsRow()?.nativeElement;
      if (!target || typeof IntersectionObserver === 'undefined') {
        this.animateCounters();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !this.hasAnimated) {
              this.animateCounters();
              observer.unobserve(target);
            }
          }
        },
        { threshold: 0.4 },
      );

      observer.observe(target);

      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
        }
      });
    });
  }

  private setFinalValues(): void {
    this.hasAnimated = true;
    this.projectsCount.set(CONFIG.stats.projects);
    this.clientsCount.set(CONFIG.stats.clients);
    this.solutionsCount.set(CONFIG.stats.solutions);
  }

  private animateCounters(): void {
    if (this.hasAnimated) return;
    this.hasAnimated = true;

    const duration = 1600;
    const start = performance.now();
    const targets = CONFIG.stats;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      this.projectsCount.set(Math.round(targets.projects * eased));
      this.clientsCount.set(Math.round(targets.clients * eased));
      this.solutionsCount.set(Math.round(targets.solutions * eased));

      if (t < 1) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.setFinalValues();
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }
}
