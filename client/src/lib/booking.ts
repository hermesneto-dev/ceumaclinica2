import type { CareIconName } from "../components/CareIcon";
import { catalogSpecialties, serviceById } from "./catalog";

export type Specialty = {
  id: string;
  name: string;
  eyebrow: string;
  description: string;
  detail: string;
  icon: CareIconName;
  tone: string;
  professional: string;
  days: string;
  times: string[];
};

export type Patient = {
  name: string;
  cpf: string;
  birth: string;
  phone: string;
  email: string;
  address: string;
  purpose: string;
};

export type Booking = {
  specialtyId: string;
  professional: string;
  date: string;
  time: string;
  patient: Patient;
  serviceId?: string;
};

export const specialties: Specialty[] = [
  {
    id: "clinica-medica",
    name: "Clínica médica",
    eyebrow: "Cuidado integral",
    description:
      "Acompanhamento geral para cuidar da sua saúde de forma contínua.",
    detail:
      "Uma primeira escuta para entender suas necessidades e orientar os próximos passos do cuidado.",
    icon: "heart",
    tone: "teal",
    professional: "Dra. Camila Nunes",
    days: "Terças e quintas",
    times: ["08:00", "09:30", "11:00", "14:30", "16:00"],
  },
  {
    id: "cardiologia",
    name: "Cardiologia",
    eyebrow: "Prevenção e cuidado",
    description: "Orientação especializada para a saúde do coração.",
    detail:
      "Consultas para acompanhamento cardiovascular e avaliação individualizada.",
    icon: "care",
    tone: "blue",
    professional: "Dr. Rafael Martins",
    days: "Segundas e quartas",
    times: ["08:30", "10:00", "13:30", "15:00"],
  },
  {
    id: "ginecologia",
    name: "Ginecologia",
    eyebrow: "Cuidado feminino",
    description: "Atenção integral à saúde da mulher em todas as fases.",
    detail: "Um espaço de escuta, prevenção e acompanhamento com acolhimento.",
    icon: "specialties",
    tone: "coral",
    professional: "Dra. Marina Alves",
    days: "Quartas e sextas",
    times: ["09:00", "10:30", "14:00", "15:30"],
  },
  {
    id: "pediatria",
    name: "Pediatria",
    eyebrow: "Crescer com saúde",
    description: "Acompanhamento para crianças e adolescentes.",
    detail:
      "Atendimento pensado para acolher a criança e orientar toda a família.",
    icon: "child",
    tone: "yellow",
    professional: "Dra. Luísa Rocha",
    days: "Segundas e sextas",
    times: ["08:00", "09:00", "10:00", "14:00"],
  },
  {
    id: "dermatologia",
    name: "Dermatologia",
    eyebrow: "Pele em foco",
    description: "Avaliação e orientação para a saúde da pele.",
    detail:
      "Consulta para entender queixas e construir uma rotina de cuidado adequada.",
    icon: "skin",
    tone: "lavender",
    professional: "Dr. Pedro Siqueira",
    days: "Terças e sextas",
    times: ["08:30", "10:00", "13:30", "16:30"],
  },
];

const catalogSpecialtyPresentation: Record<string, Pick<Specialty, "icon" | "tone" | "eyebrow">> = {
  biomedicina: { icon: "services", tone: "teal", eyebrow: "Exames e procedimentos" },
  estetica: { icon: "skin", tone: "lavender", eyebrow: "Cuidados estéticos" },
  fisioterapia: { icon: "care", tone: "blue", eyebrow: "Movimento e reabilitação" },
  fonoaudiologia: { icon: "message", tone: "coral", eyebrow: "Comunicação e audição" },
  odontologia: { icon: "care", tone: "yellow", eyebrow: "Saúde bucal" },
  psicologia: { icon: "help", tone: "blue", eyebrow: "Saúde emocional" },
};

/** Especialidades disponíveis especificamente no fluxo de seleção do agendamento. */
export const bookingSpecialties: Specialty[] = catalogSpecialties
  .filter((item) => item.source === "imagem")
  .map((item) => {
      const presentation = catalogSpecialtyPresentation[item.id] ?? {
        icon: "services" as const,
        tone: "teal",
        eyebrow: "Serviços da clínica",
      };
      return {
        id: item.id,
        name: item.name,
        eyebrow: presentation.eyebrow,
        description: `Atendimentos e serviços cadastrados em ${item.name.toLocaleLowerCase("pt-BR")}.`,
        detail: `Escolha um atendimento de ${item.name.toLocaleLowerCase("pt-BR")} e consulte as opções disponíveis.`,
        icon: presentation.icon,
        tone: presentation.tone,
        professional: "Equipe da clínica",
        days: "Segundas a sextas",
        times: ["08:00", "09:00", "10:00", "14:00", "15:00", "16:00"],
      };
    });

/** Lista única exibida nas páginas públicas e no seletor de agendamento. */
export const visibleSpecialties = bookingSpecialties;

export type Appointment = Booking & { protocol: string };

const scheduleDays: Record<string, number[]> = {
  "clinica-medica": [2, 4],
  cardiologia: [1, 3],
  ginecologia: [3, 5],
  pediatria: [1, 5],
  dermatologia: [2, 5],
  "__catalogo": [1, 2, 3, 4, 5],
  biomedicina: [1, 2, 3, 4, 5],
  estetica: [1, 2, 3, 4, 5],
  fisioterapia: [1, 2, 3, 4, 5],
  fonoaudiologia: [1, 2, 3, 4, 5],
  odontologia: [1, 2, 3, 4, 5],
  psicologia: [1, 2, 3, 4, 5],
};

