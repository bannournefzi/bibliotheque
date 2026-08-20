import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LibraryBackgroundComponent } from './library-background.component';

describe('LibraryBackgroundComponent', () => {
  let component: LibraryBackgroundComponent;
  let fixture: ComponentFixture<LibraryBackgroundComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LibraryBackgroundComponent]
    });
    fixture = TestBed.createComponent(LibraryBackgroundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});