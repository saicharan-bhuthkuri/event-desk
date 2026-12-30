export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_10_RE = /^\d{10}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,120}$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CRED_ID_RE = /^[A-Z0-9-]{4,40}$/i;

export const EVENT_TYPES = ['Hackathon', 'Workshop', 'Program', 'Seminar', 'FDP'] as const;
export const EVENT_STATUSES = ['Upcoming', 'Ongoing', 'Past'] as const;
export const EVENT_MODES = ['On-Site', 'Online', 'Hybrid'] as const;
export const USER_ROLES = ['participant', 'admin', 'developer'] as const;
export const GENDERS = ['Male', 'Female', 'Other'] as const;
export const DEPARTMENTS = [
  'CSE',
  'ECE',
  'EEE',
  'AI & ML',
  'AI & DS',
  'CSM',
  'MBA',
  'H&S',
  'Other',
] as const;
export const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Research Scholar',
  'Industry Professional',
  'Other',
] as const;
export const CREDENTIAL_KINDS = ['Certificate', 'Offer Letter'] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  obj: Record<string, unknown>,
  key: string,
  opts: { min?: number; max: number; required?: boolean; pattern?: RegExp; label?: string }
): ValidationResult<string> {
  const label = opts.label || key;
  const raw = obj[key];
  if (raw === undefined || raw === null || raw === '') {
    if (opts.required) {
      return { ok: false, error: `${label} is required.` };
    }
    return { ok: true, data: '' };
  }
  if (typeof raw !== 'string') {
    return { ok: false, error: `${label} must be a string.` };
  }
  const value = raw.trim();
  if (opts.min !== undefined && value.length < opts.min) {
    return {
      ok: false,
      error: `${label} must be at least ${opts.min} characters.`,
    };
  }
  if (value.length > opts.max) {
    return {
      ok: false,
      error: `${label} must be at most ${opts.max} characters.`,
    };
  }
  if (opts.pattern && value && !opts.pattern.test(value)) {
    return { ok: false, error: `${label} has an invalid format.` };
  }
  return { ok: true, data: value };
}

function readEnum<T extends string>(
  obj: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
  label?: string,
  fallback?: T
): ValidationResult<T> {
  const raw = obj[key];
  if (raw === undefined || raw === null || raw === '') {
    if (fallback !== undefined) return { ok: true, data: fallback };
    return { ok: false, error: `${label || key} is required.` };
  }
  if (typeof raw !== 'string' || !allowed.includes(raw as T)) {
    return {
      ok: false,
      error: `${label || key} must be one of: ${allowed.join(', ')}.`,
    };
  }
  return { ok: true, data: raw as T };
}

function isSafeUrl(url: string, allowRelativeUpload = false): boolean {
  if (!url) return true;
  if (allowRelativeUpload && /^\/api\/uploads\/[0-9a-f-]{36}\.(png|jpg|webp|gif|pdf)$/i.test(url)) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function isValidSlug(value: string): boolean {
  return SLUG_RE.test(value);
}

export function isValidCredentialId(value: string): boolean {
  return CRED_ID_RE.test(value);
}

export function validateRegisterBody(
  body: unknown
): ValidationResult<{ fullName: string; email: string; password: string }> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  const fullName = readString(body, 'fullName', { min: 2, max: 120, required: true, label: 'Full name' });
  if (!fullName.ok) return fullName;

  const email = readString(body, 'email', { min: 5, max: 180, required: true, pattern: EMAIL_RE, label: 'Email' });
  if (!email.ok) return email;

  if (typeof body.password !== 'string') {
    return { ok: false, error: 'Password must be a string.' };
  }
  if (body.password.length < 8 || body.password.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }

  return {
    ok: true,
    data: {
      fullName: fullName.data,
      email: email.data.toLowerCase(),
      password: body.password,
    },
  };
}

export function validateLoginBody(
  body: unknown
): ValidationResult<{ email: string; password: string }> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  const email = readString(body, 'email', { min: 5, max: 180, required: true, pattern: EMAIL_RE, label: 'Email' });
  if (!email.ok) return email;

  if (typeof body.password !== 'string' || body.password.length < 1 || body.password.length > 128) {
    return { ok: false, error: 'Password is required.' };
  }

  return {
    ok: true,
    data: { email: email.data.toLowerCase(), password: body.password },
  };
}

export function validateUserPatchBody(
  body: unknown
): ValidationResult<{ fullName?: string; role?: (typeof USER_ROLES)[number] }> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  let fullName: string | undefined;
  if (body.fullName !== undefined) {
    const res = readString(body, 'fullName', { min: 2, max: 120, required: true, label: 'Full name' });
    if (!res.ok) return res;
    fullName = res.data;
  }

  let role: (typeof USER_ROLES)[number] | undefined;
  if (body.role !== undefined) {
    const res = readEnum(body, 'role', USER_ROLES, 'Role');
    if (!res.ok) return res;
    role = res.data;
  }

  if (fullName === undefined && role === undefined) {
    return { ok: false, error: 'Provide at least one field to update.' };
  }

  return { ok: true, data: { fullName, role } };
}

