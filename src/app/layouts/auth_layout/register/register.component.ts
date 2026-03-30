import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../Shared/Services/auth.service';
import { IRegisterRequest } from '../../../Shared/Interfaces/interface';
import { UserRole, UserRoleEnum } from '../../../Shared/Enum/enum';
import { enumToDropdown, mapRoleNumberToName } from '../../../Shared/CommonFunctions/MapUserRoles';
import './register.component.css';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  errorMessage: string | null = null;
  isSubmitting = false;
  userRoleEnum = UserRoleEnum;
  roleOptions = enumToDropdown(UserRoleEnum);

  constructor(
    private _formBuilder: FormBuilder,
    private _authService: AuthService,
    private _router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.registerForm = this._formBuilder.group(
      {
        username: [
          '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.maxLength(50),
            Validators.pattern(/^[a-zA-Z0-9._]+$/),
          ],
        ],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/),
          ],
        ],
        confirmPassword: ['', [Validators.required]],
        role: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  private passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    return password && confirmPassword && password !== confirmPassword
      ? { passwordMismatch: true }
      : null;
  }

  get username() {
    return this.registerForm.get('username');
  }

  get password() {
    return this.registerForm.get('password');
  }

  get confirmPassword() {
    return this.registerForm.get('confirmPassword');
  }

  get role() {
    return this.registerForm.get('role');
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.registerForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    const selectedRole: number = this.registerForm.value.role as number;
    const payload: IRegisterRequest = {
      Username: this.registerForm.value.username,
      Password: this.registerForm.value.password,
      ConfirmPassword: this.registerForm.value.confirmPassword,
      Role: selectedRole as UserRoleEnum,
    };
    this._authService.register(payload).subscribe({
      next: (response) => {
        this._authService.setCurrentUser({
          userId: response.userId,
          username: this.registerForm.value.username,
          role: mapRoleNumberToName(selectedRole) as UserRole,
        });
        if (selectedRole === UserRoleEnum.Patient) {
          this._router.navigate(['/enter_details/patient']);
        } else if (selectedRole === UserRoleEnum.Doctor) {
          this._router.navigate(['/enter_details/doctor']);
        } else {
          this._router.navigate(['/home']);
        }
        this.isSubmitting = false;
      },
      error: (err) => {
        this.errorMessage = err.message || 'Registration failed. Please try again.';
        this.isSubmitting = false;
      },
    });
  }
}
