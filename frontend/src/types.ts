export type Role = 'ADMIN' | 'DOCTOR' | 'PATIENT';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  doctorId?: string;
  patientId?: string;
  doctor?: { id: string; specialty: string };
  patient?: { id: string; name: string };
}

export interface Patient {
  id: string;
  name: string;
  age?: number;
  gender?: string;
  phone?: string;
  medicalHistory?: string;
  allergies?: string;
  currentMedications?: string;
  emergencyContact?: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  specialty: string;
  user: { id: string; name: string; email: string };
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientId: string;
  dateTime: string;
  status: AppointmentStatus;
  reason?: string;
  doctor?: Doctor;
  patient?: Patient & { user?: { name: string } };
}

export interface AiSummary {
  id: string;
  summary: string;
  symptoms: string[];
  doctorObservations: string[];
  followUpQuestions: string[];
  patientFriendlyExplanation: string;
  disclaimer: string;
  provider: string;
  model: string;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  doctorId: string;
  rawNote: string;
  structuredSummary?: string;
  createdAt: string;
  patient?: Patient;
  aiSummary?: AiSummary;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  medicine: string;
  dosage: string;
  instructions: string;
  patientExplanation?: string;
  explanationDetails?: {
    simple_explanation: string;
    how_to_take: string[];
    precautions: string[];
    when_to_contact_doctor: string[];
    disclaimer: string;
  };
  disclaimer?: string;
  createdAt: string;
  patient?: Patient;
}

