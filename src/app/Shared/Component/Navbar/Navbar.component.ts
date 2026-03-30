import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../Services/auth.service';
import { ICurrentUser } from '../../Interfaces/interface';
import { NAV_PERMISSIONS } from '../../CommonFunctions/role_based_access';
import { CommonModule } from '@angular/common';
import { DeleteModalService } from '../../Services/deleteModal.service';

@Component({
  selector: 'app-Navbar',
  templateUrl: './Navbar.component.html',
  styleUrls: ['./Navbar.component.css'],
  standalone: true,
  imports: [CommonModule, RouterLink],
})
export class NavbarComponent implements OnInit {
  currentUser: ICurrentUser | null = null;

  constructor(
    private _authService: AuthService,
    private _deleteModalService: DeleteModalService,
    private _router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this._authService.getCurrentUser();
  }

  isAuthenticated(): boolean {
    return this._authService.isAuthenticated();
  }

  canAccess(key: keyof typeof NAV_PERMISSIONS): boolean {
    const user = this._authService.getCurrentUser();
    if (!user) return false;

    return NAV_PERMISSIONS[key].includes(user.role);
  }

  logout() {
    this._deleteModalService.open({
      title: 'Confirm Logout',
      message: 'Are you sure you want to logout?',
      confirmText: 'Logout',
      onConfirm: () => {
        this._authService.logout();
        this.currentUser = null;
        this._router.navigate(['/home']);
      },
    });
  }
}
