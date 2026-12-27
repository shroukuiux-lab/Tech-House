import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CONFIG, CareerJobItem } from '../../data/tech-house.data';

function saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
  const raw = String(control.value ?? '').replace(/[\s-]/g, '');
  if (!raw) {
    return null;
  }
  return /^5\d{8}$/.test(raw) ? null : { invalidSaudiPhone: true };
}

const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_CV_EXTENSIONS = ['.pdf', '.doc', '.docx'];

@Component({
  selector: 'app-careers-apply-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  host: {
    '(window:keydown)': 'onWindowKeydown($event)',
  },
  template: `
    @if (rendered()) {
      <div class="apply-drawer-root">
        <div
          class="apply-drawer-backdrop"
          [class.is-open]="visible()"
          (click)="requestClose()"
          aria-hidden="true"
        ></div>

        <aside
          #drawerPanel
          class="apply-drawer-panel"
          [class.is-open]="visible()"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-drawer-title"
          tabindex="-1"
        >
          <div class="apply-drawer-head">
            <div class="apply-drawer-head-copy">
              @if (job(); as activeJob) {
                <span class="apply-drawer-cat">{{ activeJob.category }}</span>
                <h2 id="apply-drawer-title" class="apply-drawer-title m-0">
                  {{ activeJob.title }}
                </h2>
                <div class="apply-drawer-meta">
                  <span class="job-meta-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{{ activeJob.location }}</span>
                  </span>
                  <span class="job-meta-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span>{{ activeJob.type }}</span>
                  </span>
                </div>
              } @else {
                <h2 id="apply-drawer-title" class="apply-drawer-title m-0">
                  شاركنا سيرتك
                </h2>
                <p class="apply-drawer-sub m-0">
                  نتواصل معك عند توفر فرصة مناسبة.
                </p>
              }
            </div>

            <button
              #closeBtn
              type="button"
              (click)="requestClose()"
              class="apply-drawer-close"
              aria-label="إغلاق نافذة التقديم"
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
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          <form
            [formGroup]="applyForm"
            (ngSubmit)="onSubmit()"
            novalidate
            class="apply-drawer-form"
          >
            <input type="hidden" [value]="jobId()" />

            <!-- Full Name -->
            <div class="field-group">
              <label for="apply-fullName" class="field-label">الاسم الكامل</label>
              <input
                id="apply-fullName"
                type="text"
                formControlName="fullName"
                autocomplete="name"
                placeholder="الاسم الثلاثي أو الكامل"
                class="field-input"
                [class.is-invalid]="!!fullNameError()"
                [attr.aria-invalid]="!!fullNameError()"
                [attr.aria-describedby]="'apply-fullName-msg'"
              />
              <p
                id="apply-fullName-msg"
                class="field-msg"
                [class.is-visible]="!!fullNameError()"
                role="alert"
              >
                {{ fullNameError() || ' ' }}
              </p>
            </div>

            <!-- Email -->
            <div class="field-group">
              <label for="apply-email" class="field-label">البريد الإلكتروني</label>
              <input
                id="apply-email"
                type="email"
                formControlName="email"
                autocomplete="email"
                dir="ltr"
                placeholder="name@example.com"
                class="field-input text-left"
                [class.is-invalid]="!!emailError()"
                [attr.aria-invalid]="!!emailError()"
                [attr.aria-describedby]="'apply-email-msg'"
              />
              <p
                id="apply-email-msg"
                class="field-msg"
                [class.is-visible]="!!emailError()"
                role="alert"
              >
                {{ emailError() || ' ' }}
              </p>
            </div>

            <!-- Saudi Phone -->
            <div class="field-group">
              <label for="apply-phone" class="field-label">رقم الجوال</label>
              <div
                class="phone-group"
                [class.is-invalid]="!!phoneError()"
                [class.is-disabled]="applyForm.disabled"
              >
                <input
                  id="apply-phone"
                  type="tel"
                  formControlName="phone"
                  autocomplete="tel-national"
                  inputmode="numeric"
                  dir="ltr"
                  maxlength="9"
                  placeholder="5xxxxxxxx"
                  class="phone-input"
                  [attr.aria-invalid]="!!phoneError()"
                  [attr.aria-describedby]="'apply-phone-msg'"
                />
                <span class="phone-prefix" dir="ltr">+966</span>
              </div>
              <p
                id="apply-phone-msg"
                class="field-msg"
                [class.is-visible]="!!phoneError()"
                role="alert"
              >
                {{ phoneError() || ' ' }}
              </p>
            </div>

            <!-- CV File Drop Box -->
            <div class="field-group">
              <label for="apply-cv" class="field-label">السيرة الذاتية</label>
              <div
                class="cv-dropzone"
                [class.is-dragging]="isDragging()"
                [class.is-invalid]="!!cvError()"
                [class.is-disabled]="applyForm.disabled"
                (dragover)="onDragOver($event)"
                (dragleave)="onDragLeave($event)"
                (drop)="onDrop($event)"
              >
                <input
                  #cvInput
                  id="apply-cv"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  class="cv-file-input"
                  [disabled]="applyForm.disabled"
                  (change)="onFileSelected($event)"
                  [attr.aria-invalid]="!!cvError()"
                  [attr.aria-describedby]="'apply-cv-msg'"
                />
                <div class="cv-drop-inner">
                  <span class="cv-drop-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </span>
                  @if (selectedFile(); as file) {
                    <div class="cv-file-info">
                      <span class="cv-file-name">{{ file.name }}</span>
                      <span class="cv-file-meta">PDF / Word · {{ formatFileSize(file.size) }}</span>
                    </div>
                  } @else {
                    <div class="cv-file-info">
                      <span class="cv-file-placeholder">اختر ملف السيرة الذاتية أو اسحبه هنا</span>
                      <span class="cv-file-meta">PDF أو Word بحد أقصى 5 ميجابايت</span>
                    </div>
                  }
                </div>
              </div>
              <p
                id="apply-cv-msg"
                class="field-msg"
                [class.is-visible]="!!cvError()"
                role="alert"
              >
                {{ cvError() || ' ' }}
              </p>
            </div>

            <!-- Portfolio URL (optional) -->
            <div class="field-group">
              <label for="apply-portfolio" class="field-label">رابط نماذج أعمال (اختياري)</label>
              <input
                id="apply-portfolio"
                type="url"
                formControlName="portfolioUrl"
                dir="ltr"
                placeholder="https://"
                class="field-input text-left"
              />
              <p class="field-msg" aria-hidden="true"> </p>
            </div>

            <!-- Bio (optional) -->
            <div class="field-group">
              <label for="apply-bio" class="field-label">نبذة عنك (اختياري)</label>
              <textarea
                id="apply-bio"
                formControlName="bio"
                rows="3"
                placeholder="أخبرنا باختصار عن خبرتك وأبرز أعمالك..."
                class="field-textarea apply-bio-textarea"
              ></textarea>
              <p class="field-msg" aria-hidden="true"> </p>
            </div>

            <!-- Footer Row -->
            <div class="form-footer">
              <button
                type="submit"
                class="th-btn th-btn-primary contact-submit-btn"
                [class.is-submitting]="submitting()"
                [disabled]="submitting() || fieldsLocked()"
              >
                @if (submitting()) {
                  <span class="apply-spinner" aria-hidden="true"></span>
                  <span>جارٍ الإرسال</span>
                } @else {
                  <span>إرسال الطلب</span>
                }
              </button>

              <p
                class="form-status"
                [class.is-visible]="statusKind() !== 'idle'"
                [class.is-success]="statusKind() === 'success'"
                [class.is-error]="statusKind() === 'error'"
                aria-live="polite"
              >
                {{ statusText() }}
              </p>
            </div>
          </form>
        </aside>
      </div>
    }
  `,
})
export class CareersApplyDrawerComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly drawerPanel = viewChild<ElementRef<HTMLElement>>('drawerPanel');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private readonly cvInput = viewChild<ElementRef<HTMLInputElement>>('cvInput');

  readonly open = input<boolean>(false);
  readonly job = input<CareerJobItem | null>(null);
  readonly returnFocusEl = input<HTMLElement | null>(null);
  readonly closePanel = output<void>();

  protected readonly rendered = signal(false);
  protected readonly visible = signal(false);
  protected readonly submitting = signal(false);
  protected readonly fieldsLocked = signal(false);
  protected readonly submitAttempted = signal(false);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly fileTouched = signal(false);
  protected readonly fileInvalidTypeOrSize = signal(false);
  protected readonly isDragging = signal(false);
  protected readonly statusKind = signal<'idle' | 'success' | 'error'>('idle');
  protected readonly statusText = signal('');

  protected readonly jobId = computed(() => this.job()?.id ?? 'general');

  protected readonly applyForm = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, saudiPhoneValidator],
    }),
    portfolioUrl: new FormControl('', { nonNullable: true }),
    bio: new FormControl('', { nonNullable: true }),
  });

  private readonly formTick = signal(0);
  private unmountTimer: ReturnType<typeof setTimeout> | null = null;
  private lockTimer: ReturnType<typeof setTimeout> | null = null;
  private lastOpenedJobKey = '';

  constructor() {
    this.applyForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.formTick.update((n) => n + 1));

    this.applyForm.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.formTick.update((n) => n + 1));

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.open() || this.rendered()) {
          this.forceImmediateClose();
        }
      });

    effect(() => {
      const isOpen = this.open();
      const currentJobKey = this.job()?.id ?? 'general';

      if (isOpen) {
        if (currentJobKey !== this.lastOpenedJobKey) {
          this.lastOpenedJobKey = currentJobKey;
          this.resetFormForNewOpen();
        }
        this.openDrawerInternal();
      } else if (this.rendered()) {
        this.closeDrawerInternal();
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.unmountTimer) clearTimeout(this.unmountTimer);
      if (this.lockTimer) clearTimeout(this.lockTimer);
      if (isPlatformBrowser(this.platformId)) {
        document.body.style.overflow = '';
      }
    });
  }

  protected fullNameError(): string {
    this.formTick();
    const ctrl = this.applyForm.controls.fullName;
    if (!(ctrl.touched || this.submitAttempted())) return '';
    if (ctrl.hasError('required') || !ctrl.value.trim()) {
      return 'هذا الحقل مطلوب';
    }
    return '';
  }

  protected emailError(): string {
    this.formTick();
    const ctrl = this.applyForm.controls.email;
    if (!(ctrl.touched || this.submitAttempted())) return '';
    const trimmed = ctrl.value.trim();
    if (!trimmed || ctrl.hasError('required')) {
      return 'هذا الحقل مطلوب';
    }
    if (ctrl.hasError('email')) {
      return 'يرجى إدخال بريد إلكتروني صحيح';
    }
    return '';
  }

  protected phoneError(): string {
    this.formTick();
    const ctrl = this.applyForm.controls.phone;
    if (!(ctrl.touched || this.submitAttempted())) return '';
    const cleaned = ctrl.value.replace(/[\s-]/g, '');
    if (!cleaned || ctrl.hasError('required')) {
      return 'هذا الحقل مطلوب';
    }
    if (ctrl.hasError('invalidSaudiPhone')) {
      return 'يرجى إدخال رقم جوال سعودي صحيح (9 أرقام تبدأ بـ 5)';
    }
    return '';
  }

  protected cvError(): string {
    if (this.fileInvalidTypeOrSize()) {
      return 'الملفات المسموحة PDF أو Word بحجم أقصى 5 ميجابايت';
    }
    if (!(this.fileTouched() || this.submitAttempted())) return '';
    if (!this.selectedFile()) {
      return 'هذا الحقل مطلوب';
    }
    return '';
  }

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  protected onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0] ?? null;
    this.handleCandidateFile(file);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (this.applyForm.disabled) return;
    this.isDragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (this.applyForm.disabled) return;
    const file = event.dataTransfer?.files?.[0] ?? null;
    this.handleCandidateFile(file);
  }

  private handleCandidateFile(file: File | null): void {
    this.fileTouched.set(true);
    if (!file) {
      return;
    }

    const lower = file.name.toLowerCase();
    const hasValidExt = ALLOWED_CV_EXTENSIONS.some((ext) => lower.endsWith(ext));
    const hasValidSize = file.size > 0 && file.size <= MAX_CV_SIZE_BYTES;

    if (!hasValidExt || !hasValidSize) {
      this.selectedFile.set(null);
      this.fileInvalidTypeOrSize.set(true);
      const inputEl = this.cvInput()?.nativeElement;
      if (inputEl) inputEl.value = '';
      return;
    }

    this.fileInvalidTypeOrSize.set(false);
    this.selectedFile.set(file);
  }

  protected async onSubmit(): Promise<void> {
    if (this.submitting() || this.fieldsLocked()) return;

    this.submitAttempted.set(true);
    this.fileTouched.set(true);
    this.applyForm.markAllAsTouched();
    this.formTick.update((n) => n + 1);

    const hasNameError = !this.applyForm.controls.fullName.value.trim();
    const hasEmailError =
      !this.applyForm.controls.email.value.trim() || this.applyForm.controls.email.invalid;
    const hasPhoneError =
      !this.applyForm.controls.phone.value.replace(/[\s-]/g, '') ||
      this.applyForm.controls.phone.invalid;
    const cv = this.selectedFile();

    if (
      hasNameError ||
      hasEmailError ||
      hasPhoneError ||
      !cv ||
      this.fileInvalidTypeOrSize()
    ) {
      return;
    }

    this.submitting.set(true);
    this.statusKind.set('idle');
    this.statusText.set('');

    const activeJob = this.job();
    const payload = {
      job: activeJob ? activeJob.slug : 'general',
      jobId: activeJob ? activeJob.id : 'general',
      jobTitle: activeJob ? activeJob.title : 'تقديم عام',
      subject: activeJob
        ? `طلب توظيف: ${activeJob.title}`
        : `طلب توظيف عام - ${CONFIG.careers.email}`,
      fullName: this.applyForm.controls.fullName.value.trim(),
      email: this.applyForm.controls.email.value.trim(),
      phone: `+966${this.applyForm.controls.phone.value.replace(/[\s-]/g, '')}`,
      portfolioUrl: this.applyForm.controls.portfolioUrl.value.trim(),
      bio: this.applyForm.controls.bio.value.trim(),
      cvFileName: cv.name,
      cvFileSize: cv.size,
    };

    try {
      await CONFIG.careers.onApply(payload);
      this.submitting.set(false);
      this.statusKind.set('success');
      this.statusText.set('تم استلام طلبك، سنتواصل معك قريباً.');

      this.submitAttempted.set(false);
      this.fileTouched.set(false);
      this.fileInvalidTypeOrSize.set(false);
      this.selectedFile.set(null);
      const inputEl = this.cvInput()?.nativeElement;
      if (inputEl) inputEl.value = '';

      this.applyForm.reset();
      this.applyForm.disable();
      this.fieldsLocked.set(true);

      if (this.lockTimer) clearTimeout(this.lockTimer);
      this.lockTimer = setTimeout(() => {
        this.lockTimer = null;
        this.fieldsLocked.set(false);
        this.applyForm.enable();
      }, 3000);
    } catch {
      this.submitting.set(false);
      this.statusKind.set('error');
      this.statusText.set('تعذّر الإرسال، حاول مرة أخرى.');
    }
  }

  protected requestClose(): void {
    this.closePanel.emit();
  }

  protected onWindowKeydown(event: KeyboardEvent): void {
    if (!this.open() || !this.rendered()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.requestClose();
      return;
    }

    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  private trapFocus(event: KeyboardEvent): void {
    const panel = this.drawerPanel()?.nativeElement;
    if (!panel) return;

    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);

    if (!focusables.length) {
      event.preventDefault();
      panel.focus();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!active || active === first || !panel.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !panel.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  private prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private openDrawerInternal(): void {
    if (this.unmountTimer) {
      clearTimeout(this.unmountTimer);
      this.unmountTimer = null;
    }
    this.rendered.set(true);

    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';

      const activate = () => {
        this.visible.set(true);
        setTimeout(() => {
          this.closeBtn()?.nativeElement.focus();
        }, 20);
      };

      if (this.prefersReducedMotion()) {
        activate();
      } else {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (this.open()) {
              activate();
            }
          });
        });
      }
    } else {
      this.visible.set(true);
    }
  }

  private closeDrawerInternal(): void {
    this.visible.set(false);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }

    const delay = this.prefersReducedMotion() ? 1 : 320;
    if (this.unmountTimer) clearTimeout(this.unmountTimer);
    this.unmountTimer = setTimeout(() => {
      this.unmountTimer = null;
      this.rendered.set(false);
      const trigger = this.returnFocusEl();
      if (trigger && trigger.isConnected) {
        trigger.focus();
      }
    }, delay);
  }

  private forceImmediateClose(): void {
    if (this.unmountTimer) {
      clearTimeout(this.unmountTimer);
      this.unmountTimer = null;
    }
    this.visible.set(false);
    this.rendered.set(false);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
    this.closePanel.emit();
  }

  private resetFormForNewOpen(): void {
    if (this.lockTimer) {
      clearTimeout(this.lockTimer);
      this.lockTimer = null;
    }
    this.fieldsLocked.set(false);
    this.submitting.set(false);
    this.applyForm.enable();
    this.applyForm.reset();
    this.submitAttempted.set(false);
    this.fileTouched.set(false);
    this.fileInvalidTypeOrSize.set(false);
    this.selectedFile.set(null);
    this.statusKind.set('idle');
    this.statusText.set('');
  }
}