export function validateEventBody(body: unknown): ValidationResult<{
  title: string;
  type: (typeof EVENT_TYPES)[number];
  status: (typeof EVENT_STATUSES)[number];
  date: string;
  mode: (typeof EVENT_MODES)[number];
  location: string;
  fee: string;
  summary: string;
  details: Record<string, unknown>;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  const title = readString(body, 'title', { min: 2, max: 160, required: true, label: 'Title' });
  if (!title.ok) return title;

  const type = readEnum(body, 'type', EVENT_TYPES, 'Event type', 'Hackathon');
  if (!type.ok) return type;

  const status = readEnum(body, 'status', EVENT_STATUSES, 'Event status', 'Upcoming');
  if (!status.ok) return status;

  const date = readString(body, 'date', { min: 2, max: 80, required: true, label: 'Event date' });
  if (!date.ok) return date;

  const mode = readEnum(body, 'mode', EVENT_MODES, 'Event mode', 'Hybrid');
  if (!mode.ok) return mode;

  const location = readString(body, 'location', { min: 2, max: 200, required: true, label: 'Location' });
  if (!location.ok) return location;

  const fee = readString(body, 'fee', { max: 60, required: false, label: 'Fee' });
  if (!fee.ok) return fee;

  const summary = readString(body, 'summary', { max: 4000, required: false, label: 'Summary' });
  if (!summary.ok) return summary;

  const details: Record<string, unknown> = {};
  if (body.details !== undefined) {
    if (!isPlainObject(body.details)) {
      return { ok: false, error: 'Event details must be an object.' };
    }

    for (const urlField of ['bannerUrl', 'pdfUrl'] as const) {
      const val = body.details[urlField];
      if (val !== undefined && val !== null && val !== '') {
        if (typeof val !== 'string' || val.length > 500 || !isSafeUrl(val, true)) {
          return { ok: false, error: `Invalid ${urlField} URL.` };
        }
        details[urlField] = val.trim();
      }
    }

    const wa = body.details.whatsappGroupLink;
    if (wa !== undefined && wa !== null && wa !== '') {
      if (typeof wa !== 'string' || wa.length > 500 || !isSafeUrl(wa, false)) {
        return { ok: false, error: 'Invalid WhatsApp group link URL.' };
      }
      details.whatsappGroupLink = wa.trim();
    }

    for (const textField of ['pdfName', 'whatsappNotice', 'declarationText'] as const) {
      const val = body.details[textField];
      if (val !== undefined && val !== null && val !== '') {
        if (typeof val !== 'string' || val.length > 2000) {
          return { ok: false, error: `${textField} must be a string up to 2000 characters.` };
        }
        details[textField] = val.trim();
      }
    }

    for (const arrField of ['problemStatements', 'schedule', 'rules', 'prizes'] as const) {
      const val = body.details[arrField];
      if (val !== undefined) {
        if (!Array.isArray(val) || val.length > 50) {
          return { ok: false, error: `${arrField} must be an array of at most 50 items.` };
        }
        details[arrField] = val;
      }
    }
  }

  return {
    ok: true,
    data: {
      title: title.data,
      type: type.data,
      status: status.data,
      date: date.data,
      mode: mode.data,
      location: location.data,
      fee: fee.data || 'Free',
      summary: summary.data,
      details,
    },
  };
}

