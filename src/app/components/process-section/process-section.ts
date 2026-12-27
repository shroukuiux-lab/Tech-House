import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PROCESS_STEPS } from '../../data/tech-house.data';
import { EditorialSectionHeaderComponent } from '../editorial-section-header/editorial-section-header';

type ProcessPhase = 'idle' | 'drawing' | 'active' | 'reduced';

@Component({
  selector: 'app-process-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EditorialSectionHeaderComponent],
  template: `
    <section
      #sectionEl
      id="process"
      aria-labelledby="process-title"
      class="th-section process-section"
      style="background-color: var(--bg);"
    >
      <div class="th-container">
        <div class="th-editorial-stack">
          <app-editorial-section-header
            headingId="process-title"
            eyebrow="خطوات العمل"
            title="كيف نعمل"
            intro="أربع خطوات واضحة تأخذ فكرتك إلى نتيجة قابلة للقياس."
          />

          <div class="process-content">
            <div
              class="process-rail-wrap"
              (mouseleave)="onStepsMouseLeave()"
            >
              <!-- Desktop continuous horizontal rail (≥1024px) -->
              <div class="process-rail-desktop" aria-hidden="true">
                <div class="process-rail-track-bg"></div>
                <div
                  class="process-rail-track-fill"
                  [class.is-drawing]="phase() === 'drawing'"
                  [class.is-active]="phase() === 'active'"
                  [style.transform]="'scaleX(' + desktopScale() + ')'"
                ></div>
              </div>

              <ol
                class="process-grid"
                [class.is-reduced]="phase() === 'reduced'"
              >
                @for (step of steps; track step.num; let idx = $index) {
                  <li
                    class="process-step"
                    tabindex="0"
                    [class.is-step-active]="isStepActive(idx)"
                    [class.is-step-revealed]="revealedSteps()[idx]"
                    [class.is-node-reached]="reachedNodes()[idx]"
                    [class.is-node-popping]="poppingNodes()[idx]"
                    (mouseenter)="onStepHover(idx)"
                    (focusin)="onStepFocus(idx)"
                    (focusout)="onStepFocusOut($event)"
                    (pointerdown)="onStepPointerDown($event)"
                    (click)="onStepClick(idx)"
                    (keydown.enter)="onStepActivateKey(idx)"
                    (keydown.space)="onStepSpaceKey($event, idx)"
                  >
                    <!-- Tablet row horizontal rail (640–1023px: rail per row, anchored at row start idx 0 and idx 2) -->
                    @if (idx === 0 || idx === 2) {
                      <div class="process-rail-tablet" aria-hidden="true">
                        <div class="process-rail-tablet-bg"></div>
                        <div
                          class="process-rail-tablet-fill"
                          [class.is-drawing]="phase() === 'drawing'"
                          [class.is-active]="phase() === 'active'"
                          [style.transform]="'scaleX(' + tabletRowSpanScale(idx === 0 ? 1 : 2) + ')'"
                        ></div>
                        @if (idx === 0) {
                          <div
                            class="process-rail-tablet-tail"
                            [class.is-drawing]="phase() === 'drawing'"
                            [class.is-active]="phase() === 'active'"
                            [style.transform]="'scaleX(' + tabletRow1TailScale() + ')'"
                          ></div>
                        }
                      </div>
                    }

                    <!-- Phone vertical rail segment (<640px) -->
                    <div
                      class="process-rail-phone"
                      [class.is-last]="idx === steps.length - 1"
                      aria-hidden="true"
                    >
                      <div class="process-rail-phone-bg"></div>
                      @if (idx < steps.length - 1) {
                        <div
                          class="process-rail-phone-fill"
                          [class.is-drawing]="phase() === 'drawing'"
                          [class.is-active]="phase() === 'active'"
                          [style.transform]="'scaleY(' + phoneSegmentScale(idx) + ')'"
                        ></div>
                      }
                    </div>

                    <!-- Ring Node (14px circle) -->
                    <span class="process-node" aria-hidden="true"></span>

                    <!-- Step Content (fades up when node activates) -->
                    <div class="process-step-inner">
                      <div class="process-num-wrap">
                        <span class="process-ghost-num tabular-nums" aria-hidden="true">
                          {{ step.num }}
                        </span>
                        <span class="process-big-num tabular-nums">{{ step.num }}</span>
                      </div>

                      <h3 class="process-title m-0">{{ step.title }}</h3>
                      <p class="process-desc m-0">{{ step.desc }}</p>
                    </div>
                  </li>
                }
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ProcessSectionComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sectionEl = viewChild<ElementRef<HTMLElement>>('sectionEl');

  protected readonly steps = PROCESS_STEPS;
  protected readonly phase = signal<ProcessPhase>('idle');
  protected readonly activeStep = signal(0);
  protected readonly drawStarted = signal(false);
  protected readonly revealedSteps = signal<boolean[]>([false, false, false, false]);
  protected readonly poppingNodes = signal<boolean[]>([false, false, false, false]);
  protected readonly reachedDuringDraw = signal<boolean[]>([false, false, false, false]);

  protected readonly reachedNodes = computed(() => {
    const p = this.phase();
    if (p === 'drawing') {
      return this.reachedDuringDraw();
    }
    if (p === 'reduced') {
      return [true, false, false, false];
    }
    if (p === 'active') {
      const active = this.activeStep();
      return [active >= 0, active >= 1, active >= 2, active >= 3];
    }
    return [false, false, false, false];
  });

  protected readonly desktopScale = computed(() => {
    const p = this.phase();
    if (p === 'drawing') {
      return this.drawStarted() ? 1 : 0;
    }
    if (p === 'active') {
      return [0, 0.333333, 0.666667, 1][this.activeStep()] ?? 0;
    }
    return 0;
  });

  private isReducedMotion = false;
  private isTouchPointer = false;
  private autoAdvanceStopped = false;
  private isHoverPaused = false;
  private drawTimers: ReturnType<typeof setTimeout>[] = [];
  private popTimers: ReturnType<typeof setTimeout>[] = [];
  private cycleTimer: ReturnType<typeof setInterval> | null = null;
  private resumeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        this.applyReducedOrStaticState();
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.isReducedMotion = true;
        this.applyReducedOrStaticState();
        return;
      }

      const target = this.sectionEl()?.nativeElement;
      if (!target || typeof IntersectionObserver === 'undefined') {
        this.startDrawIn();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && this.phase() === 'idle') {
              this.startDrawIn();
              observer.unobserve(target);
            }
          }
        },
        { threshold: 0.3 },
      );

      observer.observe(target);

      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        this.clearAllTimers();
      });
    });
  }

  protected isStepActive(idx: number): boolean {
    const p = this.phase();
    if (p === 'reduced') return idx === 0;
    if (p === 'active') return this.activeStep() === idx;
    return false;
  }

  protected tabletRowSpanScale(row: 1 | 2): number {
    const p = this.phase();
    if (p === 'drawing') {
      const reached = this.reachedDuringDraw();
      if (row === 1) return reached[1] ? 1 : 0;
      return reached[3] ? 1 : 0;
    }
    if (p === 'active') {
      const active = this.activeStep();
      if (row === 1) return active >= 1 ? 1 : 0;
      return active >= 3 ? 1 : 0;
    }
    return 0;
  }

  protected tabletRow1TailScale(): number {
    const p = this.phase();
    if (p === 'drawing') {
      return this.reachedDuringDraw()[2] ? 1 : 0;
    }
    if (p === 'active') {
      return this.activeStep() >= 2 ? 1 : 0;
    }
    return 0;
  }

  protected phoneSegmentScale(idx: number): number {
    const p = this.phase();
    if (p === 'drawing') {
      return this.reachedDuringDraw()[idx + 1] ? 1 : 0;
    }
    if (p === 'active') {
      return this.activeStep() >= idx + 1 ? 1 : 0;
    }
    return 0;
  }

  protected onStepPointerDown(event: PointerEvent): void {
    this.isTouchPointer = event.pointerType === 'touch';
  }

  protected onStepHover(idx: number): void {
    if (this.isReducedMotion || this.isTouchDevice()) return;
    if (this.resumeTimer) {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = null;
    }
    this.isHoverPaused = true;
    this.activateStepImmediate(idx);
  }

  protected onStepsMouseLeave(): void {
    if (this.isReducedMotion || this.isTouchDevice() || this.autoAdvanceStopped) return;
    this.isHoverPaused = false;
    if (this.resumeTimer) clearTimeout(this.resumeTimer);
    this.resumeTimer = setTimeout(() => {
      this.startAutoAdvanceCycle();
    }, 1000);
  }

  protected onStepFocus(idx: number): void {
    if (this.isReducedMotion) return;
    if (this.resumeTimer) {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = null;
    }
    this.isHoverPaused = true;
    this.activateStepImmediate(idx);
  }

  protected onStepFocusOut(event: FocusEvent): void {
    if (this.isReducedMotion || this.autoAdvanceStopped) return;
    const target = event.currentTarget as HTMLElement | null;
    const parent = target?.parentElement;
    const related = event.relatedTarget as Node | null;
    if (parent && related && parent.contains(related)) return;
    this.isHoverPaused = false;
    if (this.resumeTimer) clearTimeout(this.resumeTimer);
    this.resumeTimer = setTimeout(() => {
      this.startAutoAdvanceCycle();
    }, 1000);
  }

  protected onStepClick(idx: number): void {
    if (this.isReducedMotion) return;
    const touchTriggered = this.isTouchPointer || this.isTouchDevice();
    this.isTouchPointer = false;
    if (touchTriggered) {
      this.autoAdvanceStopped = true;
      this.stopCycle();
      this.activateStepImmediate(idx);
      return;
    }
    this.activateStepImmediate(idx);
  }

  protected onStepActivateKey(idx: number): void {
    if (this.isReducedMotion) return;
    this.activateStepImmediate(idx);
  }

  protected onStepSpaceKey(event: Event, idx: number): void {
    if (this.isReducedMotion) return;
    event.preventDefault();
    this.activateStepImmediate(idx);
  }

  private isTouchDevice(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return window.matchMedia('(hover: none)').matches;
  }

  private applyReducedOrStaticState(): void {
    this.phase.set('reduced');
    this.activeStep.set(0);
    this.revealedSteps.set([true, true, true, true]);
    this.reachedDuringDraw.set([true, false, false, false]);
    this.poppingNodes.set([false, false, false, false]);
    this.autoAdvanceStopped = true;
  }

  private startDrawIn(): void {
    this.phase.set('drawing');
    this.drawStarted.set(false);

    // Paint initial scaleX(0) frame, then animate 2400ms cubic-bezier(.22,1,.36,1)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (this.phase() !== 'drawing') return;
        this.drawStarted.set(true);
      });
    });

    // Arrival times matching cubic-bezier(.22, 1, .36, 1) over 2400ms across nodes 0..3
    const nodeTimes = [0, 200, 480, 1750];
    nodeTimes.forEach((delay, idx) => {
      const id = setTimeout(() => {
        if (this.phase() !== 'drawing') return;
        this.reachedDuringDraw.update((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        this.revealedSteps.update((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        this.triggerNodePop(idx);
      }, delay);
      this.drawTimers.push(id);
    });

    // After 2400ms draw-in completes, return rail to step 01 and start 3000ms auto-advance
    const completeId = setTimeout(() => {
      if (this.phase() !== 'drawing') return;
      this.revealedSteps.set([true, true, true, true]);
      this.phase.set('active');
      this.activeStep.set(0);
      if (!this.autoAdvanceStopped && !this.isHoverPaused) {
        this.startAutoAdvanceCycle();
      }
    }, 2450);
    this.drawTimers.push(completeId);
  }

  private activateStepImmediate(idx: number): void {
    this.clearDrawTimers();
    this.revealedSteps.set([true, true, true, true]);
    this.phase.set('active');
    if (this.activeStep() !== idx) {
      this.activeStep.set(idx);
      this.triggerNodePop(idx);
    }
  }

  private triggerNodePop(idx: number): void {
    this.poppingNodes.update((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    const t = setTimeout(() => {
      this.poppingNodes.update((prev) => {
        const next = [...prev];
        next[idx] = false;
        return next;
      });
    }, 320);
    this.popTimers.push(t);
  }

  private startAutoAdvanceCycle(): void {
    if (this.autoAdvanceStopped || this.isHoverPaused || this.isReducedMotion) return;
    this.stopCycle();
    this.cycleTimer = setInterval(() => {
      if (this.autoAdvanceStopped || this.isHoverPaused || this.phase() !== 'active') return;
      const nextIdx = (this.activeStep() + 1) % this.steps.length;
      this.activeStep.set(nextIdx);
      this.triggerNodePop(nextIdx);
    }, 3000);
  }

  private stopCycle(): void {
    if (this.cycleTimer) {
      clearInterval(this.cycleTimer);
      this.cycleTimer = null;
    }
  }

  private clearDrawTimers(): void {
    for (const id of this.drawTimers) clearTimeout(id);
    this.drawTimers = [];
  }

  private clearAllTimers(): void {
    this.clearDrawTimers();
    for (const id of this.popTimers) clearTimeout(id);
    this.popTimers = [];
    this.stopCycle();
    if (this.resumeTimer) {
      clearTimeout(this.resumeTimer);
      this.resumeTimer = null;
    }
  }
}
