import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ARTICLES } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import {
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import { SafeImgComponent } from '../../components/safe-img/safe-img';

@Component({
  selector: 'app-articles-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RevealDirective, DarkPageHeroComponent, CtaBandComponent, SafeImgComponent],
  template: `
    <app-dark-page-hero
      headingId="articles-hero-title"
      title="المقالات"
      intro="مقالات ومعرفة عملية حول التسويق الرقمي وتحسين محركات البحث ونمو الأعمال."
      icon="document"
      [satellites]="heroSatellites"
    />

    <section class="th-section">
      <div class="th-container">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (article of articles; track article.slug; let idx = $index) {
            <a
              [routerLink]="['/المقالات', article.slug]"
              appReveal
              [appRevealIndex]="idx"
              class="th-card th-card-hover overflow-hidden flex flex-col group"
            >
              <div
                class="aspect-[16/10] overflow-hidden border-b relative"
                style="background-color: var(--bg-soft); border-color: var(--border);"
              >
                <app-safe-img
                  [src]="article.image"
                  [alt]="article.imageAlt"
                  imgClass="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div class="p-6 flex flex-col gap-3 flex-1 justify-between">
                <div class="flex flex-col gap-2">
                  <div class="flex items-center gap-2 th-small" style="color: var(--muted);">
                    <span>{{ article.date }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ article.readTime }}</span>
                  </div>
                  <h2 class="th-h3 m-0 text-xl leading-snug transition-colors group-hover:text-[var(--brand)]">
                    {{ article.title }}
                  </h2>
                  <p class="th-small m-0 line-clamp-3" style="color: var(--muted);">
                    {{ article.summary }}
                  </p>
                </div>

                <span class="inline-flex items-center gap-1.5 text-sm font-semibold pt-2" style="color: var(--brand);">
                  <span>اقرأ المقال</span>
                  <svg
                    class="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-1"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path d="M19 12H5" />
                    <path d="m12 19-7-7 7-7" />
                  </svg>
                </span>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <app-cta-band />
  `,
})
export class ArticlesPage {
  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'seo', label: 'SEO' },
    { icon: 'megaphone', label: 'التسويق الرقمي' },
    { icon: 'document', label: 'المحتوى' },
    { icon: 'code', label: 'البرمجة' },
  ];

  protected readonly articles = ARTICLES;
}
