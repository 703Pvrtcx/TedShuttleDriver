import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
} from '@angular/core';
import { Router } from '@angular/router';
import { IonGrid, IonRow, IonCol, IonLabel, IonCard, IonBadge, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { location, star, warning } from 'ionicons/icons';

@Component({
  selector: 'app-tabs-activetrip',
  templateUrl: './activetrip.component.html',
  styleUrls: ['./activetrip.component.scss'],
  // standalone: true,
  imports: [
    IonGrid, IonRow, IonCol,
    IonLabel, IonCard, IonBadge, IonIcon,
    CommonModule
  ]
})
export class ActiveTripComponent   { 

  @Input() activeTrip: any;

  constructor(
    private router: Router) {
      addIcons({ star, warning, location });
      
  }
  
  viewTripDetails(tripId: string) {
    this.router.navigate(['/trips/details', tripId]);
  }

  getStatusClass(status: string | undefined): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'status-completed';
      case 'confirmed':
        return 'status-confirmed';
      case 'pending':
        return 'status-pending';
      case 'arrived':
        return 'status-arrived';
      case 'e-to_pickup':
        return 'status-pickup';
      case 'cancelled':
      case 'canceled':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  }

}
