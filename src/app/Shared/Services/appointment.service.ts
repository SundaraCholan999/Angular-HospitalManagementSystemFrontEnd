import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, throwError } from 'rxjs';
import {
  AppointmentPagedVMResponse,
  AppointmentVM,
  CreateAppointmentDTO,
  IAppointment,
  IAppointmentFilter,
  UpdateAppointmentDTO,
} from '../Interfaces/interface';

@Injectable({
  providedIn: 'root',
})
export class AppointmentService {
  private readonly apiUrl = 'https://localhost:7157/api/admin/Appointments/';

  constructor(private http: HttpClient) {}

  getAllAppointments(filter: IAppointmentFilter): Observable<AppointmentPagedVMResponse> {
    const params: any = {
      page: filter.page ?? 1,
      pageSize: filter.pageSize ?? 10,
    };

    if (filter.search) params.search = filter.search;
    if (filter.departmentId !== undefined) params.departmentId = filter.departmentId;
    if (filter.status !== undefined) params.status = filter.status;
    if (filter.fromDate) params.fromDate = filter.fromDate;
    if (filter.toDate) params.toDate = filter.toDate;

    return this.http
      .get<AppointmentPagedVMResponse>(this.apiUrl + 'GetAllAppointments', { params })
      .pipe(
        map((res) => ({
          data: res.data,
          totalCount: res.totalCount,
          page: res.page,
          pageSize: res.pageSize,
        })),
        catchError((error) => this.handleError(error))
      );
  }

  createAppointment(payload: CreateAppointmentDTO): Observable<{ message: string; id?: number }> {
    return this.http
      .post<{ message: string; id?: number }>(this.apiUrl + 'CreateAppointment', payload)
      .pipe(catchError((error) => this.handleError(error)));
  }

  getAppointmentById(id: number): Observable<IAppointment> {
    return this.http
      .get<IAppointment>(this.apiUrl + 'GetAppointmentById/' + id)
      .pipe(catchError((error) => this.handleError(error)));
  }

  getAppointmentDetailsById(id: number): Observable<AppointmentVM> {
    return this.http
      .get<AppointmentVM>(this.apiUrl + 'GetAppointmentDetailsById/' + id)
      .pipe(catchError((error) => this.handleError(error)));
  }

  updateAppointment(id: number, payload: UpdateAppointmentDTO): Observable<{ message: string }> {
    return this.http
      .put<{ message: string }>(this.apiUrl + 'UpdateAppointment/' + id, payload)
      .pipe(catchError((error) => this.handleError(error)));
  }

  deleteAppointment(id: number): Observable<{ message: string }> {
    return this.http
      .delete<{ message: string }>(this.apiUrl + 'DeleteAppointment/' + id)
      .pipe(catchError((error) => this.handleError(error)));
  }
  getAppointmentsByDoctorId(
    userId: string,
    filter: IAppointmentFilter
  ): Observable<AppointmentPagedVMResponse> {
    const params: any = {
      page: filter.page ?? 1,
      pageSize: filter.pageSize ?? 10,
    };

    if (filter.search) params.search = filter.search;
    if (filter.departmentId !== undefined) params.departmentId = filter.departmentId;
    if (filter.status !== undefined) params.status = filter.status;
    if (filter.fromDate) params.fromDate = filter.fromDate;
    if (filter.toDate) params.toDate = filter.toDate;

    return this.http
      .get<AppointmentPagedVMResponse>(this.apiUrl + 'GetAppointmentsByDoctorId/' + userId, {
        params,
      })
      .pipe(catchError((error) => this.handleError(error)));
  }
  getAppointmentsByPatientId(
    userId: string,
    filter: IAppointmentFilter
  ): Observable<AppointmentPagedVMResponse> {
    const params: any = {
      page: filter.page ?? 1,
      pageSize: filter.pageSize ?? 10,
    };

    if (filter.search) params.search = filter.search;
    if (filter.departmentId !== undefined) params.departmentId = filter.departmentId;
    if (filter.status !== undefined) params.status = filter.status;
    if (filter.fromDate) params.fromDate = filter.fromDate;
    if (filter.toDate) params.toDate = filter.toDate;

    return this.http
      .get<AppointmentPagedVMResponse>(this.apiUrl + 'GetAppointmentsByPatientId/' + userId, {
        params,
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

    console.error('AppointmentService Error:', message);
    return throwError(() => new Error(message));
  }
}
