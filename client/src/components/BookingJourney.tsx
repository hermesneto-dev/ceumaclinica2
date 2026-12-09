import {
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";
import { CareIcon } from "./CareIcon";
import { Button, PageIntro, Progress, SectionHeading, SummaryRow } from "./ClinicUI";
import {
  bookingSpecialties,
  availableDatesInMonth,
  availableDates,
  dateParts,
  formatDate,
  selectSpecialty,
  selectService,
  catalogTimes,
  unavailableTime,
  validSelection,
  validatePatient,
  localDate,
  monthLabel,
  parseDate,
  defaultPatient,
  type Booking,
  type Patient,
  type Appointment,
} from "../lib/booking";
import { displayCatalogName, serviceCatalog, serviceById } from "../lib/catalog";
import { loginAccount, registerAccount, type ClientAccount } from "../lib/auth-storage";

type Go = (path: string) => void;
type DraftProps = {
  booking: Booking;
  setBooking: Dispatch<SetStateAction<Booking>>;
  go: Go;
  onAuthenticated?: (account: ClientAccount) => void;
};

export function PrivacyNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="privacy-callout" role="note">
      <Info size={18} />
      <p>
        {children ??
          "Seu agendamento fica registrado neste dispositivo. Para falar com a equipe, utilize os canais de atendimento."}
      </p>
    </div>
  );
}

