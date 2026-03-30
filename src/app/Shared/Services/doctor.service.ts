import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { IDoctor, IDoctorDtoResponse, IPendingDtoResponse } from '../Interfaces/interface';

@Injectable({
  providedIn: 'root',
})
export class DoctorService {
  doctorsList!: IDoctor[];
  private doctorApiUrl = 'https://localhost:7157/api/Admin/Doctors/';

  constructor(private http: HttpClient) {}

  getAllDoctors(
    search?: string,
    department?: string,
    pageNumber?: number
  ): Observable<IDoctorDtoResponse> {
    let queryParams: any = {};

    if (search) queryParams.search = search;
    if (department) queryParams.department = department;
    if (pageNumber !== undefined && pageNumber != null) queryParams.pageNumber = pageNumber;

    return this.http
      .get<IDoctorDtoResponse>(this.doctorApiUrl + 'GetAllDoctors', {
        params: queryParams,
      })
      .pipe(catchError((error) => this.handleError(error)));
  }

  getDoctorById(id: string): Observable<IDoctor> {
    return this.http
      .get<IDoctor>(this.doctorApiUrl + 'GetDoctorById/' + id)
      .pipe(catchError((error) => this.handleError(error)));
  }
  getDoctorByUserId(userId: string): Observable<IDoctor> {
    return this.http
      .get<IDoctor>(this.doctorApiUrl + 'GetDoctorByUserId/' + userId)
      .pipe(catchError((error) => this.handleError(error)));
  }

  createDoctor(doctorCreate: IDoctor): Observable<IDoctor> {
    // console.log('Creating doctor with data:', doctorCreate);
    return this.http
      .post<IDoctor>(this.doctorApiUrl + 'CreateDoctor', doctorCreate)
      .pipe(catchError((error) => this.handleError(error)));
  }

  updateDoctor(doctorId: string, updatedDoctor: IDoctor): Observable<IDoctor> {
    return this.http
      .put<IDoctor>(this.doctorApiUrl + 'UpdateDoctor/' + doctorId, updatedDoctor)
      .pipe(catchError((error) => this.handleError(error)));
  }

  deleteDoctor(doctorId: string): Observable<string> {
    const url = this.doctorApiUrl + 'DeleteDoctor/' + doctorId;
    return this.http
      .delete(url, { responseType: 'text' })
      .pipe(catchError((error) => this.handleError(error)));
  }

  getPendingDoctorsData(): Observable<IPendingDtoResponse> {
    return this.http
      .get<IPendingDtoResponse>(this.doctorApiUrl + 'GetPendingDoctorsData')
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
}
