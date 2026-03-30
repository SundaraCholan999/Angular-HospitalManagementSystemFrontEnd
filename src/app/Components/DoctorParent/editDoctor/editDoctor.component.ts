import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DoctorService } from '../../../Shared/Services/doctor.service';
import { IDoctor } from '../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-editDoctor',
  templateUrl: './editDoctor.component.html',
  imports: [CommonModule, ReactiveFormsModule],
})
export class EditDoctorComponent implements OnInit {
  title!: string;
  doctorForm!: FormGroup;
  doctorId!: string;
  existingDoctor!: IDoctor;

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _formBuilder: FormBuilder,
    private _doctorService: DoctorService,
    private _route: Router
  ) {
    this.doctorForm = this._formBuilder.group({
      firstName: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-Z ]+$/),
        ],
      ],

      lastName: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-Z ]+$/),
        ],
      ],

      specialty: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],

      phoneNumber: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],

      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    this.title = 'Edit Doctor';
    this.doctorId = this._activatedRoute.snapshot.paramMap.get('id') || '';
    console.log('Editing Doctor ID:', this.doctorId);
    if (!this.doctorId) {
      alert('Invalid Doctor Id');
      this.goBack();
      return;
    }

    this._doctorService.getDoctorById(this.doctorId).subscribe({
      next: (res) => {
        this.existingDoctor = res;

        this.doctorForm.patchValue({
          firstName: res.firstName,
          lastName: res.lastName,
          specialty: res.specialty,
          phoneNumber: res.phoneNumber,
          email: res.email,
        });
      },
      error: (err) => {
        console.error(err);
        alert('Error fetching doctor details: ' + err.message);
      },
    });

    console.log('Form Initialized:', this.doctorForm.value);
  }

  submit(): void {
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      return;
    }

    const updatedDoctor: IDoctor = {
      ...this.existingDoctor,
      ...this.doctorForm.value,
    };

    console.log('Payload Sent:', updatedDoctor);

    this._doctorService.updateDoctor(this.doctorId, updatedDoctor).subscribe({
      next: () => {
        alert('Doctor Updated Successfully');
        this._route.navigate(['/doctors']);
      },
      error: (err) => {
        console.error(err);
        alert('Error updating doctor: ' + err.message);
      },
    });
  }

  goBack(): void {
    this._route.navigate(['/doctors']);
  }
}
