import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoterCommande } from './noter-commande';

describe('NoterCommande', () => {
  let component: NoterCommande;
  let fixture: ComponentFixture<NoterCommande>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoterCommande],
    }).compileComponents();

    fixture = TestBed.createComponent(NoterCommande);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
