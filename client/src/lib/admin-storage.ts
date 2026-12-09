export type AdminDoctor = {
  id: string;
  name: string;
  specialty: string;
  license: string;
  availability: string;
};

export type AdminService = {
  id: string;
  name: string;
  category: "consulta" | "exame" | "procedimento";
  specialty: string;
  description: string;
};

const doctorsKey = "ceuma-admin-doctors";
const servicesKey = "ceuma-admin-services";

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(key) ?? "null");
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readAdminDoctors(): AdminDoctor[] {
  return readList<AdminDoctor>(doctorsKey);
}

export function writeAdminDoctors(doctors: AdminDoctor[]): void {
  writeList(doctorsKey, doctors);
}

export function readAdminServices(): AdminService[] {
  return readList<AdminService>(servicesKey);
}

export function writeAdminServices(services: AdminService[]): void {
  writeList(servicesKey, services);
}
