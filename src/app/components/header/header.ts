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
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  MARKETING_MEGA_ITEMS,
  TECH_MEGA_ITEMS,
} from '../../data/tech-house.data';
import { BrandLogoComponent } from '../brand-logo/brand-logo';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, BrandLogoComponent],
  host: {
    '(window:keydown.escape)': 'onEscape()',
    '(window:keydown.tab)': 'onTabKey($event)',
    '(window:hashchange)': 'onHashChange()',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <header
      class="site-header"
      [class.is-scrolled]="scrolled()"
    >
      <div class="site-header__bar">
        <!-- Right Zone (RTL start): Brand Logo -->
        <a
          routerLink="/"
          class="inline-flex items-center shrink-0 whitespace-nowrap focus-visible:rounded-lg"
          aria-label="بيت التكنولوجيا - الرئيسية"
        >
          <app-brand-logo variant="color" heightClass="h-[3rem] sm:h-[3.5rem]" />
        </a>

        <!-- Center Zone (Desktop): Navigation Links -->
        <nav class="hidden lg:flex items-center gap-7 h-full" aria-label="القائمة الرئيسية">
          <a
            routerLink="/"
            routerLinkActive="active-nav"
            [routerLinkActiveOptions]="{ exact: true }"
            class="nav-link py-1.5 text-[0.95rem] font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--brand)]"
          >
            الرئيسية
          </a>

          <a
            routerLink="/من-نحن"
            routerLinkActive="active-nav"
            class="nav-link py-1.5 text-[0.95rem] font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--brand)]"
          >
            من نحن
          </a>

          <!-- Services with Mega-menu dropdown -->
          <div
            #servicesGroup
            class="h-full flex items-center gap-1"
            (mouseenter)="onMegaMouseEnter()"
            (mouseleave)="scheduleCloseMegaMenu()"
            (focusin)="onMegaFocusIn($event)"
            (focusout)="onMegaFocusOut($event)"
          >
            <a
              #servicesTrigger
              routerLink="/الخدمات"
              routerLinkActive="active-nav"
              (click)="onServicesTriggerClick()"
              class="nav-link py-1.5 text-[0.95rem] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors hover:text-[var(--brand)]"
              aria-haspopup="true"
              [attr.aria-expanded]="megaVisible()"
              aria-controls="services-mega-menu"
            >
              <span>الخدمات</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="desktop-mega-hover-chevron transition-transform duration-150"
                [class.rotate-180]="megaVisible()"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </a>

            <button
              type="button"
              class="desktop-mega-touch-toggle"
              (click)="toggleMegaMenuTouch($event)"
              [attr.aria-expanded]="megaVisible()"
              aria-controls="services-mega-menu"
              [attr.aria-label]="megaVisible() ? 'إخفاء قائمة الخدمات' : 'عرض قائمة الخدمات'"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="transition-transform duration-150"
                [class.rotate-180]="megaVisible()"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            @if (megaRendered()) {
              <div
                id="services-mega-menu"
                class="mega"
                [class.is-open]="megaVisible()"
                [class.is-closing]="megaClosing()"
              >
                <nav class="mega-grid" aria-label="قائمة الخدمات">
                  <!-- Promo Panel (Rightmost in RTL) -->
                  <div class="mega-promo">
                    <!-- Faint circuit-line SVG (white at 8% opacity, 3 traces ending in ring-nodes) -->
                    <svg
                      class="mega-promo-circuit"
                      width="144"
                      height="136"
                      viewBox="0 0 144 136"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M144 22H84L66 40H32"
                        stroke="#FFFFFF"
                        stroke-opacity="0.08"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <circle
                        cx="26"
                        cy="40"
                        r="5.5"
                        stroke="#FFFFFF"
                        stroke-opacity="0.08"
                        stroke-width="1.5"
                      />
                      <path
                        d="M144 58H102L82 78H56"
                        stroke="#FFFFFF"
                        stroke-opacity="0.08"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <circle
                        cx="50"
                        cy="78"
                        r="5.5"
                        stroke="#FFFFFF"
                        stroke-opacity="0.08"
                        stroke-width="1.5"
                      />
                      <path
                        d="M118 0V28L92 54V94L76 110"
                        stroke="#FFFFFF"
                        stroke-opacity="0.08"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                      <circle
                        cx="71"
                        cy="115"
                        r="5.5"
                        stroke="#FFFFFF"
                        stroke-opacity="0.08"
                        stroke-width="1.5"
                      />
                    </svg>

                    <span class="mega-promo-badge">جديد</span>
                    <div class="mega-promo-title">حلول الذكاء الاصطناعي</div>
                    <p class="mega-promo-desc">
                      أتمتة وحلول ذكية تخدم عملاءك وتختصر وقت فريقك.
                    </p>

                    <a
                      routerLink="/الخدمات/ذكاء-اصطناعي"
                      (click)="closeMegaMenuImmediate()"
                      class="mega-promo-btn"
                    >
                      <span>اكتشف الخدمة</span>
                      <svg
                        class="mega-promo-arrow"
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
                        <path d="M19 12H5" />
                        <path d="m12 19-7-7 7-7" />
                      </svg>
                    </a>
                  </div>

                  <!-- Column A: Digital Marketing (Middle) -->
                  <div class="mega-col">
                    <div class="mega-col-heading">التسويق الرقمي</div>
                    <ul class="mega-list">
                      @for (item of marketingItems; track item.route; let idx = $index) {
                        <li>
                          <a
                            [routerLink]="item.route"
                            routerLinkActive="is-active-service"
                            (click)="closeMegaMenuImmediate()"
                            class="mega-row mega-stagger"
                            [style.--i]="idx"
                          >
                            <span class="mega-row-icon" aria-hidden="true">
                              @switch (item.icon) {
                                @case ('palette') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2z" />
                                    <circle cx="8" cy="10" r="1" />
                                    <circle cx="12" cy="7" r="1" />
                                    <circle cx="16.5" cy="10.5" r="1" />
                                    <circle cx="7.5" cy="14.5" r="1" />
                                  </svg>
                                }
                                @case ('megaphone') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="m3 11 18-5v12L3 14v-3z" />
                                    <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                                  </svg>
                                }
                                @case ('document') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <path d="M14 2v6h6" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                    <line x1="10" y1="9" x2="8" y2="9" />
                                  </svg>
                                }
                                @case ('target') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="11" cy="11" r="8" />
                                    <circle cx="11" cy="11" r="4" />
                                    <path d="m13 13 8 2.5-3.2 1.3L16.5 20 13 13Z" />
                                  </svg>
                                }
                                @case ('video') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="2" y="6" width="14" height="12" rx="2" />
                                    <path d="m22 8-6 4 6 4V8Z" />
                                  </svg>
                                }
                                @case ('seo') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="10.5" cy="10.5" r="7.5" />
                                    <path d="m21 21-5.2-5.2" />
                                    <path d="m7 12.5 2-2 1.5 1.5 3-3.5" />
                                  </svg>
                                }
                                @case ('social') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
                                    <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
                                  </svg>
                                }
                              }
                            </span>
                            <span class="mega-row-title">{{ item.title }}</span>
                          </a>
                        </li>
                      }
                    </ul>
                    <div class="mega-col-footer">
                      <span class="mega-col-tagline">حلول رقمية متكاملة تحت سقف واحد</span>
                    </div>
                  </div>

                  <!-- Column B: Programming & Technology (Leftmost in RTL) -->
                  <div class="mega-col">
                    <div class="mega-col-heading">البرمجة والتقنية</div>
                    <ul class="mega-tech-list">
                      @for (item of techItems; track item.route; let idx = $index) {
                        <li>
                          <a
                            [routerLink]="item.route"
                            routerLinkActive="is-active-service"
                            (click)="closeMegaMenuImmediate()"
                            class="mega-tech-card mega-stagger"
                            [style.--i]="idx + 7"
                          >
                            <span class="mega-tech-icon" aria-hidden="true">
                              @switch (item.icon) {
                                @case ('browser') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <rect x="2" y="4" width="20" height="16" rx="2.5" />
                                    <line x1="2" y1="9" x2="22" y2="9" />
                                    <circle cx="5.5" cy="6.5" r="0.5" />
                                    <circle cx="8" cy="6.5" r="0.5" />
                                    <circle cx="10.5" cy="6.5" r="0.5" />
                                    <path d="m10 13-2 2 2 2" />
                                    <path d="m14 13 2 2-2 2" />
                                  </svg>
                                }
                                @case ('smartphone') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <rect x="6" y="2" width="12" height="20" rx="2.5" />
                                    <line x1="10" y1="18.5" x2="14" y2="18.5" />
                                  </svg>
                                }
                                @case ('nodes') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="7.5" r="2.75" />
                                    <circle cx="5.5" cy="17" r="2.25" />
                                    <circle cx="18.5" cy="17" r="2.25" />
                                    <path d="M10.5 9.8 6.7 15.1" />
                                    <path d="M13.5 9.8 17.3 15.1" />
                                  </svg>
                                }
                                @case ('chip') {
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <rect x="6" y="6" width="12" height="12" rx="2.5" />
                                    <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
                                    <path d="M12 8.75 13 11l2.25 1-2.25 1-1 2.25L11 13l-2.25-1L11 11l1-2.25Z" />
                                  </svg>
                                }
                              }
                            </span>
                            <div class="mega-tech-content">
                              <div class="mega-tech-head">
                                <span class="mega-tech-title">{{ item.title }}</span>
                                @if (item.badge) {
                                  <span class="mega-tech-badge">{{ item.badge }}</span>
                                }
                              </div>
                              <p class="mega-tech-desc">{{ item.desc }}</p>
                            </div>
                          </a>
                        </li>
                      }
                    </ul>
                    <div class="mega-col-footer">
                      <a
                        routerLink="/الخدمات"
                        (click)="closeMegaMenuImmediate()"
                        class="mega-all-link"
                      >
                        <span>كل الخدمات</span>
                        <svg
                          class="mega-all-chevron"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2.25"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </nav>
              </div>
            }
          </div>

          <a
            routerLink="/المشاريع"
            routerLinkActive="active-nav"
            class="nav-link py-1.5 text-[0.95rem] font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--brand)]"
          >
            الأعمال
          </a>

          <a
            routerLink="/الوظائف"
            routerLinkActive="active-nav"
            class="nav-link py-1.5 text-[0.95rem] font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--brand)]"
          >
            الوظائف
          </a>

          <a
            routerLink="/المقالات"
            routerLinkActive="active-nav"
            class="nav-link py-1.5 text-[0.95rem] font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--brand)]"
          >
            المقالات
          </a>
        </nav>

        <!-- Left Zone: Primary Action + Mobile Hamburger -->
        <div class="flex items-center gap-3 shrink-0">
          <a routerLink="/اتصل-بنا" class="header-cta-desktop th-btn th-btn-primary text-[0.9375rem] py-2.5 px-5">
            <span>تواصل معنا</span>
          </a>

          <button
            #hamburgerBtn
            type="button"
            (click)="openDrawer()"
            class="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors hover:bg-[var(--bg-soft)]"
            style="border-color: var(--border); color: var(--ink);"
            aria-label="Open main menu"
            [attr.aria-expanded]="drawerOpen()"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Mobile Drawer (<1024px) -->
    @if (drawerRendered()) {
      <div class="lg:hidden">
        <!-- Backdrop -->
        <div
          class="site-drawer-backdrop"
          [class.is-open]="drawerOpen()"
          (click)="closeDrawer()"
          aria-hidden="true"
        ></div>

        <!-- Drawer Panel from Right -->
        <aside
          #drawerPanel
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الرئيسية"
          class="site-drawer-panel"
          [class.is-open]="drawerOpen()"
        >
          <div>
            <div class="flex items-center justify-between pb-6 border-b border-white/15">
              <a
                routerLink="/"
                (click)="navigateFromDrawer('/')"
                class="inline-flex items-center"
                aria-label="بيت التكنولوجيا - الرئيسية"
              >
                <app-brand-logo variant="light" heightClass="h-10" />
              </a>

              <button
                #drawerCloseBtn
                type="button"
                (click)="closeDrawer()"
                class="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
                aria-label="إغلاق القائمة"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <nav class="flex flex-col gap-2 py-6" aria-label="تنقل الجوال">
              <a
                routerLink="/"
                routerLinkActive="is-active-drawer-link"
                [routerLinkActiveOptions]="{ exact: true }"
                (click)="navigateFromDrawer('/')"
                class="drawer-link"
              >
                الرئيسية
              </a>
              <a
                routerLink="/من-نحن"
                routerLinkActive="is-active-drawer-link"
                (click)="navigateFromDrawer('/من-نحن')"
                class="drawer-link"
              >
                من نحن
              </a>

              <!-- Services Row + Accordion -->
              <div class="flex flex-col">
                <div class="drawer-services-row">
                  <a
                    routerLink="/الخدمات"
                    routerLinkActive="is-active-drawer-link"
                    (click)="navigateFromDrawer('/الخدمات')"
                    class="drawer-link drawer-services-link"
                  >
                    الخدمات
                  </a>
                  <span class="drawer-row-hairline" aria-hidden="true"></span>
                  <button
                    type="button"
                    class="drawer-toggle"
                    (click)="toggleMobileServices($event)"
                    [attr.aria-expanded]="mobileServicesOpen()"
                    aria-controls="drawer-services"
                    [attr.aria-label]="mobileServicesOpen() ? 'إخفاء الخدمات' : 'عرض الخدمات'"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      class="drawer-toggle-chevron"
                      [class.is-open]="mobileServicesOpen()"
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </div>

                <div
                  id="drawer-services"
                  class="drawer-services-panel"
                  [class.is-open]="mobileServicesOpen()"
                  [attr.aria-hidden]="!mobileServicesOpen()"
                >
                  <div class="mobile-mega-body">
                    <!-- Group 1: Digital Marketing (7 items) -->
                    <div class="mobile-mega-group">
                      <div class="mobile-mega-heading">التسويق الرقمي</div>
                      <ul class="mobile-mega-list">
                        @for (item of marketingItems; track item.route) {
                          <li>
                            <a
                              [routerLink]="item.route"
                              routerLinkActive="is-active-mobile-service"
                              (click)="navigateFromDrawer(item.route)"
                              class="mobile-mega-row"
                            >
                              <span class="mobile-mega-icon" aria-hidden="true">
                                @switch (item.icon) {
                                  @case ('palette') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2z" />
                                      <circle cx="8" cy="10" r="1" />
                                      <circle cx="12" cy="7" r="1" />
                                      <circle cx="16.5" cy="10.5" r="1" />
                                      <circle cx="7.5" cy="14.5" r="1" />
                                    </svg>
                                  }
                                  @case ('megaphone') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <path d="m3 11 18-5v12L3 14v-3z" />
                                      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                                    </svg>
                                  }
                                  @case ('document') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                      <path d="M14 2v6h6" />
                                      <line x1="16" y1="13" x2="8" y2="13" />
                                      <line x1="16" y1="17" x2="8" y2="17" />
                                      <line x1="10" y1="9" x2="8" y2="9" />
                                    </svg>
                                  }
                                  @case ('target') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <circle cx="11" cy="11" r="8" />
                                      <circle cx="11" cy="11" r="4" />
                                      <path d="m13 13 8 2.5-3.2 1.3L16.5 20 13 13Z" />
                                    </svg>
                                  }
                                  @case ('video') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <rect x="2" y="6" width="14" height="12" rx="2" />
                                      <path d="m22 8-6 4 6 4V8Z" />
                                    </svg>
                                  }
                                  @case ('seo') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <circle cx="10.5" cy="10.5" r="7.5" />
                                      <path d="m21 21-5.2-5.2" />
                                      <path d="m7 12.5 2-2 1.5 1.5 3-3.5" />
                                    </svg>
                                  }
                                  @case ('social') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
                                      <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
                                    </svg>
                                  }
                                }
                              </span>
                              <span class="mobile-mega-title">{{ item.title }}</span>
                            </a>
                          </li>
                        }
                      </ul>
                    </div>

                    <!-- 3. Group 2: Programming & Technology (4 items) -->
                    <div class="mobile-mega-group">
                      <div class="mobile-mega-heading">البرمجة والتقنية</div>
                      <ul class="mobile-mega-tech-list">
                        @for (item of techItems; track item.route) {
                          <li>
                            <a
                              [routerLink]="item.route"
                              routerLinkActive="is-active-mobile-service"
                              (click)="navigateFromDrawer(item.route)"
                              class="mobile-mega-tech-item"
                            >
                              <span class="mobile-mega-icon mobile-mega-tech-icon" aria-hidden="true">
                                @switch (item.icon) {
                                  @case ('browser') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                      <rect x="2" y="4" width="20" height="16" rx="2.5" />
                                      <line x1="2" y1="9" x2="22" y2="9" />
                                      <circle cx="5.5" cy="6.5" r="0.5" />
                                      <circle cx="8" cy="6.5" r="0.5" />
                                      <circle cx="10.5" cy="6.5" r="0.5" />
                                      <path d="m10 13-2 2 2 2" />
                                      <path d="m14 13 2 2-2 2" />
                                    </svg>
                                  }
                                  @case ('smartphone') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                      <rect x="6" y="2" width="12" height="20" rx="2.5" />
                                      <line x1="10" y1="18.5" x2="14" y2="18.5" />
                                    </svg>
                                  }
                                  @case ('nodes') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                      <circle cx="12" cy="7.5" r="2.75" />
                                      <circle cx="5.5" cy="17" r="2.25" />
                                      <circle cx="18.5" cy="17" r="2.25" />
                                      <path d="M10.5 9.8 6.7 15.1" />
                                      <path d="M13.5 9.8 17.3 15.1" />
                                    </svg>
                                  }
                                  @case ('chip') {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                      <rect x="6" y="6" width="12" height="12" rx="2.5" />
                                      <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
                                      <path d="M12 8.75 13 11l2.25 1-2.25 1-1 2.25L11 13l-2.25-1L11 11l1-2.25Z" />
                                    </svg>
                                  }
                                }
                              </span>
                              <div class="mobile-mega-tech-content">
                                <div class="mobile-mega-tech-head">
                                  <span class="mobile-mega-tech-title">{{ item.title }}</span>
                                  @if (item.badge) {
                                    <span class="mega-tech-badge">{{ item.badge }}</span>
                                  }
                                </div>
                                <p class="mobile-mega-tech-desc">{{ item.desc }}</p>
                              </div>
                            </a>
                          </li>
                        }
                      </ul>
                    </div>

                    <!-- 4. Compact Promo Card -->
                    <div class="mobile-mega-promo">
                      <span class="mega-promo-badge">جديد</span>
                      <div class="mobile-mega-promo-title">حلول الذكاء الاصطناعي</div>
                      <p class="mobile-mega-promo-desc">
                        أتمتة وحلول ذكية تخدم عملاءك وتختصر وقت فريقك.
                      </p>
                      <a
                        routerLink="/الخدمات/ذكاء-اصطناعي"
                        (click)="navigateFromDrawer('/الخدمات/ذكاء-اصطناعي')"
                        class="mega-promo-btn"
                      >
                        <span>اكتشف الخدمة</span>
                        <svg
                          class="mega-promo-arrow"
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
                          <path d="M19 12H5" />
                          <path d="m12 19-7-7 7-7" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <a
                routerLink="/المشاريع"
                routerLinkActive="is-active-drawer-link"
                (click)="navigateFromDrawer('/المشاريع')"
                class="drawer-link"
              >
                الأعمال
              </a>
              <a
                routerLink="/الوظائف"
                routerLinkActive="is-active-drawer-link"
                (click)="navigateFromDrawer('/الوظائف')"
                class="drawer-link"
              >
                الوظائف
              </a>
              <a
                routerLink="/المقالات"
                routerLinkActive="is-active-drawer-link"
                (click)="navigateFromDrawer('/المقالات')"
                class="drawer-link"
              >
                المقالات
              </a>
            </nav>
          </div>

          <div class="pt-4 border-t border-white/15">
            <a
              routerLink="/اتصل-بنا"
              (click)="navigateFromDrawer('/اتصل-بنا')"
              class="th-btn th-btn-primary w-full justify-center py-3.5"
            >
              <span>تواصل معنا</span>
            </a>
          </div>
        </aside>
      </div>
    }
  `,
  styles: [
    `
      .nav-link {
        color: var(--ink);
        border-bottom: 2px solid transparent;
      }
      .nav-link.active-nav {
        color: var(--brand);
        border-bottom-color: var(--brand);
      }
      .header-cta-desktop {
        display: none;
      }
      @media (min-width: 1024px) {
        .header-cta-desktop {
          display: inline-flex;
        }
      }
    `,
  ],
})
export class HeaderComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly servicesTrigger = viewChild<ElementRef<HTMLAnchorElement>>('servicesTrigger');
  private readonly servicesGroup = viewChild<ElementRef<HTMLElement>>('servicesGroup');
  private readonly hamburgerBtn = viewChild<ElementRef<HTMLButtonElement>>('hamburgerBtn');
  private readonly drawerPanel = viewChild<ElementRef<HTMLElement>>('drawerPanel');
  private readonly drawerCloseBtn = viewChild<ElementRef<HTMLButtonElement>>('drawerCloseBtn');

  protected readonly marketingItems = MARKETING_MEGA_ITEMS;
  protected readonly techItems = TECH_MEGA_ITEMS;
  protected readonly scrolled = signal(false);
  protected readonly megaRendered = signal(false);
  protected readonly megaVisible = signal(false);
  protected readonly megaClosing = signal(false);
  protected readonly drawerOpen = signal(false);
  protected readonly drawerRendered = signal(false);
  protected readonly mobileServicesOpen = signal(false);

  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private unmountTimer: ReturnType<typeof setTimeout> | null = null;
  private drawerUnmountTimer: ReturnType<typeof setTimeout> | null = null;
  private focusTrapActive = false;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const onScroll = () => {
        this.scrolled.set(window.scrollY > 24);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        document.body.style.overflow = '';
      });
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.closeDrawer(false);
        this.closeMegaMenuImmediate();
      });
  }

  private prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private isHoverNone(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return window.matchMedia('(hover: none)').matches;
  }

  protected onMegaMouseEnter(): void {
    if (this.isHoverNone()) return;
    this.openMegaMenu();
  }

  protected onMegaFocusIn(event: FocusEvent): void {
    if (this.isHoverNone()) return;
    const target = event.target as HTMLElement | null;
    if (target?.classList.contains('desktop-mega-touch-toggle')) {
      return;
    }
    this.openMegaMenu();
  }

  protected onServicesTriggerClick(): void {
    this.closeMegaMenuImmediate();
  }

  protected toggleMegaMenuTouch(event: MouseEvent): void {
    event.stopPropagation();
    if (this.megaVisible()) {
      this.startClosingMega();
    } else {
      this.openMegaMenuImmediate();
    }
  }

  protected openMegaMenu(): void {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.unmountTimer) {
      clearTimeout(this.unmountTimer);
      this.unmountTimer = null;
    }

    if (this.megaRendered() && this.megaVisible()) {
      this.megaClosing.set(false);
      return;
    }

    if (this.megaRendered() && this.megaClosing()) {
      this.megaClosing.set(false);
      this.megaVisible.set(true);
      return;
    }

    if (this.openTimer) clearTimeout(this.openTimer);
    this.openTimer = setTimeout(() => {
      this.openTimer = null;
      this.mountAndShowMega();
    }, 80);
  }

  private openMegaMenuImmediate(): void {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.unmountTimer) {
      clearTimeout(this.unmountTimer);
      this.unmountTimer = null;
    }
    this.mountAndShowMega();
  }

  private mountAndShowMega(): void {
    this.megaClosing.set(false);
    this.megaRendered.set(true);

    if (this.prefersReducedMotion() || !isPlatformBrowser(this.platformId)) {
      this.megaVisible.set(true);
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!this.megaClosing() && this.megaRendered()) {
          this.megaVisible.set(true);
        }
      });
    });
  }

  protected scheduleCloseMegaMenu(): void {
    if (this.isHoverNone()) return;
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (!this.megaRendered()) return;
    if (this.closeTimer) clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.startClosingMega();
    }, 150);
  }

  private startClosingMega(): void {
    if (!this.megaRendered()) return;
    if (this.unmountTimer) {
      clearTimeout(this.unmountTimer);
      this.unmountTimer = null;
    }

    if (this.prefersReducedMotion() || !isPlatformBrowser(this.platformId)) {
      this.megaVisible.set(false);
      this.megaClosing.set(false);
      this.megaRendered.set(false);
      return;
    }

    this.megaVisible.set(false);
    this.megaClosing.set(true);
    this.unmountTimer = setTimeout(() => {
      this.unmountTimer = null;
      this.megaClosing.set(false);
      this.megaRendered.set(false);
    }, 120);
  }

  protected closeMegaMenuImmediate(): void {
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    if (this.unmountTimer) {
      clearTimeout(this.unmountTimer);
      this.unmountTimer = null;
    }
    this.megaVisible.set(false);
    this.megaClosing.set(false);
    this.megaRendered.set(false);
  }

  protected onMegaFocusOut(event: FocusEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    const related = event.relatedTarget as Node | null;
    if (target && related && target.contains(related)) {
      return;
    }
    this.scheduleCloseMegaMenu();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.megaRendered()) return;
    const group = this.servicesGroup()?.nativeElement;
    const target = event.target as Node | null;
    if (group && target && !group.contains(target)) {
      this.startClosingMega();
    }
  }

  protected openDrawer(): void {
    if (this.drawerUnmountTimer) {
      clearTimeout(this.drawerUnmountTimer);
      this.drawerUnmountTimer = null;
    }
    this.mobileServicesOpen.set(false);
    this.drawerRendered.set(true);
    this.focusTrapActive = true;

    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        this.drawerOpen.set(true);
        requestAnimationFrame(() => {
          this.drawerCloseBtn()?.nativeElement.focus();
        });
      });
    } else {
      this.drawerOpen.set(true);
    }
  }

  protected closeDrawer(restoreFocus = true): void {
    this.focusTrapActive = false;
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
    if (!this.drawerRendered()) return;

    const wasOpen = this.drawerOpen();
    this.drawerOpen.set(false);

    if (restoreFocus && wasOpen && isPlatformBrowser(this.platformId)) {
      this.hamburgerBtn()?.nativeElement.focus();
    }

    if (this.drawerUnmountTimer) clearTimeout(this.drawerUnmountTimer);
    const delayMs = this.prefersReducedMotion() ? 1 : 320;
    this.drawerUnmountTimer = setTimeout(() => {
      this.drawerUnmountTimer = null;
      this.drawerRendered.set(false);
    }, delayMs);
  }

  protected navigateFromDrawer(route: string): void {
    this.closeDrawer(false);
    if (isPlatformBrowser(this.platformId)) {
      const targetHash = route.startsWith('#') ? route : `#${route}`;
      const currentHash = decodeURIComponent(window.location.hash || '');
      if (currentHash === targetHash || window.location.hash === targetHash) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  }

  protected toggleMobileServices(event: MouseEvent): void {
    event.stopPropagation();
    this.mobileServicesOpen.update((v) => !v);
  }

  protected onHashChange(): void {
    this.closeDrawer(false);
    this.closeMegaMenuImmediate();
  }

  protected onTabKey(event: Event): void {
    if (!this.focusTrapActive || !this.drawerOpen() || !isPlatformBrowser(this.platformId)) {
      return;
    }
    const keyboardEvent = event as KeyboardEvent;
    const panel = this.drawerPanel()?.nativeElement;
    if (!panel) return;

    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });

    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (keyboardEvent.shiftKey) {
      if (!active || active === first || !panel.contains(active)) {
        keyboardEvent.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !panel.contains(active)) {
      keyboardEvent.preventDefault();
      first.focus();
    }
  }

  protected onEscape(): void {
    const hadMega = this.megaRendered();
    this.closeMegaMenuImmediate();
    if (hadMega) {
      this.servicesTrigger()?.nativeElement.focus();
    }
    if (this.drawerOpen() || this.drawerRendered()) {
      this.closeDrawer(true);
    }
  }
}
