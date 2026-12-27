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
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CONFIG, TestimonialsConfig } from '../../data/tech-house.data';

const EMPTY_TEXT_FALLBACK = 'شكراً لثقتكم بنا.';

interface ResolvedTestimonialSlide {
  id: string;
  name: string;
  role: string;
  rating: number;
  avatar: string;
  initials: string;
  text: string;
  words: string[];
  wordDelays: number[];
}

function extractInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ع';
  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, 2).join('');
  }
  const first = Array.from(parts[0])[0] ?? '';
  const second = Array.from(parts[1])[0] ?? '';
  return `${first}${second}`;
}

function buildWordDelays(wordCount: number): number[] {
  if (wordCount <= 0) return [];
  if (wordCount === 1) return [150];
  const totalStagger = Math.min((wordCount - 1) * 18, 600);
  return Array.from({ length: wordCount }, (_, idx) =>
    150 + Math.round((idx / (wordCount - 1)) * totalStagger),
  );
}

@Component({
  selector: 'app-testimonials-deck',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    @if (slides().length > 0) {
      <div
        #wrapperRef
        class="td-wrapper"
        (mouseenter)="onMouseEnter()"
        (mouseleave)="onMouseLeave()"
        (focusin)="onFocusIn()"
        (focusout)="onFocusOut($event)"
      >
        <!-- Stage -->
        <div
          #stageRef
          class="td-stage"
          [class.has-deck]="slides().length > 1"
          [class.is-single]="slides().length === 1"
          [class.is-dragging]="isDragging()"
          [class.is-springing]="isSpringing()"
          role="region"
          aria-roledescription="carousel"
          aria-label="آراء العملاء"
          [attr.tabindex]="slides().length > 1 ? 0 : null"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
          (pointercancel)="onPointerCancel($event)"
        >
          <!-- Accessible live region (off while autoplay runs; polite when paused or after manual navigation) -->
          <span
            class="sr-only"
            [attr.aria-live]="livePolite() ? 'polite' : 'off'"
            aria-atomic="true"
          >
            @if (activeSlide(); as current) {
              الرأي {{ activeIdx() + 1 }} من {{ slides().length }}: {{ current.name }} — {{ current.role }}. {{ current.text }}
            }
          </span>

          @for (slide of slides(); track slide.id; let i = $index) {
            <figure
              #cardRef
              class="td-card"
              [class.is-active]="isCardActive(i)"
              [class.is-next]="isCardNext(i)"
              [class.is-after-next]="isCardAfterNext(i)"
              [class.is-other]="isCardOther(i)"
              [class.is-leaving]="leavingIdx() === i"
              [class.is-entering-from-right]="enteringFromRightIdx() === i"
              [class.is-no-transition]="noTransitionIdx() === i"
              [class.is-pending-fade]="pendingFadeIdx() === i"
              [class.is-content-entering]="enteringContentIdx() === i"
              [class.is-dragging-active]="isDragging() && i === activeIdx()"
              role="group"
              aria-roledescription="slide"
              [attr.aria-label]="(i + 1) + ' من ' + slides().length"
              [attr.aria-hidden]="i !== activeIdx() ? 'true' : null"
            >
              <!-- Decorative top-start quotation mark -->
              <span class="td-deco-quote" aria-hidden="true">”</span>

              <!-- Decorative bottom-left circuit trace + single ring-node -->
              <svg
                class="td-deco-circuit"
                width="148"
                height="96"
                viewBox="0 0 148 96"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M0 78 H68 L104 42 H118"
                  stroke="var(--border)"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle
                  cx="128"
                  cy="42"
                  r="8"
                  stroke="var(--border)"
                  stroke-width="2"
                />
                <circle cx="128" cy="42" r="2.5" fill="var(--border)" />
              </svg>

              <div class="td-card-inner">
                <!-- Top row: 5 stars -->
                <div class="td-card-top">
                  <div class="td-stars-wrap">
                    <div class="td-stars" aria-hidden="true">
                      @for (star of starNumbers; track star) {
                        <svg
                          class="td-star"
                          [class.is-filled]="star <= slide.rating"
                          [class.is-empty]="star > slide.rating"
                          [style.--star-delay.ms]="150 + ($index * 60)"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      }
                    </div>
                    <span class="sr-only">التقييم {{ slide.rating }} من 5</span>
                  </div>
                </div>

                <!-- Quote -->
                <blockquote class="td-quote">
                  @if (i === activeIdx()) {
                    «@for (word of slide.words; track $index; let last = $last) {<span
                      class="td-word"
                      [style.--word-delay.ms]="slide.wordDelays[$index]"
                    >{{ word }}</span>@if (!last) {{{ ' ' }}}}»
                  } @else {
                    «{{ slide.text }}»
                  }
                </blockquote>

                <div class="td-hairline" aria-hidden="true"></div>

                <!-- Author Row -->
                <figcaption class="td-author">
                  @if (slide.avatar && !avatarFailed()[i]) {
                    <div class="td-avatar td-avatar-photo">
                      <img
                        [src]="slide.avatar"
                        [alt]="slide.name"
                        class="td-avatar-img"
                        referrerpolicy="no-referrer"
                        (error)="onAvatarError(i)"
                      />
                    </div>
                  } @else {
                    <div class="td-avatar td-avatar-initials" aria-hidden="true">
                      {{ slide.initials }}
                    </div>
                  }

                  <div class="td-author-meta">
                    <span class="td-author-name">{{ slide.name }}</span>
                    <span class="td-author-role">{{ slide.role }}</span>
                  </div>
                </figcaption>
              </div>
            </figure>
          }
        </div>

        <!-- Controls row (only when 2 or more cards) -->
        @if (slides().length > 1) {
          <div class="td-controls">
            <!-- 1. Counter (start) -->
            <div class="td-counter" aria-hidden="true">
              <span class="td-counter-current-wrap">
                <span
                  class="td-counter-current"
                  [class.is-alt]="counterAlt()"
                >{{ formatTwoDigits(activeIdx() + 1) }}</span>
              </span>
              <span class="td-counter-sep">/</span>
              <span class="td-counter-total">{{ formatTwoDigits(slides().length) }}</span>
            </div>

            <!-- 2. Segmented timer (center on desktop/tablet; second row full-width on phone) -->
            <div class="td-timer" role="group" aria-label="التنقل بين الآراء">
              @for (slide of slides(); track slide.id; let i = $index) {
                <button
                  type="button"
                  class="td-segment-btn"
                  [class.is-active]="i === activeIdx()"
                  [class.is-completed]="i < activeIdx()"
                  [attr.aria-label]="'الانتقال إلى الرأي ' + (i + 1) + ' من ' + slides().length"
                  [attr.aria-current]="i === activeIdx() ? 'true' : null"
                  (click)="jumpTo(i)"
                >
                  <span class="td-segment-track" aria-hidden="true">
                    @if (i === activeIdx()) {
                      <span
                        #activeFillRef
                        class="td-segment-fill"
                        [class.is-static]="reducedMotion()"
                      ></span>
                    } @else if (i < activeIdx()) {
                      <span class="td-segment-done"></span>
                    }
                  </span>
                </button>
              }
            </div>

            <!-- 3 & 4. Arrows + Pause/Play (end) -->
            <div class="td-nav-group">
              <button
                type="button"
                class="td-arrow-btn"
                aria-label="الرأي السابق"
                (click)="prev(true)"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>

              <button
                type="button"
                class="td-arrow-btn"
                aria-label="الرأي التالي"
                (click)="next(true)"
              >
                <svg
                  width="18"
                  height="18"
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
              </button>

              <button
                type="button"
                class="td-pause-btn"
                [attr.aria-label]="userPaused() ? 'تشغيل' : 'إيقاف التشغيل التلقائي'"
                [attr.aria-pressed]="userPaused()"
                (click)="toggleUserPause()"
              >
                @if (userPaused()) {
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M8 5.14v14l11-7-11-7z" />
                  </svg>
                } @else {
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                }
              </button>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class TestimonialsDeckComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly documentRef = inject(DOCUMENT);

  private readonly wrapperRef = viewChild<ElementRef<HTMLElement>>('wrapperRef');
  private readonly stageRef = viewChild<ElementRef<HTMLElement>>('stageRef');
  private readonly cardRefs = viewChildren<ElementRef<HTMLElement>>('cardRef');
  private readonly activeFillRef = viewChild<ElementRef<HTMLElement>>('activeFillRef');

  readonly config = input<TestimonialsConfig>(CONFIG.testimonials);

  protected readonly starNumbers = [1, 2, 3, 4, 5] as const;

  protected readonly slides = computed<ResolvedTestimonialSlide[]>(() => {
    const cfg = this.config();
    const out: ResolvedTestimonialSlide[] = [];
    cfg.items.forEach((item, index) => {
      const trimmed = item.text.trim();
      const text = trimmed.length > 0 ? trimmed : EMPTY_TEXT_FALLBACK;
      const words = text.split(/\s+/).filter(Boolean);
      const rating = Math.max(1, Math.min(5, Math.round(item.rating || 5)));
      out.push({
        id: `${index}-${item.name}`,
        name: item.name,
        role: item.role,
        rating,
        avatar: item.avatar.trim(),
        initials: extractInitials(item.name),
        text,
        words,
        wordDelays: buildWordDelays(words.length),
      });
    });
    return out;
  });

  protected readonly activeIdx = signal(0);
  protected readonly counterAlt = signal(false);
  protected readonly leavingIdx = signal<number | null>(null);
  protected readonly enteringFromRightIdx = signal<number | null>(null);
  protected readonly noTransitionIdx = signal<number | null>(null);
  protected readonly pendingFadeIdx = signal<number | null>(null);
  protected readonly enteringContentIdx = signal<number | null>(null);

  protected readonly isTransitioning = signal(false);
  protected readonly isDragging = signal(false);
  protected readonly isSpringing = signal(false);
  protected readonly avatarFailed = signal<Record<number, boolean>>({});

  protected readonly reducedMotion = signal(false);
  protected readonly sectionVisible = signal(false);
  protected readonly isHovered = signal(false);
  protected readonly isFocusInside = signal(false);
  protected readonly isTabHidden = signal(false);
  protected readonly isTouchHeld = signal(false);
  protected readonly userPaused = signal(false);
  protected readonly manualNavigated = signal(false);

  protected readonly activeSlide = computed<ResolvedTestimonialSlide | null>(
    () => this.slides()[this.activeIdx()] ?? this.slides()[0] ?? null,
  );

  protected readonly isAutoplayRunning = computed(
    () =>
      this.slides().length > 1 &&
      !this.reducedMotion() &&
      this.sectionVisible() &&
      !this.isHovered() &&
      !this.isFocusInside() &&
      !this.isTabHidden() &&
      !this.isTouchHeld() &&
      !this.userPaused() &&
      !this.isDragging() &&
      !this.isTransitioning(),
  );

  protected readonly livePolite = computed(
    () => this.manualNavigated() || !this.isAutoplayRunning(),
  );

  private rafId: number | null = null;
  private lastTickTime = 0;
  private elapsedMs = 0;

  private timers: ReturnType<typeof setTimeout>[] = [];
  private manualFlagTimer: ReturnType<typeof setTimeout> | null = null;
  private dragPointerId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartTime = 0;
  private dragCurrentX = 0;
  private dragCommitted = false;
  private dragRejected = false;
  private dragStageWidth = 600;

  constructor() {
    effect(() => {
      const count = this.slides().length;
      if (this.activeIdx() >= count && count > 0) {
        this.activeIdx.set(0);
        this.counterAlt.update((v) => !v);
      }
    });

    effect(() => {
      const running = this.isAutoplayRunning();
      // Keep fill bar visually synced when paused or running
      this.syncProgressBarStyle();
      if (running) {
        this.startRafLoop();
      } else {
        this.stopRafLoop();
      }
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion.set(motionQuery.matches);

      const onMotionChange = (ev: MediaQueryListEvent) => {
        this.reducedMotion.set(ev.matches);
        this.syncProgressBarStyle();
      };
      motionQuery.addEventListener('change', onMotionChange);

      this.isTabHidden.set(this.documentRef.hidden);
      const onVisibilityChange = () => {
        this.isTabHidden.set(this.documentRef.hidden);
      };
      this.documentRef.addEventListener('visibilitychange', onVisibilityChange);

      const wrapperEl = this.wrapperRef()?.nativeElement;
      let observer: IntersectionObserver | null = null;
      if (wrapperEl && typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              this.sectionVisible.set(
                entry.isIntersecting && entry.intersectionRatio >= 0.3,
              );
            }
          },
          { threshold: [0, 0.3] },
        );
        observer.observe(wrapperEl);
      } else {
        this.sectionVisible.set(true);
      }

      this.destroyRef.onDestroy(() => {
        motionQuery.removeEventListener('change', onMotionChange);
        this.documentRef.removeEventListener('visibilitychange', onVisibilityChange);
        observer?.disconnect();
        this.cleanupAll();
      });
    });

    this.destroyRef.onDestroy(() => {
      this.cleanupAll();
    });
  }

  protected formatTwoDigits(value: number): string {
    return String(value).padStart(2, '0');
  }

  protected onAvatarError(index: number): void {
    this.avatarFailed.update((prev) => ({ ...prev, [index]: true }));
  }

  protected isCardActive(i: number): boolean {
    const n = this.slides().length;
    if (n === 0) return false;
    if (this.leavingIdx() === i || this.enteringFromRightIdx() === i) return false;
    return (i - this.activeIdx() + n) % n === 0;
  }

  protected isCardNext(i: number): boolean {
    const n = this.slides().length;
    if (n < 2) return false;
    if (this.leavingIdx() === i || this.enteringFromRightIdx() === i) return false;
    return (i - this.activeIdx() + n) % n === 1;
  }

  protected isCardAfterNext(i: number): boolean {
    const n = this.slides().length;
    if (n < 3) return false;
    if (this.leavingIdx() === i || this.enteringFromRightIdx() === i) return false;
    return (i - this.activeIdx() + n) % n === 2;
  }

  protected isCardOther(i: number): boolean {
    const n = this.slides().length;
    if (n < 4) return false;
    if (this.leavingIdx() === i || this.enteringFromRightIdx() === i) return false;
    return (i - this.activeIdx() + n) % n >= 3;
  }

  protected onMouseEnter(): void {
    this.isHovered.set(true);
  }

  protected onMouseLeave(): void {
    this.isHovered.set(false);
  }

  protected onFocusIn(): void {
    this.isFocusInside.set(true);
  }

  protected onFocusOut(event: FocusEvent): void {
    const wrapper = this.wrapperRef()?.nativeElement;
    const related = event.relatedTarget as Node | null;
    if (!wrapper || !related || !wrapper.contains(related)) {
      this.isFocusInside.set(false);
    }
  }

  protected toggleUserPause(): void {
    if (this.slides().length <= 1) return;
    this.userPaused.update((paused) => !paused);
  }

  protected next(isManual: boolean): void {
    const count = this.slides().length;
    if (count <= 1) return;
    const target = (this.activeIdx() + 1) % count;
    this.transitionTo(target, 'next', isManual);
  }

  protected prev(isManual: boolean): void {
    const count = this.slides().length;
    if (count <= 1) return;
    const target = (this.activeIdx() - 1 + count) % count;
    this.transitionTo(target, 'prev', isManual);
  }

  protected jumpTo(targetIdx: number): void {
    const count = this.slides().length;
    if (count <= 1) return;
    if (targetIdx < 0 || targetIdx >= count || targetIdx === this.activeIdx()) {
      return;
    }
    const direction = targetIdx > this.activeIdx() ? 'next' : 'prev';
    this.transitionTo(targetIdx, direction, true);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.slides().length;
    if (count <= 1) return;

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.next(true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.prev(true);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.jumpTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.jumpTo(count - 1);
    } else if (event.key === ' ' || event.code === 'Space') {
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a')) {
        return;
      }
      event.preventDefault();
      this.toggleUserPause();
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.slides().length <= 1) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const targetEl = event.target as HTMLElement | null;
    if (targetEl?.closest('button, a')) return;

    if (event.pointerType === 'touch') {
      this.isTouchHeld.set(true);
    }

    if (this.isTransitioning()) return;

    const stageEl = this.stageRef()?.nativeElement;
    if (!stageEl) return;

    this.dragPointerId = event.pointerId;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragStartTime = performance.now();
    this.dragCurrentX = 0;
    this.dragCommitted = false;
    this.dragRejected = false;
    this.dragStageWidth = stageEl.clientWidth || 600;
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.dragPointerId === null || event.pointerId !== this.dragPointerId) {
      return;
    }
    if (this.dragRejected) return;

    const dx = event.clientX - this.dragStartX;
    const dy = event.clientY - this.dragStartY;

    if (!this.dragCommitted) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.15) {
        this.dragRejected = true;
        return;
      }
      if (Math.abs(dx) < 6) {
        return;
      }
      this.dragCommitted = true;
      this.isSpringing.set(false);
      this.isDragging.set(true);
      const stageEl = this.stageRef()?.nativeElement;
      try {
        stageEl?.setPointerCapture(event.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }

    this.dragCurrentX = dx;
    this.applyDragVars(dx);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      this.isTouchHeld.set(false);
    }
    if (this.dragPointerId === null || event.pointerId !== this.dragPointerId) {
      return;
    }

    const wasCommitted = this.dragCommitted;
    const dx = this.dragCurrentX;
    const elapsed = Math.max(1, performance.now() - this.dragStartTime);
    const velocity = Math.abs(dx) / elapsed;
    const stageEl = this.stageRef()?.nativeElement;

    if (wasCommitted) {
      try {
        if (stageEl?.hasPointerCapture(event.pointerId)) {
          stageEl.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    this.resetDragPointerState();

    if (!wasCommitted) return;

    this.isDragging.set(false);

    const passedThreshold =
      Math.abs(dx) >= this.dragStageWidth * 0.2 || velocity >= 0.4;

    if (passedThreshold && dx !== 0) {
      this.clearDragVars();
      if (dx < 0) {
        // Swipe left = next in RTL
        this.next(true);
      } else {
        // Swipe right = previous in RTL
        this.prev(true);
      }
    } else {
      // Spring back cleanly over 300ms
      this.isSpringing.set(true);
      this.clearDragVars();
      this.scheduleTimer(() => {
        this.isSpringing.set(false);
      }, 310);
    }
  }

  protected onPointerCancel(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      this.isTouchHeld.set(false);
    }
    if (this.dragPointerId === null || event.pointerId !== this.dragPointerId) {
      return;
    }
    const wasCommitted = this.dragCommitted;
    this.resetDragPointerState();
    this.isDragging.set(false);
    this.clearDragVars();
    if (wasCommitted) {
      this.isSpringing.set(true);
      this.scheduleTimer(() => {
        this.isSpringing.set(false);
      }, 310);
    }
  }

  private resetDragPointerState(): void {
    this.dragPointerId = null;
    this.dragCommitted = false;
    this.dragRejected = false;
    this.dragCurrentX = 0;
  }

  private applyDragVars(dx: number): void {
    const stageEl = this.stageRef()?.nativeElement;
    if (!stageEl) return;
    const rot = this.reducedMotion() ? 0 : dx / 40;
    const progress = Math.min(1, Math.abs(dx) / Math.max(120, this.dragStageWidth * 0.45));
    stageEl.style.setProperty('--td-drag-x', `${dx}px`);
    stageEl.style.setProperty('--td-drag-rot', `${rot}deg`);
    stageEl.style.setProperty('--td-drag-progress', `${progress}`);
  }

  private clearDragVars(): void {
    const stageEl = this.stageRef()?.nativeElement;
    if (!stageEl) return;
    stageEl.style.removeProperty('--td-drag-x');
    stageEl.style.removeProperty('--td-drag-rot');
    stageEl.style.removeProperty('--td-drag-progress');
  }

  private transitionTo(
    targetIdx: number,
    direction: 'next' | 'prev',
    isManual: boolean,
  ): void {
    if (this.isTransitioning()) return;
    const prevIdx = this.activeIdx();
    if (targetIdx === prevIdx) return;

    this.elapsedMs = 0;
    this.syncProgressBarStyle();

    if (isManual) {
      this.markManualNavigation();
    }

    if (this.reducedMotion()) {
      this.isTransitioning.set(true);
      this.activeIdx.set(targetIdx);
      this.counterAlt.update((v) => !v);
      this.enteringContentIdx.set(null);
      this.scheduleTimer(() => {
        this.isTransitioning.set(false);
        this.syncProgressBarStyle();
      }, 20);
      return;
    }

    this.isTransitioning.set(true);
    this.enteringContentIdx.set(targetIdx);

    if (direction === 'next') {
      // Front card leaves right (+4rem, +2deg, opacity 0 over 450ms) while remaining cards step up over 600ms
      this.leavingIdx.set(prevIdx);
      this.activeIdx.set(targetIdx);
      this.counterAlt.update((v) => !v);

      this.scheduleTimer(() => {
        // Snap leaving card without transition behind the deck, then clear noTransition
        this.noTransitionIdx.set(prevIdx);
        this.pendingFadeIdx.set(this.slides().length === 2 ? prevIdx : null);
        this.leavingIdx.set(null);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.noTransitionIdx.set(null);
            this.pendingFadeIdx.set(null);
          });
        });
      }, 450);

      this.scheduleTimer(() => {
        this.isTransitioning.set(false);
        this.syncProgressBarStyle();
      }, 610);
    } else {
      // Previous: place target card off to the right without transition, then bring to front over 600ms
      this.enteringFromRightIdx.set(targetIdx);

      requestAnimationFrame(() => {
        // Force style flush on the entering card so browser animates from +4rem -> 0
        const cardEl = this.cardRefs()[targetIdx]?.nativeElement;
        if (cardEl) {
          void cardEl.offsetWidth;
        }
        this.activeIdx.set(targetIdx);
        this.counterAlt.update((v) => !v);
        this.enteringFromRightIdx.set(null);

        this.scheduleTimer(() => {
          this.isTransitioning.set(false);
          this.syncProgressBarStyle();
        }, 610);
      });
    }
  }

  private markManualNavigation(): void {
    this.manualNavigated.set(true);
    if (this.manualFlagTimer) {
      clearTimeout(this.manualFlagTimer);
    }
    this.manualFlagTimer = setTimeout(() => {
      this.manualFlagTimer = null;
      this.manualNavigated.set(false);
    }, 1000);
  }

  private startRafLoop(): void {
    if (this.rafId !== null || !isPlatformBrowser(this.platformId)) return;
    this.lastTickTime = performance.now();

    const tick = (now: number) => {
      if (!this.isAutoplayRunning()) {
        this.rafId = null;
        return;
      }

      const dt = Math.max(0, Math.min(100, now - this.lastTickTime));
      this.lastTickTime = now;
      this.elapsedMs += dt;

      const duration = Math.max(1000, this.config().autoplayMs || 6000);
      const ratio = Math.min(1, this.elapsedMs / duration);
      this.setProgressScale(ratio);

      if (this.elapsedMs >= duration) {
        this.elapsedMs = 0;
        this.setProgressScale(0);
        this.rafId = null;
        this.next(false);
        return;
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private stopRafLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private syncProgressBarStyle(): void {
    if (this.reducedMotion()) {
      this.setProgressScale(1);
      return;
    }
    const duration = Math.max(1000, this.config().autoplayMs || 6000);
    const ratio = Math.max(0, Math.min(1, this.elapsedMs / duration));
    this.setProgressScale(ratio);
  }

  private setProgressScale(ratio: number): void {
    const el = this.activeFillRef()?.nativeElement;
    if (!el) return;
    el.style.transform = `scaleX(${ratio})`;
  }

  private scheduleTimer(fn: () => void, delayMs: number): void {
    const id = setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, delayMs);
    this.timers.push(id);
  }

  private cleanupAll(): void {
    this.stopRafLoop();
    for (const id of this.timers) {
      clearTimeout(id);
    }
    this.timers = [];
    if (this.manualFlagTimer) {
      clearTimeout(this.manualFlagTimer);
      this.manualFlagTimer = null;
    }
    this.clearDragVars();
  }
}
