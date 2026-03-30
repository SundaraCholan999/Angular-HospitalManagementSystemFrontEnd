import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AppointmentStatusEnum, DepartmentEnum } from '../../../Shared/Enum/enum';
import { AppointmentService } from '../../../Shared/Services/appointment.service';
import { PatientService } from '../../../Shared/Services/patient.service';
import { DoctorService } from '../../../Shared/Services/doctor.service';
import { CreateAppointmentDTO, IDoctor, IPatient } from '../../../Shared/Interfaces/interface';
import { AuthService } from '../../../Shared/Services/auth.service';

@Component({
  selector: 'app-createAppointment',
  templateUrl: './createAppointment.component.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class CreateAppointmentComponent implements OnInit, OnDestroy {
  title = 'Create Appointment';
  appointmentForm!: FormGroup;

  patientOptions: IPatient[] = [];
  doctorOptions: IDoctor[] = [];

  currentUser: any;
  currentRole = '';

  isAdmin = false;
  isReceptionist = false;
  isPatient = false;
  isDoctor = false;

  // Flag to prevent recursive triggers during initialization
  private isInitializing = false;

  private today = new Date();
  private nextTwoMonths = new Date(new Date().setMonth(new Date().getMonth() + 2));

  private destroy$ = new Subject<void>();

  // ================= OPTIONS =================

  departmentOptions: { key: string; value: number }[] = [];
  statusOptions: { key: string; value: number }[] = [];

  minDateTime!: string;
  maxDateTime!: string;

  constructor(
    private fb: FormBuilder,
    private _patientService: PatientService,
    private _doctorService: DoctorService,
    private _appointmentService: AppointmentService,
    private _authService: AuthService,
    private _router: Router,
  ) {}

  // ================= LIFECYCLE =================

  ngOnInit(): void {
    this.initializeUser();
    this.buildForm();
    this.setupDepartmentWatcher();

    // Prevent watchers from triggering during initial role-based setup
    this.isInitializing = true;
    this.initializeByRole();
    this.isInitializing = false;

    this.departmentOptions = Object.keys(DepartmentEnum)
      .filter((key) => !isNaN(Number(key)))
      .map((key) => ({
        key: String(DepartmentEnum[Number(key)]),
        value: Number(key),
      }));

    this.statusOptions = Object.keys(AppointmentStatusEnum)
      .filter((key) => isNaN(Number(key)))
      .map((key) => ({
        key,
        value: AppointmentStatusEnum[key as keyof typeof AppointmentStatusEnum],
      }));

    this.minDateTime = this.formatDateTimeLocal(this.today);
    this.maxDateTime = this.formatDateTimeLocal(this.nextTwoMonths);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ================= USER + ROLE =================

  private initializeUser(): void {
    this.currentUser = this._authService.getCurrentUser();
    if (!this.currentUser) {
      // put a toast login/register to book an appointment
      alert('Please log in to create an appointment.');
      this._router.navigate(['/auth/login']);
      return;
    }
    this.currentRole = this.currentUser?.role || '';

    this.isAdmin = this.currentRole === 'Admin';
    this.isReceptionist = this.currentRole === 'Receptionist';
    this.isPatient = this.currentRole === 'Patient';
    this.isDoctor = this.currentRole === 'Doctor';
  }

  // ================= FORM =================

  private buildForm(): void {
    this.appointmentForm = this.fb.group({
      patientId: ['', Validators.required],
      departmentId: ['', Validators.required],
      doctorId: ['', Validators.required],
      appointmentDate: ['', [Validators.required, this.validateDateRange.bind(this)]],
      reason: ['', [Validators.required, Validators.maxLength(250)]],
      status: ['', Validators.required],
    });

    this.disableControl('doctorId');
  }

  // ================= ROLE FLOWS =================

  private initializeByRole(): void {
    if (this.isPatient) {
      this.initPatientFlow();
    } else if (this.isDoctor) {
      this.initDoctorFlow();
    } else {
      this.initAdminReceptionistFlow();
    }
  }

  // ---------- PATIENT FLOW ----------
  private initPatientFlow(): void {
    const userId = this.currentUser?.userId;
    // if (!userId) {
    //   this._router.navigate(['/patient/create']);
    //   return;
    // }

    this._patientService
      .getPatientByUserId(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (patient) => {
          if (!patient?.patientId) {
            this._router.navigate(['/patient/create']);
            return;
          }

          console.log('Logged-in patient data:', patient);

          this.appointmentForm.patchValue(
            {
              patientId: patient.patientId,
              status: AppointmentStatusEnum.Scheduled,
            },
            { emitEvent: false },
          );

          this.patientOptions = [patient]; // inject logged-in patient as single option

          this.disableControl('patientId');
          this.disableControl('status');
        },
        error: () => {
          this._router.navigate(['/enter_details/patient']);
        },
      });
  }

  // ---------- DOCTOR FLOW ----------
  private initDoctorFlow(): void {
    const userId = this.currentUser?.userId;
    // if (!userId) {
    //   this._router.navigate(['/doctor/create']);
    //   return;
    // }

    this._doctorService
      .getDoctorByUserId(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (doctor) => {
          if (!doctor?.doctorId) {
            this._router.navigate(['/doctor/create']);
            return;
          }

          // Patch doctor ID and department without triggering valueChanges
          const departmentEnumValue =
            DepartmentEnum[doctor.specialty as keyof typeof DepartmentEnum];

          this.appointmentForm.patchValue(
            {
              departmentId: departmentEnumValue,
              doctorId: doctor.doctorId, // not working
            },
            { emitEvent: false },
          );
          this.doctorOptions = [doctor]; // inject logged-in doctor as single option

          // Disable controls without triggering valueChanges
          this.disableControl('doctorId');
          this.disableControl('departmentId');

          // Load patient list only (department is locked for doctors)
          this.loadPatients();
        },
        error: () => {
          this._router.navigate(['/enter_details/doctor']);
        },
      });
  }

  // ---------- ADMIN / RECEPTIONIST ----------
  private initAdminReceptionistFlow(): void {
    this.loadPatients();
  }

  // ================= WATCHERS =================

  private setupDepartmentWatcher(): void {
    this.appointmentForm
      .get('departmentId')
      ?.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((departmentId) => {
        // Skip if still initializing or if user is a doctor (department is disabled)
        if (this.isInitializing || this.isDoctor) return;

        this.onDepartmentChange(departmentId);
      });
  }

  private onDepartmentChange(departmentId: any): void {
    // Clear doctor selection and options without triggering valueChanges
    this.appointmentForm.patchValue({ doctorId: '' }, { emitEvent: false });
    this.doctorOptions = [];

    if (!departmentId) {
      this.disableControl('doctorId');
      return;
    }

    // Enable doctor dropdown and load doctors for this department
    this.enableControl('doctorId');
    this.loadDoctorsByDepartment(departmentId);
  }

  // ================= DROPDOWNS =================

  private loadPatients(): void {
    this._patientService
      .getAllPatients(undefined, undefined, 1)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.patientOptions = res.paginatedPatientList || [];
        },
        error: () => {
          this.patientOptions = [];
        },
      });
  }

  private loadDoctorsByDepartment(departmentId: any): void {
    const departmentName = DepartmentEnum[Number(departmentId)];
    if (!departmentName) return;

    this._doctorService
      .getAllDoctors(undefined, departmentName, 1)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.doctorOptions = res.paginatedDoctorList || [];
        },
        error: () => {
          this.doctorOptions = [];
        },
      });
  }

  // ================= CONTROL HELPERS =================

  private disableControl(name: string): void {
    this.appointmentForm.get(name)?.disable({ emitEvent: false });
  }

  private enableControl(name: string): void {
    this.appointmentForm.get(name)?.enable({ emitEvent: false });
  }

  // ================= DATE VALIDATION =================

  private validateDateRange(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;

    const valueDate = new Date(control.value);
    if (isNaN(valueDate.getTime())) return { invalidDate: true };

    if (valueDate < this.today) return { minDate: true };
    if (valueDate > this.nextTwoMonths) return { maxDate: true };

    return null;
  }

  private formatDateTimeLocal(date: Date): string {
    const pad = (n: number) => `${n}`.padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
      date.getHours(),
    )}:${pad(date.getMinutes())}`;
  }

  // ================= SUBMIT =================

  submit(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    const raw = this.appointmentForm.getRawValue();

    const payload: CreateAppointmentDTO = {
      patientId: raw.patientId,
      doctorId: raw.doctorId,
      departmentId: Number(raw.departmentId),
      appointmentDate: raw.appointmentDate,
      reason: raw.reason,
      status: this.isPatient ? AppointmentStatusEnum.Scheduled : Number(raw.status),
    };

    this._appointmentService
      .createAppointment(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          alert('Appointment created successfully');
          this._router.navigate(['/appointments']);
        },
        error: () => {
          alert('Failed to create appointment');
        },
      });
  }

  goBack(): void {
    this._router.navigate(['/appointments']);
  }
}
