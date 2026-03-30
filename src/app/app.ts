import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './Shared/Component/Footer/Footer.component';
import { NavbarComponent } from './Shared/Component/Navbar/Navbar.component';
import { DeleteModalComponent } from './Shared/Component/deleteModal/deleteModal.component';
import { Global_spinnerComponent } from './Shared/Component/global_spinner/global_spinner.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DeleteModalComponent, Global_spinnerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('HMS_FrontEnd');
}
