import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransporteurList } from './transporteur-list';

describe('TransporteurList', () => {
  let component: TransporteurList;
  let fixture: ComponentFixture<TransporteurList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransporteurList],
    }).compileComponents();

    fixture = TestBed.createComponent(TransporteurList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
