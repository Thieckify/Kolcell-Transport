import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LivraisonsTransporteur } from './livraisons-transporteur';

describe('LivraisonsTransporteur', () => {
  let component: LivraisonsTransporteur;
  let fixture: ComponentFixture<LivraisonsTransporteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LivraisonsTransporteur],
    }).compileComponents();

    fixture = TestBed.createComponent(LivraisonsTransporteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
