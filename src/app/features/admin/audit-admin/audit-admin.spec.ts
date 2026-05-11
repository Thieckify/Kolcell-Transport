import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditAdmin } from './audit-admin';

describe('AuditAdmin', () => {
  let component: AuditAdmin;
  let fixture: ComponentFixture<AuditAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditAdmin],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditAdmin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
