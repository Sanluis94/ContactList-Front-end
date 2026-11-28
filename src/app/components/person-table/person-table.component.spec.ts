import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject } from 'rxjs';
import { Person } from '../../models/person';
import { PersonService } from '../../services/person.service';
import { PersonTableComponent } from './person-table.component';

describe('PersonTableComponent', () => {
  let fixture: ComponentFixture<PersonTableComponent>;
  let api: jasmine.SpyObj<PersonService>;
  let response: Subject<Person[]>;

  beforeEach(() => {
    response = new Subject<Person[]>();
    api = jasmine.createSpyObj<PersonService>('PersonService', ['getPeople']);
    api.getPeople.and.returnValue(response);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [PersonTableComponent],
      providers: [{ provide: PersonService, useValue: api }]
    });
    fixture = TestBed.createComponent(PersonTableComponent);
    fixture.detectChanges();
  });

  it('offers a retry on failure and shows an empty list after recovery', () => {
    const view = fixture.nativeElement as HTMLElement;
    expect(view.querySelector('[role="status"]')?.textContent).toContain('Loading');
    response.error(new Error('Network failure'));
    fixture.detectChanges();
    expect(view.querySelector('[role="alert"]')?.textContent).toContain('Could not load');
    api.getPeople.and.returnValue(of([]));
    view.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    fixture.detectChanges();
    expect(view.textContent).toContain('No contacts yet');
    expect(view.querySelector('[role="alert"]')).toBeNull();
  });

  it('combines an accent-insensitive search with the active status filter', () => {
    const base = {
      address: '', zipCode: '', phone: '11999999999', email: 'test@example.com',
      state: 'SP', contactType: 1, contacts: [], city: 'Sorocaba'
    };
    response.next([
      { ...base, id: 1, name: 'Jo\u00e3o', active: true },
      { ...base, id: 2, name: 'Joana', active: false }
    ]);
    response.complete();
    fixture.componentInstance.query = 'JOAO sorocaba';
    fixture.componentInstance.status = 'active';
    fixture.detectChanges();
    const view = fixture.nativeElement as HTMLElement;
    expect(view.querySelectorAll('tbody tr').length).toBe(1);
    expect(view.querySelector('tbody')?.textContent).toContain('Jo\u00e3o');
    fixture.componentInstance.status = 'inactive';
    fixture.detectChanges();
    expect(view.querySelector('[role="status"]')?.textContent).toContain('No contacts match');
  });
});
