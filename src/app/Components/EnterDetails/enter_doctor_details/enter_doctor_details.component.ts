import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { DoctorService } from '../../../Shared/Services/doctor.service';
import { AuthService } from '../../../Shared/Services/auth.service';

@Component({
  selector: 'app-enter-doctor-details',
  templateUrl: './enter_doctor_details.component.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class EnterDoctorDetailsComponent implements OnInit {
  title = 'Enter Doctor Details';
  doctorForm!: FormGroup;

  specialtyOptions: string[] = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'General Medicine',
    'Pediatrics',
    'Dermatology',
  ];

  currentUser: any;

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.buildForm();
    this.patchUserId();
  }

  buildForm(): void {
    this.doctorForm = this.fb.group({
      userId: ['', Validators.required],

      firstName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
          Validators.pattern(/^[a-zA-Z\s]+$/),
        ],
      ],

      lastName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
          Validators.pattern(/^[a-zA-Z\s]+$/),
        ],
      ],

      specialty: ['', [Validators.required, Validators.maxLength(100)]],

      phoneNumber: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(15),
          Validators.pattern(/^[0-9+\-\s]+$/),
        ],
      ],

      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    });
  }

  patchUserId(): void {
    const userId = this.currentUser?.userId;

    if (!userId) {
      alert('User not logged in');
      this.router.navigate(['/login']);
      return;
    }

    this.doctorForm.patchValue({ userId });
    this.doctorForm.get('userId')?.disable(); // lock it
  }

  submit(): void {
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      return;
    }

    const raw = this.doctorForm.getRawValue(); // includes disabled fields

    const payload = {
      ...raw,
    };

    console.log('Enter Doctor Details Payload:', payload);

    this.doctorService.createDoctor(payload).subscribe({
      next: () => {
        alert('Doctor Profile Created Successfully');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error(err);
        alert('Failed to create doctor: ' + err.message);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
