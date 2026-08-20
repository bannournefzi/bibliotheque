import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { ActivateAccountComponent } from './activate-account.component';
import { AuthService } from '../../services/auth.service';
import { LibraryBackgroundComponent } from '../library-background/library-background.component';

describe('ActivateAccountComponent', () => {
  let component: ActivateAccountComponent;
  let fixture: ComponentFixture<ActivateAccountComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ActivateAccountComponent, LibraryBackgroundComponent],
      providers: [
        { provide: AuthService, useValue: { activateAccount: () => of({ message: 'ok' }) } },
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: { get: () => 'test-token' } } } }
      ]
    });
    fixture = TestBed.createComponent(ActivateAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});