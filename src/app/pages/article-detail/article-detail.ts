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
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { ARTICLES, ArticleBodyBlock, ArticleItem, CONFIG } from '../../data/tech-house.data';
import { SafeImgComponent } from '../../components/safe-img/safe-img';
import { DarkPageHeroComponent } from '../../components/dark-page-hero/dark-page-hero';

interface TocItem {
  id: string;
  text: string;
}

interface TextSegment {
  text: string;
  isLatin: boolean;
}

const JSON_LD_SCRIPT_ID = 'th-article-jsonld';
const DEFAULT_SITE_DESCRIPTION =
  'تصنف شركة بيت التكنولوجيا ضمن أفضل شركات التسويق الرقمي في السعودية، بخبرة تتجاوز 8 سنوات في السوق السعودي، وشراكات مع أبرز العلامات التجارية في المملكة.';
const DEFAULT_SITE_OG_TITLE = 'افضل شركة تسويق رقمي في السعودية | بيت التكنولوجيا';

function splitBidiText(input: string): TextSegment[] {
  if (!input) return [];
  const pattern = /[A-Za-z0-9][A-Za-z0-9.\-_/+#&]*(?:\s+[A-Za-z0-9][A-Za-z0-9.\-_/+#&]*)*/g;
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(pattern)) {
    const start = match.index ?? 0;
    const raw = match[0];
    // Keep pure Arabic/digits like dates or plain numbers as regular flow unless letters exist
    const hasLatinLetters = /[A-Za-z]/.test(raw);
    if (!hasLatinLetters) continue;

    if (start > lastIndex) {
      segments.push({ text: input.slice(lastIndex, start), isLatin: false });
    }
    segments.push({ text: raw, isLatin: true });
    lastIndex = start + raw.length;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), isLatin: false });
  }
  return segments.length ? segments : [{ text: input, isLatin: false }];
}

