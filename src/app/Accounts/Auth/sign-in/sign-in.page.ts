import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormGroup,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FeedbackService } from '../../../services/feedback.service';
  // import {
  //   IonContent,
  //   IonHeader,
  //   IonTitle,
  //   IonToolbar,
  //   IonText,
  //   IonButton,
  //   IonNote,
  //   IonItem,
  //   IonLabel,
  //   IonCard,
  //   IonCardContent,
  //   IonButtons,
  //   IonBackButton,
  // } from '@ionic/angular/standalone';
// import { AuthService } from 'src/app/_Services/Auth/authService';
// import { InputComponent } from 'src/app/_components/input/input.component';

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.page.html',
  styleUrls: ['./sign-in.page.scss'],
  standalone: true,
  imports: [
    IonBackButton,
    IonButtons,
    IonCardContent,
    IonCard,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
       RouterLink, FormsModule,
    ReactiveFormsModule,
    InputComponent,

    IonText,
  ],
})
export class SignInPage implements OnInit {
  errorMessage = '';
  successMessage = '';

  loginForm: FormGroup;
  showPassword: boolean = false;

  isLoggedIn: boolean = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private feedback: FeedbackService,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      // terms: [false, [Validators.requiredTrue]],
    });
  }

  async onLogin() {
    try {
      await this.auth
        .login('boitumelo01234@gmail.com', '123456Partco')
        .then((res) => {
          console.log(res);
        })
        .catch((error) => {
          console.log(error);
        });
      this.router.navigate(['/profile']);
    } catch (err: any) {
      this.errorMessage = err.message;
      console.log(err);
    }
  }
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  submitLogin() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { email, password } = this.loginForm.value;

    void this.feedback.showLoading('Signing in...');
    this.auth
      .login(email!, password!)
      .then((res) => {
        console.log('Response:', res);
        this.successMessage = 'Login successful!';
        this.errorMessage = '';
        void this.feedback.toast('Login successful', 'success');
        this.router.navigate(['/dashboard']);
      })
      .catch((err: any) => {
        this.errorMessage = err.message || 'Login failed. Try again.';
        this.successMessage = '';
        void this.feedback.toast(this.errorMessage, 'danger');
        console.log(err);
      })
      .finally(() => {
        void this.feedback.dismissLoading();
      });
  }

  ngOnInit() {
    this.auth.currentUser$.subscribe((user) => {
      if (user) {
        console.log(user);
        this.isLoggedIn = true;
        this.router.navigate(['/profile']);
      } else {
        console.log('No user logged in');
      }
    });
  }
}
