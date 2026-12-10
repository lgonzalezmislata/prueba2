import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, Signal } from '@angular/core';
import { Observable } from 'rxjs';

import { apiUrl } from '../api';
import { ComunidadAutonoma } from './comunidad-autonoma.model';

const RECURSO = 'comunidades-autonomas';

// ComunidadAutonomaController: las lecturas devuelven un httpResource y las escrituras un Observable.
@Injectable({ providedIn: 'root' })
export class ComunidadAutonomaApi {
  private readonly http = inject(HttpClient);

  getComunidadesAutonomas() {
    return httpResource<ComunidadAutonoma[] | null>(() => apiUrl(RECURSO));
  }

  getComunidadAutonoma(id: Signal<string>) {
    return httpResource<ComunidadAutonoma | null>(() => apiUrl(RECURSO, id()));
  }

  create(comunidad: ComunidadAutonoma): Observable<ComunidadAutonoma> {
    return this.http.post<ComunidadAutonoma>(apiUrl(RECURSO), comunidad);
  }

  update(codigo: string, nombre: string): Observable<ComunidadAutonoma> {
    return this.http.put<ComunidadAutonoma>(apiUrl(RECURSO, codigo), { codigo, nombre });
  }

  delete(codigo: string): Observable<void> {
    return this.http.delete<void>(apiUrl(RECURSO, codigo));
  }
}
