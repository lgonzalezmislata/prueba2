import { Component, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';

import { mensajesError } from '../../../../api/api';
import { ComunidadAutonoma } from '../../../../api/comunidad-autonoma/comunidad-autonoma.model';
import { ComunidadAutonomaApi } from '../../../../api/comunidad-autonoma/comunidad-autonoma-api';
import { Columna } from '../../../../shared/ui/componentes/columna/columna';
import { Mensajes } from '../../../../shared/ui/componentes/mensajes/mensajes';
import { Recurso } from '../../../../shared/ui/componentes/recurso/recurso';
import { Tabla } from '../../../../shared/ui/componentes/tabla/tabla';
import { Titulo } from '../../../../shared/ui/componentes/titulo/titulo';
import { DialogoConfirmarService } from '../../../../shared/ui/dialogos/dialogo-confirmar/dialogo-confirmar-service';
import { MltPagina } from '../../../../shared/ui/layout/mlt-pagina/mlt-pagina';
import { DialogoComunidadAutonomaService } from '../../dialogos/dialogo-comunidad-autonoma/dialogo-comunidad-autonoma-service';

// Listado de comunidades autónomas: pulsar una fila abre su detalle, «Nueva comunidad» abre el alta y cada fila se puede borrar.
// Tras escribir (crear, editar o borrar) se recarga el recurso del listado.
@Component({
  imports: [MltPagina, Titulo, Mensajes, Recurso, Tabla, Columna, MatIcon],
  templateUrl: './comunidad-autonoma-listado.html',
})
export class ComunidadAutonomaListado {
  private readonly api = inject(ComunidadAutonomaApi);
  private readonly dialogoComunidadAutonoma = inject(DialogoComunidadAutonomaService);
  private readonly dialogoConfirmar = inject(DialogoConfirmarService);

  protected readonly recursoListado = this.api.getComunidadesAutonomas();
  protected readonly mensajes = signal<string[]>([]);

  protected async nueva(): Promise<void> {
    const guardada = await this.dialogoComunidadAutonoma.open({ titulo: 'Nueva comunidad autónoma' }, 'crear');
    if (guardada !== null) {
      this.recursoListado.reload();
    }
  }

  protected async abrir(comunidadAutonoma: ComunidadAutonoma): Promise<void> {
    const guardada = await this.dialogoComunidadAutonoma.open(
      { titulo: 'Comunidad autónoma' },
      'detalle',
      comunidadAutonoma,
    );
    if (guardada !== null) {
      this.recursoListado.reload();
    }
  }

  protected async borrar(comunidadAutonoma: ComunidadAutonoma): Promise<void> {
    const confirmado = await this.dialogoConfirmar.open(
      { titulo: 'Borrar comunidad autónoma' },
      `¿Quieres borrar «${comunidadAutonoma.nombre}»?`,
    );
    if (!confirmado) {
      return;
    }

    this.mensajes.set([]);
    try {
      await firstValueFrom(this.api.delete(comunidadAutonoma.codigo));
    } catch (error) {
      this.mensajes.set(mensajesError(error));
    }
    this.recursoListado.reload();
  }
}
