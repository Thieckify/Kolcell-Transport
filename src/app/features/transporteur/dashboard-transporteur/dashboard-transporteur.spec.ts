import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardTransporteur } from './dashboard-transporteur';

describe('DashboardTransporteur', () => {
  let component: DashboardTransporteur;
  let fixture: ComponentFixture<DashboardTransporteur>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardTransporteur],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardTransporteur);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
