import { AppointmentStatusEnum, DepartmentEnum, UserRole, UserRoleEnum } from '../Enum/enum';

export interface ISpecialtiesCard {
  title: string;
  description: string;
}

export interface IUser {
  userId: string;
  username: string;
  passwordHash: string;
  role: number;
  createdOn: string;
  isActive: boolean;
}

export interface IPaginatedList<T> {
  items: T[];
  pageIndex: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  totalCount: number;
}

export interface IUserDtoResponse {
  paginatedUserList: IUser[];
  totalUserCount: number;
}

export interface IUserModel {
  userName: string;
  password: string;
  role: string;
}

export interface DeleteModalPayload {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
}
export interface IPendingDtoResponse {
  pendingList: IUser[];
  pendingCount: number;
}

export interface IPatient {
  patientId: string;
  userId: string;
  patientName: string;
  dateOfBirth: string; // check format
  gender: string;
  address: string;
  phoneNumber: string;
  isInsured: boolean;
  email: string;
  isActive: boolean;
  createdOn: string;
}
export interface IPatientDtoResponse {
  paginatedPatientList: IPatient[];
  totalPatientCount: number;
}
export interface IDoctor {
  doctorId: string;
  userId: string;
  firstName: string;
  lastName: string;
  specialty: string;
  phoneNumber: string;
  email: string;
  createdOn: string;
  isActive: boolean;
}
export interface IDoctorDtoResponse {
  paginatedDoctorList: IDoctor[];
  totalDoctorCount: number;
}

export interface IAppointment {
  appointmentId: number;
  patientId: string;
  doctorId: string;
  departmentId: DepartmentEnum;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatusEnum;
  createdOn: string;
  isActive: boolean;
}

export interface CreateAppointmentDTO {
  patientId: number;
  doctorId: string;
  departmentId: DepartmentEnum;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatusEnum;
}

// export interface IAppointmentPagedResponse {
//   totalCount: number;
//   page: number;
//   pageSize: number;
//   data: IAppointment[];
// }
export interface AppointmentPagedVMResponse {
  data: AppointmentVM[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface IAppointmentFilter {
  search?: string;
  departmentId?: number;
  status?: number;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
}

export interface AppointmentVM {
  appointmentId: number;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  departmentId: DepartmentEnum;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatusEnum;
}
export interface UpdateAppointmentDTO {
  patientId: string;
  doctorId: string;
  departmentId: DepartmentEnum;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatusEnum;
}

export interface ILoginRequest {
  Username: string;
  Password: string;
}

export interface ILoginResponse {
  message: string;
  user: {
    userId: string;
    username: string;
    role: string;
  };
}

export interface ICurrentUser {
  userId: string;
  username: string;
  role: string;
}

export interface IRegisterRequest {
  Username: string;
  Password: string;
  ConfirmPassword: string;
  Role: UserRoleEnum;
}

export interface IRegisterResponse {
  message: string;
  userId: string;
}
