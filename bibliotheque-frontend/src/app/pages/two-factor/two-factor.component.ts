import { Component, OnDestroy, ViewChildren, QueryList, ElementRef } from '@angular/core';

@Component({
  selector: 'app-two-factor',
  templateUrl: './two-factor.component.html',
  styleUrls: ['./two-factor.component.scss']
})
export class TwoFactorComponent implements OnDestroy {

  boxes: number[] = Array(6).fill(0);
  otpValues: string[] = Array(6).fill('');
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;
  countdown: number = 30;
  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  @ViewChildren('otpInputs') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor() {
    this.startCountdown();
  }

  ngOnDestroy(): void {
    this.stopCountdown();
  }

  onInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const digit = input.value.replace(/[^0-9]/g, '');
    this.otpValues[index] = digit;
    input.value = digit;
    if (digit && index < this.boxes.length - 1) {
      this.inputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  onKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && this.otpValues[index] === '' && index > 0) {
      event.preventDefault();
      const prev = this.inputs.toArray()[index - 1].nativeElement;
      this.otpValues[index - 1] = '';
      prev.value = '';
      prev.focus();
    }
  }

  onPaste(index: number, event: ClipboardEvent): void {
    event.preventDefault();
    const text = (event.clipboardData?.getData('text') ?? '').replace(/[^0-9]/g, '');
    if (!text) {
      return;
    }
    const targets = this.inputs.toArray();
    text.split('').slice(0, this.boxes.length - index).forEach((digit, offset) => {
      const target = targets[index + offset];
      this.otpValues[index + offset] = digit;
      target.nativeElement.value = digit;
    });
    const last = Math.min(index + text.length, this.boxes.length) - 1;
    targets[last].nativeElement.focus();
  }

  onSubmit(): void {
    const code = this.otpValues.join('');
    if (code.length !== 6) {
      this.errorMessage = 'Le code doit contenir 6 chiffres.';
      this.successMessage = '';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Démo : aucune vérification côté serveur
    setTimeout(() => {
      this.isLoading = false;
      this.successMessage = 'Code vérifié. Bienvenue dans la bibliothèque !';
    }, 600);
  }

  resend(): void {
    this.errorMessage = '';
    this.otpValues = Array(6).fill('');
    this.inputs?.toArray()[0]?.nativeElement.focus();
    this.startCountdown();
  }

  private startCountdown(): void {
    this.stopCountdown();
    this.countdown = 30;
    this.countdownTimer = setInterval(() => {
      this.countdown -= 1;
      if (this.countdown <= 0) {
        this.stopCountdown();
      }
    }, 1000);
  }

  private stopCountdown(): void {
    if (this.countdownTimer !== null) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }
}