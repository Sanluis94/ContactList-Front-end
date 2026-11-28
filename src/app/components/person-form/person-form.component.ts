import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PersonService } from '../../services/person.service';
import { PersonInput } from '../../models/person';
import { finalize } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-person-form',
  templateUrl: './person-form.component.html',
  styleUrls: ['./person-form.component.scss']
})
export class PersonFormComponent implements OnInit {
  personForm: FormGroup;
  isEditing = false;
  personId?: number;
  loading = false;
  saving = false;
  loadFailed = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private personService: PersonService,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {
    this.personForm = this.fb.group({
      active: [true],
      address: ['', Validators.required],
      city: ['', Validators.required],
      contactType: [null, Validators.required], 
      email: ['', [Validators.required, Validators.email]],
      name: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10,11}$')]],
      state: ['', Validators.required],
      zipCode: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
    });
  }

  ngOnInit(): void {
    this.personId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.personId) {
      this.isEditing = true;
      this.loading = true;
      this.personService.getPersonById(this.personId).pipe(
        finalize(() => this.loading = false)
      ).subscribe({
        next: person => this.personForm.reset(person),
        error: () => {
          this.loadFailed = true;
          this.errorMessage = 'Could not load this person. Return to the list and try again.';
        }
      });
    }
  }

  onSubmit(): void {
    if (this.loading || this.saving || this.loadFailed) return;
    if (this.personForm.invalid) {
      this.personForm.markAllAsTouched();
      return;
    }

    const person: PersonInput = this.personForm.value;
    const request = this.personId
      ? this.personService.updatePerson(this.personId, person)
      : this.personService.createPerson(person);

    this.saving = true;
    this.errorMessage = '';
    request.pipe(finalize(() => this.saving = false)).subscribe({
      next: () => void this.router.navigate(['/person-table']),
      error: () => this.errorMessage = 'Could not save. Your changes are still here; try again.'
    });
  }

  fetchAddress(): void {
    const zipCode = this.personForm.get('zipCode')?.value;
    if (zipCode.length === 8) {
      this.http.get<any>(`https://viacep.com.br/ws/${zipCode}/json/`).subscribe(data => {
        if (!data.erro) {
          this.personForm.patchValue({
            address: `${data.logradouro}, ${data.bairro}`,
            city: data.localidade,
            state: data.uf
          });
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/person-table']);
  }
}
