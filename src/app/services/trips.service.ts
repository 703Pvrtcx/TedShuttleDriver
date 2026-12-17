import { Injectable, inject } from '@angular/core';
import axios from 'axios';
import { Observable, from, map, of, switchMap } from 'rxjs';

import { auth } from '../firebase/firebase.config';
import { AuthService } from './auth-service';

export interface Trip {
  id: string;
  date: string;
  time: string;
  tripType: string;
  pickup: string;
  pickupAddress?: string;
  dropoff: string;
  dropoffAddress?: string;
  passenger: string;
  passengers?: number;
  flight?: string;
  terminal?: string;
  distance?: string;
  duration?: string;
  bookingReference?: string;
  voucherNumber?: string;
  vehicle?: string;
  service?: string;
  notes?: string;
  status: string;
  accepted: boolean;
  driverRate: number;
}

@Injectable({
  providedIn: 'root',
})
export class TripsService {
  private readonly authService = inject(AuthService);
  private readonly apiUrl = 'https://africa-south1-ted-cms.cloudfunctions.net/api';
  private readonly api = axios.create({ baseURL: this.apiUrl });

  constructor() {
    this.api.interceptors.request.use(async (config) => {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.set('Authorization', 'Bearer ' + token);
      }

      return config;
    });
  }

  getTrips(): Observable<Trip[]> {
    return this.authService.currentUser$.pipe(
      switchMap((user) => {
        if (!user) {
          return of([]);
        }

        return from(this.api.get<Trip[]>(`/drivers/${user.uid}/reservations`)).pipe(
          map((response) => response.data),
        );
      }),
    );
  }
   async getUsers(id: string): Promise<any> {
    try {
      const response = await this.api.get(`/drivers/${id}/reservations`);
      console.log('GET request successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('GET request failed:', error);
      throw error;
    }
  }
}
