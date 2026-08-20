import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-activate-account',
  templateUrl: './activate-account.component.html',
  styleUrls: ['./activate-account.component.scss']
})
export class ActivateAccountComponent implements OnInit {

  isLoading: boolean = true;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.isLoading = false;
      this.errorMessage = 'Lien d\'activation invalide ou incomplet.';
      return;
    }

    this.authService.activateAccount(token).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = response?.message || 'Compte activé avec succès.';
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'L\'activation a échoué. Vérifiez le lien reçu par email.';
      }
    });
  }
}