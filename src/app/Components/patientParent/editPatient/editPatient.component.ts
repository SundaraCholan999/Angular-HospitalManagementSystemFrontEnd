import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { PatientService } from '../../../Shared/Services/patient.service';
import { IPatient } from '../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-editPatient',
  templateUrl: './editPatient.component.html',
  imports: [CommonModule, ReactiveFormsModule],
})
export class EditPatientComponent implements OnInit {
  title!: string;
  patientForm!: FormGroup;
  patientId!: string;
  existingPatient!: IPatient;

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _formBuilder: FormBuilder,
    private _patientService: PatientService,
    private _route: Router
  ) {
    this.patientForm = this._formBuilder.group({
      patientName: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-Z ]+$/),
        ],
      ],

      dateOfBirth: ['', Validators.required],

      gender: ['', Validators.required],

      address: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(250)]],

      phoneNumber: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],

      email: ['', [Validators.required, Validators.email]],

      isInsured: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.title = 'Edit Patient';
    this.patientId = this._activatedRoute.snapshot.paramMap.get('id') || '';
    console.log('Editing Patient ID:', this.patientId);

    this._patientService.getPatientById(this.patientId).subscribe({
      next: (res) => {
        this.existingPatient = res;
        var formattedDOB = res.dateOfBirth
          ? new Date(res.dateOfBirth).toISOString().split('T')[0]
          : '';

        this.patientForm.patchValue({
          patientName: res.patientName,
          dateOfBirth: formattedDOB,
          gender: res.gender,
          address: res.address,
          phoneNumber: res.phoneNumber,
          email: res.email,
          isInsured: res.isInsured,
        });
      },
      error: (err) => {
        console.error(err);
        alert('Error fetching patient details: ' + err.message);
      },
    });

    console.log('Form Initialized:', this.patientForm.value);
  }

  submit(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    const updatedPatient: IPatient = {
      ...this.existingPatient,
      ...this.patientForm.value,
    };

    console.log('Payload Sent:', updatedPatient);

    this._patientService.updatePatient(this.patientId, updatedPatient).subscribe({
      next: () => {
        alert('Patient Updated Successfully');
        this._route.navigate(['/patients']);
      },
      error: (err) => {
        console.error(err);
        alert('Error updating patient: ' + err.message);
      },
    });
  }

  goBack(): void {
    this._route.navigate(['/patients']);
  }
}
