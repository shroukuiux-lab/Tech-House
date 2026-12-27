import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HeaderComponent } from './components/header/header';
import { FooterComponent } from './components/footer/footer';
import { CONFIG } from './data/tech-house.data';
import { UiLayout } from './services/ui-layout';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly uiLayout = inject(UiLayout);

  protected readonly whatsappUrl = CONFIG.whatsapp;
  protected readonly routeTick = signal(0);
  protected readonly waEntered = signal(false);
  protected readonly waCollapsed = signal(false);

  private waEnterTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollListener: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      document.documentElement.classList.add('js');

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        this.waEntered.set(true);
      } else {
        this.waEnterTimer = setTimeout(() => {
          this.waEntered.set(true);
          this.waEnterTimer = null;
        }, 1200);
      }

      const updateScrollState = () => {
        const y = window.scrollY || window.pageYOffset || 0;
        if (y > 400 && !this.waCollapsed()) {
          this.waCollapsed.set(true);
        } else if (y < 200 && this.waCollapsed()) {
          this.waCollapsed.set(false);
        }
      };

      updateScrollState();
      this.scrollListener = updateScrollState;
      window.addEventListener('scroll', updateScrollState, { passive: true });
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.routeTick.update((n) => n + 1);
        this.waCollapsed.set(false);
        if (isPlatformBrowser(this.platformId)) {
          window.scrollTo(0, 0);
        }
      });

    this.destroyRef.onDestroy(() => {
      if (this.waEnterTimer !== null) {
        clearTimeout(this.waEnterTimer);
        this.waEnterTimer = null;
      }
      if (this.scrollListener && isPlatformBrowser(this.platformId)) {
        window.removeEventListener('scroll', this.scrollListener);
        this.scrollListener = null;
      }
    });
  }
}
