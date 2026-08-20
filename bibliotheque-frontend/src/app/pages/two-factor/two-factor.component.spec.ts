import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TwoFactorComponent } from './two-factor.component';
import { LibraryBackgroundComponent } from '../library-background/library-background.component';

describe('TwoFactorComponent', () => {
  let component: TwoFactorComponent;
  let fixture: ComponentFixture<TwoFactorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TwoFactorComponent, LibraryBackgroundComponent]
    });
    fixture = TestBed.createComponent(TwoFactorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reject an incomplete code', () => {
    component.onSubmit();
    expect(component.errorMessage).toContain('6 chiffres');
  });

  it('should accept a complete code', () => {
    component.otpValues = ['1', '2', '3', '4', '5', '6'];
    component.onSubmit();
    expect(component.isLoading).toBeTrue();
    expect(component.errorMessage).toBe('');
  });
});