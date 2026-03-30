import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { IUser, IUserDtoResponse, IUserModel } from '../Interfaces/interface';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  usersList!: IUser[];
  private userApiUrl = 'https://localhost:7157/api/Admin/Users/';
  constructor(private http: HttpClient) {}

  getAllUsers(search?: string, role?: number, pageNumber?: number): Observable<IUserDtoResponse> {
    let queryParams: any = {};
    if (search) queryParams.search = search;
    if (role !== undefined && role != null) queryParams.role = role;
    if (pageNumber !== undefined && pageNumber != null) queryParams.pageNumber = pageNumber;
    return this.http
      .get<IUserDtoResponse>(this.userApiUrl + 'GetAllUsers', { params: queryParams })
      .pipe(catchError((error) => this.handleError(error)));
  }

  UpdateUser(userId: string, UpdatedUser: IUserModel): Observable<IUserModel> {
    return this.http
      .put<IUserModel>(this.userApiUrl + 'UpdateUser/' + userId, UpdatedUser)
      .pipe(catchError((error) => this.handleError(error)));
  }

  createUser(userCreate: IUserModel): Observable<IUser> {
    return this.http
      .post<IUser>(this.userApiUrl + 'CreateUser', userCreate)
      .pipe(catchError((error) => this.handleError(error)));
  }

  getUserById(userId: string): Observable<IUser> {
    return this.http
      .get<IUser>(this.userApiUrl + 'GetUserById/' + userId)
      .pipe(catchError((error) => this.handleError(error)));
  }

  deleteUser(userId: string): Observable<string> {
    return this.http
      .delete(this.userApiUrl + 'DeleteUserById/' + userId, { responseType: 'text' })
      .pipe(catchError((error) => this.handleError(error)));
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

    console.error('Error handled:', message);
    return throwError(() => new Error(message));
  }

  // private handleError(error: any) {
  //   let message = 'An unknown error occurred';
  //   if (error?.error instanceof ErrorEvent) {
  //     message = `Client-side error ${error.error.message}`;
  //   } else if (error) {
  //     message = `Server returned code ${error.status}: ${error.message || error.statusText}`;
  //   }
  //   console.error(message, error);
  //   return throwError(() => new Error(message));
  // }
}
