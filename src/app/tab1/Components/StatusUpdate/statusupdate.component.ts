import {
  Component,
} from '@angular/core';

@Component({
  selector: 'app-statusupdate',
  templateUrl: './statusupdate.component.html',
  styleUrls: ['./statusupdate.component.scss'],
  standalone: false,
})
export class StatusUpdateComponent   { 
  isAvailable = true;

  onStatusChange(event: CustomEvent<{ checked: boolean }>): void {
    this.isAvailable = event.detail.checked;
  }
}
