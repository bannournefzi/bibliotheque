import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyReservationsComponentComponent } from './my-reservations-component.component';

describe('MyReservationsComponentComponent', () => {
  let component: MyReservationsComponentComponent;
  let fixture: ComponentFixture<MyReservationsComponentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MyReservationsComponentComponent]
    });
    fixture = TestBed.createComponent(MyReservationsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
