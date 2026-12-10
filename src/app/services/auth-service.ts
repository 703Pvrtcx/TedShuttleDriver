import { inject, Injectable } from '@angular/core';

import {
  Auth,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { Observable } from 'rxjs';

import { auth } from '../firebase/firebase.config';
import { DeviceNotificationsService } from './device-notifications.service';
import { FirebaseService } from './firebase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private auth: Auth = auth;
  private readonly deviceNotifications = inject(DeviceNotificationsService);
  private readonly firebaseService = inject(FirebaseService);

  private photoURL =
    'https://via.placeholder.com/150';

  // ============================================================
  // CURRENT USER
  // ============================================================

  currentUser$: Observable<User | null> =
    new Observable<User | null>((subscriber) => {

      const unsubscribe = onAuthStateChanged(
        this.auth,
        (user) => {
          subscriber.next(user);
        },
        (error) => {
          subscriber.error(error);
        }
      );

      return unsubscribe;
    });


  // ============================================================
  // REGISTER
  // ============================================================

  async register(
    email: string,
    password: string,
    displayName: string,
    photoURL?: string,
    phone?: string,
  ): Promise<User> {

    const cred =
      await createUserWithEmailAndPassword(
        this.auth,
        email,
        password
      );

    if (displayName || photoURL) {

      await updateProfile(
        cred.user,
        {
          displayName:
            displayName || null,

          photoURL:
            photoURL || this.photoURL,
        }
      );
    }

    await this.firebaseService.setDocument('users', cred.user.uid, {
      uid: cred.user.uid,
      email: cred.user.email,
      name: displayName,
      displayName,
      phone: phone ?? '',
      role: 'driver',
      status: 'available',
      createdAt: new Date().toISOString(),
    });

    return cred.user;
  }


  // ============================================================
  // LOGIN
  // ============================================================

  login(
    email: string,
    password: string
  ) {

    return signInWithEmailAndPassword(
      this.auth,
      email,
      password
    );
  }


  // ============================================================
  // FORGOT PASSWORD
  // ============================================================

  sendPasswordReset(email: string): Promise<void> {
    return sendPasswordResetEmail(this.auth, email);
  }


  // ============================================================
  // LOGOUT
  // ============================================================

  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
    } finally {
      await this.deviceNotifications.clearForLogout();
      sessionStorage.clear();
    }
  }


  // ============================================================
  // GET CURRENT USER
  // ============================================================

  getCurrentUser(): User | null {

    return this.auth.currentUser;
  }

  getInitials(fullName: string | null | undefined): string {
    const nameParts = fullName?.trim().split(/\s+/).filter(Boolean) ?? [];

    if (nameParts.length === 0) {
      return '?';
    }

    if (nameParts.length === 1) {
      return nameParts[0].slice(0, 2).toUpperCase();
    }

    return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
  }


  // ============================================================
  // UPDATE PROFILE
  // ============================================================

  async updateCurrentUserProfile(
    displayName: string,
    photoURL?: string
  ): Promise<void> {

    const user =
      this.auth.currentUser;

    if (!user) {
      throw new Error(
        'You must be signed in to update your profile.'
      );
    }

    await updateProfile(
      user,
      {
        displayName,
        photoURL:
          photoURL ?? user.photoURL,
      }
    );
  }
}