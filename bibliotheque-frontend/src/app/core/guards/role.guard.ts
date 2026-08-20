import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRoles = route.data['roles'] as string[] | undefined;
    const userRole = this.authService.getUserRole();

    if (!requiredRoles || (userRole && requiredRoles.includes(userRole))) {
      return true;
    }

    if (userRole) {
      this.router.navigate([`/${userRole.toLowerCase()}/dashboard`]);
    } else {
      this.router.navigate(['/login']);
    }
    return false;
  }
}