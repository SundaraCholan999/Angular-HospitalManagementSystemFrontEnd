import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { DoctorService } from '../../../Shared/Services/doctor.service';
import { IUser } from '../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-createDoctor',
  templateUrl: './createDoctor.component.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class CreateDoctorComponent implements OnInit {
  title = 'Create Doctor';
  doctorForm!: FormGroup;
  pendingUsers: IUser[] = [];

  specialtyOptions: string[] = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'General Medicine',
    'Pediatrics',
    'Dermatology',
  ];

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadPendingUsers();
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
  loadPendingUsers(): void {
    this.doctorService.getPendingDoctorsData().subscribe((res: any) => {
      this.pendingUsers = res.pendingList;
    });
  }

  submit(): void {
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.doctorForm.value,
    };

    console.log('Create Doctor Payload:', payload);

    this.doctorService.createDoctor(payload).subscribe({
      next: () => {
        alert('Doctor Created Successfully');
        this.router.navigate(['/doctors']);
      },
      error: (err) => {
        console.error(err);
        alert('Failed to create doctor: ' + err.message);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/doctors']);
  }
  createUser() {
    this.router.navigate(['/users/create']);
  }
}
