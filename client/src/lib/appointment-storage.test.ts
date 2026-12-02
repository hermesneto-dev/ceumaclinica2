import { describe, expect, it } from "vitest";
import { createDraft, createProtocol } from "./booking";
import {
  clearAppointmentStorage,
  readAppointments,
  readConfirmed,
  writeAppointments,
  writeConfirmed,
  type StorageLike,
} from "./appointment-storage";
import {
  fromSupabaseAppointment,
  toSupabaseAppointment,
} from "./supabase-contract";

function memoryStorage(): StorageLike & { values: Map<string, string> } {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

describe("persistência de agendamentos", () => {
  it("salva e lê registros válidos sem depender do objeto window", () => {
    const storage = memoryStorage();
    const appointment = {
      ...createDraft(),
      protocol: createProtocol("2026-12-01", 1),
    };

    writeAppointments([appointment], storage);
    writeConfirmed(appointment, storage);

    expect(readAppointments(storage)).toEqual([appointment]);
    expect(readConfirmed(storage)).toEqual(appointment);
  });

  it("ignora JSON corrompido e registros que não têm formato de agendamento", () => {
    const storage = memoryStorage();
    storage.setItem("ceuma-appointments", JSON.stringify([{ protocol: "x" }]));
    storage.setItem("ceuma-confirmed", "não é JSON");

    expect(readAppointments(storage)).toEqual([]);
    expect(readConfirmed(storage)).toBeNull();
  });

  it("limpa apenas os registros de agendamento", () => {
    const storage = memoryStorage();
    storage.setItem("ceuma-appointments", "[]");
    storage.setItem("ceuma-confirmed", "null");
    storage.setItem("outra-preferencia", "preservar");

    clearAppointmentStorage(storage);

    expect(storage.getItem("ceuma-appointments")).toBeNull();
    expect(storage.getItem("ceuma-confirmed")).toBeNull();
    expect(storage.getItem("outra-preferencia")).toBe("preservar");
  });
});

describe("contrato de dados do Supabase", () => {
  it("converte o domínio da interface para colunas sem valores undefined", () => {
    const appointment = {
      ...createDraft(),
      protocol: createProtocol("2026-12-01", 2),
      patient: {
        ...createDraft().patient,
        cpf: "",
        birth: "",
        email: "",
        address: "",
        purpose: "",
      },
    };

    expect(toSupabaseAppointment(appointment)).toMatchObject({
      protocol: appointment.protocol,
      specialty_id: appointment.specialtyId,
      patient_name: appointment.patient.name,
      patient_cpf: null,
      patient_birth: null,
      status: "scheduled",
    });
  });

  it("reconstrói um agendamento com horário de banco no formato HH:mm:ss", () => {
    const appointment = {
      ...createDraft(),
      protocol: createProtocol("2026-12-01", 3),
    };
    const row = {
      id: "appointment-id",
      created_at: "2026-11-26T12:00:00Z",
      updated_at: "2026-11-26T12:00:00Z",
      ...toSupabaseAppointment(appointment),
      appointment_time: `${appointment.time}:00`,
    };

    expect(fromSupabaseAppointment(row)).toEqual(appointment);
  });
});
