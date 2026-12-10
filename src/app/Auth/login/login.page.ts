import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
import { AuthService } from '../../services/auth-service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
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
export class LoginPage {
  readonly appName = environment.appName;
  errorMessage = '';
  isSubmitting = false;
  showPassword = false;
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toastController = inject(ToastController);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  async submitLogin(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    try {
      const { email, password } = this.loginForm.getRawValue();
      await this.auth.login(email, password);
      await this.router.navigate(['/tabs/tab3']);
      await this.showToast('Welcome back.', 'success');
    } catch (error: unknown) {
      this.errorMessage = this.getFriendlyError(error);
      this.changeDetectorRef.markForCheck();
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
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Email or password is incorrect.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait and try again.';
      case 'auth/network-request-failed':
        return 'Check your internet connection and try again.';
      default:
        return 'We could not sign you in. Please try again.';
    }
  }

  private async showToast(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({
      message,
      cssClass: color === 'success' ? 'toast-soft-success' : 'toast-soft-danger',
      duration: 2400,
      position: 'bottom',
    });
    await toast.present();
  }
}