export function BookingPage({ booking, setBooking, go }: DraftProps) {
  const scheduledSpecialty = bookingSpecialties.find(
    (item) => item.id === booking.specialtyId,
  );
  const selectedService = serviceById(booking.serviceId);
  const specialty = scheduledSpecialty ?? bookingSpecialties[0];
  const specialtyServices = serviceCatalog.filter(
    (service) => service.specialtyId === booking.specialtyId,
  );
  const scheduleTimes = scheduledSpecialty?.times ?? catalogTimes;
  const scheduleDays = scheduledSpecialty?.days ?? "Segundas a sextas";
  const scheduleId = scheduledSpecialty?.id ?? "__catalogo";
  const firstDate = availableDates(scheduleId)[0];
  const [monthOffset, setMonthOffset] = useState(() => {
    if (!firstDate) return 0;
    const target = parseDate(firstDate);
    const today = new Date();
    return (target.getFullYear() - today.getFullYear()) * 12 + target.getMonth() - today.getMonth();
  });
  useEffect(() => {
    if (!firstDate) return;
    const target = parseDate(firstDate);
    const today = new Date();
    setMonthOffset((target.getFullYear() - today.getFullYear()) * 12 + target.getMonth() - today.getMonth());
  }, [scheduleId, firstDate]);
  const dates = availableDatesInMonth(scheduleId, monthOffset);
  const canGoBack = monthOffset > 0;
  return (
    <main className="content-page booking-page">
      <PageIntro
        eyebrow="Agendamento disponível"
        title="Escolha o melhor momento para você"
        description="Escolha um horário de atendimento. Você pode revisar tudo antes de concluir."
        go={go}
      />
      <Progress current={2} />
      <section className="container booking-layout">
        <div className="booking-main">
          <PrivacyNotice />
          <div className="form-section">
            <div className="section-title-row">
              <div>
                <span className="eyebrow">01 · Atendimento</span>
                <h2>O que você precisa?</h2>
              </div>
              <span className="form-hint">Horários disponíveis</span>
            </div>
            <div
              className="select-grid"
              role="group"
              aria-label="Especialidade"
            >
              {bookingSpecialties.map((item) => (
                <button
                  key={item.id}
                  className={`select-card ${booking.specialtyId === item.id ? "selected" : ""}`}
                  aria-pressed={booking.specialtyId === item.id}
                  onClick={() =>
                    setBooking((prev) => selectSpecialty(prev, item.id))
                  }
                >
                  <span className={`small-specialty-icon ${item.tone}`}>
                    <CareIcon name={item.icon} size={21} />
                  </span>
                  <span>
                    <strong>{displayCatalogName(item.name)}</strong>
                    <small>{item.eyebrow}</small>
                  </span>
                  {booking.specialtyId === item.id && (
                    <CheckCircle2 className="selected-check" size={19} />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="form-section">
            <div className="section-title-row">
              <div>
                <span className="eyebrow">01.1 · Serviço</span>
                <h2>O que você quer agendar?</h2>
              </div>
              <span className="form-hint">
                Serviços de {displayCatalogName(specialty.name)}
              </span>
            </div>
            <label className="catalog-select-label">
              <span>Consulta, exame ou procedimento</span>
              <select
                value={booking.serviceId ?? ""}
                onChange={(event) =>
                  setBooking((prev) => selectService(prev, event.target.value))
                }
              >
                <option value="">Selecione um serviço</option>
                {(["consulta", "exame", "procedimento"] as const).map(
                  (category) => (
                    <optgroup
                      key={category}
                      label={
                        category === "consulta"
                          ? "Consultas"
                          : category === "exame"
                            ? "Exames"
                            : "Procedimentos"
                      }
                    >
                      {specialtyServices
                        .filter((service) => service.category === category)
                        .map((service) => (
                          <option key={service.id} value={service.id}>
                            {displayCatalogName(service.name)}
                          </option>
                        ))}
                    </optgroup>
                  ),
                )}
              </select>
            </label>
            {selectedService && (
              <div className="availability-note" role="status">
                <span className="status-dot" />
                <span>
                  {displayCatalogName(selectedService.specialtyName)} · {selectedService.group}.
                  {selectedService.pricing
                    ? ` ${selectedService.pricing}.`
                    : ""} Qualquer serviço pode seguir para a escolha de horário; a confirmação definitiva será vinculada à disponibilidade da equipe quando o banco entrar em operação.
                </span>
              </div>
            )}
          </div>
          <div className="form-section">
            <div className="section-title-row">
              <div>
                <span className="eyebrow">02 · Profissional</span>
                <h2>Quem aparece nesta agenda?</h2>
              </div>
            </div>
            <div className="professional-select">
              <div className="profile-avatar">
                {specialty.professional
                  .split(" ")
                  .slice(1, 3)
                  .map((name) => name[0])
                  .join("")}
              </div>
              <div>
                <strong>{specialty.professional}</strong>
                <span>
                  {selectedService?.specialtyName
                    ? displayCatalogName(selectedService.specialtyName)
                    : displayCatalogName(specialty.name)} · profissional informado
                </span>
              </div>
              <CheckCircle2 size={19} />
            </div>
          </div>
          <div className="form-section">
            <div className="section-title-row">
              <div>
                <span className="eyebrow">03 · Data e horário</span>
                <h2>Quando fica melhor?</h2>
              </div>
              <div className="calendar-controls" aria-label="Navegação do calendário">
                <button
                  type="button"
                  className="calendar-nav"
                  onClick={() => setMonthOffset((value) => Math.max(0, value - 1))}
                  disabled={!canGoBack}
                  aria-label="Mês anterior"
                >
                  <ArrowLeft size={14} />
                </button>
                <span className="calendar-month">
                  <CalendarDays size={16} /> Próximas datas · {monthLabel(monthOffset)}
                </span>
                <button
                  type="button"
                  className="calendar-nav"
                  onClick={() => setMonthOffset((value) => Math.min(3, value + 1))}
                  disabled={monthOffset >= 3}
                  aria-label="Próximo mês"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
            <p className="schedule-explanation">
              Atendimento: {scheduleDays.toLowerCase()}.
            </p>
            <div
              className="date-picker"
              role="group"
              aria-label="Data do atendimento"
            >
              {dates.slice(0, 6).map((date) => {
                const part = dateParts(date);
                return (
                  <button
                    key={date}
                    className={booking.date === date ? "selected" : ""}
                    aria-pressed={booking.date === date}
                    aria-label={formatDate(date)}
                    onClick={() => setBooking((prev) => ({ ...prev, date }))}
                  >
                    <small>{part.weekday}</small>
                    <strong>{part.day}</strong>
                    <span>{part.month}</span>
                  </button>
                );
              })}
            </div>
            {dates.length === 0 && (
              <p className="schedule-empty" role="status">
                Não há horários de atendimento neste mês. Avance para o próximo mês.
              </p>
            )}
            <div
              className="time-grid"
              role="group"
              aria-label="Horário do atendimento"
            >
              {scheduleTimes.map((time) => (
                <button
                  key={time}
                  className={booking.time === time ? "selected" : ""}
                  aria-pressed={booking.time === time}
                  disabled={Boolean(
                    scheduledSpecialty && unavailableTime(specialty.id, time),
                  )}
                  onClick={() => setBooking((prev) => ({ ...prev, time }))}
                >
                  {time}
                  {scheduledSpecialty && unavailableTime(specialty.id, time) && (
                    <small>indisponível</small>
                  )}
                </button>
              ))}
            </div>
            <div className="availability-note">
              <span className="status-dot" /> Escolha um horário disponível na
              atendimento.
            </div>
          </div>
          <Button
            disabled={!validSelection(booking)}
            onClick={() => go("/confirmacao")}
            className="continue-btn"
          >
            Revisar agendamento <ArrowRight size={18} />
          </Button>
        </div>
        <aside className="booking-summary" aria-live="polite">
          <span className="eyebrow">Seu resumo</span>
          <h3>Um passo de cada vez.</h3>
          <div className="summary-divider" />
          <SummaryRow
            icon={<CareIcon name="care" size={18} />}
            label="Serviço"
            value={selectedService ? displayCatalogName(selectedService.name) : displayCatalogName(specialty.name)}
          />
          <SummaryRow
            icon={<CareIcon name="care" size={18} />}
            label="Área"
            value={selectedService ? displayCatalogName(selectedService.specialtyName) : displayCatalogName(specialty.name)}
          />
          <SummaryRow
            icon={<UserRound size={16} />}
            label="Profissional informado"
            value={specialty.professional}
          />
          <SummaryRow
            icon={<CalendarDays size={16} />}
            label="Data e horário"
            value={`${formatDate(booking.date)} · ${booking.time}`}
          />
          <div className="privacy-mini">
            <ShieldCheck size={16} />
            <span>
              Dados informados mantidos somente neste navegador, sem envio à clínica.
            </span>
          </div>
        </aside>
      </section>
    </main>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <b aria-hidden="true">*</b>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        max={type === "date" ? localDate(new Date()) : undefined}
      />
    </label>
  );
}

export function PatientFormPage({ booking, setBooking, go, onAuthenticated }: DraftProps) {
  const [patient, setPatient] = useState({ ...booking.patient });
  const [accountPassword, setAccountPassword] = useState("");
  const [accountPasswordConfirmation, setAccountPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const update = (key: keyof Patient) => (value: string) =>
    setPatient((prev) => ({ ...prev, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const accountEmail = patient.email.trim();
    const error = !accountEmail
      ? "Informe o e-mail que será usado para acessar sua conta."
      : accountPassword.length < 8
        ? "A senha deve ter pelo menos 8 caracteres."
        : accountPassword !== accountPasswordConfirmation
          ? "A confirmação da senha precisa ser igual à senha."
          : validatePatient(patient);
    if (error) {
      setError(error);
      return;
    }
    let account: ClientAccount;
    try {
      account = await registerAccount({
        email: accountEmail,
        password: accountPassword,
        name: patient.name,
        phone: patient.phone,
      });
    } catch (accountError) {
      setError(
        accountError instanceof Error
          ? accountError.message
          : "Não foi possível criar sua conta.",
      );
      return;
    }
    setError("");
    setBooking((prev) => ({
      ...prev,
      patient: { ...patient, name: patient.name.trim() },
    }));
    onAuthenticated?.(account);
    go("/agendamento");
  };
  return (
    <main className="content-page booking-page">
      <PageIntro
        eyebrow="Cadastro e acesso"
        title="Crie sua conta para continuar"
        description="Cadastre seus dados e use e-mail e senha para acompanhar seus exames e agendamentos."
        go={go}
      />
      <Progress current={1} />
      <section className="container form-layout">
        <form
          className="patient-form"
          onSubmit={submit}
          aria-describedby="privacy-form-note"
        >
          <div className="section-title-row">
            <div>
                <span className="eyebrow">Conta do paciente</span>
                <h2>Crie seu acesso</h2>
            </div>
            <span className="required-note">* obrigatório</span>
          </div>
          <div id="privacy-form-note">
            <PrivacyNotice>
              Crie sua conta com e-mail e senha. Depois, escolha a especialidade, o serviço, a data e o horário do atendimento.
            </PrivacyNotice>
          </div>
          <button
            type="button"
            className="edit-link local-fill"
            onClick={() => {
              setPatient({ ...defaultPatient });
              setError("");
            }}
          >
            Preencher dados de atendimento <ArrowRight size={14} />
          </button>
          <div className="field-grid">
            <InputField
              label="Nome completo"
              value={patient.name}
              onChange={update("name")}
              placeholder="Nome e sobrenome"
              maxLength={100}
              required
            />
            <InputField
              label="Telefone"
              value={patient.phone}
              onChange={update("phone")}
              placeholder="(00) 00000-0000"
              type="tel"
              maxLength={20}
              required
            />
            <InputField
              label="CPF (opcional)"
              value={patient.cpf}
              onChange={update("cpf")}
              placeholder="000.000.000-00"
              maxLength={14}
            />
            <InputField
              label="Nascimento (opcional)"
              value={patient.birth}
              onChange={update("birth")}
              type="date"
            />
            <InputField
              label="E-mail da conta"
              value={patient.email}
              onChange={update("email")}
              placeholder="pessoa@example.com"
              type="email"
              maxLength={120}
              required
            />
            <InputField
              label="Senha"
              value={accountPassword}
              onChange={setAccountPassword}
              placeholder="Pelo menos 8 caracteres"
              type="password"
              required
              maxLength={72}
            />
            <InputField
              label="Confirmar senha"
              value={accountPasswordConfirmation}
              onChange={setAccountPasswordConfirmation}
              placeholder="Repita sua senha"
              type="password"
              required
              maxLength={72}
            />
            <InputField
              label="Endereço (opcional)"
              value={patient.address}
              onChange={update("address")}
              placeholder="Rua de atendimento, número e bairro"
              maxLength={180}
            />
          </div>
          <label className="field">
            <span>Tipo de atendimento (opcional)</span>
            <select
              value={patient.purpose}
              onChange={(event) => update("purpose")(event.target.value)}
              aria-describedby="purpose-note"
            >
              <option value="">Não informado</option>
              <option value="Consulta inicial">Consulta inicial</option>
              <option value="Retorno">Retorno</option>
              <option value="Orientação sobre serviços">
                Orientação sobre serviços
              </option>
            </select>
          </label>
          <p className="schedule-explanation" id="purpose-note">
            Escolha uma opção de atendimento. Não informe sintomas,
            diagnósticos ou outros dados reais de saúde.
          </p>
          {error && (
            <p className="form-error" role="alert">
              <CircleHelp size={16} /> {error}
            </p>
          )}
          <div className="form-actions">
            <Button
              variant="ghost"
              onClick={() => {
                setBooking((prev) => ({ ...prev, patient }));
                go("/");
              }}
            >
              <ArrowLeft size={16} /> Voltar
            </Button>
            <Button type="button" variant="ghost" onClick={() => go("/login")}>
              Já tenho uma conta
            </Button>
            <Button type="submit">
              Continuar para escolher atendimento <ArrowRight size={17} />
            </Button>
          </div>
        </form>
        <aside className="booking-summary sticky-summary">
          <span className="eyebrow">Sua escolha</span>
          <h3>Confira suas escolhas.</h3>
          <div className="summary-divider" />
          <SummaryRow
            icon={<Stethoscope size={16} />}
            label="Próxima etapa"
            value="Escolher especialidade e horário"
          />
          <SummaryRow
            icon={<CalendarDays size={16} />}
            label="Acesso"
            value="E-mail e senha"
          />
          <p className="schedule-explanation">
            Após criar sua conta, você escolherá a especialidade, o serviço, a data e o horário.
          </p>
          <button className="edit-link" onClick={() => go("/privacidade")}>
            Privacidade e uso de dados <ShieldCheck size={14} />
          </button>
        </aside>
      </section>
    </main>
  );
}

export function LoginPage({
  go,
  onAuthenticated,
}: {
  go: Go;
  onAuthenticated: (account: ClientAccount) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const account = await loginAccount(email, password);
      onAuthenticated(account);
      go("/agendamento");
    } catch (loginError) {
      setError(
        loginError instanceof Error ? loginError.message : "Não foi possível entrar.",
      );
    }
  };
  return (
    <main className="content-page booking-page">
      <PageIntro
        eyebrow="Área do paciente"
        title="Entre na sua conta"
        description="Use o e-mail e a senha cadastrados para consultar exames e agendamentos."
        go={go}
      />
      <Progress current={1} />
      <section className="container form-layout">
        <form className="patient-form" onSubmit={submit}>
          <div className="section-title-row">
            <div>
              <span className="eyebrow">Login</span>
              <h2>Acesse seu perfil</h2>
            </div>
          </div>
          <PrivacyNotice>
            Depois do login, você poderá escolher um atendimento e consultar seu histórico.
          </PrivacyNotice>
          <div className="field-grid">
            <InputField
              label="E-mail"
              value={email}
              onChange={setEmail}
              placeholder="pessoa@example.com"
              type="email"
              required
            />
            <InputField
              label="Senha"
              value={password}
              onChange={setPassword}
              placeholder="Sua senha"
              type="password"
              required
            />
          </div>
          {error && (
            <p className="form-error" role="alert">
              <CircleHelp size={16} /> {error}
            </p>
          )}
          <div className="form-actions">
            <Button variant="ghost" type="button" onClick={() => go("/cadastro")}>
              Criar uma conta
            </Button>
            <Button type="submit">
              Entrar <ArrowRight size={17} />
            </Button>
          </div>
        </form>
        <aside className="booking-summary sticky-summary">
          <span className="eyebrow">Acesso protegido</span>
          <h3>Seus dados ficam vinculados à sua conta.</h3>
          <div className="summary-divider" />
          <p className="schedule-explanation">
            O perfil reúne exames vinculados e histórico de agendamentos para consulta.
          </p>
        </aside>
      </section>
    </main>
  );
}

export function ReviewPage({
  booking,
  go,
  confirm,
}: {
  booking: Booking;
  go: Go;
  confirm: () => void;
}) {
  const specialty =
    bookingSpecialties.find((item) => item.id === booking.specialtyId) ??
    bookingSpecialties[0];
  const selectedService = serviceById(booking.serviceId);
  const valid = validSelection(booking) && !validatePatient(booking.patient);
  return (
    <main className="content-page booking-page">
      <PageIntro
        eyebrow="Agendamento disponível"
        title="Está tudo certo?"
        description="Confira seus dados antes de confirmar."
        go={go}
      />
      <Progress current={3} />
      <section className="container review-layout">
        <div className="review-card">
          <div className="review-card-head">
            <div className="success-small">
              <Check size={18} />
            </div>
            <div>
              <span className="eyebrow">Resumo do atendimento</span>
              <h2>Confira seus dados antes de confirmar.</h2>
            </div>
          </div>
          <div className="review-block">
            {selectedService && (
              <SummaryRow
                icon={<Stethoscope size={16} />}
                label="Serviço"
                value={displayCatalogName(selectedService.name)}
              />
            )}
            <SummaryRow
              icon={<Stethoscope size={16} />}
              label="Especialidade"
              value={selectedService ? displayCatalogName(selectedService.specialtyName) : displayCatalogName(specialty.name)}
            />
            <SummaryRow
              icon={<UserRound size={16} />}
              label="Profissional informado"
              value={booking.professional}
            />
            <SummaryRow
              icon={<CalendarDays size={16} />}
              label="Data e horário"
              value={`${formatDate(booking.date)} · ${booking.time}`}
            />
            <SummaryRow
              icon={<UserRound size={16} />}
              label="Paciente de atendimento"
              value={booking.patient.name}
            />
            <SummaryRow
              icon={<Phone size={16} />}
              label="Telefone"
              value={booking.patient.phone}
            />
            <SummaryRow
              icon={<Info size={16} />}
              label="Tipo de atendimento"
              value={booking.patient.purpose || "Não informado"}
            />
          </div>
          <PrivacyNotice>
            Ao confirmar, o atendimento fica registrado neste dispositivo para consulta, alteração ou cancelamento.
          </PrivacyNotice>
          {!valid && (
            <p className="form-error" role="alert">
              Revise o horário e o cadastro antes de confirmar.
            </p>
          )}
          <div className="review-actions">
            <Button variant="ghost" onClick={() => go("/cadastro")}>
              <ArrowLeft size={16} /> Voltar e editar
            </Button>
            <Button disabled={!valid} onClick={confirm}>
              Confirmar agendamento <Check size={17} />
            </Button>
          </div>
        </div>
        <aside className="confirmation-side">
          <div className="whatsapp-badge">
            <MessageCircle size={19} />
          </div>
          <span className="eyebrow">Canais de atendimento</span>
          <h3>Informação por perto.</h3>
          <p>
            Consulte os canais de atendimento para receber orientações da equipe.
          </p>
          <button onClick={() => go("/whatsapp")}>
            Ver atendimento da mensagem <ArrowRight size={15} />
          </button>
        </aside>
      </section>
    </main>
  );
}

export function SuccessPage({
  appointment,
  go,
  showMessage,
}: {
  appointment: Appointment;
  go: Go;
  showMessage: () => void;
}) {
  const specialty =
    bookingSpecialties.find((item) => item.id === appointment.specialtyId) ??
    bookingSpecialties[0];
  const selectedService = serviceById(appointment.serviceId);
  return (
    <main className="content-page success-page">
      <div className="container success-wrap">
        <div className="success-icon">
          <Check size={34} />
        </div>
        <span className="eyebrow">Agendamento concluído</span>
        <h1>
          Agendamento realizado
          <br />
          <em>com sucesso!</em>
        </h1>
        <p className="success-lead">
          Seu atendimento foi registrado neste dispositivo.
        </p>
        <div className="success-booking-card">
          <div className="protocol">
            <span>PROTOCOLO DE ATENDIMENTO</span>
            <strong>{appointment.protocol}</strong>
          </div>
          <div className="success-details">
            {selectedService && (
              <div>
                <small>Serviço</small>
                <strong>{displayCatalogName(selectedService.name)}</strong>
              </div>
            )}
            <div>
              <small>Especialidade</small>
              <strong>{selectedService ? displayCatalogName(selectedService.specialtyName) : displayCatalogName(specialty.name)}</strong>
            </div>
            <div>
              <small>Data e horário</small>
              <strong>
                {formatDate(appointment.date)} · {appointment.time}
              </strong>
            </div>
            <div>
              <small>Local do atendimento</small>
              <strong>Unidade Renascença</strong>
            </div>
          </div>
          <div className="success-whatsapp">
            <MessageCircle size={17} />
            <span>
              Consulte os canais oficiais para orientações sobre seu atendimento.
            </span>
          </div>
        </div>
        <div className="success-actions">
          <Button onClick={() => go("/agendamentos")}>
            Ver meu agendamento <ArrowRight size={17} />
          </Button>
          <Button variant="ghost" onClick={() => go("/")}>
            Voltar para o início
          </Button>
        </div>
        <button className="success-detail-link" onClick={showMessage}>
          Visualizar mensagem do WhatsApp <ArrowRight size={15} />
        </button>
      </div>
    </main>
  );
}

export function AppointmentsPage({
  appointments,
  go,
  newBooking,
  showMessage,
  editBooking,
  cancelAppointment,
}: {
  appointments: Appointment[];
  go: Go;
  newBooking: () => void;
  showMessage: (appointment: Appointment) => void;
  editBooking: (appointment: Appointment) => void;
  cancelAppointment: (protocol: string) => void;
}) {
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const [expanded, setExpanded] = useState<string | null>(null);
  const today = localDate(new Date());
  const upcoming = appointments.filter((item) => item.date >= today);
  const history = appointments.filter((item) => item.date < today);
  const visible = tab === "upcoming" ? upcoming : history;
  return (
    <main className="content-page">
      <PageIntro
        eyebrow="Área do paciente"
        title="Meus agendamentos"
        description="Seus atendimentos ficam salvos neste dispositivo para consulta e gerenciamento."
        go={go}
      />
      <section className="container appointments-layout">
        <div>
          <div
            className="appointments-tabs"
            role="tablist"
            aria-label="Agendamentos"
          >
            <button
              role="tab"
              id="tab-upcoming"
              aria-selected={tab === "upcoming"}
              aria-controls="appointments-panel"
              className={tab === "upcoming" ? "active" : ""}
              onClick={() => setTab("upcoming")}
            >
              Próximos <span>{upcoming.length}</span>
            </button>
            <button
              role="tab"
              id="tab-history"
              aria-selected={tab === "history"}
              aria-controls="appointments-panel"
              className={tab === "history" ? "active" : ""}
              onClick={() => setTab("history")}
            >
              Histórico <span>{history.length}</span>
            </button>
          </div>
          <div
            id="appointments-panel"
            role="tabpanel"
            aria-labelledby={
              tab === "upcoming" ? "tab-upcoming" : "tab-history"
            }
          >
            {visible.length === 0 ? (
              <div className="empty-state">
                <CalendarDays size={28} />
                <h2>
                  {tab === "upcoming"
                    ? "Nenhum atendimento confirmado ainda"
                    : "Nenhum atendimento no histórico"}
                </h2>
                <p>
                  {tab === "upcoming"
                    ? "Os atendimentos confirmados aparecem nesta lista para consulta e gerenciamento."
                    : "Atendimentos com datas passadas aparecerão aqui."}
                </p>
                <Button onClick={newBooking}>
                  Novo agendamento <ArrowRight size={16} />
                </Button>
              </div>
            ) : (
              visible.map((item) => {
                const specialty =
                  bookingSpecialties.find(
                    (specialty) => specialty.id === item.specialtyId,
                  ) ?? bookingSpecialties[0];
                const parts = dateParts(item.date);
                return (
                  <article className="appointment-card" key={item.protocol}>
                    <div className="appointment-card-head">
                      <span className="confirmed-pill">
                        <Check size={13} />{" "}
                        {tab === "upcoming"
                          ? "Confirmado"
                          : "Data passada"}
                      </span>
                      <button
                        className="detail-toggle"
                        aria-expanded={expanded === item.protocol}
                        aria-controls={`details-${item.protocol}`}
                        onClick={() =>
                          setExpanded(
                            expanded === item.protocol ? null : item.protocol,
                          )
                        }
                      >
                        {expanded === item.protocol
                          ? "Ocultar detalhes"
                          : "Ver detalhes"}
                      </button>
                    </div>
                    <div className="appointment-card-body">
                      <div className="big-date">
                        <strong>{parts.day}</strong>
                        <span>
                          {parts.month.toUpperCase()}
                          <br />
                          {parts.year}
                        </span>
                      </div>
                      <div>
                        <span className="eyebrow">{specialty.eyebrow}</span>
                        <h2>{displayCatalogName(specialty.name)}</h2>
                        <p>
                          <UserRound size={15} /> {item.professional} · informado
                        </p>
                        <p>
                          <Clock3 size={15} /> {item.time}
                        </p>
                        <p>
                          <MapPin size={15} /> Unidade Renascença · local do atendimento
                        </p>
                      </div>
                    </div>
                    {expanded === item.protocol && (
                      <div
                        className="appointment-details"
                        id={`details-${item.protocol}`}
                      >
                        <p>
                          <strong>Protocolo:</strong> {item.protocol}
                        </p>
                        <p>
                          <strong>Paciente de atendimento:</strong>{" "}
                          {item.patient.name}
                        </p>
                        <p>
                          <strong>Data:</strong> {formatDate(item.date)}
                        </p>
                        <p>
                          Registro mantido neste dispositivo. Para informações adicionais, fale com a equipe.
                        </p>
                      </div>
                    )}
                    <div className="appointment-card-actions">
                      <button onClick={() => editBooking(item)}>
                        <CalendarDays size={15} /> Alterar data ou horário
                      </button>
                      <button onClick={() => cancelAppointment(item.protocol)}>
                        <X size={15} /> Cancelar atendimento
                      </button>
                      <button onClick={() => showMessage(item)}>
                        <MessageCircle size={15} /> Ver lembrete registrado
                      </button>
                      <button onClick={() => go("/informacoes")}>
                        <MapPin size={15} /> Informações do local
                      </button>
                      <button onClick={() => go("/ajuda")}>
                        <CircleHelp size={15} /> Preciso de ajuda
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
        <aside className="next-step-card">
          <div className="next-step-icon">
            <Info size={21} />
          </div>
          <span className="eyebrow">Área do paciente</span>
          <h3>Um cuidado mais simples.</h3>
          <p>
            Consulte seus atendimentos, altere horários ou fale com a equipe sempre que precisar.
          </p>
          <Button variant="soft" onClick={newBooking}>
            Novo agendamento <ArrowRight size={15} />
          </Button>
          <button className="edit-link" onClick={() => go("/ajuda")}>
            Ver canais de apoio <ArrowRight size={15} />
          </button>
        </aside>
      </section>
    </main>
  );
}

export function ProfilePage({
  booking,
  appointments,
  go,
  onLogout,
}: {
  booking: Booking;
  appointments: Appointment[];
  go: Go;
  onLogout: () => void;
}) {
  const examAppointments = appointments.filter(
    (item) => serviceById(item.serviceId)?.category === "exame",
  );
  const patient = booking.patient;
  return (
    <main className="content-page">
      <PageIntro
        eyebrow="Área do paciente"
        title="Meu perfil"
        description="Consulte seus dados, exames vinculados e histórico de agendamentos."
        action="Novo agendamento"
        go={go}
      />
      <section className="container info-layout">
        <div>
          <article className="info-card profile-account-card">
            <div className="profile-avatar">{patient.name.slice(0, 2).toUpperCase()}</div>
            <div>
              <span className="eyebrow">Conta do paciente</span>
              <h2>{patient.name}</h2>
              <p>{patient.email || "E-mail ainda não informado"}</p>
              <small>{patient.phone || "Telefone ainda não informado"}</small>
            </div>
            <button className="edit-link" onClick={onLogout}>Sair da conta</button>
          </article>
          <section className="info-bottom profile-section">
            <SectionHeading
              eyebrow="Seus exames"
              title="Exames vinculados à sua conta"
              description="Os exames realizados ou agendados aparecerão aqui depois da confirmação do atendimento."
            />
            {examAppointments.length === 0 ? (
              <div className="empty-state">
                <Stethoscope size={28} />
                <h2>Nenhum exame disponível ainda</h2>
                <p>Quando um exame for agendado, ele ficará disponível nesta área.</p>
                <Button variant="soft" onClick={() => go("/servicos")}>
                  Consultar exames e serviços <ArrowRight size={15} />
                </Button>
              </div>
            ) : (
              <div className="service-list">
                {examAppointments.map((item) => {
                  const service = serviceById(item.serviceId);
                  return (
                    <article className="service-card" key={item.protocol}>
                      <div className="service-icon"><Stethoscope size={24} /></div>
                      <div>
                        <span className="eyebrow">Exame</span>
                        <h2>{service ? displayCatalogName(service.name) : "Exame agendado"}</h2>
                        <p>{formatDate(item.date)} · {item.time}</p>
                        <small>Protocolo {item.protocol}</small>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
        <aside className="info-side">
          <div className="next-step-card">
            <span className="eyebrow">Histórico de agendamentos</span>
            <h3>{appointments.length} atendimento{appointments.length === 1 ? "" : "s"} registrado{appointments.length === 1 ? "" : "s"}</h3>
            <p>Consulte seus atendimentos confirmados e acompanhe cada protocolo.</p>
            <Button onClick={() => go("/agendamentos")}>
              Ver histórico <ArrowRight size={16} />
            </Button>
          </div>
          <div className="info-card">
            <span className="eyebrow">Acesso</span>
            <h3>Login por e-mail e senha</h3>
            <p>Sua conta será vinculada ao e-mail cadastrado para acessar seus dados de atendimento.</p>
          </div>
        </aside>
      </section>
    </main>
  );
}

export function WhatsAppPage({ booking, go }: { booking: Booking; go: Go }) {
  const specialty =
    bookingSpecialties.find((item) => item.id === booking.specialtyId) ??
    bookingSpecialties[0];
  return (
    <main className="content-page whatsapp-page">
      <PageIntro
        eyebrow="Canais de atendimento"
        title="Confirmação do atendimento"
        description="Consulte uma visualização da confirmação e os detalhes do seu atendimento."
        go={go}
      />
      <section className="container whatsapp-layout">
        <div
          className="phone-frame"
          aria-label="Atendimento visual de mensagens por WhatsApp"
        >
          <div className="phone-notch" />
          <div className="wa-header">
            <button
              onClick={() => go("/agendamentos")}
              aria-label="Voltar aos agendamentos"
            >
              <ArrowLeft size={17} />
            </button>
            <div className="wa-avatar">
              <img
                src="/brand/clinic-escola-butterfly.png"
                width={27}
                height={27}
                alt=""
                aria-hidden="true"
              />
            </div>
            <div>
              <strong>Clínica-Escola Integrada</strong>
              <span>Ana Lúcia Chaves Fecury</span>
            </div>
          </div>
          <div className="chat-area">
            <div className="chat-date">MENSAGEM DE ATENDIMENTO</div>
            <div className="message received">
              <p>
                Olá, {booking.patient.name.split(" ")[0]}! Este é o atendimento
                de confirmação da Clínica-Escola Integrada Ana Lúcia Chaves
                Fecury.
              </p>
              <div className="message-detail">
                <span>Especialidade</span>
                <strong>{displayCatalogName(specialty.name)}</strong>
                <span>Data</span>
                <strong>
                  {formatDate(booking.date)} · {booking.time}
                </strong>
              </div>
              <small>
                Atendimento de confirmação{" "}
                <span className="checks" aria-hidden="true">
                  ✓✓
                </span>
              </small>
            </div>
            <div className="message received reminder">
              <div className="reminder-title">
                <Clock3 size={15} /> Lembrete do atendimento
              </div>
              <p>
                Lembrete do atendimento de {formatDate(booking.date)}, às{" "}
                {booking.time}. Caso precise de ajuda, procure os canais
                oficiais da clínica.
              </p>
              <small>
                Informação do atendimento{" "}
                <span className="checks" aria-hidden="true">
                  ✓✓
                </span>
              </small>
            </div>
          </div>
          <div className="wa-input">
            <span>Resumo do atendimento</span>
            <Send size={17} />
          </div>
        </div>
        <div className="whatsapp-explain">
          <div className="whatsapp-badge">
            <MessageCircle size={21} />
          </div>
          <span className="eyebrow">Detalhes do atendimento</span>
          <h2>Mais clareza, menos preocupação.</h2>
          <p>
            Consulte os canais oficiais da clínica para orientações e informações sobre o atendimento.
          </p>
          <div className="concept-list">
            <span>
              <CheckCircle2 size={16} /> Confirmação do atendimento
            </span>
            <span>
              <CheckCircle2 size={16} /> Lembrete do atendimento
            </span>
            <span>
              <CheckCircle2 size={16} /> Canais oficiais disponíveis
            </span>
          </div>
          <Button variant="soft" onClick={() => go("/agendamentos")}>
            Voltar aos meus agendamentos <ArrowRight size={15} />
          </Button>
        </div>
      </section>
    </main>
  );
}

export function PrivacyPage({
  go,
  resetLocalData,
}: {
  go: Go;
  resetLocalData: () => void;
}) {
  return (
    <main className="content-page">
      <PageIntro
        eyebrow="Privacidade e dados"
        title="Use somente os dados necessários"
        description="Esta página não substitui os canais oficiais de atendimento da clínica."
        go={go}
      />
      <section className="container privacy-content">
        <div className="patient-form">
          <h2>O que acontece com os dados?</h2>
          <p>
            As informações digitadas e os agendamentos registrados ficam armazenados somente neste dispositivo. Eles não são enviados automaticamente à clínica ou ao WhatsApp.
          </p>
          <h2>Como usar esta página?</h2>
          <p>
            Use os dados já preenchidos ou informe dados de atendimento. Não
            insira CPF, telefone, endereço, e-mail ou outras informações reais.
            Esta orientação não substitui a política de privacidade de um serviço real.
          </p>
          <h2>Próximos passos</h2>
          <p>
            O site organiza informações e agendamentos neste dispositivo. Para atendimento, orientações ou confirmação de canais, fale diretamente com a clínica.
          </p>
          <div className="form-actions">
            <Button onClick={resetLocalData}>Limpar dados locais</Button>
            <Button variant="ghost" onClick={() => go("/ajuda")}>
              Ver opções de ajuda <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

export function MissingConfirmationPage({ go }: { go: Go }) {
  return (
    <main className="content-page">
      <section className="container empty-state">
        <CalendarDays size={32} />
        <h1>Ainda não há confirmação nesta visita</h1>
        <p>
          Conclua a revisão para gerar um atendimento de agendamento. O atendimento será registrado neste dispositivo.
        </p>
        <Button onClick={() => go("/cadastro")}>
          Começar agendamento <ArrowRight size={16} />
        </Button>
      </section>
    </main>
  );
}
