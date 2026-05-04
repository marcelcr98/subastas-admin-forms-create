import { Directive, ElementRef, HostListener, Optional } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appSanitizeInput]',
  standalone: true
})

export class SanitizeInputDirective {
  constructor(
    @Optional() private readonly ngControl: NgControl,
    private readonly el: ElementRef<HTMLInputElement>
  ) {}

  @HostListener('input')
  onInput(): void {
    let value = this.ngControl ? this.ngControl.control?.value : this.el.nativeElement.value;
    if (value == null) return;

    let limpio = value.replace(/<[^>]*>?/gm, '');
    limpio = limpio.replace(/[^\p{L}\p{N}\s.,&\-@_/%()]/gu, '');
    limpio = limpio.replace(/[^a-zA-Z0-9\s.,&\-áéíóúÁÉÍÓÚñÑ@_/%()]/g, '');

    if (limpio !== value) {
      if (this.ngControl) {
        this.ngControl.control?.setValue(limpio, { emitEvent: false });
      } else {
        this.el.nativeElement.value = limpio;
      }
    }
  }

  @HostListener('blur')
  onBlur(): void {
    let value = this.ngControl ? this.ngControl.control?.value : this.el.nativeElement.value;
    if (value == null) return;

    let limpio = value.replace(/\s+/g, ' ').trim();

    if (limpio !== value) {
      if (this.ngControl) {
        this.ngControl.control?.setValue(limpio, { emitEvent: false });
      } else {
        this.el.nativeElement.value = limpio;
      }
    }
  }
}