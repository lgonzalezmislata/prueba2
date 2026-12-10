import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MainLayout } from './main-layout';

describe('MainLayout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('pinta la cabecera, el menú con Comunidades autónomas, el contenido y el pie', async () => {
    const fixture = TestBed.createComponent(MainLayout);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('mlt-cabecera mat-toolbar')?.textContent).toContain(
      'Comunidades, provincias y municipios',
    );
    const opcion = el.querySelector('mlt-menu-lateral a[href="/comunidades-autonomas"]');
    expect(opcion?.textContent).toContain('Comunidades autónomas');
    expect(el.querySelector('main router-outlet')).toBeTruthy();
    expect(el.querySelector('mlt-pie footer')).toBeTruthy();
  });
});
