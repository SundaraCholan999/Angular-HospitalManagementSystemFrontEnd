import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PatientService } from '../../../Shared/Services/patient.service';
import { IUser } from '../../../Shared/Interfaces/interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-createPatient',
  templateUrl: './createPatient.component.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class CreatePatientComponent implements OnInit {
  title = 'Create Patient';
  patientForm!: FormGroup;
  pendingUsers: IUser[] = [];
  today = new Date().toISOString().split('T')[0];
  genderOptions = ['Male', 'Female'];

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadPendingUsers();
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

  loadPendingUsers() {
    this.patientService.getPendingPatientsData().subscribe((res: any) => {
      this.pendingUsers = res.pendingList;
    });
  }

  submit() {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.patientForm.value,
      dateOfBirth: new Date(this.patientForm.value.dateOfBirth).toISOString(),
      isInsured: this.patientForm.value.isInsured === 'true',
    };
    console.log(payload);
    this.patientService.createPatient(payload).subscribe({
      next: () => {
        alert('Patient Created Successfully');
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        alert('Failed to create patient: ' + err.message);
      },
    });
  }

  createUser() {
    this.router.navigate(['/users/create']);
  }

  goBack() {
    this.router.navigate(['/patients']);
  }
}
