import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Shared/Services/user.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Form, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { mapRoleNumberToName } from '../../../Shared/CommonFunctions/MapUserRoles';
import { UserRole } from '../../../Shared/Enum/enum';

@Component({
  selector: 'app-editUser',
  templateUrl: './editUser.component.html',
  imports: [CommonModule, ReactiveFormsModule],
})
export class EditUserComponent implements OnInit {
  title!: string;
  createForm!: FormGroup;
  roles = Object.values(UserRole);
  userId!: string;

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _formBuilder: FormBuilder,
    private _userService: UserService,
    private _route: Router
  ) {
    this.createForm = this._formBuilder.group({
      userName: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(20),
          Validators.pattern(/^[a-zA-Z0-9._]+$/),
        ],
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(20),
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/),
        ],
      ],
      role: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.title = 'Edit User';
    this.userId = this._activatedRoute.snapshot.paramMap.get('id') || '';
    console.log('Editing User ID: ', this.userId);

    this._userService.getUserById(this.userId).subscribe({
      next: (res) => {
        // Convert the numeric role to string role name
        const roleName = mapRoleNumberToName(res.role);

        this.createForm.patchValue({
          userName: res.username,
          password: res.passwordHash,
          role: roleName, // Use the string role name instead of number
        });
      },
      error: (err) => {
        console.error(err);
        alert('Error fetching user details: ' + err.message);
      },
    });
    console.log('Form Initialized: ', this.createForm.value);
  }

  submit() {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const body = {
      userName: this.createForm.value.userName,
      password: this.createForm.value.password,
      role: this.createForm.value.role, // This is now already a string
    };

    console.log('Payload Sent:', body);

    this._userService.UpdateUser(this.userId, body).subscribe({
      next: () => {
        alert('User Updated Successfully');
        this._route.navigate(['/users']);
      },
      error: (err) => {
        console.error(err);
        alert('Error updating user: ' + err.message);
      },
    });
  }

  goBack() {
    this._route.navigate(['/users']);
  }
}
