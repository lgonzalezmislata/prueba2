import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { ComunidadAutonoma } from '../../../../api/comunidad-autonoma/comunidad-autonoma.model';
import { ConfiguracionDialogo } from '../../../../shared/ui/componentes/dialogo/dialogo';
import {
  DatosDialogoComunidadAutonoma,
  DialogoComunidadAutonoma,
  ModoDialogoComunidadAutonoma,
} from './dialogo-comunidad-autonoma';

export type { DatosDialogoComunidadAutonoma, ModoDialogoComunidadAutonoma };

@Injectable({ providedIn: 'root' })
export class DialogoComunidadAutonomaService {
  private readonly dialog = inject(MatDialog);

  /**
   * Abre el diálogo de una comunidad autónoma: `detalle` en lectura (con botón Editar), `crear` con el
   * formulario vacío y `editar` con el formulario de la comunidad (el código no se puede cambiar).
   * Devuelve la comunidad guardada, o `null` si se cierra sin guardar (la ×, Escape, el fondo, Cancelar o Cerrar).
   */
  async open(
    configuracion: ConfiguracionDialogo,
    modo: ModoDialogoComunidadAutonoma,
    comunidadAutonoma?: ComunidadAutonoma,
  ): Promise<ComunidadAutonoma | null> {
    const data: DatosDialogoComunidadAutonoma = { titulo: configuracion.titulo, modo, comunidadAutonoma };
    const referencia = this.dialog.open<
      DialogoComunidadAutonoma,
      DatosDialogoComunidadAutonoma,
      ComunidadAutonoma | null
    >(DialogoComunidadAutonoma, {
      data,
      width: configuracion.width ?? '480px',
      maxWidth: configuracion.maxWidth ?? '90vw',
      ariaLabel: configuracion.titulo,
      autoFocus: 'dialog',
    });
    // La × (mat-dialog-close sin valor) y el fondo cierran con '' o undefined: solo cuenta una comunidad guardada
    return (await firstValueFrom(referencia.afterClosed())) || null;
  }
}
