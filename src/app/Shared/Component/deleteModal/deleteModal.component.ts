import { Component, OnInit } from '@angular/core';
import { DeleteModalService } from '../../Services/deleteModal.service';
import { CommonModule } from '@angular/common';
import { DeleteModalPayload } from '../../Interfaces/interface';
// import { NzModalModule } from 'ng-zorro-antd/modal';
// import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-delete-modal',
  templateUrl: './deleteModal.component.html',
  imports: [CommonModule],
  standalone: true,
})
export class DeleteModalComponent {
  payload: DeleteModalPayload | null = null;

  constructor(private _deleteModalService: DeleteModalService) {
    this._deleteModalService.moadal$.subscribe((data) => {
      this.payload = data;
    });
  }
  cancel() {
    this._deleteModalService.close();
  }
  confirm() {
    if (this.payload?.onConfirm) {
      this.payload.onConfirm();
    }
    this._deleteModalService.close();
  }
}
