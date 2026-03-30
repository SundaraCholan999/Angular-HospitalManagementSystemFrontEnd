import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, NgIf, DatePipe } from '@angular/common';
import { DoctorService } from '../../../Shared/Services/doctor.service';
import { IDoctor } from '../../../Shared/Interfaces/interface';
import { AuthService } from '../../../Shared/Services/auth.service';
import { DOCTOR_PERMISSIONS } from '../../../Shared/CommonFunctions/role_based_access';

@Component({
  selector: 'app-viewDoctor',
  templateUrl: './viewDoctor.component.html',
  standalone: true,
  imports: [CommonModule, NgIf, RouterLink],
  providers: [DatePipe],
})
export class ViewDoctorComponent implements OnInit {
  doctor: IDoctor | null = null;
  error: string | null = null;

  canEdit = false;

  constructor(
    private _doctorService: DoctorService,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService
  ) {}

  ngOnInit(): void {
    this._activatedRoute.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.loadDoctor(id);
      } else {
        alert('No doctor ID provided in route.');
        this.goBack();
      }
    });
    this.resolvePermissions();
  }

  resolvePermissions() {
    const user = this._authService.getCurrentUser();
    if (!user) return;
    const currentUserRole = user.role;

    this.canEdit = DOCTOR_PERMISSIONS.edit.includes(user.role);
  }

  loadDoctor(id: string): void {
    this.error = null;
    this._doctorService.getDoctorById(id).subscribe({
      next: (res: IDoctor) => {
        this.doctor = res;
      },
      error: (err) => {
        console.error('Error loading doctor:', err);
        this.error = err.message || 'Failed to load doctor details';
      },
    });
  }

  goBack(): void {
    window.history.back();
  }
}
