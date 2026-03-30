import { Routes } from '@angular/router';
import { HomePageComponent } from './Components/HomeParent/HomePage/HomePage.component';
import { AboutusComponent } from './Components/HomeParent/aboutus/aboutus.component';
import { HomeParentComponent } from './Components/HomeParent/HomeParent.component';
import { UsersParentComponent } from './Components/usersParent/usersParent.component';
import { UserIndexComponent } from './Components/usersParent/userIndex/userIndex.component';
import { EditUserComponent } from './Components/usersParent/editUser/editUser.component';
import { CreateUserComponent } from './Components/usersParent/createUser/createUser.component';
import { PatientParentComponent } from './Components/patientParent/patientParent.component';
import { PatientIndexComponent } from './Components/patientParent/patientIndex/patientIndex.component';
import { EditPatientComponent } from './Components/patientParent/editPatient/editPatient.component';
import { CreatePatientComponent } from './Components/patientParent/createPatient/createPatient.component';
import { ViewPatientComponent } from './Components/patientParent/viewPatient/viewPatient.component';
import { DoctorParentComponent } from './Components/DoctorParent/DoctorParent.component';
import { DoctorIndexComponent } from './Components/DoctorParent/doctorIndex/doctorIndex.component';
import { EditDoctorComponent } from './Components/DoctorParent/editDoctor/editDoctor.component';
import { CreateDoctorComponent } from './Components/DoctorParent/createDoctor/createDoctor.component';
import { ViewDoctorComponent } from './Components/DoctorParent/viewDoctor/viewDoctor.component';
import { IndexAppointmentComponent } from './Components/appointmentParent/indexAppointment/indexAppointment.component';
import { EditAppointmentComponent } from './Components/appointmentParent/editAppointment/editAppointment.component';
import { CreateAppointmentComponent } from './Components/appointmentParent/createAppointment/createAppointment.component';
import { BillsParentComponent } from './Components/BillsParent/BillsParent.component';
import { ViewAppointmentComponent } from './Components/appointmentParent/viewAppointment/viewAppointment.component';
import { MainLayoutComponent } from './layouts/main_layout/main_layout.component';
import { Auth_layoutComponent } from './layouts/auth_layout/auth_layout.component';
import { LoginComponent } from './layouts/auth_layout/login/login.component';
import { RegisterComponent } from './layouts/auth_layout/register/register.component';
import { Forgot_passwordComponent } from './layouts/auth_layout/forgot_password/forgot_password.component';
import { EnterDetailsComponent } from './Components/EnterDetails/EnterDetails.component';
import { EnterPatientDetailsComponent } from './Components/EnterDetails/enter_patient_deatils/enter_patient_deatils.component';
import { EnterDoctorDetailsComponent } from './Components/EnterDetails/enter_doctor_details/enter_doctor_details.component';

export const routes: Routes = [
  /* ================= AUTH LAYOUT ================= */
  {
    path: 'auth',
    component: Auth_layoutComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'forgot-password', component: Forgot_passwordComponent },
    ],
  },

  /* ================= MAIN LAYOUT ================= */
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'home',
        component: HomeParentComponent,
        children: [
          { path: '', component: HomePageComponent },
          { path: 'aboutUs', component: AboutusComponent },
        ],
      },

      {
        path: 'users',
        component: UsersParentComponent,
        children: [
          { path: '', redirectTo: 'index', pathMatch: 'full' },
          { path: 'index', component: UserIndexComponent },
          { path: 'edit/:id', component: EditUserComponent },
          { path: 'create', component: CreateUserComponent },
        ],
      },

      {
        path: 'patients',
        component: PatientParentComponent,
        children: [
          { path: '', redirectTo: 'index', pathMatch: 'full' },
          { path: 'index', component: PatientIndexComponent },
          { path: 'edit/:id', component: EditPatientComponent },
          { path: 'view/:id', component: ViewPatientComponent },
          { path: 'create', component: CreatePatientComponent },
        ],
      },

      {
        path: 'doctors',
        component: DoctorParentComponent,
        children: [
          { path: '', redirectTo: 'index', pathMatch: 'full' },
          { path: 'index', component: DoctorIndexComponent },
          { path: 'edit/:id', component: EditDoctorComponent },
          { path: 'view/:id', component: ViewDoctorComponent },
          { path: 'create', component: CreateDoctorComponent },
        ],
      },

      {
        path: 'appointments',
        component: DoctorParentComponent,
        children: [
          { path: '', redirectTo: 'index', pathMatch: 'full' },
          { path: 'index', component: IndexAppointmentComponent },
          { path: 'edit/:id', component: EditAppointmentComponent },
          { path: 'view/:id', component: ViewAppointmentComponent },
          { path: 'create', component: CreateAppointmentComponent },
        ],
      },

      { path: 'bills', component: BillsParentComponent },

      {
        path: 'enter_details',
        component: EnterDetailsComponent,
        children: [
          { path: 'patient', component: EnterPatientDetailsComponent },
          { path: 'doctor', component: EnterDoctorDetailsComponent },
        ],
      },

      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },

  /* ================= FALLBACK ================= */
  { path: '**', redirectTo: 'home' },
];
