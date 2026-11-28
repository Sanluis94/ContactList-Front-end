import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject } from 'rxjs';
import { Person } from '../../models/person';
import { PersonService } from '../../services/person.service';
import { PersonFormComponent } from './person-form.component';

describe('PersonFormComponent', () => {
  let fixture: ComponentFixture<PersonFormComponent>;
  let api: jasmine.SpyObj<PersonService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<PersonService>('PersonService', ['createPerson']);
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, RouterTestingModule, HttpClientTestingModule],
      declarations: [PersonFormComponent],
      providers: [{ provide: PersonService, useValue: api }]
    });
    fixture = TestBed.createComponent(PersonFormComponent);
    fixture.detectChanges();
  });

  it('normalizes a formatted CEP and prevents duplicate requests while saving', () => {
    const request = new Subject<Person>();
    api.createPerson.and.returnValue(request);
    const form = fixture.componentInstance;
    form.personForm.patchValue({
      name: 'Test', email: 'test@example.com', phone: '11999999999',
      city: 'Sao Paulo', state: 'SP', address: 'Example Street', zipCode: '01001-000', contactType: 2
    });
    form.onSubmit();
    form.onSubmit();
    expect(api.createPerson).toHaveBeenCalledTimes(1);
    expect(api.createPerson.calls.mostRecent().args[0].zipCode).toBe('01001000');
    request.error(new Error('Network failure'));
    expect(form.saving).toBeFalse();
    expect(form.errorMessage).toContain('Your changes are still here');
    expect(form.personForm.value.name).toBe('Test');
  });
});
