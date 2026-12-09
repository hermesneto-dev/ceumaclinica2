import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FilePlus2,
  Hospital,
  Pencil,
  Plus,
  Stethoscope,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { Button, PageIntro } from "../components/ClinicUI";
import { bookingSpecialties, type Appointment } from "../lib/booking";
import { displayCatalogName } from "../lib/catalog";
import {
  readAdminDoctors,
  readAdminServices,
  writeAdminDoctors,
  writeAdminServices,
  type AdminDoctor,
  type AdminService,
} from "../lib/admin-storage";
import type { ClientAccount } from "../lib/auth-storage";

type AdminTab = "overview" | "users" | "appointments" | "doctors" | "services";

type AdminProps = {
  appointments: Appointment[];
  setAppointments: Dispatch<SetStateAction<Appointment[]>>;
  account: ClientAccount | null;
  go: (path: string) => void;
};

function formatShortDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR");
}

export default function AdminPanel({ appointments, setAppointments, account, go }: AdminProps) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [doctors, setDoctors] = useState<AdminDoctor[]>(readAdminDoctors);
  const [services, setServices] = useState<AdminService[]>(readAdminServices);
  const [notice, setNotice] = useState("");
  const users = useMemo(() => {
    const byEmail = new Map<string, Appointment["patient"]>();
    appointments.forEach((item) => byEmail.set(item.patient.email || item.patient.name, item.patient));
    if (account && !byEmail.has(account.email)) {
      byEmail.set(account.email, { ...appointments[0]?.patient, name: account.name, email: account.email, phone: account.phone, cpf: "", birth: "", address: "", purpose: "" });
    }
    return Array.from(byEmail.values());
  }, [appointments, account]);
  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  };
  const updateAppointment = (protocol: string, field: "date" | "time", value: string) => {
    setAppointments((current) => current.map((item) => item.protocol === protocol ? { ...item, [field]: value } : item));
    showNotice("Alteração salva e disponível para o usuário.");
  };
  const cancelAppointment = (protocol: string) => {
    setAppointments((current) => current.filter((item) => item.protocol !== protocol));
    showNotice("Agendamento cancelado para o usuário.");
  };
  const saveDoctor = (doctor: AdminDoctor) => {
    const next = [...doctors, doctor];
    setDoctors(next);
    writeAdminDoctors(next);
    showNotice("Médico registrado com sucesso.");
  };
  const saveService = (service: AdminService) => {
    const next = [...services, service];
    setServices(next);
    writeAdminServices(next);
    showNotice("Serviço registrado com sucesso.");
  };
  const removeDoctor = (id: string) => {
    const next = doctors.filter((item) => item.id !== id);
    setDoctors(next);
    writeAdminDoctors(next);
  };
  const removeService = (id: string) => {
    const next = services.filter((item) => item.id !== id);
    setServices(next);
    writeAdminServices(next);
  };
  const tabs: [AdminTab, string, typeof Users][] = [
    ["overview", "Visão geral", Hospital],
    ["users", "Usuários", Users],
    ["appointments", "Agendamentos", CalendarDays],
    ["doctors", "Médicos", Stethoscope],
    ["services", "Serviços", ClipboardList],
  ];
  return (
    <main className="content-page admin-page">
      <PageIntro
        eyebrow="Gestão da clínica"
        title="Painel administrativo"
        description="Acompanhe usuários, agendamentos, médicos e serviços em um único lugar."
        action="Abrir área do paciente"
        go={go}
      />
      <section className="container admin-shell">
        <div className="admin-tabs" role="tablist" aria-label="Seções administrativas">
          {tabs.map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </div>
        {notice && <div className="availability-note admin-notice" role="status"><CheckCircle2 size={17} /> {notice}</div>}
        {tab === "overview" && <Overview appointments={appointments} users={users.length} doctors={doctors.length} services={services.length} setTab={setTab} />}
        {tab === "users" && <UsersSection users={users} />}
        {tab === "appointments" && <AppointmentsSection appointments={appointments} onUpdate={updateAppointment} onCancel={cancelAppointment} />}
        {tab === "doctors" && <DoctorsSection doctors={doctors} onSave={saveDoctor} onRemove={removeDoctor} />}
        {tab === "services" && <ServicesSection services={services} onSave={saveService} onRemove={removeService} />}
      </section>
    </main>
  );
}

function Overview({ appointments, users, doctors, services, setTab }: { appointments: Appointment[]; users: number; doctors: number; services: number; setTab: (tab: AdminTab) => void }) {
  const cards = [
    ["Usuários", users, Users, "users"],
    ["Agendamentos", appointments.length, CalendarDays, "appointments"],
    ["Médicos", doctors, Stethoscope, "doctors"],
    ["Serviços administrados", services, ClipboardList, "services"],
  ] as const;
  return (
    <>
      <div className="admin-metrics">
        {cards.map(([label, value, Icon, target]) => (
          <button className="admin-metric" key={label} onClick={() => setTab(target)}>
            <Icon size={21} /><span>{label}</span><strong>{value}</strong>
          </button>
        ))}
      </div>
      <div className="admin-panel-grid">
        <section className="admin-card">
          <span className="eyebrow">Operação</span>
          <h2>Atendimentos recentes</h2>
          {appointments.length === 0 ? <p>Nenhum agendamento registrado ainda.</p> : appointments.slice(-5).reverse().map((item) => <p className="admin-list-row" key={item.protocol}><CalendarDays size={15} /> {item.patient.name} · {formatShortDate(item.date)} às {item.time}</p>)}
        </section>
        <section className="admin-card">
          <span className="eyebrow">Ações rápidas</span>
          <h2>Gerencie a clínica</h2>
          <div className="admin-action-list">
            <Button variant="soft" onClick={() => setTab("appointments")}><CalendarDays size={16} /> Revisar agendamentos</Button>
            <Button variant="soft" onClick={() => setTab("doctors")}><UserRound size={16} /> Registrar médico</Button>
            <Button variant="soft" onClick={() => setTab("services")}><FilePlus2 size={16} /> Registrar serviço</Button>
          </div>
        </section>
      </div>
    </>
  );
}