export function validateEventRegistrationBody(body: unknown): ValidationResult<{
  fullName: string;
  email: string;
  mobileNumber: string;
  gender: (typeof GENDERS)[number];
  dateOfBirth: string;
  qualification: string;
  institution: string;
  department: (typeof DEPARTMENTS)[number];
  designation: (typeof DESIGNATIONS)[number];
  experience: string;
  whatsappConfirmed: true;
  declarationConfirmed: true;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  const fullName = readString(body, 'fullName', { min: 2, max: 120, required: true, label: 'Full name' });
  if (!fullName.ok) return fullName;

  const email = readString(body, 'email', { min: 5, max: 180, required: true, pattern: EMAIL_RE, label: 'Email address' });
  if (!email.ok) return email;

  const mobileNumber = readString(body, 'mobileNumber', {
    min: 10,
    max: 10,
    required: true,
    pattern: PHONE_10_RE,
    label: 'Mobile number',
  });
  if (!mobileNumber.ok) {
    return { ok: false, error: 'Mobile number must be exactly 10 digits.' };
  }

  const gender = readEnum(body, 'gender', GENDERS, 'Gender');
  if (!gender.ok) return gender;

  const dateOfBirth = readString(body, 'dateOfBirth', {
    min: 10,
    max: 10,
    required: true,
    pattern: ISO_DATE_RE,
    label: 'Date of birth',
  });
  if (!dateOfBirth.ok) return dateOfBirth;
  const parsedDob = new Date(`${dateOfBirth.data}T00:00:00Z`);
  if (Number.isNaN(parsedDob.getTime()) || parsedDob > new Date()) {
    return { ok: false, error: 'Date of birth must be a valid past date.' };
  }

  const qualification = readString(body, 'qualification', { min: 2, max: 120, required: true, label: 'Educational qualification' });
  if (!qualification.ok) return qualification;

  const institution = readString(body, 'institution', { min: 2, max: 200, required: true, label: 'Institution / College name' });
  if (!institution.ok) return institution;

  const department = readEnum(body, 'department', DEPARTMENTS, 'Department / Discipline');
  if (!department.ok) return department;

  const designation = readEnum(body, 'designation', DESIGNATIONS, 'Designation');
  if (!designation.ok) return designation;

  const experience = readString(body, 'experience', { min: 1, max: 120, required: true, label: 'Experience' });
  if (!experience.ok) return experience;

  if (body.whatsappConfirmed !== true || body.declarationConfirmed !== true) {
    return {
      ok: false,
      error: 'Both confirmation checkboxes are required to submit registration.',
    };
  }

  return {
    ok: true,
    data: {
      fullName: fullName.data,
      email: email.data.toLowerCase(),
      mobileNumber: mobileNumber.data,
      gender: gender.data,
      dateOfBirth: dateOfBirth.data,
      qualification: qualification.data,
      institution: institution.data,
      department: department.data,
      designation: designation.data,
      experience: experience.data,
      whatsappConfirmed: true,
      declarationConfirmed: true,
    },
  };
}

export function validateCircularBody(body: unknown): ValidationResult<{
  title: string;
  category: string;
  summary: string;
  body: string[];
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  const title = readString(body, 'title', { min: 2, max: 200, required: true, label: 'Title' });
  if (!title.ok) return title;

  const category = readString(body, 'category', { max: 80, required: false, label: 'Category' });
  if (!category.ok) return category;

  const summary = readString(body, 'summary', { min: 2, max: 2000, required: true, label: 'Summary' });
  if (!summary.ok) return summary;

  let lines: string[] = [summary.data];
  if (body.body !== undefined) {
    if (!Array.isArray(body.body) || body.body.length > 50 || !body.body.every((x) => typeof x === 'string' && x.length <= 2000)) {
      return { ok: false, error: 'Circular body must be an array of strings.' };
    }
    lines = body.body;
  }

  return {
    ok: true,
    data: {
      title: title.data,
      category: category.data || 'Announcement',
      summary: summary.data,
      body: lines,
    },
  };
}

export function validateCredentialBody(body: unknown): ValidationResult<{
  kind: (typeof CREDENTIAL_KINDS)[number];
  holderName: string;
  email: string;
  program: string;
  roleOrAward: string;
}> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  const kind = readEnum(body, 'kind', CREDENTIAL_KINDS, 'Kind', 'Certificate');
  if (!kind.ok) return kind;

  const holderName = readString(body, 'holderName', { min: 2, max: 120, required: true, label: 'Holder name' });
  if (!holderName.ok) return holderName;

  const email = readString(body, 'email', { max: 180, required: false, pattern: EMAIL_RE, label: 'Email' });
  if (!email.ok) return email;

  const program = readString(body, 'program', { min: 2, max: 200, required: true, label: 'Program' });
  if (!program.ok) return program;

  const roleOrAward = readString(body, 'roleOrAward', { max: 160, required: false, label: 'Role or award' });
  if (!roleOrAward.ok) return roleOrAward;

  return {
    ok: true,
    data: {
      kind: kind.data,
      holderName: holderName.data,
      email: email.data.toLowerCase(),
      program: program.data,
      roleOrAward: roleOrAward.data || 'Verified Completion',
    },
  };
}

export function validateUploadBody(
  body: unknown
): ValidationResult<{ dataUrl: string; fileName: string }> {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request body.' };

  if (typeof body.dataUrl !== 'string' || body.dataUrl.length < 20) {
    return { ok: false, error: 'Invalid file payload.' };
  }

  const rawName = typeof body.fileName === 'string' ? body.fileName.trim() : 'file';
  // Strip any path separators or control characters
  const safeName = rawName.replace(/[\\/:\0<>|"?*]/g, '_').slice(0, 120) || 'file';

  return { ok: true, data: { dataUrl: body.dataUrl, fileName: safeName } };
}
