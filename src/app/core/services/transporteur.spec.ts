import { TestBed } from '@angular/core/testing';

import { Transporteur } from './transporteur';

describe('Transporteur', () => {
  let service: Transporteur;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Transporteur);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
