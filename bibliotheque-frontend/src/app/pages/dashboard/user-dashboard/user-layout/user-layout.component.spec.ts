import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { UserLayoutComponent } from './user-layout.component';
import { AuthService } from '../../../../services/auth.service';

describe('UserLayoutComponent', () => {
  let component: UserLayoutComponent;
  let fixture: ComponentFixture<UserLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [UserLayoutComponent],
      providers: [
        { provide: AuthService, useValue: { getUserEmail: () => 'jean@test.com', logout: jasmine.createSpy('logout') } }
      ]
    });
    fixture = TestBed.createComponent(UserLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the user email', () => {
    expect(component.userEmail).toBe('jean@test.com');
  });
});