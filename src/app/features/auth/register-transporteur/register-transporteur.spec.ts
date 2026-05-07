import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterTransporteur } from './register-transporteur';

describe('RegisterTransporteur', () => {
  let component: RegisterTransporteur;
  let fixture: ComponentFixture<RegisterTransporteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterTransporteur],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterTransporteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
