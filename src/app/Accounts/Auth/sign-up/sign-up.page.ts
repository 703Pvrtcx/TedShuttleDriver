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
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonText,
  IonButton,
  IonNote,
  IonItem,
  IonLabel,
  IonCard,
  IonCardContent,
  IonButtons,
  IonBackButton,
  IonGrid,
  IonCol,
  IonRow,
} from '@ionic/angular/standalone';
import { AuthService } from 'src/app/_Services/Auth/authService';
import { InputComponent } from 'src/app/_components/input/input.component';
import { RTDatabase } from 'src/app/_Services/RealTimeDatabase/rtdatabase';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.page.html',
  styleUrls: ['./sign-up.page.scss'],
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
    FormsModule,
    ReactiveFormsModule,
    InputComponent,
    RouterLink,
  ],
})
export class SignUpPage implements OnInit {
  errorMessage = '';
  successMessage = '';
  // // Define validation messages here
  // validationMessages: Record<string, Record<string, string>> = {
  //   displayName: {
  //     required: 'Name is required.',
  //     minlength: 'Name must be at least 2 characters.',
  //   },
  //   email: {
  //     required: 'Email is required.',
  //     email: 'Please enter a valid email address.',
  //   },
  //   password: {
  //     required: 'Password is required.',
  //     minlength: 'Password must be at least 6 characters.',
  //   },
  // };

  registerForm: FormGroup;
  showPassword: boolean = false;

  photoURL: string = '';
  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private firebaseService: RTDatabase
  ) {
    this.registerForm = this.fb.group({
      displayName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      // terms: [false, [Validators.requiredTrue]],
    });
  }

  ngOnInit() {
    this.firebaseService.getData('env').subscribe((data) => {
      if (data) {
        this.photoURL = data.photoURL;
      }
    });
  }

  submit() {
    if (this.registerForm.valid) {
      console.log('Form Data:', this.registerForm.value);
    }
  }
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  submitRegister() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    const { displayName, email, password } = this.registerForm.value;
    this.auth
      .register(email!, password!, displayName!, this.photoURL!)
      .then((res) => {
        console.log('Response:', res);
        this.successMessage = 'Registration successful!';
        this.errorMessage = '';
        this.router.navigate(['/on-boarding']);
      })
      .catch((err: any) => {
        this.errorMessage = err.message || 'Registration failed. Try again.';
        this.successMessage = '';
      });
  }
}
