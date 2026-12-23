import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  cardOutline,
  carOutline,
  documentTextOutline,
  logOutOutline,
  moonOutline,
  personOutline,
  starOutline,
  trashOutline, chevronForward } from 'ionicons/icons';
import { AuthService } from '../../../services/auth-service';
import { FirebaseService } from '../../../services/firebase.service';
import { LoadingService } from '../../../services/loading.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { of, retry, switchMap, timer } from 'rxjs';

interface DriverProfile {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  employeeId: string;
  isSubcontract: boolean;
}

interface BankAccount {
  id: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  isDefault: boolean;
  isSubcontractor: boolean;
}

interface Vehicle {
  id: number;
  make: string;
  model: string;
  plate: string;
  year: string;
  isDefault: boolean;
}

interface CompletedTrip {
  id: number;
  date: string;
  route: string;
  amount: number;
}

@Component({
  selector: 'app-accounts',
  templateUrl: './accounts.page.html',
  styleUrls: ['./accounts.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonButton,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
  ],
})
export class AccountsPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly firebaseService = inject(FirebaseService);
  private readonly loadingService = inject(LoadingService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  readonly accountSections = [
    { title: 'Profile', route: '/tabs/accounts/profile', description: 'Edit your account details', icon: 'person-outline' },
    { title: 'Bank accounts', route: '/tabs/accounts/bank-accounts', description: 'Manage salary and payout accounts', icon: 'card-outline' },
    { title: 'My trips', route: '/tabs/accounts/trips', description: 'Completed trips and exports', icon: 'document-text-outline' },
    { title: 'Settings', route: '/tabs/accounts/settings', description: 'Theme and preferences', icon: 'moon-outline' },
  ];

  readonly accountSectionsIsSubcontract = [
    { title: 'Assigned Trips', route: '/tabs/accounts/assigned-trips', description: 'Add or update assigned vehicles', icon: 'car-outline' },
    { title: 'Manage Subcontract', route: '/tabs/accounts/subcontract', description: 'Manage drivers and vehicles', icon: 'car-outline' },
  ];

  profile: DriverProfile = {
    fullName: '',
    email: '',
    phone: '',
    city: '',
    employeeId: '',
    isSubcontract: false,
  };
  ngOnInit(): void {
    addIcons({
      addOutline,
      cardOutline,
      carOutline,
      documentTextOutline,
      logOutOutline,
      chevronForward,
      moonOutline,
      personOutline,
      starOutline,
      trashOutline,
    });

    this.authService.currentUser$.pipe(
      switchMap((user) => {
        if (!user) {
          this.hideLoading();
          return of(null);
        }

        void this.loadingService.show('Loading subcontractor information...').catch((error: unknown) => {
          console.error('Failed to present loading overlay', error);
        });
        return this.firebaseService
          .getDocument<Partial<DriverProfile> & { displayName?: string; name?: string }>('users', user.uid)
          .pipe(
            retry({ delay: () => timer(30_000) }),
            switchMap((profile) => of({ user, profile })),
          );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((result) => {
      if (!result) {
        this.profile = { fullName: '', email: '', phone: '', city: '', employeeId: '', isSubcontract: false };
        this.changeDetectorRef.markForCheck();
        return;
      }

      const { user, profile } = result;
      if (!profile) {
        return;
      }

      this.profile = {
        ...this.profile,
        fullName: profile?.fullName || profile?.displayName || profile?.name || user.displayName || '',
        email: profile?.email || user.email || '',
        phone: profile?.phone || user.phoneNumber || '',
        city: profile?.city || '',
        employeeId: profile?.employeeId || '',
        isSubcontract: profile?.isSubcontract || false,
      };


      
      this.changeDetectorRef.markForCheck();
      console.log('Fetched profile:', this.profile);
      this.hideLoading();

    }, (error: unknown) => {
      console.error('Failed to load driver profile', error);
      this.hideLoading();
    });

    this.destroyRef.onDestroy(() => this.hideLoading());
  }

  private hideLoading(): void {
    void this.loadingService.hide().catch((error: unknown) => {
      console.error('Failed to dismiss loading overlay', error);
    });
  }

  async logout(): Promise<void> {
    await this.authService.logout();
    await this.router.navigateByUrl('/login');
  }
}
