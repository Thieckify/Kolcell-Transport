import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemandesTransporteur } from './demandes-transporteur';

describe('DemandesTransporteur', () => {
  let component: DemandesTransporteur;
  let fixture: ComponentFixture<DemandesTransporteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemandesTransporteur],
    }).compileComponents();

    fixture = TestBed.createComponent(DemandesTransporteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
