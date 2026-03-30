import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';

import { DoctorService } from '../../../Shared/Services/doctor.service';
import { DeleteModalService } from '../../../Shared/Services/deleteModal.service';
import { AuthService } from '../../../Shared/Services/auth.service';

import {
  IDoctor,
  IDoctorDtoResponse,
  IPendingDtoResponse,
} from '../../../Shared/Interfaces/interface';
import { DOCTOR_PERMISSIONS } from '../../../Shared/CommonFunctions/role_based_access';

@Component({
  selector: 'app-doctorIndex',
  templateUrl: './doctorIndex.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, InfiniteScrollDirective, RouterLink],
})
export class DoctorIndexComponent implements OnInit {
  title!: string;

  doctorsList!: IDoctor[];
  totalDoctorsCount?: number;
  totalPendingDoctorsCount: number = 0;

  searchText: string = '';
  selectedSpecialty: string = '';
  currentPageNumber: number = 1;

  currentUserRole!: string;
  canView = false;
  canCreate = false;
  canEdit = false;
  canDelete = false;

  constructor(
    private _doctorService: DoctorService,
    private _deleteModalService: DeleteModalService,
    private _authService: AuthService
  ) {}

  ngOnInit(): void {
    this.title = 'Doctor List';
    this.resolvePermissions();
    this.loadDoctors();
    this.loadPendingDoctors();
  }

  resolvePermissions() {
    const user = this._authService.getCurrentUser();
    if (!user) return;

    this.currentUserRole = user.role;

    this.canView = DOCTOR_PERMISSIONS.view.includes(user.role);
    this.canCreate = DOCTOR_PERMISSIONS.create.includes(user.role);
    this.canEdit = DOCTOR_PERMISSIONS.edit.includes(user.role);
    this.canDelete = DOCTOR_PERMISSIONS.delete.includes(user.role);
  }

  loadDoctors(): void {
    if (!this.canView) return;

    this._doctorService
      .getAllDoctors(this.searchText, this.selectedSpecialty, this.currentPageNumber)
      .subscribe({
        next: (res: IDoctorDtoResponse) => {
          if (this.currentPageNumber === 1) {
            this.doctorsList = res.paginatedDoctorList;
          } else {
            this.doctorsList.push(...res.paginatedDoctorList);
          }
          this.totalDoctorsCount = res.totalDoctorCount;
        },
        error: (err) => console.error(err),
      });
  }

  loadPendingDoctors(): void {
    this._doctorService.getPendingDoctorsData().subscribe({
      next: (res: IPendingDtoResponse) => {
        this.totalPendingDoctorsCount = res.pendingCount;
      },
    });
  }

  applyFilters(): void {
    this.currentPageNumber = 1;
    this.loadDoctors();
  }

  onScroll(): void {
    this.currentPageNumber++;
    this.loadDoctors();
  }

  deleteDoctor(doctor: IDoctor): void {
    if (!this.canDelete) return;

    this._deleteModalService.open({
      title: 'Confirm Deletion of Doctor',
      message: `Are you sure you want to deactivate Dr. ${doctor.firstName} ${doctor.lastName}?`,
      onConfirm: () => {
        this._doctorService.deleteDoctor(doctor.doctorId).subscribe({
          next: (res) => {
            alert(res);
            this.currentPageNumber = 1;
            this.loadDoctors();
          },
          error: (err) => console.error(err),
        });
      },
    });
  }
}
