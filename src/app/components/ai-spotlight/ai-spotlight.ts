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
import { RouterLink } from '@angular/router';
import { AI_CHAT_TABS, ChatMessage } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';

@Component({
  selector: 'app-ai-spotlight',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RevealDirective],
  template: `
    <section
      #sectionEl
      class="th-section text-white"
      style="background-color: var(--ink);"
      (mouseenter)="onInteractPause(true)"
      (mouseleave)="onInteractPause(false)"
      (focusin)="onInteractPause(true)"
      (focusout)="onFocusOut($event)"
    >
      <div class="th-container">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Right column (RTL): Copy & Bullets -->
          <div appReveal class="lg:col-span-6 flex flex-col gap-5">
            <div class="flex flex-wrap items-center gap-3 text-sm">
              <span class="font-semibold" style="color: var(--brand);">ذكاء اصطناعي</span>
              <span aria-hidden="true" class="text-white/40">·</span>
              <span class="text-white/75 font-medium">جديد من بيت التكنولوجيا</span>
            </div>

            <h2 class="text-white font-bold m-0 text-[1.75rem] sm:text-[2.125rem] lg:text-[2.5rem] leading-[1.3] [text-wrap:balance]">
              حلول ذكاء اصطناعي تعمل لصالح أعمالك
            </h2>

            <p class="th-body m-0" style="color: var(--on-dark-muted);">
              نطوّر حلول ذكاء اصطناعي وأتمتة تخدم عملاءك وتختصر وقت فريقك، من الرد على الاستفسارات إلى تنظيم الطلبات.
            </p>

            <ul class="flex flex-col gap-3 pt-1">
              @for (bullet of bullets; track bullet) {
                <li class="flex items-start gap-3 text-white/90 text-base">
                  <span
                    class="w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 mt-0.5"
                    style="background-color: rgba(31, 157, 85, 0.2); color: #4ADE80;"
                    aria-hidden="true"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span>{{ bullet }}</span>
                </li>
              }
            </ul>

            <div class="flex flex-wrap items-center gap-4 pt-3">
              <a routerLink="/الخدمات/ذكاء-اصطناعي" class="th-btn th-btn-primary">
                <span>اكتشف خدمة الذكاء الاصطناعي</span>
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

              <a routerLink="/اتصل-بنا" class="th-btn th-btn-outline-white">
                <span>احجز موعدك</span>
              </a>
            </div>
          </div>

          <!-- Left column (RTL): Tabs + Phone Chat Mockup -->
          <div appReveal [appRevealIndex]="1" class="lg:col-span-6 flex flex-col gap-4">
            <!-- Sector Tabs -->
            <div
              class="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/10"
              role="tablist"
              aria-label="أمثلة القطاعات"
            >
              @for (tab of tabs; track tab.id; let idx = $index) {
                <button
                  type="button"
                  role="tab"
                  [attr.aria-selected]="activeTabIndex() === idx"
                  (click)="selectTab(idx)"
                  class="px-3.5 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0"
                  [class.bg-white]="activeTabIndex() === idx"
                  [class.shadow-sm]="activeTabIndex() === idx"
                  [style.color]="activeTabIndex() === idx ? 'var(--ink)' : 'rgba(255,255,255,0.82)'"
                >
                  {{ tab.label }}
                </button>
              }
            </div>

            <!-- Phone Chat Window -->
            <div
              class="rounded-[1.5rem] overflow-hidden border border-white/15 shadow-2xl"
              style="background-color: #EFEAE2;"
            >
              <!-- Chat Header -->
              <div
                class="px-5 py-3.5 flex items-center justify-between text-white"
                style="background-color: #075E54;"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center font-bold text-sm shrink-0">
                    <span class="material-icons text-[20px]" aria-hidden="true">smart_toy</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="font-semibold text-sm leading-snug">
                      {{ currentTab().headerName }} · {{ currentTab().headerSub }}
                    </span>
                    <span class="text-xs text-white/75">مساعد ذكي مدعوم ببيانات النشاط</span>
                  </div>
                </div>
              </div>

              <!-- Messages Area -->
              <div class="p-4 sm:p-5 min-h-[21rem] flex flex-col gap-3 justify-start">
                @for (msg of visibleMessages(); track $index) {
                  @if (msg.sender === 'user') {
                    <!-- User bubble on right (RTL start) with --wa tint -->
                    <div
                      class="th-chat-msg-in self-start max-w-[82%] rounded-[1rem] rounded-tr-sm px-4 py-2.5 shadow-sm"
                      style="background-color: #DCF8C6; color: var(--ink);"
                    >
                      @if (msg.isVoiceNote) {
                        <div class="flex items-center gap-3 min-w-[11rem]">
                          <span
                            class="w-8 h-8 rounded-full inline-flex items-center justify-center text-white shrink-0"
                            style="background-color: #128C7E;"
                            aria-hidden="true"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                              <polygon points="6 4 20 12 6 20 6 4" />
                            </svg>
                          </span>
                          <!-- Static waveform -->
                          <div class="flex items-center gap-0.5 flex-1" aria-hidden="true">
                            @for (h of waveformBars; track $index) {
                              <span
                                class="w-1 rounded-full"
                                [style.height.px]="h"
                                style="background-color: #128C7E; opacity: 0.7;"
                              ></span>
                            }
                          </div>
                          <span class="text-xs font-semibold tabular-nums" style="color: #075E54;">
                            {{ msg.voiceDuration }}
                          </span>
                        </div>
                      } @else {
                        <p class="m-0 text-sm leading-relaxed">{{ msg.text }}</p>
                      }
                      <div class="mt-1 text-[0.7rem] text-left tabular-nums" style="color: #4B5E54;">
                        {{ msg.time }}
                      </div>
                    </div>
                  } @else {
                    <!-- Bot bubble on left (RTL end) in white -->
                    <div
                      class="th-chat-msg-in self-end max-w-[82%] rounded-[1rem] rounded-tl-sm bg-white px-4 py-2.5 shadow-sm"
                      style="color: var(--ink);"
                    >
                      <p class="m-0 text-sm leading-relaxed">{{ msg.text }}</p>
                      <div class="mt-1 text-[0.7rem] text-left tabular-nums" style="color: var(--muted);">
                        {{ msg.time }}
                      </div>
                    </div>
                  }
                }

                @if (isTyping()) {
                  <div
                    class="self-end rounded-[1rem] rounded-tl-sm bg-white px-4 py-3 shadow-sm inline-flex items-center gap-1.5"
                    aria-label="يكتب الآن"
                  >
                    <span class="th-typing-dot w-2 h-2 rounded-full bg-neutral-400"></span>
                    <span class="th-typing-dot w-2 h-2 rounded-full bg-neutral-400"></span>
                    <span class="th-typing-dot w-2 h-2 rounded-full bg-neutral-400"></span>
                  </div>
                }
              </div>

              <!-- Disabled Input Bar -->
              <div class="px-4 py-3 bg-[#F0F2F5] border-t border-black/5 flex items-center gap-3">
                <input
                  type="text"
                  disabled
                  value=""
                  placeholder="اكتب رسالة"
                  aria-label="اكتب رسالة"
                  class="flex-1 bg-white rounded-full px-4 py-2 text-sm border border-black/5 text-right cursor-not-allowed"
                  style="color: var(--muted);"
                />
                <span
                  class="w-9 h-9 rounded-full inline-flex items-center justify-center text-white shrink-0 opacity-75"
                  style="background-color: var(--wa);"
                  aria-hidden="true"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class AiSpotlightComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly sectionEl = viewChild<ElementRef<HTMLElement>>('sectionEl');

  protected readonly tabs = AI_CHAT_TABS;
  protected readonly bullets = [
    'ردود فورية على استفسارات العملاء',
    'فهم اللهجات والرد بلغة العميل',
    'تسجيل الطلبات وتحويلها لفريقك',
    'تعمل وفق معلومات نشاطك فقط',
  ];
  protected readonly waveformBars = [8, 14, 18, 10, 16, 20, 12, 17, 9, 15, 19, 11, 14, 8];

  protected readonly activeTabIndex = signal(0);
  protected readonly visibleMessages = signal<ChatMessage[]>([]);
  protected readonly isTyping = signal(false);

  protected readonly currentTab = computed(() => this.tabs[this.activeTabIndex()] ?? this.tabs[0]);

  private hasStarted = false;
  private autoRotateStopped = false;
  private isPaused = false;
  private playbackToken = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        this.visibleMessages.set(this.tabs[0].messages);
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.autoRotateStopped = true;
        this.visibleMessages.set(this.tabs[0].messages);
        return;
      }

      const target = this.sectionEl()?.nativeElement;
      if (!target || typeof IntersectionObserver === 'undefined') {
        this.startOnce();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !this.hasStarted) {
              this.startOnce();
              observer.unobserve(target);
            }
          }
        },
        { threshold: 0.3 },
      );

      observer.observe(target);

      this.destroyRef.onDestroy(() => {
        this.clearTimers();
        observer.disconnect();
      });
    });
  }

  protected selectTab(index: number): void {
    this.autoRotateStopped = true;
    this.hasStarted = true;
    this.activeTabIndex.set(index);
    if (isPlatformBrowser(this.platformId) && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.clearTimers();
      this.isTyping.set(false);
      this.visibleMessages.set(this.tabs[index].messages);
      return;
    }
    this.playConversation(index);
  }

  protected onInteractPause(paused: boolean): void {
    this.isPaused = paused;
  }

  protected onFocusOut(event: FocusEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    const related = event.relatedTarget as Node | null;
    if (target && related && target.contains(related)) return;
    this.isPaused = false;
  }

  private startOnce(): void {
    if (this.hasStarted) return;
    this.hasStarted = true;
    this.playConversation(this.activeTabIndex());
  }

  private clearTimers(): void {
    for (const t of this.timers) {
      clearTimeout(t);
    }
    this.timers = [];
  }

  private schedule(fn: () => void, delayMs: number): void {
    const id = setTimeout(fn, delayMs);
    this.timers.push(id);
  }

  private playConversation(tabIndex: number): void {
    this.clearTimers();
    this.playbackToken += 1;
    const token = this.playbackToken;
    const messages = this.tabs[tabIndex]?.messages ?? [];

    this.visibleMessages.set([]);
    this.isTyping.set(false);

    let elapsed = 80;

    messages.forEach((msg, idx) => {
      if (idx > 0) {
        elapsed += 700;
      }

      if (msg.sender === 'bot') {
        this.schedule(() => {
          if (token !== this.playbackToken) return;
          this.isTyping.set(true);
        }, elapsed);
        elapsed += 500;
        this.schedule(() => {
          if (token !== this.playbackToken) return;
          this.isTyping.set(false);
          this.visibleMessages.update((prev) => [...prev, msg]);
        }, elapsed);
      } else {
        this.schedule(() => {
          if (token !== this.playbackToken) return;
          this.visibleMessages.update((prev) => [...prev, msg]);
        }, elapsed);
      }
    });

    // After conversation ends, wait 4000ms then switch to next tab if auto-rotate active
    this.schedule(() => {
      if (token !== this.playbackToken || this.autoRotateStopped) return;
      this.tryAdvanceTab(token);
    }, elapsed + 4000);
  }

  private tryAdvanceTab(token: number): void {
    if (token !== this.playbackToken || this.autoRotateStopped) return;
    if (this.isPaused) {
      this.schedule(() => this.tryAdvanceTab(token), 500);
      return;
    }
    const nextIdx = (this.activeTabIndex() + 1) % this.tabs.length;
    this.activeTabIndex.set(nextIdx);
    this.playConversation(nextIdx);
  }
}
