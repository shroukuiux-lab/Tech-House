/* field = label + input + msg line; the form height is constant in every state */
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { CONFIG } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import { SectionHeadingComponent } from '../section-heading/section-heading';

type FieldName = 'fullName' | 'email' | 'phone' | 'message';
type StatusKind = 'idle' | 'submitting' | 'success' | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SAUDI_PHONE_PATTERN = /^5\d{8}$/;

function trimmedRequired(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim().length > 0 ? null : { required: true };
}

function validEmailFormat(control: AbstractControl<string>): ValidationErrors | null {
  const val = control.value.trim();
  if (!val) return null;
  return EMAIL_PATTERN.test(val) ? null : { invalidEmail: true };
}

function validSaudiPhone(control: AbstractControl<string>): ValidationErrors | null {
  const digits = control.value.replace(/[\s-]/g, '');
  if (!digits) return null;
  return SAUDI_PHONE_PATTERN.test(digits) ? null : { invalidPhone: true };
}

@Component({
  selector: 'app-contact-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RevealDirective, SectionHeadingComponent],
  template: `
    <section class="th-section">
      <div class="th-container flex flex-col gap-10">
        <div appReveal>
          <app-section-heading
            title="تواصل معنا"
            subtitle="نجاحك الرقمي يبدأ بخطوة معنا، بداية تصنع الفرق."
          />
        </div>

        <div class="contact-grid">
          <!-- Contact Form Card (right in RTL, equal height with map) -->
          <div
            appReveal
            class="contact-form-card th-card p-6 sm:p-8"
          >
            <form
              [formGroup]="contactForm"
              (ngSubmit)="onSubmit()"
              novalidate
              class="contact-form"
            >
              <!-- Full Name -->
              <div class="field">
                <label for="th-fullName" class="field-label">
                  الاسم الكامل
                </label>
                <input
                  id="th-fullName"
                  type="text"
                  formControlName="fullName"
                  placeholder="أدخل اسمك الكامل"
                  (input)="clearFieldError('fullName')"
                  class="field-input"
                  [class.is-invalid]="errorVisible().fullName"
                  [attr.aria-invalid]="errorVisible().fullName ? 'true' : null"
                  [attr.aria-describedby]="errorVisible().fullName ? 'th-fullName-msg' : null"
                />
                <p
                  class="field-msg"
                  id="th-fullName-msg"
                  role="alert"
                  [class.is-visible]="errorVisible().fullName"
                >{{ errorMessages().fullName }}</p>
              </div>

              <!-- Email -->
              <div class="field">
                <label for="th-email" class="field-label">
                  البريد الإلكتروني
                </label>
                <input
                  id="th-email"
                  type="email"
                  formControlName="email"
                  placeholder="name@company.com"
                  (input)="clearFieldError('email')"
                  class="field-input"
                  [class.is-invalid]="errorVisible().email"
                  [attr.aria-invalid]="errorVisible().email ? 'true' : null"
                  [attr.aria-describedby]="errorVisible().email ? 'th-email-msg' : null"
                />
                <p
                  class="field-msg"
                  id="th-email-msg"
                  role="alert"
                  [class.is-visible]="errorVisible().email"
                >{{ errorMessages().email }}</p>
              </div>

              <!-- Phone with +966 fixed prefix -->
              <div class="field">
                <label for="th-phone" class="field-label">
                  رقم الجوال
                </label>
                <div
                  class="phone-group"
                  [class.is-invalid]="errorVisible().phone"
                  [class.is-disabled]="formLocked()"
                >
                  <input
                    id="th-phone"
                    type="tel"
                    formControlName="phone"
                    dir="ltr"
                    placeholder="5X XXX XXXX"
                    (input)="clearFieldError('phone')"
                    class="phone-input tabular-nums"
                    [attr.aria-invalid]="errorVisible().phone ? 'true' : null"
                    [attr.aria-describedby]="errorVisible().phone ? 'th-phone-msg' : null"
                  />
                  <span dir="ltr" class="phone-prefix tabular-nums select-none">+966</span>
                </div>
                <p
                  class="field-msg"
                  id="th-phone-msg"
                  role="alert"
                  [class.is-visible]="errorVisible().phone"
                >{{ errorMessages().phone }}</p>
              </div>

              <!-- Message -->
              <div class="field">
                <label for="th-message" class="field-label">
                  اكتب رسالتك
                </label>
                <textarea
                  id="th-message"
                  rows="4"
                  formControlName="message"
                  placeholder="حدثنا عن مشروعك أو الخدمة التي تحتاجها..."
                  (input)="clearFieldError('message')"
                  class="field-textarea"
                  [class.is-invalid]="errorVisible().message"
                  [attr.aria-invalid]="errorVisible().message ? 'true' : null"
                  [attr.aria-describedby]="errorVisible().message ? 'th-message-msg' : null"
                ></textarea>
                <p
                  class="field-msg"
                  id="th-message-msg"
                  role="alert"
                  [class.is-visible]="errorVisible().message"
                >{{ errorMessages().message }}</p>
              </div>

              <!-- Footer Row: Submit Button + Reserved Status Line -->
              <div class="form-footer">
                <button
                  type="submit"
                  class="th-btn th-btn-primary contact-submit-btn"
                  [disabled]="submitting()"
                  [class.is-submitting]="submitting()"
                >
                  @if (submitting()) {
                    <span>جارٍ الإرسال</span>
                    <svg
                      class="w-4 h-4 shrink-0 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        stroke-opacity="0.25"
                        stroke-width="3"
                      />
                      <path
                        d="M22 12a10 10 0 0 1-10 10"
                        stroke="currentColor"
                        stroke-width="3"
                        stroke-linecap="round"
                      />
                    </svg>
                  } @else {
                    <span>إرسال</span>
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
                  }
                </button>

                <p
                  class="form-status"
                  role="status"
                  aria-live="polite"
                  [class.is-visible]="statusKind() !== 'idle'"
                  [class.is-success]="statusKind() === 'success'"
                  [class.is-error]="statusKind() === 'error'"
                >{{ statusMessage() }}</p>
              </div>
            </form>
          </div>

          <!-- Map Card (left in RTL, stretches to match form height) -->
          <div appReveal [appRevealIndex]="1" class="map-card">
            <iframe
              [src]="safeMapUrl()"
              title="موقع شركة بيت التكنولوجيا على خريطة الرياض"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class ContactSectionComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitting = signal(false);
  protected readonly formLocked = signal(false);
  protected readonly statusKind = signal<StatusKind>('idle');
  protected readonly statusMessage = signal('');

  protected readonly errorVisible = signal<Record<FieldName, boolean>>({
    fullName: false,
    email: false,
    phone: false,
    message: false,
  });

  protected readonly errorMessages = signal<Record<FieldName, string>>({
    fullName: '',
    email: '',
    phone: '',
    message: '',
  });

  private readonly clearTimers: Partial<Record<FieldName, ReturnType<typeof setTimeout>>> = {};
  private lockTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly contactForm = new FormGroup({
    fullName: new FormControl('', { nonNullable: true, validators: [trimmedRequired] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [trimmedRequired, validEmailFormat],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [trimmedRequired, validSaudiPhone],
    }),
    message: new FormControl('', { nonNullable: true, validators: [trimmedRequired] }),
  });

  protected readonly safeMapUrl = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(CONFIG.mapEmbed),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.lockTimer) clearTimeout(this.lockTimer);
      for (const key of Object.keys(this.clearTimers) as FieldName[]) {
        const timer = this.clearTimers[key];
        if (timer) clearTimeout(timer);
      }
    });
  }

  protected clearFieldError(field: FieldName): void {
    if (this.statusKind() === 'success' || this.statusKind() === 'error') {
      this.statusKind.set('idle');
      this.statusMessage.set('');
    }

    if (!this.errorVisible()[field]) return;

    this.errorVisible.update((prev) => ({ ...prev, [field]: false }));

    const prevTimer = this.clearTimers[field];
    if (prevTimer) clearTimeout(prevTimer);

    this.clearTimers[field] = setTimeout(() => {
      if (!this.errorVisible()[field]) {
        this.errorMessages.update((prev) => ({ ...prev, [field]: '' }));
      }
    }, 150);
  }

  private resolveErrorMessage(field: FieldName): string {
    const ctrl = this.contactForm.controls[field];
    if (ctrl.hasError('required')) return 'هذا الحقل مطلوب';
    if (field === 'email' && ctrl.hasError('invalidEmail')) {
      return 'يرجى إدخال بريد إلكتروني صحيح';
    }
    if (field === 'phone' && ctrl.hasError('invalidPhone')) {
      return 'يرجى إدخال رقم جوال سعودي صحيح (9 أرقام تبدأ بـ 5)';
    }
    return 'هذا الحقل مطلوب';
  }

  protected async onSubmit(): Promise<void> {
    if (this.submitting() || this.formLocked()) return;

    this.contactForm.markAllAsTouched();

    const fields: FieldName[] = ['fullName', 'email', 'phone', 'message'];
    const nextVisible: Record<FieldName, boolean> = {
      fullName: false,
      email: false,
      phone: false,
      message: false,
    };
    const nextMessages: Record<FieldName, string> = {
      fullName: '',
      email: '',
      phone: '',
      message: '',
    };

    let hasAnyInvalid = false;
    for (const field of fields) {
      const timer = this.clearTimers[field];
      if (timer) clearTimeout(timer);

      if (this.contactForm.controls[field].invalid) {
        hasAnyInvalid = true;
        nextVisible[field] = true;
        nextMessages[field] = this.resolveErrorMessage(field);
      }
    }

    this.errorVisible.set(nextVisible);
    this.errorMessages.set(nextMessages);

    if (hasAnyInvalid) return;

    this.submitting.set(true);
    this.statusKind.set('submitting');
    this.statusMessage.set('جارٍ الإرسال...');

    const raw = this.contactForm.getRawValue();
    try {
      await CONFIG.onSubmit({
        fullName: raw.fullName.trim(),
        email: raw.email.trim(),
        phone: `+966${raw.phone.replace(/[\s-]/g, '')}`,
        message: raw.message.trim(),
      });

      this.submitting.set(false);
      this.contactForm.reset();
      this.contactForm.disable({ emitEvent: false });
      this.formLocked.set(true);
      this.statusKind.set('success');
      this.statusMessage.set('تم إرسال رسالتك، سنتواصل معك قريباً.');

      if (this.lockTimer) clearTimeout(this.lockTimer);
      this.lockTimer = setTimeout(() => {
        this.contactForm.enable({ emitEvent: false });
        this.formLocked.set(false);
      }, 3000);
    } catch {
      this.submitting.set(false);
      this.statusKind.set('error');
      this.statusMessage.set('تعذّر الإرسال، حاول مرة أخرى.');
    }
  }
}
