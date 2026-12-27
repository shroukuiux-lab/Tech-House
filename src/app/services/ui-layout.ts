import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiLayout {
  readonly mobileApplyBarVisible = signal(false);
}
