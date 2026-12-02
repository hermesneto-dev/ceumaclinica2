import type { Appointment } from "./booking";

export type AppointmentStatus = "scheduled" | "cancelled" | "completed";

/**
 * Formato da fronteira de dados. A interface ainda não chama o Supabase;
 * este tipo evita que a futura integração espalhe nomes de colunas pela UI.
 */
export type SupabaseAppointmentInsert = {
  protocol: string;
  service_id: string | null;
  specialty_id: string;
  professional: string;
  appointment_date: string;
  appointment_time: string;
  patient_name: string;
  patient_cpf: string | null;
  patient_birth: string | null;
  patient_phone: string;
  patient_email: string | null;
  patient_address: string | null;
  purpose: string | null;
  status: AppointmentStatus;
};

export type SupabaseAppointmentRow = SupabaseAppointmentInsert & {
  id: string;
  created_at: string;
  updated_at: string;
};

export function toSupabaseAppointment(
  appointment: Appointment,
): SupabaseAppointmentInsert {
  return {
    protocol: appointment.protocol,
    service_id: appointment.serviceId ?? null,
    specialty_id: appointment.specialtyId,
    professional: appointment.professional,
    appointment_date: appointment.date,
    appointment_time: appointment.time,
    patient_name: appointment.patient.name,
    patient_cpf: appointment.patient.cpf || null,
    patient_birth: appointment.patient.birth || null,
    patient_phone: appointment.patient.phone,
    patient_email: appointment.patient.email || null,
    patient_address: appointment.patient.address || null,
    purpose: appointment.patient.purpose || null,
    status: "scheduled",
  };
}

export function fromSupabaseAppointment(
  row: SupabaseAppointmentRow,
): Appointment {
  return {
    serviceId: row.service_id ?? undefined,
    specialtyId: row.specialty_id,
    professional: row.professional,
    date: row.appointment_date,
    time: row.appointment_time.slice(0, 5),
    protocol: row.protocol,
    patient: {
      name: row.patient_name,
      cpf: row.patient_cpf ?? "",
      birth: row.patient_birth ?? "",
      phone: row.patient_phone,
      email: row.patient_email ?? "",
      address: row.patient_address ?? "",
      purpose: row.purpose ?? "",
    },
  };
}
