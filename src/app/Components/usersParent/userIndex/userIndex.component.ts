import { Component, ElementRef, OnInit } from '@angular/core';
import { UserService } from '../../../Shared/Services/user.service';
import { CommonModule } from '@angular/common';
import { mapRoleNumberToName } from '../../../Shared/CommonFunctions/MapUserRoles';
import { FormsModule, NgModel } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IUser, IUserDtoResponse } from '../../../Shared/Interfaces/interface';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { UserRole } from '../../../Shared/Enum/enum';
import { DeleteModalComponent } from '../../../Shared/Component/deleteModal/deleteModal.component';
import { DeleteModalService } from '../../../Shared/Services/deleteModal.service';

@Component({
  selector: 'app-userIndex',
  templateUrl: './userIndex.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, InfiniteScrollDirective, RouterLink],
})
export class UserIndexComponent implements OnInit {
  title!: string;
  usersList!: IUser[];
  showModal: boolean = false;

  searchText: string = '';
  selectedRole: any = '';
  currentPageNumber: number = 1;
  totalUsersCount?: number;
  constructor(
    private _userService: UserService,
    private _elementRef: ElementRef,
    private _deleteModalService: DeleteModalService
  ) {}

  ngOnInit() {
    this.title = 'User List';
    this.loadUsers();
  }

  loadUsers() {
    this._userService
      .getAllUsers(this.searchText, this.selectedRole, this.currentPageNumber)
      .subscribe({
        next: (obj: IUserDtoResponse) => {
          this.usersList = obj.paginatedUserList;
          this.totalUsersCount = obj.totalUserCount;
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  userRoles = Object.values(UserRole);
  public getRoleName(role?: number | null): string {
    return mapRoleNumberToName(role);
  }

  applyFilters() {
    this.currentPageNumber = 1;
    this.loadUsers();
  }
  onScroll() {
    this.currentPageNumber++;
    this.loadUsers();
  }

  deleteUser(user: IUser) {
    this._deleteModalService.open({
      title: 'Confirm Deletion of User',
      message: `Are you sure you want to delete user "${user.username}"?`,
      onConfirm: () => {
        this._userService.deleteUser(user.userId).subscribe({
          next: (res) => {
            alert(res); // later call  global notification
            this.loadUsers();
          },
          error: (err) => {
            console.error('Error deleting user:', err);
          },
        });
      },
    });
  }
}
