import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Rejects values that consist only of whitespace (Validators.required accepts those). */
export function notBlank(control: AbstractControl): ValidationErrors | null {
  const value: unknown = control.value;
  return typeof value === 'string' && value.trim().length === 0 ? { blank: true } : null;
}
