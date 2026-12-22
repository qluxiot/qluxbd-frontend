import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Customer } from '../models';

import { BaseApi, clean } from './http-utils';

@Injectable({ providedIn: 'root' })
export class CustomersApi extends BaseApi {
  customers(search?: string): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.base}/customers`, { params: clean({ search }) });
  }
  createCustomer(b: unknown): Observable<Customer> {
    return this.http.post<Customer>(`${this.base}/customers`, b);
  }
  updateCustomer(id: string, b: unknown): Observable<Customer> {
    return this.http.patch<Customer>(`${this.base}/customers/${id}`, b);
  }
  deleteCustomer(id: string): Observable<object> {
    return this.http.delete(`${this.base}/customers/${id}`);
  }
}
