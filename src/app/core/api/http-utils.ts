import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';

import { environment } from '../../../environments/environment';

export type Params = Record<string, string | undefined>;

/** Drops empty/undefined query params. */
export const clean = (p: Params): Record<string, string> =>
  Object.fromEntries(Object.entries(p).filter(([, v]) => !!v)) as Record<string, string>;

/** Base class for all domain API services. */
export abstract class BaseApi {
  protected readonly http = inject(HttpClient);
  protected readonly base = environment.apiUrl;
}
