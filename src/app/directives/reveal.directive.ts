import { Directive, ElementRef, PLATFORM_ID, afterNextRender, inject, input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[style.--i]': 'cappedIndex()',
  },
})
export class RevealDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);

  readonly appRevealIndex = input<number>(0);

  protected cappedIndex(): number {
    return Math.min(Math.max(0, this.appRevealIndex()), 8);
  }

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const node = this.el.nativeElement;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        node.classList.add('is-visible');
        return;
      }

      if (typeof IntersectionObserver === 'undefined') {
        node.classList.add('is-visible');
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              node.classList.add('is-visible');
              observer.unobserve(node);
            }
          }
        },
        {
          threshold: 0.15,
          rootMargin: '0px 0px -8% 0px',
        },
      );

      observer.observe(node);
    });
  }
}
