import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommandesAdmin } from './commandes-admin';

describe('CommandesAdmin', () => {
  let component: CommandesAdmin;
  let fixture: ComponentFixture<CommandesAdmin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommandesAdmin],
    }).compileComponents();

    fixture = TestBed.createComponent(CommandesAdmin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
