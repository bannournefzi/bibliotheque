import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { REGIONS, UserResponse } from '../../../../models/user.model';
import { UserService } from '../../../../services/user.service';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {

  readonly regions = REGIONS;

  users: UserResponse[] = [];
  filteredUsers: UserResponse[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  showModal: boolean = false;
  editMode: boolean = false;
  editingUserId: number | null = null;
  formError: string = '';
  isSaving: boolean = false;

  pendingDeleteId: number | null = null;
  expandedUserId: number | null = null;

  userForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private userService: UserService
  ) {
    this.userForm = this.fb.group({
      firstname: ['', [Validators.required]],
      lastname: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      role: ['USER', [Validators.required]],
      dateOfBirth: [''],
      phoneNumber: ['', [Validators.pattern(/^(2|4|5|9)[0-9]{7}$/)]],
      region: ['']
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.applyFilter();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Impossible de charger la liste des utilisateurs.';
      }
    });
  }

  applyFilter(): void {
    const term = this.searchTerm.trim().toLowerCase();
    this.filteredUsers = term
      ? this.users.filter(user =>
          user.firstname.toLowerCase().includes(term)
          || user.lastname.toLowerCase().includes(term)
          || user.email.toLowerCase().includes(term))
      : this.users;
  }

  openCreateModal(): void {
    this.editMode = false;
    this.editingUserId = null;
    this.formError = '';
    this.userForm.reset({ role: 'USER' });
    this.setPasswordRequired(true);
    this.showModal = true;
  }

  openEditModal(user: UserResponse): void {
    this.editMode = true;
    this.editingUserId = user.id;
    this.formError = '';
    this.userForm.patchValue({
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
      dateOfBirth: user.dateOfBirth ?? '',
      phoneNumber: user.phoneNumber ?? '',
      region: user.region ?? ''
    });
    this.setPasswordRequired(false);
    this.showModal = true;
  }

  toggleDetails(userId: number): void {
    this.expandedUserId = this.expandedUserId === userId ? null : userId;
  }

  regionLabel(region: string | null): string {
    return this.regions.find(item => item.value === region)?.label ?? '';
  }

  closeModal(): void {
    this.showModal = false;
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.formError = '';

    if (this.editMode) {
      this.updateUser();
    } else {
      this.createUser();
    }
  }

  toggleDeleteConfirm(userId: number): void {
    this.pendingDeleteId = this.pendingDeleteId === userId ? null : userId;
  }

  confirmDelete(): void {
    if (this.pendingDeleteId === null) {
      return;
    }

    this.userService.deleteUser(this.pendingDeleteId).subscribe({
      next: () => {
        this.pendingDeleteId = null;
        this.successMessage = 'Utilisateur supprimé avec succès.';
        this.loadUsers();
      },
      error: (err) => {
        this.pendingDeleteId = null;
        this.errorMessage = err.error?.message || 'La suppression a échoué.';
      }
    });
  }

  private createUser(): void {
    const { firstname, lastname, email, password, role, dateOfBirth, phoneNumber, region } = this.userForm.value;

    this.userService.createUser({
      firstname,
      lastname,
      email,
      password,
      role,
      dateOfBirth: dateOfBirth || null,
      phoneNumber: phoneNumber || null,
      region: region || null
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.showModal = false;
        this.successMessage = 'Utilisateur créé avec succès.';
        this.loadUsers();
      },
      error: (err) => {
        this.isSaving = false;
        this.formError = err.error?.message || 'Une erreur est survenue lors de la création.';
      }
    });
  }

  private updateUser(): void {
    if (this.editingUserId === null) {
      return;
    }

    const { firstname, lastname, email, role, dateOfBirth, phoneNumber, region } = this.userForm.value;
    const current = this.users.find(user => user.id === this.editingUserId);
    const enabled = current?.enabled ?? true;

    this.userService.updateUser(this.editingUserId, {
      firstname,
      lastname,
      email,
      role,
      enabled,
      dateOfBirth: dateOfBirth || null,
      phoneNumber: phoneNumber || null,
      region: region || null
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.showModal = false;
        this.successMessage = 'Utilisateur modifié avec succès.';
        this.loadUsers();
      },
      error: (err) => {
        this.isSaving = false;
        this.formError = err.error?.message || 'Une erreur est survenue lors de la modification.';
      }
    });
  }

  private setPasswordRequired(required: boolean): void {
    const control = this.userForm.get('password');
    if (required) {
      control?.setValidators([Validators.required, Validators.minLength(8)]);
    } else {
      control?.clearValidators();
    }
    control?.updateValueAndValidity();
  }
}