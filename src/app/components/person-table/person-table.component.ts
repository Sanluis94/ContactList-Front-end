import { Component, OnInit } from '@angular/core'; 
import { Router } from '@angular/router'; 
import { PersonService } from '../../services/person.service'; 
import { finalize } from 'rxjs';
import { Person } from '../../models/person'; 

@Component({
  selector: 'app-person-table',
  templateUrl: './person-table.component.html',
  styleUrls: ['./person-table.component.scss']
})
export class PersonTableComponent implements OnInit { 
  people: Person[] = [];
  loading = false;
  loadError = false;
  deleteError = false;
  deleting = new Set<number>(); 

  constructor(private personService: PersonService, private router: Router) {}

  ngOnInit(): void {
    this.loadPeople(); 
  }

  loadPeople(): void {
    if (this.loading) return;
    this.loading = true;
    this.loadError = false;
    this.personService.getPeople().pipe(finalize(() => this.loading = false)).subscribe({
      next: people => this.people = people,
      error: () => this.loadError = true
    });
  }

  contactValues(person: Person): string {
    return person.contacts?.map(contact => contact.contact).join(', ') || 'Nenhum';
  }

  editPerson(id: number): void {
    this.router.navigate(['/person-form', id]); 
  }

  deletePerson(id: number): void {
    if (this.deleting.has(id) || !confirm('Delete this person?')) return;
    this.deleteError = false;
    this.deleting.add(id);
    this.personService.deletePerson(id).pipe(finalize(() => this.deleting.delete(id))).subscribe({
      next: () => this.people = this.people.filter(person => person.id !== id),
      error: () => this.deleteError = true
    });
  }

  addPerson(): void {
    this.router.navigate(['/person-form']);
  }
}