function UsersSection({ users }: { users: Appointment["patient"][] }) {
  return <section className="admin-card"><div className="section-title-row"><div><span className="eyebrow">Base de pacientes</span><h2>Usuários do site</h2></div><span className="form-hint">{users.length} cadastrados</span></div><div className="admin-table">{users.length === 0 ? <p>Nenhum usuário cadastrado ainda.</p> : users.map((user) => <div className="admin-table-row" key={user.email || user.name}><div className="profile-avatar">{user.name.slice(0, 2).toUpperCase()}</div><div><strong>{user.name}</strong><span>{user.email || "Sem e-mail"} · {user.phone || "Sem telefone"}</span></div><span className="confirmed-pill">Conta ativa</span></div>)}</div></section>;
}

function AppointmentsSection({ appointments, onUpdate, onCancel }: { appointments: Appointment[]; onUpdate: (protocol: string, field: "date" | "time", value: string) => void; onCancel: (protocol: string) => void }) {
  return <section className="admin-card"><div className="section-title-row"><div><span className="eyebrow">Agenda operacional</span><h2>Agendamentos</h2></div><span className="form-hint">{appointments.length} registros</span></div>{appointments.length === 0 ? <div className="empty-state"><CalendarDays size={28} /><h2>Nenhum agendamento</h2><p>Quando um paciente confirmar um atendimento, ele aparecerá aqui.</p></div> : <div className="admin-appointment-list">{appointments.map((item) => <article className="admin-appointment" key={item.protocol}><div><span className="eyebrow">{item.protocol}</span><h3>{item.patient.name}</h3><p>{displayCatalogName(item.specialtyId)} · {item.patient.email}</p></div><div className="admin-fields"><label>Data<input type="date" value={item.date} onChange={(event) => onUpdate(item.protocol, "date", event.target.value)} /></label><label>Horário<input type="time" value={item.time} onChange={(event) => onUpdate(item.protocol, "time", event.target.value)} /></label><button className="edit-link" onClick={() => onCancel(item.protocol)}><Trash2 size={15} /> Cancelar</button></div></article>)}</div>}</section>;
}

function DoctorsSection({ doctors, onSave, onRemove }: { doctors: AdminDoctor[]; onSave: (doctor: AdminDoctor) => void; onRemove: (id: string) => void }) {
  const [form, setForm] = useState({ name: "", specialty: "", license: "", availability: "" });
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!form.name || !form.specialty) return; onSave({ ...form, id: `doctor-${Date.now()}` }); setForm({ name: "", specialty: "", license: "", availability: "" }); };
  return <section className="admin-card"><div className="section-title-row"><div><span className="eyebrow">Equipe clínica</span><h2>Registrar médico</h2></div></div><form className="admin-form" onSubmit={submit}><input placeholder="Nome do médico" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /><input placeholder="Especialidade" value={form.specialty} onChange={(event) => setForm({ ...form, specialty: event.target.value })} required /><input placeholder="CRM ou registro profissional" value={form.license} onChange={(event) => setForm({ ...form, license: event.target.value })} /><input placeholder="Disponibilidade" value={form.availability} onChange={(event) => setForm({ ...form, availability: event.target.value })} /><Button type="submit"><Plus size={16} /> Registrar médico</Button></form><div className="admin-table">{doctors.map((doctor) => <div className="admin-table-row" key={doctor.id}><div><strong>{doctor.name}</strong><span>{doctor.specialty} · {doctor.license || "Registro pendente"} · {doctor.availability || "Disponibilidade a definir"}</span></div><button className="edit-link" onClick={() => onRemove(doctor.id)}><Trash2 size={15} /> Remover</button></div>)}</div></section>;
}

function ServicesSection({ services, onSave, onRemove }: { services: AdminService[]; onSave: (service: AdminService) => void; onRemove: (id: string) => void }) {
  const [form, setForm] = useState<AdminService>({ id: "", name: "", category: "consulta", specialty: "", description: "" });
  const submit = (event: React.FormEvent) => { event.preventDefault(); if (!form.name || !form.specialty) return; onSave({ ...form, id: `service-${Date.now()}` }); setForm({ id: "", name: "", category: "consulta", specialty: "", description: "" }); };
  return <section className="admin-card"><div className="section-title-row"><div><span className="eyebrow">Catálogo administrativo</span><h2>Registrar serviço</h2></div></div><form className="admin-form" onSubmit={submit}><input placeholder="Nome do serviço" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as AdminService["category"] })}><option value="consulta">Consulta</option><option value="exame">Exame</option><option value="procedimento">Procedimento</option></select><input placeholder="Especialidade" value={form.specialty} onChange={(event) => setForm({ ...form, specialty: event.target.value })} required /><input placeholder="Descrição ou orientação" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /><Button type="submit"><Plus size={16} /> Registrar serviço</Button></form><div className="admin-table">{services.map((service) => <div className="admin-table-row" key={service.id}><div><strong>{service.name}</strong><span>{service.category} · {service.specialty} · {service.description || "Sem descrição"}</span></div><button className="edit-link" onClick={() => onRemove(service.id)}><Trash2 size={15} /> Remover</button></div>)}</div></section>;
}