function countWordsInBody(body: ArticleBodyBlock[]): number {
  let text = '';
  for (const block of body) {
    if (block.type === 'p' || block.type === 'h2' || block.type === 'quote') {
      text += ' ' + block.text;
    } else if (block.type === 'list') {
      text += ' ' + block.items.join(' ');
    } else if (block.type === 'callout') {
      text += ' ' + block.title + ' ' + block.text;
    }
  }
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function formatArabicMinutes(minutes: number): string {
  const n = Math.max(1, Math.round(minutes));
  if (n === 1) return 'دقيقة واحدة للقراءة';
  if (n === 2) return 'دقيقتان للقراءة';
  if (n >= 3 && n <= 10) return `${n} دقائق للقراءة`;
  return `${n} دقيقة للقراءة`;
}

@Component({
  selector: 'app-article-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SafeImgComponent, DarkPageHeroComponent],
  template: `
    @if (article(); as activeArticle) {
      <div class="art-page-wrap">
        <!-- 2. Shared Dark Page Hero -->
        <app-dark-page-hero
          headingId="art-hero-title"
          parentLabel="المقالات"
          parentRoute="/المقالات"
          [title]="activeArticle.title"
          [intro]="activeArticle.excerpt"
          [chips]="heroChips()"
        />

        <!-- 3. Cover -->
        @if (activeArticle.cover && !coverFailed()) {
          <div class="th-container">
            <figure
              class="art-cover m-0"
              [class.is-entered]="coverEntered()"
              role="img"
              aria-label="غلاف المقال"
            >
              <img
                [src]="activeArticle.cover"
                [alt]="activeArticle.title"
                class="art-cover-img"
                referrerpolicy="no-referrer"
                (error)="coverFailed.set(true)"
              />
            </figure>
          </div>
        }

        <!-- 4. Content Area -->
        <section class="art-content-section" aria-label="نص المقال">
          <div class="th-container">
            @if (hasBody()) {
              <div class="art-layout">
                <!-- 6.1 Vertical Share Rail (Desktop only, Right in RTL) -->
                <div class="art-share-rail-col">
                  <div class="art-share-rail" aria-label="مشاركة المقال">
                    <div class="art-share-copy-wrap">
                      <button
                        type="button"
                        (click)="copyArticleLink()"
                        class="art-share-btn"
                        aria-label="نسخ رابط المقال"
                        title="نسخ رابط المقال"
                      >
                        @if (copied()) {
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        } @else {
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                          </svg>
                        }
                      </button>
                      @if (copied()) {
                        <span class="art-copy-tooltip" aria-hidden="true">تم النسخ ✓</span>
                      }
                    </div>

                    <a
                      [href]="whatsappShareUrl()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="art-share-btn"
                      aria-label="مشاركة عبر واتساب"
                      title="مشاركة عبر واتساب"
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                      </svg>
                    </a>

                    <a
                      [href]="xShareUrl()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="art-share-btn"
                      aria-label="مشاركة عبر إكس"
                      title="مشاركة عبر إكس"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>

                    <a
                      [href]="linkedinShareUrl()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="art-share-btn"
                      aria-label="مشاركة عبر لينكدإن"
                      title="مشاركة عبر لينكدإن"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.94V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                      </svg>
                    </a>
                  </div>
                </div>

                <!-- 6.2 Article Body (Center) -->
                <div class="art-main-col">
                  <!-- Collapsible TOC (<1024px) -->
                  @if (tocItems().length >= 2) {
                    <details #mobileTocEl class="art-toc-mobile">
                      <summary class="art-toc-mobile-summary">
                        <span class="art-toc-title-wrap">
                          <span class="art-toc-title-bar" aria-hidden="true"></span>
                          <span class="art-toc-title">محتويات المقال</span>
                        </span>
                        <svg
                          class="art-toc-chevron"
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
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </summary>
                      <nav aria-label="محتويات المقال" class="art-toc-mobile-nav">
                        <ol class="art-toc-list">
                          @for (item of tocItems(); track item.id) {
                            <li>
                              <a
                                [href]="sectionUrl(item.id)"
                                (click)="scrollToHeading(item.id, $event, true)"
                                class="art-toc-link"
                                [class.is-active]="activeHeadingId() === item.id"
                              >
                                {{ item.text }}
                              </a>
                            </li>
                          }
                        </ol>
                      </nav>
                    </details>
                  }

                  <article class="art-body">
                    @for (block of activeArticle.body; track $index; let bIdx = $index) {
                      @switch (block.type) {
                        @case ('p') {
                          <p
                            #bodyRevealEl
                            [attr.data-block-idx]="bIdx"
                            class="art-block-reveal art-p m-0"
                            [class.art-lead-p]="bIdx === 0"
                            [class.is-revealed]="isBlockRevealed(bIdx)"
                          >
                            @for (seg of bidiSegments(block.text); track $index) {
                              @if (seg.isLatin) {
                                <span class="art-latin" dir="ltr">{{ seg.text }}</span>
                              } @else {
                                {{ seg.text }}
                              }
                            }
                          </p>
                        }

                        @case ('h2') {
                          <div
                            #bodyRevealEl
                            [attr.data-block-idx]="bIdx"
                            class="art-block-reveal art-h2-wrap"
                            [class.is-revealed]="isBlockRevealed(bIdx)"
                          >
                            <span class="art-h2-dash" aria-hidden="true"></span>
                            <h2
                              #tocHeadingEl
                              [id]="block.id"
                              tabindex="-1"
                              class="art-h2 m-0"
                            >
                              <span>
                                @for (seg of bidiSegments(block.text); track $index) {
                                  @if (seg.isLatin) {
                                    <span class="art-latin" dir="ltr">{{ seg.text }}</span>
                                  } @else {
                                    {{ seg.text }}
                                  }
                                }
                              </span>
                              <button
                                type="button"
                                (click)="copySectionLink(block.id)"
                                class="art-anchor-btn"
                                [class.is-copied]="copiedSectionId() === block.id"
                                [attr.aria-label]="'نسخ رابط القسم: ' + block.text"
                                title="نسخ رابط القسم"
                              >
                                {{ copiedSectionId() === block.id ? '✓' : '#' }}
                              </button>
                            </h2>
                          </div>
                        }

                        @case ('list') {
                          @if (block.ordered) {
                            <ol
                              #bodyRevealEl
                              [attr.data-block-idx]="bIdx"
                              class="art-block-reveal art-list"
                              [class.is-revealed]="isBlockRevealed(bIdx)"
                            >
                              @for (item of block.items; track $index; let itemIdx = $index) {
                                <li class="art-list-item">
                                  <span class="art-list-circle tabular-nums" aria-hidden="true">
                                    {{ itemIdx + 1 }}
                                  </span>
                                  <span class="art-list-text">
                                    @for (seg of bidiSegments(item); track $index) {
                                      @if (seg.isLatin) {
                                        <span class="art-latin" dir="ltr">{{ seg.text }}</span>
                                      } @else {
                                        {{ seg.text }}
                                      }
                                    }
                                  </span>
                                </li>
                              }
                            </ol>
                          } @else {
                            <ul
                              #bodyRevealEl
                              [attr.data-block-idx]="bIdx"
                              class="art-block-reveal art-list"
                              [class.is-revealed]="isBlockRevealed(bIdx)"
                            >
                              @for (item of block.items; track $index) {
                                <li class="art-list-item">
                                  <span class="art-list-circle" aria-hidden="true">
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                      <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                  </span>
                                  <span class="art-list-text">
                                    @for (seg of bidiSegments(item); track $index) {
                                      @if (seg.isLatin) {
                                        <span class="art-latin" dir="ltr">{{ seg.text }}</span>
                                      } @else {
                                        {{ seg.text }}
                                      }
                                    }
                                  </span>
                                </li>
                              }
                            </ul>
                          }
                        }

                        @case ('quote') {
                          <blockquote
                            #bodyRevealEl
                            [attr.data-block-idx]="bIdx"
                            class="art-block-reveal art-quote m-0"
                            [class.is-revealed]="isBlockRevealed(bIdx)"
                          >
                            <span class="art-quote-mark" aria-hidden="true">“</span>
                            <p class="art-quote-text m-0">
                              @for (seg of bidiSegments(block.text); track $index) {
                                @if (seg.isLatin) {
                                  <span class="art-latin" dir="ltr">{{ seg.text }}</span>
                                } @else {
                                  {{ seg.text }}
                                }
                              }
                            </p>
                          </blockquote>
                        }

                        @case ('callout') {
                          <div
                            #bodyRevealEl
                            [attr.data-block-idx]="bIdx"
                            class="art-block-reveal art-callout"
                            [class.is-revealed]="isBlockRevealed(bIdx)"
                          >
                            <div class="art-callout-glow" aria-hidden="true"></div>
                            <span class="art-callout-icon" aria-hidden="true">
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                                <path d="M9 18h6" />
                                <path d="M10 22h4" />
                              </svg>
                            </span>
                            <div class="art-callout-copy">
                              @if (block.title) {
                                <p class="art-callout-title m-0">{{ block.title }}</p>
                              }
                              <p class="art-callout-text m-0">
                                @for (seg of bidiSegments(block.text); track $index) {
                                  @if (seg.isLatin) {
                                    <span class="art-latin" dir="ltr">{{ seg.text }}</span>
                                  } @else {
                                    {{ seg.text }}
                                  }
                                }
                              </p>
                            </div>
                          </div>
                        }

                        @case ('img') {
                          @if (!failedBlockImgs()[bIdx]) {
                            <figure
                              #bodyRevealEl
                              [attr.data-block-idx]="bIdx"
                              class="art-block-reveal art-body-figure m-0"
                              [class.is-revealed]="isBlockRevealed(bIdx)"
                            >
                              <img
                                [src]="block.src"
                                [alt]="block.alt"
                                class="art-body-img"
                                referrerpolicy="no-referrer"
                                (error)="onBlockImgError(bIdx)"
                              />
                              @if (block.caption) {
                                <figcaption class="art-body-caption">
                                  {{ block.caption }}
                                </figcaption>
                              }
                            </figure>
                          }
                        }
                      }
                    }
                  </article>

                  <!-- 7. Author and Share Card -->
                  <div class="art-author-section">
                    <div class="art-author-rule" aria-hidden="true"></div>

                    <div class="art-author-card">
                      <div class="art-author-info">
                        <span class="art-avatar-lg" aria-hidden="true">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M4 11 12 4l8 7v9h-5v-5H9v5H4v-9z" />
                            <circle cx="12" cy="10" r="1.4" fill="currentColor" stroke="none" />
                          </svg>
                        </span>
                        <div class="art-author-copy">
                          <span class="art-author-kicker">كتب هذا المقال</span>
                          <p class="art-author-name m-0">{{ activeArticle.author || 'فريق بيت التكنولوجيا' }}</p>
                          <p class="art-author-bio m-0">
                            فريق متخصص في التسويق الرقمي وتطوير البرمجيات في الرياض.
                          </p>
                        </div>
                      </div>

                      <div class="art-author-share">
                        <span class="art-author-share-label">شارك المقال</span>
                        <div class="art-author-share-row">
                          <div class="art-share-copy-wrap">
                            <button
                              type="button"
                              (click)="copyArticleLink()"
                              class="art-share-btn is-compact"
                              aria-label="نسخ رابط المقال"
                              title="نسخ رابط المقال"
                            >
                              @if (copied()) {
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              } @else {
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                </svg>
                              }
                            </button>
                            @if (copied()) {
                              <span class="art-copy-tooltip is-top" aria-hidden="true">تم النسخ ✓</span>
                            }
                          </div>

                          <a
                            [href]="whatsappShareUrl()"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="art-share-btn is-compact"
                            aria-label="مشاركة عبر واتساب"
                            title="مشاركة عبر واتساب"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                            </svg>
                          </a>

                          <a
                            [href]="xShareUrl()"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="art-share-btn is-compact"
                            aria-label="مشاركة عبر إكس"
                            title="مشاركة عبر إكس"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                          </a>

                          <a
                            [href]="linkedinShareUrl()"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="art-share-btn is-compact"
                            aria-label="مشاركة عبر لينكدإن"
                            title="مشاركة عبر لينكدإن"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                              <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.94V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                            </svg>
                          </a>
                        </div>
                      </div>
                    </div>

                  </div>

                  <!-- 8. Previous / Next -->
                  @if (prevArticle(); as prev) {
                    @if (nextArticle(); as next) {
                      <nav class="art-prev-next" aria-label="التنقل بين المقالات">
                        <a [routerLink]="['/المقالات', prev.slug]" class="art-nav-card is-prev">
                          <span class="art-nav-arrow" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M5 12h14" />
                              <path d="m12 5 7 7-7 7" />
                            </svg>
                          </span>
                          <span class="art-nav-copy">
                            <span class="art-nav-label">المقال السابق</span>
                            <span class="art-nav-title">{{ prev.title }}</span>
                          </span>
                        </a>

                        <a [routerLink]="['/المقالات', next.slug]" class="art-nav-card is-next">
                          <span class="art-nav-copy">
                            <span class="art-nav-label">المقال التالي</span>
                            <span class="art-nav-title">{{ next.title }}</span>
                          </span>
                          <span class="art-nav-arrow" aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M19 12H5" />
                              <path d="m12 19-7-7 7-7" />
                            </svg>
                          </span>
                        </a>
                      </nav>
                    }
                  }
                </div>

                <!-- 6.3 Sticky Aside (Desktop only, Left in RTL) -->
                <aside class="art-aside">
                  @if (tocItems().length >= 2) {
                    <nav class="art-toc-card" aria-label="محتويات المقال">
                      <div class="art-toc-head">
                        <span class="art-toc-title-bar" aria-hidden="true"></span>
                        <h2 class="art-toc-title m-0">محتويات المقال</h2>
                      </div>
                      <ol class="art-toc-list">
                        @for (item of tocItems(); track item.id) {
                          <li>
                            <a
                              [href]="sectionUrl(item.id)"
                              (click)="scrollToHeading(item.id, $event, false)"
                              class="art-toc-link"
                              [class.is-active]="activeHeadingId() === item.id"
                            >
                              {{ item.text }}
                            </a>
                          </li>
                        }
                      </ol>
                    </nav>
                  }

                  <div class="art-mini-cta" [class.has-toc]="tocItems().length >= 2">
                    <div class="art-mini-cta-glow" aria-hidden="true"></div>
                    <div class="art-mini-cta-inner">
                      <h3 class="art-mini-cta-title m-0">تحتاج مساعدة في مشروعك؟</h3>
                      <p class="art-mini-cta-text m-0">تواصل مع فريقنا واحصل على استشارة.</p>
                      <a routerLink="/اتصل-بنا" class="th-btn th-btn-primary w-full justify-center">
                        <span>احجز موعدك</span>
                      </a>
                    </div>
                  </div>
                </aside>
              </div>
            } @else {
              <!-- 9. Empty-Body State -->
              <div class="art-empty-wrap">
                <div class="art-empty-card">
                  <div class="art-empty-icon" aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <line x1="10" y1="9" x2="8" y2="9" />
                    </svg>
                  </div>
                  <h2 class="art-empty-title m-0">المحتوى قيد الإضافة</h2>
                  <p class="art-empty-text m-0">
                    نعمل على إضافة هذا المقال قريباً. تصفح مقالاتنا الأخرى في الأسفل.
                  </p>
                  <a routerLink="/المقالات" class="th-btn th-btn-primary">
                    <span>عرض كل المقالات</span>
                  </a>
                </div>

                @if (prevArticle(); as prev) {
                  @if (nextArticle(); as next) {
                    <nav class="art-prev-next" aria-label="التنقل بين المقالات">
                      <a [routerLink]="['/المقالات', prev.slug]" class="art-nav-card is-prev">
                        <span class="art-nav-arrow" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                          </svg>
                        </span>
                        <span class="art-nav-copy">
                          <span class="art-nav-label">المقال السابق</span>
                          <span class="art-nav-title">{{ prev.title }}</span>
                        </span>
                      </a>

                      <a [routerLink]="['/المقالات', next.slug]" class="art-nav-card is-next">
                        <span class="art-nav-copy">
                          <span class="art-nav-label">المقال التالي</span>
                          <span class="art-nav-title">{{ next.title }}</span>
                        </span>
                        <span class="art-nav-arrow" aria-hidden="true">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M19 12H5" />
                            <path d="m12 19-7-7 7-7" />
                          </svg>
                        </span>
                      </a>
                    </nav>
                  }
                }
              </div>
            }

            <span class="sr-only" aria-live="polite">{{ liveAnnouncement() }}</span>
          </div>
        </section>
      </div>

      <!-- 11. Related Articles -->
      @if (relatedArticles().length > 0) {
        <section class="art-related-section" aria-labelledby="art-related-title">
          <div class="th-container">
            <div class="art-related-header">
              <div class="art-related-head-copy">
                <div class="th-editorial-eyebrow-row">
                  <span class="th-editorial-dash" aria-hidden="true"></span>
                  <p class="th-editorial-eyebrow m-0">مقالات أخرى</p>
                </div>
                <h2 id="art-related-title" class="th-editorial-h2 m-0">قد يهمك أيضاً</h2>
              </div>

              <a routerLink="/المقالات" class="art-related-all-link">
                <span>كل المقالات</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </a>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              @for (other of relatedArticles(); track other.slug) {
                <a
                  [routerLink]="['/المقالات', other.slug]"
                  class="th-card th-card-hover overflow-hidden flex flex-col group"
                >
                  <div
                    class="aspect-[16/10] overflow-hidden border-b relative"
                    style="background-color: var(--bg-soft); border-color: var(--border);"
                  >
                    <app-safe-img
                      [src]="other.cover || other.image"
                      [alt]="other.imageAlt || other.title"
                      imgClass="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div class="p-6 flex flex-col gap-3 flex-1 justify-between">
                    <div class="flex flex-col gap-2">
                      <div class="flex items-center gap-2 th-small" style="color: var(--muted);">
                        <span>{{ other.date }}</span>
                        <span aria-hidden="true">·</span>
                        <span>{{ readingLabelFor(other) }}</span>
                      </div>
                      <h3 class="th-h3 m-0 text-xl leading-snug transition-colors group-hover:text-[var(--brand)]">
                        {{ other.title }}
                      </h3>
                      @if (other.excerpt || other.summary) {
                        <p class="th-small m-0 line-clamp-3" style="color: var(--muted);">
                          {{ other.excerpt || other.summary }}
                        </p>
                      }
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
      }

    } @else {
      <!-- 10. Not-Found State -->
      <app-dark-page-hero
        headingId="art-notfound-hero-title"
        parentLabel="المقالات"
        parentRoute="/المقالات"
        title="المقال غير متاح"
        intro="ربما تم نقل هذا المقال أو أن الرابط غير صحيح."
      />

      <section class="art-notfound-section" aria-labelledby="art-notfound-title">
        <div class="th-container">
          <div class="art-notfound-card">
            <div class="art-empty-icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M13.5 8.5 7 15" />
                <path d="M7 8.5 13.5 15" />
                <circle cx="10.5" cy="11.5" r="7.5" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>

            <h2 id="art-notfound-title" class="art-notfound-title m-0">
              المقال غير متاح
            </h2>

            <p class="art-empty-text m-0">
              ربما تم نقل هذا المقال أو أن الرابط غير صحيح.
            </p>

            <div class="art-notfound-actions">
              <a routerLink="/المقالات" class="th-btn th-btn-primary">
                <span>عرض كل المقالات</span>
              </a>
              <a routerLink="/" class="th-btn careers-btn-outline-black">
                <span>الرئيسية</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    }
  `,
})
export class ArticleDetailPage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly documentRef = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly titleSvc = inject(Title);
  private readonly metaSvc = inject(Meta);

  private readonly mobileTocEl = viewChild<ElementRef<HTMLDetailsElement>>('mobileTocEl');
  private readonly bodyRevealEls = viewChildren<ElementRef<HTMLElement>>('bodyRevealEl');
  private readonly tocHeadingEls = viewChildren<ElementRef<HTMLElement>>('tocHeadingEl');

  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );

  protected readonly article = computed<ArticleItem | null>(
    () => ARTICLES.find((a) => a.slug === this.slug()) ?? null,
  );

  protected readonly hasBody = computed(() => (this.article()?.body.length ?? 0) > 0);

  protected readonly readingMinutesLabel = computed(() => {
    const active = this.article();
    if (!active) return '';
    return this.readingLabelFor(active);
  });

  protected readonly heroChips = computed<string[]>(() => {
    const active = this.article();
    if (!active) return [];
    return [active.author, active.date, this.readingMinutesLabel()].filter((v) =>
      Boolean(v?.trim()),
    );
  });

  protected readonly tocItems = computed<TocItem[]>(() => {
    const active = this.article();
    if (!active) return [];
    const items: TocItem[] = [];
    for (const block of active.body) {
      if (block.type === 'h2') {
        items.push({ id: block.id, text: block.text });
      }
    }
    return items;
  });

  private readonly currentIndex = computed(() => {
    const active = this.article();
    if (!active) return -1;
    return ARTICLES.findIndex((a) => a.slug === active.slug);
  });

  protected readonly prevArticle = computed<ArticleItem | null>(() => {
    if (ARTICLES.length <= 1) return null;
    const idx = this.currentIndex();
    if (idx < 0) return null;
    return ARTICLES[(idx - 1 + ARTICLES.length) % ARTICLES.length];
  });

  protected readonly nextArticle = computed<ArticleItem | null>(() => {
    if (ARTICLES.length <= 1) return null;
    const idx = this.currentIndex();
    if (idx < 0) return null;
    return ARTICLES[(idx + 1) % ARTICLES.length];
  });

  protected readonly relatedArticles = computed<ArticleItem[]>(() => {
    const active = this.article();
    if (!active) return [];
    return ARTICLES.filter((a) => a.slug !== active.slug).slice(0, 3);
  });

  protected readonly browserHref = signal('');
  protected readonly coverEntered = signal(false);
  protected readonly coverFailed = signal(false);
  protected readonly failedBlockImgs = signal<Record<number, boolean>>({});
  protected readonly blocksRevealed = signal<Record<number, boolean>>({});
  protected readonly activeHeadingId = signal('');
  protected readonly copied = signal(false);
  protected readonly copiedSectionId = signal('');
  protected readonly liveAnnouncement = signal('');

  protected readonly shareUrl = computed(() => {
    const live = this.browserHref();
    if (live) return live;
    const active = this.article();
    return active
      ? `${CONFIG.site}/#/المقالات/${encodeURIComponent(active.slug)}`
      : `${CONFIG.site}/#/المقالات`;
  });

  protected readonly whatsappShareUrl = computed(() => {
    const title = this.article()?.title ?? '';
    return `https://wa.me/?text=${encodeURIComponent(`${title} ${this.shareUrl()}`)}`;
  });

  protected readonly xShareUrl = computed(() => {
    const title = this.article()?.title ?? '';
    return `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(this.shareUrl())}`;
  });

  protected readonly linkedinShareUrl = computed(
    () => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(this.shareUrl())}`,
  );

  private copyTimer: ReturnType<typeof setTimeout> | null = null;
  private sectionCopyTimer: ReturnType<typeof setTimeout> | null = null;
  private isReducedMotion = false;
  private browserReady = signal(false);

  constructor() {
    // Sync SEO, Meta, Robots, JSON-LD, and reset per-article ephemeral state
    effect(() => {
      const active = this.article();

      this.coverFailed.set(false);
      this.failedBlockImgs.set({});
      this.blocksRevealed.set({});
      this.copied.set(false);
      this.copiedSectionId.set('');
      this.liveAnnouncement.set('');

      if (active) {
        const fullTitle = `${active.title} | المقالات | بيت التكنولوجيا`;
        const desc = active.excerpt || active.summary || DEFAULT_SITE_DESCRIPTION;

        this.titleSvc.setTitle(fullTitle);
        this.metaSvc.updateTag({ name: 'description', content: desc });
        this.metaSvc.updateTag({ property: 'og:title', content: fullTitle });
        this.metaSvc.updateTag({ property: 'og:description', content: desc });
        this.metaSvc.updateTag({ property: 'og:type', content: 'article' });
        if (active.cover) {
          this.metaSvc.updateTag({ property: 'og:image', content: active.cover });
        } else {
          this.metaSvc.removeTag("property='og:image'");
        }
        this.metaSvc.removeTag("name='robots'");
        this.upsertArticleJsonLd(active, desc);

        const toc = this.tocItems();
        this.activeHeadingId.set(toc[0]?.id ?? '');

        const mobileToc = this.mobileTocEl()?.nativeElement;
        if (mobileToc) mobileToc.open = false;
      } else {
        this.titleSvc.setTitle('المقال غير متاح | بيت التكنولوجيا');
        this.metaSvc.updateTag({
          name: 'description',
          content: 'ربما تم نقل هذا المقال أو أن الرابط غير صحيح.',
        });
        this.metaSvc.updateTag({
          property: 'og:title',
          content: 'المقال غير متاح | بيت التكنولوجيا',
        });
        this.metaSvc.removeTag("property='og:image'");
        this.metaSvc.updateTag({ name: 'robots', content: 'noindex' });
        this.removeArticleJsonLd();
      }
    });

    // Observe body blocks reveal on scroll (15% visible, once)
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      const refs = this.bodyRevealEls();
      if (!refs.length) return;

      if (this.isReducedMotion || typeof IntersectionObserver === 'undefined') {
        const allRevealed: Record<number, boolean> = {};
        for (const ref of refs) {
          const idx = Number(ref.nativeElement.dataset['blockIdx']);
          if (!Number.isNaN(idx)) allRevealed[idx] = true;
        }
        this.blocksRevealed.set(allRevealed);
        return;
      }

      const revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            const idx = Number(target.dataset['blockIdx']);
            if (!Number.isNaN(idx)) {
              this.blocksRevealed.update((prev) => ({ ...prev, [idx]: true }));
            }
            revealObserver.unobserve(target);
          }
        },
        { threshold: 0.15 },
      );

      for (const ref of refs) {
        revealObserver.observe(ref.nativeElement);
      }

      onCleanup(() => revealObserver.disconnect());
    });

    // Track active TOC heading with IntersectionObserver
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      const headingRefs = this.tocHeadingEls();
      if (headingRefs.length < 2 || typeof IntersectionObserver === 'undefined') return;

      const tocObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              if (id) this.activeHeadingId.set(id);
            }
          }
        },
        { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
      );

      for (const ref of headingRefs) {
        tocObserver.observe(ref.nativeElement);
      }

      onCleanup(() => tocObserver.disconnect());
    });

    // Sync browserHref whenever active article updates
    effect(() => {
      if (!this.browserReady()) return;
      void this.article();
      this.browserHref.set(window.location.href);
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        this.coverEntered.set(true);
        return;
      }

      this.browserHref.set(window.location.href);
      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.browserReady.set(true);

      if (this.isReducedMotion) {
        this.coverEntered.set(true);
      } else {
        requestAnimationFrame(() => {
          this.coverEntered.set(true);
        });
      }
    });

    this.destroyRef.onDestroy(() => {
      this.removeArticleJsonLd();
      this.metaSvc.removeTag("name='robots'");
      this.metaSvc.removeTag("property='og:image'");
      this.metaSvc.updateTag({ name: 'description', content: DEFAULT_SITE_DESCRIPTION });
      this.metaSvc.updateTag({ property: 'og:title', content: DEFAULT_SITE_OG_TITLE });
      this.metaSvc.updateTag({ property: 'og:description', content: DEFAULT_SITE_DESCRIPTION });
      this.metaSvc.updateTag({ property: 'og:type', content: 'website' });
      if (this.copyTimer) clearTimeout(this.copyTimer);
      if (this.sectionCopyTimer) clearTimeout(this.sectionCopyTimer);
    });
  }

  protected bidiSegments(text: string): TextSegment[] {
    return splitBidiText(text);
  }

  protected readingLabelFor(item: ArticleItem): string {
    const mins =
      item.readMinutes && item.readMinutes > 0
        ? item.readMinutes
        : Math.max(1, Math.round(countWordsInBody(item.body) / 200));
    return formatArabicMinutes(mins);
  }

  protected isBlockRevealed(idx: number): boolean {
    return Boolean(this.blocksRevealed()[idx]);
  }

  protected onBlockImgError(idx: number): void {
    this.failedBlockImgs.update((prev) => ({ ...prev, [idx]: true }));
  }

  protected sectionUrl(id: string): string {
    const slug = this.article()?.slug ?? '';
    return `#/المقالات/${encodeURIComponent(slug)}#${encodeURIComponent(id)}`;
  }

  protected scrollToHeading(id: string, event: Event, closeMobileToc: boolean): void {
    event.preventDefault();
    if (!isPlatformBrowser(this.platformId)) return;

    const target = this.documentRef.getElementById(id);
    if (!target) return;

    this.activeHeadingId.set(id);
    target.scrollIntoView({
      behavior: this.isReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    setTimeout(
      () => target.focus({ preventScroll: true }),
      this.isReducedMotion ? 10 : 320,
    );

    if (closeMobileToc) {
      const details = this.mobileTocEl()?.nativeElement;
      if (details) details.open = false;
    }
  }

  protected async copyArticleLink(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const url = window.location.href;
    this.browserHref.set(url);

    const ok = await this.copyTextToClipboard(url);
    if (ok) {
      this.copied.set(true);
      this.liveAnnouncement.set('تم نسخ رابط المقال إلى الحافظة');
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => {
        this.copyTimer = null;
        this.copied.set(false);
      }, 2000);
    }
  }

  protected async copySectionLink(id: string): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const base = window.location.href.split('#')[0];
    const slug = this.article()?.slug ?? '';
    const sectionLink = `${base}#/المقالات/${encodeURIComponent(slug)}#${encodeURIComponent(id)}`;

    const ok = await this.copyTextToClipboard(sectionLink);
    if (ok) {
      this.copiedSectionId.set(id);
      this.liveAnnouncement.set('تم نسخ رابط القسم إلى الحافظة');
      if (this.sectionCopyTimer) clearTimeout(this.sectionCopyTimer);
      this.sectionCopyTimer = setTimeout(() => {
        this.sectionCopyTimer = null;
        this.copiedSectionId.set('');
      }, 2000);
    }
  }

  private async copyTextToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }

    const textarea = this.documentRef.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    this.documentRef.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = this.documentRef.execCommand('copy');
    } catch {
      ok = false;
    }
    this.documentRef.body.removeChild(textarea);
    return ok;
  }

  private upsertArticleJsonLd(item: ArticleItem, description: string): void {
    this.removeArticleJsonLd();
    const script = this.documentRef.createElement('script');
    script.id = JSON_LD_SCRIPT_ID;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: item.title,
      description,
      author: {
        '@type': 'Organization',
        name: item.author || 'بيت التكنولوجيا',
      },
      publisher: {
        '@type': 'Organization',
        name: 'بيت التكنولوجيا',
        url: CONFIG.site,
        logo: {
          '@type': 'ImageObject',
          url: `${CONFIG.site}${CONFIG.logo}`,
        },
      },
      inLanguage: 'ar',
    });
    this.documentRef.head.appendChild(script);
  }

  private removeArticleJsonLd(): void {
    const existing = this.documentRef.getElementById(JSON_LD_SCRIPT_ID);
    existing?.remove();
  }
}
