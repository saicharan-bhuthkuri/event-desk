import type {
  CircularItem,
  DemoUser,
  EventItem,
  VerifiedCredential,
} from '../data/platformData';

const TOKEN_KEY = 'event_desk_session_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export interface ApiAuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'participant' | 'admin' | 'developer';
  isProtected: boolean;
}

export function toDemoUser(u: ApiAuthUser): DemoUser {
  return {
    name: u.fullName,
    email: u.email,
    role: u.role,
  };
}

export async function loginApi(
  email: string,
  password: string
): Promise<{ token: string; user: ApiAuthUser }> {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerApi(
  fullName: string,
  email: string,
  password: string
): Promise<{ token: string; user: ApiAuthUser }> {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  });
}

export async function fetchMeApi(): Promise<{ user: ApiAuthUser }> {
  return apiRequest('/api/auth/me');
}

export async function logoutApi(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}

export async function fetchEventsApi(): Promise<EventItem[]> {
  const data = await apiRequest<{
    events: Array<{
      slug: string;
      title: string;
      type: EventItem['type'];
      status: EventItem['status'];
      event_date: string;
      mode: EventItem['mode'];
      location: string;
      fee: string;
      summary: string;
      details_json?: string;
    }>;
  }>('/api/events');

  return data.events.map((r) => {
    let details: Partial<EventItem> = {};
    try {
      details = JSON.parse(r.details_json || '{}') as Partial<EventItem>;
    } catch {
      details = {};
    }
    return {
      slug: r.slug,
      title: r.title,
      type: r.type,
      status: r.status,
      date: r.event_date,
      mode: r.mode,
      location: r.location,
      fee: r.fee,
      summary: r.summary,
      bannerUrl: details.bannerUrl,
      pdfUrl: details.pdfUrl,
      pdfName: details.pdfName,
      whatsappGroupLink: details.whatsappGroupLink,
      whatsappNotice: details.whatsappNotice,
      declarationText: details.declarationText,
      problemStatements: details.problemStatements ?? [
        { code: 'TR-01', title: 'Primary Event Track', track: r.type },
      ],
      schedule: details.schedule ?? [
        { time: '09:00 AM', activity: 'Check-In & Welcome', venue: r.location },
      ],
      rules: details.rules ?? ['Follow official Event Desk participation guidelines.'],
      prizes: details.prizes ?? [
        { rank: 'Recognition', reward: 'Verified Digital Certificate' },
      ],
    };
  });
}

export async function createEventApi(event: EventItem): Promise<{ id: string; slug: string }> {
  return apiRequest('/api/events', {
    method: 'POST',
    body: JSON.stringify({
      title: event.title,
      type: event.type,
      status: event.status,
      date: event.date,
      mode: event.mode,
      location: event.location,
      fee: event.fee,
      summary: event.summary,
      details: {
        bannerUrl: event.bannerUrl,
        pdfUrl: event.pdfUrl,
        pdfName: event.pdfName,
        whatsappGroupLink: event.whatsappGroupLink,
        whatsappNotice: event.whatsappNotice,
        declarationText: event.declarationText,
        problemStatements: event.problemStatements,
        schedule: event.schedule,
        rules: event.rules,
        prizes: event.prizes,
      },
    }),
  });
}

export async function updateEventApi(
  slug: string,
  event: EventItem
): Promise<{ ok: boolean; slug: string }> {
  return apiRequest(`/api/events/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: event.title,
      type: event.type,
      status: event.status,
      date: event.date,
      mode: event.mode,
      location: event.location,
      fee: event.fee,
      summary: event.summary,
      details: {
        bannerUrl: event.bannerUrl,
        pdfUrl: event.pdfUrl,
        pdfName: event.pdfName,
        whatsappGroupLink: event.whatsappGroupLink,
        whatsappNotice: event.whatsappNotice,
        declarationText: event.declarationText,
        problemStatements: event.problemStatements,
        schedule: event.schedule,
        rules: event.rules,
        prizes: event.prizes,
      },
    }),
  });
}

export async function deleteEventApi(slug: string): Promise<void> {
  await apiRequest(`/api/events/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}

export async function uploadEventAssetApi(file: File): Promise<{
  url: string;
  fileName: string;
  mime: string;
  size: number;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });

  return apiRequest('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, fileName: file.name }),
  });
}

export interface EventRegistrationPayload {
  fullName: string;
  email: string;
  mobileNumber: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  qualification: string;
  institution: string;
  department: string;
  designation: string;
  experience: string;
  whatsappConfirmed: boolean;
  declarationConfirmed: boolean;
}

export interface RegistrationRecord {
  id: string;
  eventSlug: string;
  eventTitle: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  gender: string;
  dateOfBirth: string;
  qualification: string;
  institution: string;
  department: string;
  designation: string;
  experience: string;
  whatsappConfirmed: boolean;
  declarationConfirmed: boolean;
  status: string;
  createdAt: string;
}

