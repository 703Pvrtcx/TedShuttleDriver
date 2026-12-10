import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth-service';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: false,
})
export class WelcomePage {
  readonly appName = environment.appName;
  darkMode = localStorage.getItem('darkMode') === 'true';

  constructor(
    private router: Router,
    private authService: AuthService,
  ) {}

  getStarted(): void {
    const destination = this.authService.getCurrentUser() ? '/tabs' : '/register';
    void this.router.navigateByUrl(destination);
  }

  register(): void {
    void this.router.navigate(['/register']);
  }
}
