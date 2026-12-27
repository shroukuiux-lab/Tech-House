import { isPlatformBrowser } from '@angular/common';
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
import { ContactSectionComponent } from '../../components/contact-section/contact-section';
import {
  DarkHeroButton,
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { CONFIG } from '../../data/tech-house.data';

interface ContactCardItem {
  id: 'phone' | 'email' | 'address';
  num: '01' | '02' | '03';
  icon: 'phone' | 'mail' | 'map-pin';
  label: string;
  value: string;
  ltr: boolean;
  actionLabel: string;
  href: string;
  external: boolean;
  copyable: boolean;
  copyTitle?: string;
  copyAriaLabel?: string;
  liveAnnouncement?: string;
}

@Component({
  selector: 'app-contact-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DarkPageHeroComponent, ContactSectionComponent],
  template: `
    <app-dark-page-hero
      headingId="contact-hero-title"
      breadcrumbCurrent="اتصل بنا"
      title="تواصل معنا"
      intro="نجاحك الرقمي يبدأ بخطوة معنا، بداية تصنع الفرق."
      [buttons]="heroButtons"
      icon="chat"
      [satellites]="heroSatellites"
    />

    <!-- 4 Overlapping Contact Cards -->
    <section class="ct-cards-section" aria-label="وسائل التواصل المباشر">
      <div class="ct-cards-hex" aria-hidden="true"></div>

      <div class="th-container ct-cards-container">
        <div class="ct-sr-only" aria-live="polite" aria-atomic="true">
          {{ liveMessage() }}
        </div>

        <ul #cardsGrid class="ct-cards-grid">
          @for (card of contactCards; track card.id) {
            <li class="ct-card-item">
              <article
                class="ct-card"
                [class.is-revealed]="cardsRevealed()"
                [style.--i]="$index"
              >
                <!-- Subtle Bottom-Left Circuit Trace -->
                <svg
                  class="ct-card-circuit"
                  viewBox="0 0 136 72"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 58 H42 L60 40 H89"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle
                    cx="94"
                    cy="40"
                    r="5"
                    stroke="currentColor"
                    stroke-width="2"
                  />
                  <path
                    d="M0 30 H20 L34 44"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>

                <!-- Top Row: Icon Square + Copy Button (optional) + Ghost Number -->
                <div class="ct-card-top">
                  <div class="ct-card-icon-box" aria-hidden="true">
                    @switch (card.icon) {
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
                      @case ('map-pin') {
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      }
                    }
                  </div>

                  <div class="ct-card-top-end">
                    @if (card.copyable) {
                      <div class="ct-card-copy-wrap">
                        @if (copiedCardId() === card.id) {
                          <span class="ct-copy-tooltip" aria-hidden="true">تم النسخ ✓</span>
                        }
                        <button
                          type="button"
                          class="ct-card-copy-btn"
                          [attr.aria-label]="card.copyAriaLabel || card.copyTitle || 'نسخ'"
                          [attr.title]="card.copyTitle || 'نسخ'"
                          (click)="copyValue(card, $event)"
                        >
                          @if (copiedCardId() === card.id) {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          } @else {
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                          }
                        </button>
                      </div>
                    }

                    <span class="ct-card-ghost" aria-hidden="true">{{ card.num }}</span>
                  </div>
                </div>

                <!-- Label & Value -->
                <div class="ct-card-label">{{ card.label }}</div>
                <div class="ct-card-value" [class.is-ltr]="card.ltr">
                  {{ card.value }}
                </div>

                <!-- Card Action Footer -->
                <div class="ct-card-footer">
                  <a
                    [href]="card.href"
                    [attr.target]="card.external ? '_blank' : null"
                    [attr.rel]="card.external ? 'noopener noreferrer' : null"
                    class="ct-card-link"
                  >
                    {{ card.actionLabel }}
                  </a>
                  <span class="ct-card-arrow-circle" aria-hidden="true">
                    <svg class="ct-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M19 12H5" />
                      <path d="m12 19-7-7 7-7" />
                    </svg>
                  </span>
                </div>
              </article>
            </li>
          }
        </ul>
      </div>
    </section>

    <!-- Form + Map (Kept untouched) -->
    <app-contact-section />
  `,
})
export class ContactPage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cardsGridEl = viewChild<ElementRef<HTMLElement>>('cardsGrid');

  protected readonly cardsRevealed = signal(false);
  protected readonly copiedCardId = signal<ContactCardItem['id'] | null>(null);
  protected readonly liveMessage = signal('');

  protected readonly heroButtons: DarkHeroButton[] = [
    {
      label: 'تواصل عبر واتساب',
      variant: 'primary',
      href: CONFIG.whatsapp,
      external: true,
      hasArrow: true,
    },
    {
      label: 'اتصل بنا',
      variant: 'outline',
      href: `tel:${CONFIG.phone}`,
    },
  ];

  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'phone', label: CONFIG.phone, ltr: true, noTruncate: true },
    { icon: 'map-pin', label: 'الرياض' },
    { icon: 'whatsapp', label: 'واتساب' },
    { icon: 'mail', label: CONFIG.email, ltr: true, noTruncate: true },
  ];

  protected readonly contactCards: ContactCardItem[] = (
    [
      {
        id: 'phone',
        num: '01',
        icon: 'phone',
        label: 'رقم الهاتف',
        value: CONFIG.phone.trim(),
        ltr: true,
        actionLabel: 'اتصل الآن',
        href: `tel:${CONFIG.phone.trim()}`,
        external: false,
        copyable: true,
        copyTitle: 'نسخ الرقم',
        copyAriaLabel: 'نسخ رقم الهاتف',
        liveAnnouncement: 'تم نسخ رقم الهاتف',
      },
      {
        id: 'email',
        num: '02',
        icon: 'mail',
        label: 'البريد الإلكتروني',
        value: CONFIG.email.trim(),
        ltr: true,
        actionLabel: 'أرسل رسالة',
        href: `mailto:${CONFIG.email.trim()}`,
        external: false,
        copyable: true,
        copyTitle: 'نسخ البريد',
        copyAriaLabel: 'نسخ البريد الإلكتروني',
        liveAnnouncement: 'تم نسخ البريد الإلكتروني',
      },
      {
        id: 'address',
        num: '03',
        icon: 'map-pin',
        label: 'العنوان',
        value: CONFIG.address.trim(),
        ltr: false,
        actionLabel: 'افتح الخريطة',
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.address.trim())}`,
        external: true,
        copyable: false,
      },
    ] satisfies ContactCardItem[]
  ).filter((card) => card.value.length > 0);

  private observer: IntersectionObserver | null = null;
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const grid = this.cardsGridEl()?.nativeElement;

      if (reduced || !grid || typeof IntersectionObserver === 'undefined') {
        this.cardsRevealed.set(true);
        return;
      }

      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.cardsRevealed.set(true);
              this.observer?.disconnect();
              this.observer = null;
              break;
            }
          }
        },
        { threshold: 0.15 },
      );

      this.observer.observe(grid);
    });

    this.destroyRef.onDestroy(() => {
      this.observer?.disconnect();
      this.observer = null;
      if (this.copyTimer !== null) {
        clearTimeout(this.copyTimer);
        this.copyTimer = null;
      }
    });
  }

  protected async copyValue(card: ContactCardItem, event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();

    if (!isPlatformBrowser(this.platformId)) return;

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(card.value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = card.value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      } finally {
        document.body.removeChild(textarea);
      }
    }

    if (!copied) return;

    this.copiedCardId.set(card.id);
    this.liveMessage.set('');
    queueMicrotask(() => {
      this.liveMessage.set(card.liveAnnouncement ?? 'تم النسخ');
    });

    if (this.copyTimer !== null) {
      clearTimeout(this.copyTimer);
    }
    this.copyTimer = setTimeout(() => {
      this.copiedCardId.set(null);
      this.copyTimer = null;
    }, 2000);
  }
}
