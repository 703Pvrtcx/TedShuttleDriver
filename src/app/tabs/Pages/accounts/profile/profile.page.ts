import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonTitle,
  ToastController,
  IonToolbar,
} from '@ionic/angular';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { AuthService } from '../../../../services/auth-service';
import { FirebaseService } from '../../../../services/firebase.service';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonTitle,
    IonToolbar,
  ],
})
export class ProfilePage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly firebaseService = inject(FirebaseService);
  private readonly toastController = inject(ToastController);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  isEditModalOpen = false;
  isSubmitting = false;
  errorMessage = '';
  private pendingModalToast = '';

  profile = {
    fullName: '',
    email: '',
    phone: '',
    city: '',
    employeeId: '',
  };

  ngOnInit(): void {
    this.authService.currentUser$.pipe(
      switchMap((user) => {
        if (!user) {
          return of(null);
        }

        return this.firebaseService.getDocument<Record<string, unknown>>('users', user.uid).pipe(
          catchError(() => of(null)),
          switchMap((storedProfile) => of({ user, storedProfile })),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((result) => {
      if (!result) {
        this.profile = { fullName: '', email: '', phone: '', city: '', employeeId: '' };
        this.changeDetectorRef.markForCheck();
        return;
      }

      const { user, storedProfile } = result;
      this.profile = {
        fullName: String(storedProfile?.['fullName'] || storedProfile?.['displayName'] || storedProfile?.['name'] || user.displayName || ''),
        email: String(storedProfile?.['email'] || user.email || ''),
        phone: String(storedProfile?.['phone'] || user.phoneNumber || ''),
        city: String(storedProfile?.['city'] || ''),
        employeeId: String(storedProfile?.['employeeId'] || ''),
      };
      this.changeDetectorRef.markForCheck();
    });
  }

  async saveProfile(): Promise<void> {
    if (this.isSubmitting) {
      return;
    }
    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    try {
      await this.firebaseService.updateDocument('users', user.uid, {
        fullName: this.profile.fullName.trim(),
        displayName: this.profile.fullName.trim(),
        name: this.profile.fullName.trim(),
        email: this.profile.email.trim(),
        phone: this.profile.phone.trim(),
        city: this.profile.city.trim(),
        employeeId: this.profile.employeeId.trim(),
        updatedAt: new Date().toISOString(),
      });
      await this.authService.updateCurrentUserProfile(this.profile.fullName.trim());
      this.isSubmitting = false;
      this.pendingModalToast = 'Profile updated';
      this.isEditModalOpen = false;
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'Unable to update profile.';
    } finally {
      this.isSubmitting = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  openEditProfile(): void {
    this.errorMessage = '';
    this.isEditModalOpen = true;
  }

  closeEditProfile(): void {
    if (this.isSubmitting) {
      return;
    }
    this.isEditModalOpen = false;
  }

  async onModalDidDismiss(): Promise<void> {
    this.isEditModalOpen = false;
    const message = this.pendingModalToast;
    this.pendingModalToast = '';
    if (!message) {
      return;
    }

    const toast = await this.toastController.create({
      message,
      cssClass: 'toast-soft-success',
      duration: 1800,
      position: 'bottom',
    });
    await toast.present();
  }
}
