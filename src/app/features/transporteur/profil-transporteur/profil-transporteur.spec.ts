import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfilTransporteur } from './profil-transporteur';

describe('ProfilTransporteur', () => {
  let component: ProfilTransporteur;
  let fixture: ComponentFixture<ProfilTransporteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilTransporteur],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilTransporteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
