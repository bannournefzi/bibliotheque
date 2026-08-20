import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import {
  RegisterRequest,
  AuthenticationRequest,
  AuthenticationResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UserProfile,
  AdminDashboardResponse
} from '../models/user.model';
import { JwtPayload } from '../models/jwt-payload.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly authUrl = 'http://localhost:8081/auth';
  private readonly apiUrl = 'http://localhost:8081/api';
  private readonly TOKEN_KEY = 'token';
  private readonly ROLE_KEY = 'role';

  constructor(private http: HttpClient) {}

  register(request: RegisterRequest): Observable<any> {
    return this.http.post(`${this.authUrl}/register`, request);
  }

  login(request: AuthenticationRequest): Observable<AuthenticationResponse> {
    return this.http.post<AuthenticationResponse>(`${this.authUrl}/authenticate`, request)
      .pipe(
        tap(response => this.storeSession(response.token))
      );
  }

  forgotPassword(email: string): Observable<any> {
    const request: ForgotPasswordRequest = { email };
    return this.http.post(`${this.authUrl}/forgot-password`, request);
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
    const request: ResetPasswordRequest = { token, newPassword };
    return this.http.post(`${this.authUrl}/reset-password`, request);
  }

  activateAccount(token: string): Observable<any> {
    return this.http.get(`${this.authUrl}/activate-account`, { params: { token } });
  }

  getUserProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/user/dashboard`);
  }

  getAdminDashboardMessage(): Observable<AdminDashboardResponse> {
    return this.http.get<AdminDashboardResponse>(`${this.apiUrl}/admin/dashboard`);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.ROLE_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getUserRole(): string | null {
    return localStorage.getItem(this.ROLE_KEY);
  }

  getUserEmail(): string | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }
    try {
      return jwtDecode<JwtPayload>(token).sub ?? null;
    } catch {
      return null;
    }
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'ADMIN';
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !this.isTokenExpired();
  }

  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) {
      return true;
    }
    try {
      const payload = jwtDecode<JwtPayload>(token);
      if (!payload.exp) {
        return true;
      }
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  private storeSession(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    const payload = jwtDecode<JwtPayload>(token);
    localStorage.setItem(this.ROLE_KEY, payload.role ?? 'USER');
  }
}