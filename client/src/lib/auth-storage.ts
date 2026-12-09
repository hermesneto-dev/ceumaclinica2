export type ClientAccount = {
  email: string;
  name: string;
  phone: string;
  createdAt: string;
};

type StoredAccount = ClientAccount & { passwordHash: string };

const ACCOUNT_KEY = "ceuma-client-account";
const SESSION_KEY = "ceuma-client-session";

function normalizeEmail(email: string): string {
  return email.trim().toLocaleLowerCase("pt-BR");
}

async function hashPassword(password: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("A autenticação segura não está disponível neste navegador.");
  }
  const data = new TextEncoder().encode(password);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function readStoredAccount(): StoredAccount | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(ACCOUNT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAccount;
  } catch {
    return null;
  }
}

function publicAccount(account: StoredAccount): ClientAccount {
  const { passwordHash: _passwordHash, ...safeAccount } = account;
  return safeAccount;
}

export async function registerAccount(input: {
  email: string;
  password: string;
  name: string;
  phone: string;
}): Promise<ClientAccount> {
  const email = normalizeEmail(input.email);
  if (readStoredAccount()?.email === email) {
    throw new Error("Já existe uma conta com este e-mail. Entre para continuar.");
  }
  const account: StoredAccount = {
    email,
    name: input.name.trim(),
    phone: input.phone.trim(),
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(input.password),
  };
  window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  window.localStorage.setItem(SESSION_KEY, email);
  return publicAccount(account);
}

export async function loginAccount(
  emailInput: string,
  password: string,
): Promise<ClientAccount> {
  const account = readStoredAccount();
  const email = normalizeEmail(emailInput);
  if (!account || account.email !== email) {
    throw new Error("E-mail ou senha inválidos.");
  }
  const passwordHash = await hashPassword(password);
  if (account.passwordHash !== passwordHash) {
    throw new Error("E-mail ou senha inválidos.");
  }
  window.localStorage.setItem(SESSION_KEY, email);
  return publicAccount(account);
}

export function readSessionAccount(): ClientAccount | null {
  const account = readStoredAccount();
  if (typeof window === "undefined" || !account) return null;
  return window.localStorage.getItem(SESSION_KEY) === account.email
    ? publicAccount(account)
    : null;
}

export function logoutAccount(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(SESSION_KEY);
}
