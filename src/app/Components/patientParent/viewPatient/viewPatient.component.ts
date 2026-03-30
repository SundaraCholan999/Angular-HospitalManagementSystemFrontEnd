import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, NgIf, DatePipe } from '@angular/common';
import { PatientService } from '../../../Shared/Services/patient.service';
import { IPatient } from '../../../Shared/Interfaces/interface';
import { AuthService } from '../../../Shared/Services/auth.service';
import { PATIENT_PERMISSIONS } from '../../../Shared/CommonFunctions/role_based_access';

@Component({
  selector: 'app-viewPatient',
  templateUrl: './viewPatient.component.html',
  standalone: true,
  imports: [CommonModule, NgIf, RouterLink],
  providers: [DatePipe],
})
export class ViewPatientComponent implements OnInit {
  patient: IPatient | null = null;
  error: string | null = null;

  currentUserRole!: string;
  canEdit = false;

  constructor(
    private _patientService: PatientService,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService
  ) {}

  ngOnInit(): void {
    this._activatedRoute.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.loadPatient(id);
      } else {
        alert('No patient ID provided in route.');
        this.goBack();
      }
    });
    this.resolvePermissions();
  }

  loadPatient(id: string): void {
    this.error = null;
    this._patientService.getPatientById(id).subscribe({
      next: (res: IPatient) => {
        this.patient = res;
      },
      error: (err) => {
        console.error('Error loading patient:', err);
        this.error = err.message || 'Failed to load patient details';
      },
    });
  }

  resolvePermissions() {
    const user = this._authService.getCurrentUser();
    if (!user) return;
    this.currentUserRole = user.role;

    this.canEdit = PATIENT_PERMISSIONS.edit.includes(user.role);
  }

  goBack(): void {
    window.history.back();
  }
}
