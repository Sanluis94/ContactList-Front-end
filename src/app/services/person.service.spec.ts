import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PersonInput } from '../models/person';
import { PersonService } from './person.service';

describe('PersonService write contract', () => {
  let api: PersonService;
  let http: HttpTestingController;
  const endpoint = 'http://localhost:8080/api/people';
  const person: PersonInput = {
    name: 'Test Person', email: 'test@example.com', phone: '11999999999',
    address: 'Test Street', zipCode: '01001000', city: 'Sao Paulo',
    state: 'SP', active: true, contactType: 2
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    api = TestBed.inject(PersonService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends the edit payload and accepts a plain-text success response', () => {
    api.updatePerson(7, person).subscribe(body => expect(body).toBe('Updated'));
    const request = http.expectOne(endpoint + '/7');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(person);
    expect(request.request.responseType).toBe('text');
    request.flush('Updated');
  });

  it('accepts a plain-text delete confirmation', () => {
    api.deletePerson(7).subscribe(body => expect(body).toBe('Deleted'));
    const request = http.expectOne(endpoint + '/7');
    expect(request.request.method).toBe('DELETE');
    expect(request.request.responseType).toBe('text');
    request.flush('Deleted');
  });
});
