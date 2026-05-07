import { TestBed } from '@angular/core/testing';

import { MesCommandes } from './mes-commandes';

describe('MesCommandes', () => {
  let service: MesCommandes;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MesCommandes);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
