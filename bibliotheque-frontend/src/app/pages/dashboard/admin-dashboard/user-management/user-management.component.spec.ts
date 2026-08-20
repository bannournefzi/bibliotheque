import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { UserManagementComponent } from './user-management.component';
import { UserService } from '../../../../services/user.service';

describe('UserManagementComponent', () => {
  let component: UserManagementComponent;
  let fixture: ComponentFixture<UserManagementComponent>;

  const mockUsers = [
    { id: 1, firstname: 'Jean', lastname: 'Dupont', email: 'jean@test.com', role: 'USER', enabled: true, createdAt: '2026-01-01T10:00:00', dateOfBirth: null, phoneNumber: null, region: null },
    { id: 2, firstname: 'Marie', lastname: 'Martin', email: 'marie@test.com', role: 'ADMIN', enabled: false, createdAt: null, dateOfBirth: '1990-05-01', phoneNumber: '55123456', region: 'TUNIS' }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, FormsModule],
      declarations: [UserManagementComponent],
      providers: [
        {
          provide: UserService,
          useValue: {
            getUsers: () => of(mockUsers),
            createUser: () => of({}),
            updateUser: () => of({}),
            deleteUser: () => of({})
          }
        }
      ]
    });
    fixture = TestBed.createComponent(UserManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load users on init', () => {
    expect(component.users.length).toBe(2);
    expect(component.filteredUsers.length).toBe(2);
  });

  it('should filter users by search term', () => {
    component.searchTerm = 'marie';
    component.applyFilter();
    expect(component.filteredUsers.length).toBe(1);
    expect(component.filteredUsers[0].email).toBe('marie@test.com');
  });

  it('should open the modal in create mode', () => {
    component.openCreateModal();
    expect(component.showModal).toBeTrue();
    expect(component.editMode).toBeFalse();
  });

  it('should open the modal in edit mode with pre-filled values', () => {
    component.openEditModal(mockUsers[0]);
    expect(component.showModal).toBeTrue();
    expect(component.editMode).toBeTrue();
    expect(component.userForm.get('email')?.value).toBe('jean@test.com');
  });

  it('should display an API error message in the form', () => {
    spyOn(TestBed.inject(UserService), 'createUser').and.returnValue(
      throwError(() => ({ error: { message: 'Un compte existe déjà avec cet email' } }))
    );
    component.openCreateModal();
    component.userForm.patchValue({
      firstname: 'Test', lastname: 'Test', email: 'jean@test.com', password: 'password1', role: 'USER'
    });
    component.onSubmit();
    expect(component.formError).toBe('Un compte existe déjà avec cet email');
  });
});