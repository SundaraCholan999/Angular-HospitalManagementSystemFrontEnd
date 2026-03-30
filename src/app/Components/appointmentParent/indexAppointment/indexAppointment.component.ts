import { Component, OnInit } from '@angular/core';
import { AppointmentPagedVMResponse, AppointmentVM } from '../../../Shared/Interfaces/interface';
import { AppointmentStatusEnum, DepartmentEnum } from '../../../Shared/Enum/enum';
import { AppointmentService } from '../../../Shared/Services/appointment.service';
import { DeleteModalService } from '../../../Shared/Services/deleteModal.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../Shared/Services/auth.service';
import { APPOINTMENT_PERMISSIONS } from '../../../Shared/CommonFunctions/role_based_access';

@Component({
  selector: 'app-index-appointment',
  templateUrl: './indexAppointment.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, InfiniteScrollDirective, RouterLink],
})
export class IndexAppointmentComponent implements OnInit {
  title!: string;
  appointments: AppointmentVM[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 10;
  hasMore = true;
  search = '';
  departmentId: DepartmentEnum | '' = '';
  status: AppointmentStatusEnum | '' = '';
  fromDate?: string;
  toDate?: string;

  appointmentStatusEnum = AppointmentStatusEnum;
  departmentEnum = DepartmentEnum;

  departmentOptions = [
    { label: 'Cardiology', value: DepartmentEnum.Cardiology },
    { label: 'Neurology', value: DepartmentEnum.Neurology },
    { label: 'Orthopedics', value: DepartmentEnum.Orthopedics },
    { label: 'Pediatrics', value: DepartmentEnum.Pediatrics },
    { label: 'General', value: DepartmentEnum.General },
  ];

  currentUserRole!: string;
  canView = false;
  canCreate = false;
  canEdit = false;
  canDelete = false;
  viewOwnOnly = false;
  canChangeStatus = false;

  constructor(
    private _appointmentService: AppointmentService,
    private _deleteModalService: DeleteModalService,
    private _authService: AuthService
  ) {}

  ngOnInit(): void {
    this.title = 'Appointment List';
    this.resolvePermissions();
    this.loadAppointments();
  }

  resolvePermissions() {
    const user = this._authService.getCurrentUser();
    if (!user) return;

    this.currentUserRole = user.role;

    this.canView = APPOINTMENT_PERMISSIONS.view.includes(user.role);
    this.canCreate = APPOINTMENT_PERMISSIONS.create.includes(user.role);
    this.canEdit = APPOINTMENT_PERMISSIONS.edit.includes(user.role);
    this.canDelete = APPOINTMENT_PERMISSIONS.delete.includes(user.role);
    this.viewOwnOnly = APPOINTMENT_PERMISSIONS.viewOwnOnly.includes(user.role);
    this.canChangeStatus = APPOINTMENT_PERMISSIONS.changeStatus.includes(user.role);
  }

  loadAppointments(): void {
    if (!this.canView) return;

    const params: any = {
      page: this.page,
      pageSize: this.pageSize,
    };

    if (this.search) params.search = this.search;
    if (this.departmentId !== '') params.departmentId = this.departmentId;
    if (this.status !== '') params.status = this.status;
    if (this.fromDate) params.fromDate = this.fromDate;
    if (this.toDate) params.toDate = this.toDate;

    if (this.viewOwnOnly) {
      this.loadMyAppointments(params);
      return;
    }

    this.loadAllAppointments(params);
  }

  loadMyAppointments(params: any): void {
    const user = this._authService.getCurrentUser();
    if (!user) return;

    if (user.role === 'Doctor') {
      this._appointmentService.getAppointmentsByDoctorId(user.userId, params).subscribe({
        next: (res: AppointmentPagedVMResponse) => {
          if (this.page === 1) {
            this.appointments = res.data;
          } else {
            this.appointments = [...this.appointments, ...res.data];
          }

          this.totalCount = res.totalCount;
          this.page = res.page;
          this.pageSize = res.pageSize;

          const loadedCount = this.appointments.length;
          const receivedCount = res.data?.length ?? 0;
          this.hasMore = loadedCount < this.totalCount && receivedCount === this.pageSize;
        },
        error: (err) => {
          console.error('Failed to load appointments', err);
        },
      });
      return;
    }

    if (user.role === 'Patient') {
      this._appointmentService.getAppointmentsByPatientId(user.userId, params).subscribe({
        next: (res: AppointmentPagedVMResponse) => {
          if (this.page === 1) {
            this.appointments = res.data;
          } else {
            this.appointments = [...this.appointments, ...res.data];
          }

          this.totalCount = res.totalCount;
          this.page = res.page;
          this.pageSize = res.pageSize;

          const loadedCount = this.appointments.length;
          const receivedCount = res.data?.length ?? 0;
          this.hasMore = loadedCount < this.totalCount && receivedCount === this.pageSize;
        },
        error: (err) => {
          console.error('Failed to load appointments', err);
        },
      });
      return;
    }

    console.warn('Unsupported role for own appointments:', user.role);
  }

  loadAllAppointments(params: any): void {
    this._appointmentService.getAllAppointments(params).subscribe({
      next: (res: AppointmentPagedVMResponse) => {
        if (this.page === 1) {
          this.appointments = res.data;
        } else {
          this.appointments = [...this.appointments, ...res.data];
        }

        this.totalCount = res.totalCount;
        this.page = res.page;
        this.pageSize = res.pageSize;

        const loadedCount = this.appointments.length;
        const receivedCount = res.data?.length ?? 0;
        this.hasMore = loadedCount < this.totalCount && receivedCount === this.pageSize;
      },
      error: (err) => {
        console.error('Failed to load appointments', err);
      },
    });
  }

  applyFilters(): void {
    this.page = 1;
    this.hasMore = true;
    this.appointments = [];
    this.loadAppointments();
  }

  resetFilters(): void {
    this.search = '';
    this.departmentId = '';
    this.status = '';
    this.fromDate = undefined;
    this.toDate = undefined;
    this.page = 1;
    this.hasMore = true;
    this.appointments = [];
    this.loadAppointments();
  }

  onScroll() {
    if (!this.hasMore) return;
    this.page++;
    this.loadAppointments();
  }

  deleteAppointment(appointment: AppointmentVM) {
    if (!this.canDelete) return;

    this._deleteModalService.open({
      title: 'Confirm Deletion of Appointment',
      message: `Are you sure you want to delete appointment for "${appointment.patientName}" with ${appointment.doctorName} for ${appointment.reason}?`,
      onConfirm: () => {
        this._appointmentService.deleteAppointment(appointment.appointmentId).subscribe({
          next: (res) => {
            alert(res.message);
            this.page = 1;
            this.hasMore = true;
            this.appointments = [];
            this.loadAppointments();
          },
          error: (err) => {
            console.error('Error deleting appointment:', err);
          },
        });
      },
    });
  }
}