export const catalogTimes = ["08:00", "09:00", "10:00", "14:00", "15:00", "16:00"];

export function localDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function availableDates(
  specialtyId: string,
  today = new Date(),
): string[] {
  const days = scheduleDays[specialtyId] ?? scheduleDays["clinica-medica"];
  const result: string[] = [];
  const cursor = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
    12,
  );
  // A agenda apresenta os próximos dias disponíveis para cada especialidade.
  for (let offset = 1; offset <= 28 && result.length < 4; offset++) {
    cursor.setDate(cursor.getDate() + 1);
    if (days.includes(cursor.getDay())) result.push(localDate(cursor));
  }
  return result;
}

export function availableDatesInMonth(
  specialtyId: string,
  monthOffset = 0,
  today = new Date(),
): string[] {
  const days = scheduleDays[specialtyId] ?? scheduleDays["clinica-medica"];
  const start = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1, 12);
  const result: string[] = [];
  for (let day = 1; day <= 31; day += 1) {
    const cursor = new Date(start.getFullYear(), start.getMonth(), day, 12);
    if (cursor.getMonth() !== start.getMonth()) break;
    if (cursor <= new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12)) continue;
    if (days.includes(cursor.getDay())) result.push(localDate(cursor));
  }
  return result;
}

export function monthLabel(monthOffset = 0, today = new Date()): string {
  return new Date(today.getFullYear(), today.getMonth() + monthOffset, 1, 12)
    .toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

export function dateParts(value: string) {
  const date = parseDate(value);
  return {
    day: String(date.getDate()),
    month: date
      .toLocaleDateString("pt-BR", { month: "short" })
      .replace(".", ""),
    weekday: date
      .toLocaleDateString("pt-BR", { weekday: "short" })
      .replace(".", ""),
    year: String(date.getFullYear()),
  };
}

export function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function unavailableTime(specialtyId: string, time: string): boolean {
  return specialtyId === "clinica-medica" && time === "16:00";
}

export function validSelection(booking: Booking): boolean {
  const specialty = bookingSpecialties.find((item) => item.id === booking.specialtyId);
  const service = serviceById(booking.serviceId);
  const futureDates = [0, 1, 2, 3].flatMap((monthOffset) =>
    availableDatesInMonth(
      specialty ? booking.specialtyId : "__catalogo",
      monthOffset,
    ),
  );
  const times = specialty?.times ?? catalogTimes;
  return Boolean(
    (specialty || service) &&
      futureDates.includes(booking.date) &&
      times.includes(booking.time) &&
      (!specialty || !unavailableTime(booking.specialtyId, booking.time)),
  );
}

export function selectSpecialty(booking: Booking, id: string): Booking {
  const specialty =
    bookingSpecialties.find((item) => item.id === id) ?? bookingSpecialties[0];
  return {
    ...booking,
    specialtyId: specialty.id,
    professional: specialty.professional,
    date: availableDates(specialty.id)[0],
    time: specialty.times[0],
    serviceId: serviceById(`consulta-${specialty.id}`)?.id,
  };
}

export function selectService(booking: Booking, serviceId: string): Booking {
  const service = serviceById(serviceId);
  if (!service) return booking;
  const specialty = bookingSpecialties.find((item) => item.id === service.specialtyId);
  return {
    ...booking,
    serviceId: service.id,
    specialtyId: specialty?.id ?? "__catalogo",
    professional: specialty?.professional ?? "Profissional a confirmar",
    date: availableDates(specialty?.id ?? "__catalogo")[0],
    time: specialty?.times[0] ?? catalogTimes[0],
  };
}

export const defaultPatient: Patient = {
  name: "Mariana Costa",
  cpf: "123.456.789-00",
  birth: "1994-04-15",
  phone: "(98) 98888-1111",
  email: "mariana@example.com",
  address: "Rua Atendimento, 120 — endereço",
  purpose: "Consulta inicial",
};

export function createDraft(): Booking {
  const specialty = bookingSpecialties[0];
  return {
    specialtyId: specialty.id,
    professional: specialty.professional,
    date: availableDates(specialty.id)[0],
    time: specialty.times[0],
    patient: { ...defaultPatient },
    serviceId: serviceById(`consulta-${specialty.id}`)?.id,
  };
}

export function validatePatient(patient: Patient): string | null {
  if (patient.name.trim().split(/\s+/).length < 2)
    return "Informe o nome completo para o atendimento.";
  const phone = patient.phone.replace(/\D/g, "");
  if (phone.length < 10 || phone.length > 11)
    return "Informe um telefone válido com DDD e 10 ou 11 dígitos.";
  if (patient.cpf && patient.cpf.replace(/\D/g, "").length !== 11)
    return "O CPF informado deve conter 11 dígitos.";
  if (patient.birth) {
    const date = parseDate(patient.birth);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(patient.birth) ||
      Number.isNaN(date.getTime()) ||
      localDate(date) !== patient.birth ||
      patient.birth > localDate(new Date())
    ) {
      return "Informe uma data de nascimento válida, que não esteja no futuro.";
    }
  }
  if (patient.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patient.email))
    return "Confira o formato do e-mail.";
  return null;
}

export function createProtocol(date: string, sequence: number): string {
  return `CEUMA-${date.replace(/-/g, "")}-${String(sequence).padStart(3, "0")}`;
}
