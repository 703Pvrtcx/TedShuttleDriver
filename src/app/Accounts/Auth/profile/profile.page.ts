import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { User } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../services/auth-service';
@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
  
    RouterLink,
  ],
})
export class ProfilePage implements OnInit {
  user$: Observable<User | null>; // Observable for async pipe

  constructor(public authService: AuthService) {
    this.user$ = this.authService.currentUser$;
    console.log(this.user$);
  }

  ngOnInit() {}
}
