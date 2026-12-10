import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';

// import { WrapperComponent } from 'src/app/_components/Layout/wrapper/wrapper.component';
import { Router, RouterLink, ɵEmptyOutletComponent } from '@angular/router';
// import { InputComponent } from 'src/app/_components/input/input.component';

@Component({
  selector: 'app-on-boarding',
  templateUrl: './on-boarding.page.html',
  styleUrls: ['./on-boarding.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    ReactiveFormsModule,
    ɵEmptyOutletComponent,
  ],
})
export class OnBoardingPage implements OnInit {
  profileInfo!: FormGroup;
  roles = [
    {
      id: 1,
      key: 'common user',
      label: 'Common User',
      fields: [], // common fields are always visible
    },
    {
      id: 2,
      key: 'doctor',
      label: 'Doctor',
      fields: ['specialization', 'licenseNumber'],
    },
    {
      id: 3,
      key: 'nurse',
      label: 'Nurse',
      fields: ['department'],
    },
    {
      id: 4,
      key: 'patient',
      label: 'Patient',
      fields: ['dateOfBirth', 'medicalHistory'],
    },
    {
      id: 5,
      key: 'admin',
      label: 'Admin',
      fields: ['adminCode'],
    },
  ];
  selectedRole: string = 'null';

  // Centralized error messages
  errorMessages: { [key: string]: { [key: string]: string } } = {
    role: {
      required: 'Role is required.',
    },
    name: {
      required: 'Name is required.',
      minlength: 'Name must be at least 6 characters.',
    },
    surname: {
      required: 'Surname is required.',
      minlength: 'Surname must be at least 6 characters.',
    },
    gender: {
      required: 'Gender is required.',
    },
    address: {
      required: 'Address is required.',
    },
    contactNumber: {
      required: 'Contact Number is required.',
    },
    specialization: {
      required: 'Specialization is required.',
    },
    licenseNumber: {
      required: 'License Number is required.',
    },
    department: {
      required: 'Department is required.',
    },
    dateOfBirth: {
      required: 'Date of Birth is required.',
    },
    medicalHistory: {
      required: 'Medical History is required.',
    },
    adminCode: {
      required: 'Admin Code is required.',
    },
  };
  showPassword: boolean = false;
  currentStep = 0;
  steps = [
    { label: 'Sign Up' },
    { label: 'Profile Info' },
    { label: 'Verify' },
    { label: 'Finish' },
  ];
  constructor(private fb: FormBuilder, private router: Router) {}

  ngOnInit(): void {
    this.profileInfo = this.fb.group({
      role: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(6)]],
      surname: ['', [Validators.required, Validators.minLength(6)]],
      gender: ['', Validators.required],
      address: ['', Validators.required],
      contactNumber: ['', Validators.required],
      specialization: [''],
      licenseNumber: [''],
      department: [''],
      dateOfBirth: [''],
      medicalHistory: [''],
      adminCode: [''],
    });

    // Dynamic validators based on role
    this.profileInfo.get('role')?.valueChanges.subscribe((role) => {
      this.setRoleValidators(role);
    });
  }
  onRoleChange(event: any) {
    const role = event.detail.value;
    console.log(' Selected role:', role);
    this.selectedRole = role;
    this.profileInfo.get('role')?.setValue(this.selectedRole);

    // reset plan form control
  }
  private setRoleValidators(role: string) {
    // Clear all role-specific validators first
    [
      'specialization',
      'licenseNumber',
      'department',
      'dateOfBirth',
      'medicalHistory',
      'adminCode',
    ].forEach((field) => {
      this.profileInfo.get(field)?.clearValidators();
      this.profileInfo.get(field)?.updateValueAndValidity();
    });

    // Apply validators based on role
    switch (role) {
      case 'doctor':
        this.profileInfo
          .get('specialization')
          ?.setValidators([Validators.required]);
        this.profileInfo
          .get('licenseNumber')
          ?.setValidators([Validators.required]);
        break;
      case 'nurse':
        this.profileInfo
          .get('department')
          ?.setValidators([Validators.required]);
        break;
      case 'patient':
        this.profileInfo
          .get('dateOfBirth')
          ?.setValidators([Validators.required]);
        this.profileInfo
          .get('medicalHistory')
          ?.setValidators([Validators.required]);
        break;
      case 'admin':
        this.profileInfo.get('adminCode')?.setValidators([Validators.required]);
        break;
    }

    [
      'specialization',
      'licenseNumber',
      'department',
      'dateOfBirth',
      'medicalHistory',
      'adminCode',
    ].forEach((field) => {
      this.profileInfo.get(field)?.updateValueAndValidity();
    });
  }

  // Helper function to get error message
  getErrorMessage(field: string): string {
    const control = this.profileInfo.get(field);
    if (control && control.touched && control.errors) {
      const firstErrorKey = Object.keys(control.errors)[0];
      return this.errorMessages[field][firstErrorKey];
    }
    return '';
  }

  onSubmit() {
    if (this.profileInfo.valid) {
      console.log('Form Submitted:', this.profileInfo.value);
    } else {
      console.log('Form Invalid');
      this.profileInfo.markAllAsTouched();
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  ionViewDidEnter() {
    // move focus to something safe (e.g., first input)
    const firstInput = document.querySelector('input');
    if (firstInput) {
      (firstInput as HTMLElement).focus();
    }
  }
  submit() {
    if (this.profileInfo.valid) {
      console.log('Form Data:', this.profileInfo.value);
      this.router.navigate(['/dashboard/home']);
    }
  }

  nextStep() {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
    }
  }
}
