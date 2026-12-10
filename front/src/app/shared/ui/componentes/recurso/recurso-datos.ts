import { InjectionToken, Signal } from '@angular/core';

/**
 * Los datos de un `mlt-recurso`, para los componentes que lleva dentro (`mlt-tabla`...). `mlt-recurso` lo
 * proporciona y esos componentes lo inyectan de forma opcional: así reciben los datos sin que la página los pase.
 */
export const RECURSO_DATOS = new InjectionToken<Signal<unknown>>('RECURSO_DATOS');
