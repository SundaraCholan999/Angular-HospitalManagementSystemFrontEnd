import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { LoadingService } from '../../Services/loading.service';

@Component({
  selector: 'app-global_spinner',
  templateUrl: './global_spinner.component.html',
  styleUrls: ['./global_spinner.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class Global_spinnerComponent {
  loading$: Observable<boolean>;

  constructor(private _loadingService: LoadingService) {
    this.loading$ = this._loadingService.loading$;
  }
}
