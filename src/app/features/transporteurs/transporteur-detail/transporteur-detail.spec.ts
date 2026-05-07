import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransporteurDetail } from './transporteur-detail';

describe('TransporteurDetail', () => {
  let component: TransporteurDetail;
  let fixture: ComponentFixture<TransporteurDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransporteurDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(TransporteurDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
