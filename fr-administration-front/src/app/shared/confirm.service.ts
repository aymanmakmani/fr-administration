import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import { ConfirmDialog, ConfirmOptions } from './confirm-dialog';

/** Ouvre une boîte de confirmation et renvoie true si l'utilisateur confirme. */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly dialog = inject(MatDialog);

  confirm(options: ConfirmOptions): Observable<boolean> {
    return this.dialog
      .open(ConfirmDialog, { data: options, width: '420px' })
      .afterClosed()
      .pipe(map((result) => result === true));
  }
}
