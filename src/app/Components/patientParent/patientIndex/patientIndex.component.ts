import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import {
  IPatient,
  IPatientDtoResponse,
  IPendingDtoResponse,
  IUser,
} from '../../../Shared/Interfaces/interface';
import { PatientService } from '../../../Shared/Services/patient.service';
import { DeleteModalService } from '../../../Shared/Services/deleteModal.service';
import { AuthService } from '../../../Shared/Services/auth.service';
import { PATIENT_PERMISSIONS } from '../../../Shared/CommonFunctions/role_based_access';

@Component({
  selector: 'app-patientIndex',
  templateUrl: './patientIndex.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, InfiniteScrollDirective, RouterLink],
})
export class PatientIndexComponent implements OnInit {
  title!: string;
  patientsList!: IPatient[];
  showModal: boolean = false;
  totalPendingPatientsCount!: number;

  searchText: string = '';
  selectedGender: string = '';
  currentPageNumber: number = 1;
  totalPatientsCount?: number;

  currentUserRole!: string;
  canView = false;
  canCreate = false;
  canEdit = false;
  canDelete = false;
  viewOwnOnly = false;

  constructor(
    private _patientService: PatientService,
    private _deleteModalService: DeleteModalService,
    private _authService: AuthService
  ) {}

  ngOnInit() {
    this.title = 'Patient List';
    this.resolvePermissions();
    this.loadPatients();
    this.loadPendingPatientsFromUserTable();
  }

  resolvePermissions() {
    const user = this._authService.getCurrentUser();
    if (!user) return;
    this.currentUserRole = user.role;

    this.canView = PATIENT_PERMISSIONS.view.includes(user.role);
    this.canCreate = PATIENT_PERMISSIONS.create.includes(user.role);
    this.canEdit = PATIENT_PERMISSIONS.edit.includes(user.role);
    this.canDelete = PATIENT_PERMISSIONS.delete.includes(user.role);
    this.viewOwnOnly = PATIENT_PERMISSIONS.viewOwnOnly.includes(user.role);
  }

  loadPatients() {
    if (this.viewOwnOnly) {
      this.loadDoctorPatients();
      return;
    }

    this._patientService
      .getAllPatients(this.searchText, this.selectedGender, this.currentPageNumber)
      .subscribe({
        next: (obj: IPatientDtoResponse) => {
          this.patientsList = obj.paginatedPatientList;
          this.totalPatientsCount = obj.totalPatientCount;
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  loadDoctorPatients() {
    const user = this._authService.getCurrentUser();
    if (!user) return;

    this._patientService
      .getPatientsByDoctorId(
        user.userId,
        this.searchText,
        this.selectedGender,
        this.currentPageNumber
      )
      .subscribe({
        next: (res: IPatientDtoResponse) => {
          this.patientsList = res.paginatedPatientList;
          this.totalPatientsCount = res.totalPatientCount;
        },
        error: (err) => console.error(err),
      });
  }

  loadPendingPatientsFromUserTable() {
    this._patientService.getPendingPatientsData().subscribe({
      next: (obj: IPendingDtoResponse) => {
        this.totalPendingPatientsCount = obj.pendingCount;
      },
    });
  }

  applyFilters() {
    this.currentPageNumber = 1;
    this.loadPatients();
  }

  onScroll() {
    this.currentPageNumber++;
    this.loadPatients();
  }

  deletePatient(patient: IPatient) {
    this._deleteModalService.open({
      title: 'Confirm Deletion of Patient',
      message: `Are you sure you want to delete patient "${patient.patientName}"?`,
      onConfirm: () => {
        this._patientService.deletePatient(patient.patientId).subscribe({
          next: (res) => {
            alert(res); // later call  global notification
            this.loadPatients();
          },
          error: (err) => {
            console.error(err);
          },
        });
      },
    });
  }
}