export async function fetchAllRegistrationsApi(
  eventSlug?: string
): Promise<RegistrationRecord[]> {
  const qs = eventSlug ? `?eventSlug=${encodeURIComponent(eventSlug)}` : '';
  const data = await apiRequest<{
    registrations: Array<{
      id: string;
      event_slug: string;
      event_title: string;
      full_name: string;
      email: string;
      mobile_number: string;
      gender: string;
      date_of_birth: string;
      qualification: string;
      institution: string;
      department: string;
      designation: string;
      experience: string;
      whatsapp_confirmed: number;
      declaration_confirmed: number;
      status: string;
      created_at: string;
    }>;
  }>(`/api/registrations${qs}`);

  return data.registrations.map((r) => ({
    id: r.id,
    eventSlug: r.event_slug,
    eventTitle: r.event_title,
    fullName: r.full_name,
    email: r.email,
    mobileNumber: r.mobile_number,
    gender: r.gender,
    dateOfBirth: r.date_of_birth,
    qualification: r.qualification,
    institution: r.institution,
    department: r.department,
    designation: r.designation,
    experience: r.experience,
    whatsappConfirmed: Number(r.whatsapp_confirmed) === 1,
    declarationConfirmed: Number(r.declaration_confirmed) === 1,
    status: r.status,
    createdAt: r.created_at,
  }));
}

export async function submitEventRegistrationApi(
  slug: string,
  payload: EventRegistrationPayload
): Promise<{ ok: boolean; id: string; eventSlug: string; status: string }> {
  return apiRequest(`/api/events/${encodeURIComponent(slug)}/register-form`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function registerForEventApi(slug: string): Promise<void> {
  await apiRequest(`/api/events/${encodeURIComponent(slug)}/register`, {
    method: 'POST',
  });
}

export async function fetchCircularsApi(): Promise<CircularItem[]> {
  const data = await apiRequest<{
    circulars: Array<{
      id: string;
      ref_no: string;
      title: string;
      category: CircularItem['category'];
      published_date: string;
      summary: string;
      body_json?: string;
    }>;
  }>('/api/circulars');

  return data.circulars.map((r) => {
    let body: string[] = [r.summary];
    try {
      const parsed = JSON.parse(r.body_json || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) body = parsed;
    } catch {
      body = [r.summary];
    }
    return {
      id: r.id,
      refNo: r.ref_no,
      title: r.title,
      category: r.category,
      date: r.published_date,
      summary: r.summary,
      body,
    };
  });
}

export async function publishCircularApi(c: {
  title: string;
  category: CircularItem['category'];
  summary: string;
  body?: string[];
}): Promise<{ id: string; refNo: string; publishedDate: string }> {
  return apiRequest('/api/circulars', {
    method: 'POST',
    body: JSON.stringify(c),
  });
}

export async function fetchCredentialsApi(): Promise<VerifiedCredential[]> {
  const data = await apiRequest<{
    credentials: Array<{
      id: string;
      kind: VerifiedCredential['kind'];
      holder_name: string;
      email: string;
      program: string;
      role_or_award: string;
      issued_date: string;
      status: VerifiedCredential['status'];
      issuer: string;
    }>;
  }>('/api/credentials');

  return data.credentials.map((r) => ({
    id: r.id,
    kind: r.kind,
    holderName: r.holder_name,
    email: r.email,
    program: r.program,
    roleOrAward: r.role_or_award,
    issuedDate: r.issued_date,
    status: r.status,
    issuer: r.issuer,
  }));
}

export async function issueCredentialApi(cred: {
  kind: VerifiedCredential['kind'];
  holderName: string;
  email: string;
  program: string;
  roleOrAward: string;
}): Promise<VerifiedCredential> {
  const data = await apiRequest<{
    id: string;
    kind: VerifiedCredential['kind'];
    holderName: string;
    program: string;
    roleOrAward: string;
    issuedDate: string;
    status: VerifiedCredential['status'];
  }>('/api/credentials', {
    method: 'POST',
    body: JSON.stringify(cred),
  });

  return {
    id: data.id,
    kind: data.kind,
    holderName: data.holderName,
    email: cred.email,
    program: data.program,
    roleOrAward: data.roleOrAward,
    issuedDate: data.issuedDate,
    status: data.status,
    issuer: 'Event Desk Operations Team',
  };
}

export async function verifyCredentialApi(
  id: string
): Promise<VerifiedCredential | null> {
  try {
    const data = await apiRequest<{
      verified: boolean;
      credential: VerifiedCredential;
    }>(`/api/verify/${encodeURIComponent(id.trim())}`);
    return data.credential;
  } catch {
    return null;
  }
}

export async function checkHealthApi(): Promise<boolean> {
  try {
    const data = await apiRequest<{ status: string; database: string }>(
      '/api/health'
    );
    return data.status === 'ok' && data.database === 'turso';
  } catch {
    return false;
  }
}
