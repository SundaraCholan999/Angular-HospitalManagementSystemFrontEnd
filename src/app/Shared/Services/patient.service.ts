import { Injectable } from '@angular/core';
import { IPatient, IPatientDtoResponse, IPendingDtoResponse } from '../Interfaces/interface';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PatientService {
  patientsList!: IPatient[];
  private patientApiUrl = 'https://localhost:7157/api/Admin/Patient/';
  constructor(private http: HttpClient) {}

  getAllPatients(
    search?: string,
    gender?: string,
    pageNumber?: number
  ): Observable<IPatientDtoResponse> {
    let queryParams: any = {};
    if (search) queryParams.search = search;
    if (gender) queryParams.gender = gender;
    if (pageNumber !== undefined && pageNumber != null) queryParams.pageNumber = pageNumber;
    return this.http
      .get<IPatientDtoResponse>(this.patientApiUrl + 'GetAllPatients', { params: queryParams })
      .pipe(catchError((error) => this.handleError(error)));
  }
  updatePatient(patientId: string, UpdatedPatient: IPatient): Observable<IPatient> {
    return this.http
      .put<IPatient>(this.patientApiUrl + 'UpdatePatient/' + patientId, UpdatedPatient)
      .pipe(catchError((error) => this.handleError(error)));
  }
  createPatient(patientCreate: IPatient): Observable<IPatient> {
    // console.log('Creating patient with data:', patientCreate);
    return this.http
      .post<IPatient>(this.patientApiUrl + 'CreatePatient', patientCreate)
      .pipe(catchError((error) => this.handleError(error)));
  }

  getPatientById(patientId: string): Observable<IPatient> {
    return this.http
      .get<IPatient>(this.patientApiUrl + 'GetPatientById/' + patientId)
      .pipe(catchError((error) => this.handleError(error)));
  }
  getPatientByUserId(userId: string): Observable<IPatient> {
    return this.http
      .get<IPatient>(this.patientApiUrl + 'GetPatientByUserId/' + userId)
      .pipe(catchError((error) => this.handleError(error)));
  }

  deletePatient(patientId: string): Observable<string> {
    var url = this.patientApiUrl + 'DeletePatientById/' + patientId;
    return this.http
      .delete(this.patientApiUrl + 'DeletePatientById/' + patientId, { responseType: 'text' })
      .pipe(catchError((error) => this.handleError(error)));
  }

  getPendingPatientsData(): Observable<IPendingDtoResponse> {
    return this.http
      .get<IPendingDtoResponse>(this.patientApiUrl + 'GetPendingPatientsData')
      .pipe(catchError((error) => this.handleError(error)));
  }
  getPatientsByDoctorId(
    userId: string,
    search?: string,
    gender?: string,
    pageNumber?: number
  ): Observable<IPatientDtoResponse> {
    console.log('Fetching patients for doctor ID:', userId);
    let queryParams: any = {};
    if (search) queryParams.search = search;
    if (gender) queryParams.gender = gender;
    if (pageNumber !== undefined && pageNumber != null) queryParams.pageNumber = pageNumber;
    return this.http
      .get<IPatientDtoResponse>(this.patientApiUrl + 'GetPatientsByDoctorId/' + userId, {
        params: queryParams,
      })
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
