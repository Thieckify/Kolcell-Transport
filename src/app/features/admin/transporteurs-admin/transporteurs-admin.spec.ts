import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransporteursAdmin } from './transporteurs-admin';

describe('TransporteursAdmin', () => {
  let component: TransporteursAdmin;
  let fixture: ComponentFixture<TransporteursAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransporteursAdmin],
    }).compileComponents();

    fixture = TestBed.createComponent(TransporteursAdmin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
