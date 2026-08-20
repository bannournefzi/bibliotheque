export interface RegisterRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  region?: string | null;
}

export interface AuthenticationRequest {
  email: string;
  password: string;
}

export interface AuthenticationResponse {
  token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface UserProfile {
  firstname: string;
  lastname: string;
  email: string;
  role: string;
}

export interface AdminDashboardResponse {
  message: string;
  role: string;
}

export interface UserResponse {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
  enabled: boolean;
  createdAt: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  region: string | null;
}

export interface CreateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: string;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  region?: string | null;
}

export interface UpdateUserRequest {
  firstname: string;
  lastname: string;
  email: string;
  role: string;
  enabled: boolean;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  region?: string | null;
}

// 24 gouvernorats tunisiens — libellés français
export const REGIONS: { value: string; label: string }[] = [
  { value: 'ARIANA', label: 'Ariana' },
  { value: 'BEJA', label: 'Béja' },
  { value: 'BEN_AROUS', label: 'Ben Arous' },
  { value: 'BIZERTE', label: 'Bizerte' },
  { value: 'GABES', label: 'Gabès' },
  { value: 'GAFSA', label: 'Gafsa' },
  { value: 'JENDOUBA', label: 'Jendouba' },
  { value: 'KAIROUAN', label: 'Kairouan' },
  { value: 'KASSERINE', label: 'Kasserine' },
  { value: 'KEBILI', label: 'Kébili' },
  { value: 'LE_KEF', label: 'Le Kef' },
  { value: 'MAHDIA', label: 'Mahdia' },
  { value: 'MANOUBA', label: 'Manouba' },
  { value: 'MEDENINE', label: 'Médenine' },
  { value: 'MONASTIR', label: 'Monastir' },
  { value: 'NABEUL', label: 'Nabeul' },
  { value: 'SFAX', label: 'Sfax' },
  { value: 'SIDI_BOUZID', label: 'Sidi Bouzid' },
  { value: 'SILIANA', label: 'Siliana' },
  { value: 'SOUSSE', label: 'Sousse' },
  { value: 'TATAOUINE', label: 'Tataouine' },
  { value: 'TOZEUR', label: 'Tozeur' },
  { value: 'TUNIS', label: 'Tunis' },
  { value: 'ZAGHOUAN', label: 'Zaghouan' }
];