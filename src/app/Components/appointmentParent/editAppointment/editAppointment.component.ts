import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AppointmentStatusEnum, DepartmentEnum } from '../../../Shared/Enum/enum';
import { AppointmentService } from '../../../Shared/Services/appointment.service';
import { PatientService } from '../../../Shared/Services/patient.service';
import { DoctorService } from '../../../Shared/Services/doctor.service';
import { IDoctor, IPatient, UpdateAppointmentDTO } from '../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-editAppointment',
  standalone: true,
  templateUrl: './editAppointment.component.html',
  imports: [CommonModule, ReactiveFormsModule],
})
export class EditAppointmentComponent implements OnInit {
  title = 'Edit Appointment';
  appointmentForm!: FormGroup;
  appointmentId!: number;

  appointmentStatusEnum = AppointmentStatusEnum;
  departmentEnum = DepartmentEnum;
  departmentOptions = [
    { label: 'Cardiology', value: DepartmentEnum.Cardiology },
    { label: 'Neurology', value: DepartmentEnum.Neurology },
    { label: 'Orthopedics', value: DepartmentEnum.Orthopedics },
    { label: 'Pediatrics', value: DepartmentEnum.Pediatrics },
    { label: 'General', value: DepartmentEnum.General },
  ];
  statusOptions = [
    { label: 'Scheduled', value: AppointmentStatusEnum.Scheduled },
    { label: 'Pending', value: AppointmentStatusEnum.Pending },
    { label: 'Canceled', value: AppointmentStatusEnum.Canceled },
    { label: 'Completed', value: AppointmentStatusEnum.Completed },
  ];

  today = new Date();
  nextTwoMonths = new Date(new Date().setMonth(new Date().getMonth() + 2));

  patientOptions: IPatient[] = [];
  doctorOptions: IDoctor[] = [];

  constructor(
    private fb: FormBuilder,
    private _route: ActivatedRoute,
    private _router: Router,
    private _appointmentService: AppointmentService,
    private _patientService: PatientService,
    private _doctorService: DoctorService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.handleDepartmentChanges();
    this.loadPatients();
    this.loadAppointment();
  }

  buildForm(): void {
    this.appointmentForm = this.fb.group({
      patientId: ['', Validators.required],
      departmentId: ['', Validators.required],
      doctorId: [{ value: '', disabled: true }, Validators.required],
      appointmentDate: ['', [Validators.required, this.validateDateRange.bind(this)]],
      reason: ['', [Validators.required, Validators.maxLength(250)]],
      status: ['', Validators.required],
    });
  }

  private loadAppointment(): void {
    const idParam = this._route.snapshot.paramMap.get('id');
    this.appointmentId = idParam ? Number(idParam) : NaN;
    if (isNaN(this.appointmentId)) {
      alert('Invalid appointment id');
      this.goBack();
      return;
    }

    this._appointmentService.getAppointmentById(this.appointmentId).subscribe({
      next: (res) => {
        const formattedDate = this.toDateTimeLocal(new Date(res.appointmentDate));

        this.appointmentForm.patchValue(
          {
            patientId: res.patientId,
            departmentId: res.departmentId,
            appointmentDate: formattedDate,
            reason: res.reason,
            status: res.status,
          },
          { emitEvent: false }
        );

        this.loadDoctorsByDepartment(res.departmentId, res.doctorId);
      },
      error: (err) => {
        console.error('Failed to load appointment', err);
        alert('Failed to load appointment: ' + (err?.message || 'Unknown error'));
        this.goBack();
      },
    });
  }

  private handleDepartmentChanges(): void {
    const deptCtrl = this.appointmentForm.get('departmentId');
    const doctorCtrl = this.appointmentForm.get('doctorId');

    deptCtrl?.valueChanges.subscribe((deptValue) => {
      doctorCtrl?.reset('');
      doctorCtrl?.disable();
      this.doctorOptions = [];

      if (deptValue === '' || deptValue === null || deptValue === undefined) {
        return;
      }

      this.loadDoctorsByDepartment(deptValue);
    });
  }

  private loadPatients(): void {
    this._patientService.getAllPatients(undefined, undefined, 1).subscribe({
      next: (res) => {
        this.patientOptions = res.paginatedPatientList || [];
      },
      error: (err) => {
        console.error('Failed to load patients', err);
        this.patientOptions = [];
      },
    });
  }

  private loadDoctorsByDepartment(departmentId: DepartmentEnum, doctorToSelect?: string): void {
    const doctorCtrl = this.appointmentForm.get('doctorId');
    const departmentParam: string = DepartmentEnum[departmentId];

    this._doctorService.getAllDoctors(undefined, departmentParam, 1).subscribe({
      next: (res) => {
        this.doctorOptions = res.paginatedDoctorList || [];
        doctorCtrl?.enable();
        if (doctorToSelect) {
          doctorCtrl?.setValue(doctorToSelect);
        }
      },
      error: (err) => {
        console.error('Failed to load doctors', err);
        this.doctorOptions = [];
      },
    });
  }

  get minDateTime(): string {
    return this.toDateTimeLocal(this.today);
  }

  get maxDateTime(): string {
    return this.toDateTimeLocal(this.nextTwoMonths);
  }

  private toDateTimeLocal(date: Date): string {
    const pad = (n: number) => `${n}`.padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
      date.getHours()
    )}:${pad(date.getMinutes())}`;
  }

  private validateDateRange(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const valueDate = new Date(control.value);
    if (isNaN(valueDate.getTime())) return { invalidDate: true };

    const min = new Date(this.minDateTime);
    const max = new Date(this.maxDateTime);

    if (valueDate < min) return { minDate: true };
    if (valueDate > max) return { maxDate: true };
    return null;
  }

  submit(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    const raw = this.appointmentForm.getRawValue();
    const payload: UpdateAppointmentDTO = {
      patientId: raw.patientId,
      doctorId: raw.doctorId,
      departmentId: Number(raw.departmentId) as DepartmentEnum,
      appointmentDate: raw.appointmentDate,
      reason: raw.reason,
      status: Number(raw.status) as AppointmentStatusEnum,
    };

    this._appointmentService.updateAppointment(this.appointmentId, payload).subscribe({
      next: () => {
        alert('Appointment updated successfully');
        this._router.navigate(['/appointments']);
      },
      error: (err) => {
        console.error('Failed to update appointment', err);
        alert('Failed to update appointment: ' + (err?.message || 'Unknown error'));
      },
    });
  }

  goBack(): void {
    this._router.navigate(['/appointments']);
  }
}
