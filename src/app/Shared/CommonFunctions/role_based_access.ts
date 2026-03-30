export const NAV_PERMISSIONS = {
  user: ['Admin'],
  doctor: ['Admin', 'Receptionist'],
  patient: ['Admin', 'Receptionist', 'Doctor'],
  appointment: ['Admin', 'Receptionist', 'Doctor', 'Patient'],
  bill: ['Admin', 'Receptionist', 'Patient'],
};

export const PATIENT_PERMISSIONS = {
  view: ['Admin', 'Receptionist', 'Doctor'],
  create: ['Admin', 'Receptionist'],
  edit: ['Admin', 'Receptionist'],
  delete: ['Admin'],
  viewOwnOnly: ['Doctor'],
};

export const DOCTOR_PERMISSIONS = {
  index: ['Admin', 'Receptionist'],
  view: ['Admin', 'Receptionist'],
  create: ['Admin'],
  edit: ['Admin'],
  delete: ['Admin'],
};

export const APPOINTMENT_PERMISSIONS = {
  view: ['Admin', 'Receptionist', 'Doctor', 'Patient'],
  create: ['Admin', 'Receptionist', 'Doctor', 'Patient'],
  edit: ['Admin', 'Receptionist', 'Doctor'],
  delete: ['Admin'],
  viewOwnOnly: ['Doctor', 'Patient'],
  changeStatus: ['Admin', 'Receptionist', 'Doctor'],
};
