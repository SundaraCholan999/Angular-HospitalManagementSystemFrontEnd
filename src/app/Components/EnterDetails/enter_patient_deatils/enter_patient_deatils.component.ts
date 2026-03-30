import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { PatientService } from '../../../Shared/Services/patient.service';
import { AuthService } from '../../../Shared/Services/auth.service';

@Component({
  selector: 'app-enter-patient-details',
  templateUrl: './enter_patient_deatils.component.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class EnterPatientDetailsComponent implements OnInit {
  title = 'Enter Patient Details';
  patientForm!: FormGroup;

  today = new Date().toISOString().split('T')[0];
  genderOptions = ['Male', 'Female'];

  currentUser: any;

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.buildForm();
    this.patchUserId();
  }

  buildForm() {
    this.patientForm = this.fb.group({
      userId: ['', Validators.required],
      patientName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      dateOfBirth: ['', Validators.required],
      address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
      gender: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(15)]],
      email: ['', [Validators.required, Validators.email]],
      isInsured: ['', Validators.required],
    });
  }

  patchUserId(): void {
    const userId = this.currentUser?.userId;

    if (!userId) {
      alert('User not logged in');
      this.router.navigate(['/login']);
      return;
    }

    this.patientForm.patchValue({ userId });
    this.patientForm.get('userId')?.disable(); // lock it
  }

  submit() {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    const raw = this.patientForm.getRawValue(); // includes disabled controls

    const payload = {
      ...raw,
      dateOfBirth: new Date(raw.dateOfBirth).toISOString(),
      isInsured: raw.isInsured === 'true',
    };

    console.log('Enter Patient Payload:', payload);

    this.patientService.createPatient(payload).subscribe({
      next: () => {
        alert('Patient Profile Created Successfully');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        alert('Failed to create patient: ' + err.message);
      },
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
