import {
  ChangeDetectorRef,
  Component,
} from '@angular/core';
import { Router } from '@angular/router';
import { Trip, TripsService } from '../../../../../services/trips.service';

@Component({
  selector: 'app-activetrip',
  templateUrl: './activetrip.component.html',
  styleUrls: ['./activetrip.component.scss'],
  standalone: false,
})
export class ActiveTripComponent   { 
  isAvailable = true;
  isLoading = true;
  activeTrip: Trip | undefined;

  constructor(
    private router: Router,
    private tripsService: TripsService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {
    this.tripsService.getTrips().subscribe((trips) => {
      this.activeTrip = trips.find((trip) => trip.status === 'active');
      this.isLoading = false;
      this.changeDetectorRef.markForCheck();
    }, () => {
      this.isLoading = false;
      this.changeDetectorRef.markForCheck();
    });
  }
  onStatusChange(event: CustomEvent<{ checked: boolean }>): void {
    this.isAvailable = event.detail.checked;
  }

  
  viewTripDetails(tripId: string) {
    this.router.navigate(['/home/trips/details', tripId], {
      queryParams: { id: tripId }
    });
  }
}
