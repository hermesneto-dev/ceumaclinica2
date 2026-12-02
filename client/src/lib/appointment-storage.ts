import type { Appointment, Patient } from "./booking";

export const appointmentStorageKeys = {
  appointments: "ceuma-appointments",
  confirmed: "ceuma-confirmed",
} as const;

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPatient(value: unknown): value is Patient {
  if (!isRecord(value)) return false;
  return ["name", "cpf", "birth", "phone", "email", "address", "purpose"].every(
    (key) => typeof value[key] === "string",
  );
}

export function isStoredAppointment(value: unknown): value is Appointment {
  if (!isRecord(value) || !isPatient(value.patient)) return false;
  return ["specialtyId", "professional", "date", "time", "protocol"].every(
    (key) => typeof value[key] === "string" && value[key] !== "",
  );
}

function readJson(storage: StorageLike | null, key: string): unknown {
  if (!storage) return null;
  try {
    const value = storage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function readAppointments(storage = browserStorage()): Appointment[] {
  const value = readJson(storage, appointmentStorageKeys.appointments);
  return Array.isArray(value) ? value.filter(isStoredAppointment) : [];
}

export function readConfirmed(storage = browserStorage()): Appointment | null {
  const value = readJson(storage, appointmentStorageKeys.confirmed);
  return isStoredAppointment(value) ? value : null;
}

export function writeAppointments(
  appointments: Appointment[],
  storage = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(
      appointmentStorageKeys.appointments,
      JSON.stringify(appointments.filter(isStoredAppointment)),
    );
  } catch {
    // O fluxo continua funcionando mesmo se o navegador bloquear o armazenamento.
  }
}

export function writeConfirmed(
  appointment: Appointment | null,
  storage = browserStorage(),
): void {
  if (!storage) return;
  try {
    if (appointment && isStoredAppointment(appointment)) {
      storage.setItem(
        appointmentStorageKeys.confirmed,
        JSON.stringify(appointment),
      );
    } else {
      storage.removeItem(appointmentStorageKeys.confirmed);
    }
  } catch {
    // O fluxo continua funcionando mesmo se o navegador bloquear o armazenamento.
  }
}

export function clearAppointmentStorage(storage = browserStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(appointmentStorageKeys.appointments);
    storage.removeItem(appointmentStorageKeys.confirmed);
  } catch {
    // A limpeza é melhor-effort; o estado da sessão já é redefinido pela página.
  }
}
