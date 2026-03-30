import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../Shared/Services/auth.service';
import './login.component.css';
import { ILoginRequest } from '../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  errorMessage: string | null = null;
  isSubmitting = false;

  constructor(
    private _formBuilder: FormBuilder,
    private _authService: AuthService,
    private _router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.loginForm = this._formBuilder.group({
      username: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(50),
          Validators.pattern(/^[a-zA-Z0-9._]+$/),
        ],
      ],
      password: ['', [Validators.required]],
    });
  }

  get username() {
    return this.loginForm.get('username');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.loginForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    const credentials: ILoginRequest = {
      Username: this.loginForm.value.username,
      Password: this.loginForm.value.password,
    };

    this._authService.login(credentials).subscribe({
      next: (response) => {
        this._authService.setCurrentUser(response.user); // Uncomment and implement this method as needed
        this._router.navigate(['/home']);
        this.isSubmitting = false;
      },
      error: (err) => {
        this.errorMessage = err.message || 'An unexpected error occurred. Please try again.';
        this.isSubmitting = false;
      },
    });
  }
}
