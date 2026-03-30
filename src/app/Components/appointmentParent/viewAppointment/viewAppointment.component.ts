import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AppointmentService } from '../../../Shared/Services/appointment.service';
import { AppointmentVM, IAppointment } from '../../../Shared/Interfaces/interface';
import { AppointmentStatusEnum, DepartmentEnum } from '../../../Shared/Enum/enum';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../Shared/Services/auth.service';
import { APPOINTMENT_PERMISSIONS } from '../../../Shared/CommonFunctions/role_based_access';

@Component({
  selector: 'app-viewAppointment',
  templateUrl: './viewAppointment.component.html',
  standalone: true,
  imports: [CommonModule, RouterLink],
})
export class ViewAppointmentComponent implements OnInit {
  appointment: AppointmentVM | null = null;
  error: string | null = null;
  appointmentStatusEnum = AppointmentStatusEnum;
  departmentEnum = DepartmentEnum;

  canEdit = false;

  constructor(
    private _appointmentService: AppointmentService,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService
  ) {}

  ngOnInit(): void {
    this._activatedRoute.params.subscribe((params) => {
      const appointmentId = params['id'];
      if (appointmentId) {
        this.loadAppointment(appointmentId);
      } else {
        alert('No appointment ID provided in route.');
        this.goBack();
      }
    });

    this.resolvePermissions();
  }

  resolvePermissions() {
    const user = this._authService.getCurrentUser();
    if (!user) return;
    const currentUserRole = user.role;

    this.canEdit = APPOINTMENT_PERMISSIONS.edit.includes(user.role);
  }

  loadAppointment(id: number): void {
    this.error = null;

    this._appointmentService.getAppointmentDetailsById(id).subscribe({
      next: (res: AppointmentVM) => {
        this.appointment = res;
      },
      error: (err) => {
        console.error('Error loading appointment:', err);
        this.error = err.message || 'Failed to load appointment details';
      },
    });
  }

  goBack(): void {
    window.history.back();
  }
}
