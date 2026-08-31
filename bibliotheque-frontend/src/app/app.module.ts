import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { ActivateAccountComponent } from './pages/activate-account/activate-account.component';
import { LibraryBackgroundComponent } from './pages/library-background/library-background.component';
import { TwoFactorComponent } from './pages/two-factor/two-factor.component';
import { AdminLayoutComponent } from './pages/dashboard/admin-dashboard/admin-layout/admin-layout.component';
import { UserLayoutComponent } from './pages/dashboard/user-dashboard/user-layout/user-layout.component';
import { AdminDashboardComponent } from './pages/dashboard/admin-dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './pages/dashboard/user-dashboard/user-dashboard.component';
import { UserManagementComponent } from './pages/dashboard/admin-dashboard/user-management/user-management.component';
import { BookManagementComponent } from './pages/dashboard/admin-dashboard/book-management/book-management.component';
import { BookCatalogComponent } from './pages/dashboard/user-dashboard/book-catalog/book-catalog.component';
import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { MyReservationsComponent } from './my-reservations-component/my-reservations-component.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent,
    ActivateAccountComponent,
    LibraryBackgroundComponent,
    TwoFactorComponent,
    AdminLayoutComponent,
    UserLayoutComponent,
    AdminDashboardComponent,
    UserDashboardComponent,
    UserManagementComponent,
    BookManagementComponent,
    BookCatalogComponent,
    MyReservationsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }