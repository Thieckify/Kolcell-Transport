import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommandeCreate } from './commande-create';

describe('CommandeCreate', () => {
  let component: CommandeCreate;
  let fixture: ComponentFixture<CommandeCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommandeCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(CommandeCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
