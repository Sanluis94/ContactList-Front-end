export interface Contact {
  id: number;
  contact: string;
  contactType: number;
  personId: number;
}

export interface PersonInput {
  name: string;
  email: string;
  phone: string;
  zipCode: string;
  address: string;
  city: string;
  state: string;
  active: boolean;
  contactType: number;
}

export interface Person extends PersonInput {
  id: number;
  contacts: Contact[] | null;
}
