import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROJECTS, ProjectItem } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import {
  DarkHeroButton,
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import { WorkCardComponent } from '../../components/work-card/work-card';

type ProjectFilter = 'الكل' | 'إدارة وسائل التواصل الاجتماعي' | 'موقع إلكتروني';

@Component({
  selector: 'app-projects-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, DarkPageHeroComponent, CtaBandComponent, WorkCardComponent],
  template: `
    <app-dark-page-hero
      headingId="projects-hero-title"
      title="الأعمال"
      intro="نماذج من أعمالنا في تصميم المواقع الإلكترونية وإدارة منصات التواصل الاجتماعي."
      [buttons]="heroButtons"
      icon="grid"
      [satellites]="heroSatellites"
    />

    <section class="th-section">
      <div class="th-container flex flex-col gap-10">
        <!-- Category Filter Chips -->
        <div
          appReveal
          class="flex flex-wrap items-center gap-2.5"
          role="group"
          aria-label="تصفية المشاريع حسب التصنيف"
        >
          @for (chip of filterChips; track chip) {
            <button
              type="button"
              (click)="selectFilter(chip)"
              [attr.aria-pressed]="activeFilter() === chip"
              class="px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 whitespace-nowrap shrink-0"
              [style.background-color]="activeFilter() === chip ? 'var(--ink)' : 'var(--bg)'"
              [style.color]="activeFilter() === chip ? '#FFFFFF' : 'var(--ink)'"
              [style.border-color]="activeFilter() === chip ? 'var(--ink)' : 'var(--border)'"
            >
              {{ chip }}
            </button>
          }
        </div>

        <!-- Projects 2-column Grid -->
        <div class="work-grid">
          @for (project of projects; track project.slug; let idx = $index) {
            <app-work-card
              [project]="project"
              [index]="idx"
              headingLevel="h2"
              [hidden]="!isVisible(project)"
              [fadingOut]="isFadingOut(project)"
            />
          }
        </div>
      </div>
    </section>

    <app-cta-band />
  `,
})
export class ProjectsPage {
  protected readonly heroButtons: DarkHeroButton[] = [
    { label: 'ابدأ مشروعك', variant: 'primary', routerLink: '/اتصل-بنا' },
  ];

  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'browser', label: 'مواقع' },
    { icon: 'smartphone', label: 'تطبيقات' },
    { icon: 'megaphone', label: 'حملات' },
    { icon: 'palette', label: 'هويات' },
  ];

  protected readonly projects = PROJECTS;
  protected readonly filterChips: ProjectFilter[] = [
    'الكل',
    'إدارة وسائل التواصل الاجتماعي',
    'موقع إلكتروني',
  ];

  protected readonly activeFilter = signal<ProjectFilter>('الكل');
  private readonly settledFilter = signal<ProjectFilter>('الكل');
  private readonly fading = signal(false);
  private timer: ReturnType<typeof setTimeout> | null = null;

  protected selectFilter(chip: ProjectFilter): void {
    if (chip === this.activeFilter()) return;
    this.activeFilter.set(chip);
    if (this.timer) clearTimeout(this.timer);
    this.fading.set(true);
    this.timer = setTimeout(() => {
      this.settledFilter.set(chip);
      this.fading.set(false);
    }, 200);
  }

  protected isVisible(project: ProjectItem): boolean {
    const filter = this.settledFilter();
    return filter === 'الكل' || project.category === filter;
  }

  protected isFadingOut(project: ProjectItem): boolean {
    if (!this.fading()) return false;
    const next = this.activeFilter();
    return next !== 'الكل' && project.category !== next;
  }
}
