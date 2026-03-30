import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import {
  ICurrentUser,
  ILoginRequest,
  ILoginResponse,
  IRegisterRequest,
  IRegisterResponse,
} from '../Interfaces/interface';
import { UserRole } from '../Enum/enum';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = 'https://localhost:7157/api/Account/';

  constructor(private http: HttpClient) {}

  login(credentials: ILoginRequest): Observable<ILoginResponse> {
    return this.http
      .post<ILoginResponse>(this.apiUrl + 'login', credentials)
      .pipe(catchError((error) => this.handleError(error)));
  }

  register(payload: IRegisterRequest): Observable<IRegisterResponse> {
    return this.http
      .post<IRegisterResponse>(this.apiUrl + 'register', payload)
      .pipe(catchError((error) => this.handleError(error)));
  }

  getCurrentUser(): ICurrentUser | null {
    const storedUser = localStorage.getItem('currentUser');
    return storedUser ? JSON.parse(storedUser) : null;
  }

  setCurrentUser(user: ICurrentUser): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  logout(): void {
    localStorage.removeItem('currentUser');
  }

  hasRole(role: UserRole | string): boolean {
    const user = this.getCurrentUser();
    return !!user && user.role === role;
  }

  hasAnyRole(roles: (UserRole | string)[]): boolean {
    const user = this.getCurrentUser();
    return !!user && roles.includes(user.role);
  }

  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  }

  getRole(): string | null {
    return this.getCurrentUser()?.role ?? null;
  }

  private handleError(error: any) {
    let message = 'An unknown error occurred';

    if (error?.error instanceof ErrorEvent) {
      message = `Client-side error: ${error.error.message}`;
    } else {
      if (typeof error.error === 'string') {
        message = error.error;
      } else if (error.error?.message) {
        message = error.error.message;
      } else {
        message = `Server returned code ${error.status}`;
      }
    }

    return throwError(() => new Error(message));
  }
}
