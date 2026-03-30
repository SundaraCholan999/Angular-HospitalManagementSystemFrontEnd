import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { UserService } from '../../../Shared/Services/user.service';
import { Route, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IUserModel } from '../../../Shared/Interfaces/interface';
import { UserRole } from '../../../Shared/Enum/enum';

@Component({
  selector: 'app-createUser',
  templateUrl: './createUser.component.html',
  imports: [ReactiveFormsModule, CommonModule],
  standalone: true,
})
export class CreateUserComponent implements OnInit {
  tittle!: string;
  createForm!: FormGroup;
  roles = Object.values(UserRole);

  constructor(
    private _formBuilder: FormBuilder,
    private _userService: UserService,
    private router: Router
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

  submit() {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const model: IUserModel = this.createForm.value;

    this._userService.createUser(model).subscribe({
      next: () => {
        alert('User Created Successfully');
        this.router.navigate(['/users']);
      },
      error: (err) => {
        console.error(err);
        alert('Error creating user: ' + err.message);
      },
    });
  }

  ngOnInit() {
    this.createForm;
    this.tittle = 'Create New User';
  }

  goBack() {
    this.router.navigate(['/users']);
  }
}
