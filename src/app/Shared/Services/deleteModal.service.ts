import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { DeleteModalPayload } from '../Interfaces/interface';

@Injectable({
  providedIn: 'root',
})
export class DeleteModalService {
  private modalState = new BehaviorSubject<DeleteModalPayload | null>(null);
  moadal$ = this.modalState.asObservable();

  open(playload: DeleteModalPayload) {
    this.modalState.next(playload);
  }

  close() {
    this.modalState.next(null);
  }
}
