import {
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { Trip, TripsService } from '../../../../../services/trips.service';
import { addIcons } from 'ionicons';
import { calendarOutline } from 'ionicons/icons';

interface TodayTrip {
  id: string;
  date: string;
  time: string;
  route: string;
  passenger: string;
  status: Trip['status'];
}

@Component({
  selector: 'app-todaystrips',
  templateUrl: './todaystrips.component.html',
  styleUrls: ['./todaystrips.component.scss'],
  standalone: false,
})
export class TodaysTripsComponent implements OnInit { 

    todayTrips: TodayTrip[] = [];
  isAvailable = true;
    isLoading = true;

  constructor(
    private router: Router,
    private tripsService: TripsService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {
    addIcons({ calendarOutline });
  }

  ngOnInit(): void {
    this.tripsService.getTrips().subscribe((trips) => {
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      this.todayTrips = trips
        .filter((trip) => trip.date === today)
        .map((trip) => this.toTodayTrip(trip));
      this.isLoading = false;
      this.changeDetectorRef.markForCheck();
    }, () => {
      this.isLoading = false;
      this.changeDetectorRef.markForCheck();
    });
  }

  get totalTrips(): number {
    return this.todayTrips.length;
  }

  get completedTrips(): number {
    return this.todayTrips.filter((trip) => trip.status === 'completed').length;
  }

  get activeTrips(): number {
    return this.todayTrips.filter((trip) => trip.status === 'active').length;
  }

  get pendingTrips(): number {
    return this.todayTrips.filter((trip) => trip.status === 'upcoming').length;
  }

  get completionPercentage(): number {
    return this.totalTrips
      ? Math.round((this.completedTrips / this.totalTrips) * 100)
      : 0;
  }

  private toTodayTrip(trip: Trip): TodayTrip {
    return {
      id: trip.id,
      date: trip.date,
      time: trip.time,
      route: `${trip.pickup} -> ${trip.dropoff}`,
      passenger: trip.passenger,
      status: trip.status,
    };
  }

  viewTripDetails(tripId: string) {
    this.router.navigate(['/home/trips/details', tripId], {
      queryParams: { id: tripId }
    });
  }
}
