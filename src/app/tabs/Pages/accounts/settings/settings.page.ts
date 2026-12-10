import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonBackButton,
  IonButtons,
  IonHeader,
  IonItem,
  IonLabel,
  IonTitle,
  IonToast,
  IonToggle,
  IonToolbar,
} from '@ionic/angular';
import { ThemeService } from '../../../../services/theme.service';
import { AuthService } from '../../../../services/auth-service';
import { FirebaseService } from '../../../../services/firebase.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-settings-page',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonBackButton,
    IonButtons,
    IonHeader,
    IonItem,
    IonLabel,
    IonTitle,
    IonToast,
    IonToggle,
    IonToolbar,
  ],
})
export class SettingsPage implements OnInit {
  private readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthService);
  private readonly firebaseService = inject(FirebaseService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  errorMessage = '';
  toastMessage = '';
  toastColor: 'light' | 'dark' = 'light';
  isSaving = false;

  settings = {
    darkMode: this.themeService.isDarkMode,
  };

  ngOnInit(): void {
    this.authService.currentUser$.pipe(
      switchMap((user) => user
        ? this.firebaseService.getDocument<{ themeMode?: string }>('users', user.uid).pipe(catchError(() => of(null)))
        : of(null)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((profile) => {
      if (profile?.themeMode === 'dark' || profile?.themeMode === 'light') {
        this.settings.darkMode = profile.themeMode === 'dark';
        this.themeService.setMode(profile.themeMode);
      }
      this.changeDetectorRef.markForCheck();
    });
  }

  async toggleDarkMode(): Promise<void> {
    const themeMode = this.settings.darkMode ? 'dark' : 'light';
    this.themeService.setMode(themeMode);
    this.errorMessage = '';
    this.toastColor = themeMode;
    this.toastMessage = `${themeMode === 'dark' ? 'Dark' : 'Light'} mode selected`;

    const user = this.authService.getCurrentUser();
    if (!user) {
      return;
    }

    this.isSaving = true;
    try {
      await this.firebaseService.updateDocument('users', user.uid, {
        themeMode,
        updatedAt: new Date().toISOString(),
      });
      this.toastMessage = `${themeMode === 'dark' ? 'Dark' : 'Light'} mode saved`;
    } catch {
      this.errorMessage = 'Theme saved on this device, but could not sync to your account.';
    } finally {
      this.isSaving = false;
      this.changeDetectorRef.markForCheck();
    }
  }
}
