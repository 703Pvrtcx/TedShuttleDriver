import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonInput,
  IonItem,
  IonSpinner,
  IonText,
  ToastController,
} from '@ionic/angular';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-forgotpassword',
  templateUrl: './forgotpassword.page.html',
  styleUrls: ['./forgotpassword.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonContent,
    IonInput,
    IonItem,
    IonSpinner,
    IonText,
  ],
})
export class ForgotpasswordPage {
  readonly appName = environment.appName;
  isSubmitting = false;
  emailSent = false;
  errorMessage = '';

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toastController = inject(ToastController);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  readonly forgotPasswordForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  async submitForgotPassword(): Promise<void> {
    if (this.forgotPasswordForm.invalid) {
      this.forgotPasswordForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.emailSent = false;

    try {
      const { email } = this.forgotPasswordForm.getRawValue();
      await this.authService.sendPasswordReset(email);
      this.emailSent = true;
      await this.showToast('Password reset email sent.', 'success');
    } catch (error: unknown) {
      this.errorMessage = this.getFriendlyError(error);
      await this.showToast(this.errorMessage, 'danger');
    } finally {
      this.isSubmitting = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  private getFriendlyError(error: unknown): string {
    const code = (error as { code?: string } | null)?.code;

    switch (code) {
      case 'auth/invalid-email':
        return 'Enter a valid email address.';
      case 'auth/user-not-found':
        return 'No account was found with this email.';
      case 'auth/too-many-requests':
        return 'Too many requests. Please wait and try again.';
      case 'auth/network-request-failed':
        return 'Check your internet connection and try again.';
      default:
        return 'We could not send a reset email. Please try again.';
    }
  }

  private async showToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      cssClass: color === 'success' ? 'toast-soft-success' : 'toast-soft-danger',
      duration: 2600,
      position: 'bottom',
    });
    await toast.present();
  }
}
