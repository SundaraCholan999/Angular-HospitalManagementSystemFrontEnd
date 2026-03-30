import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../../Shared/Component/Navbar/Navbar.component';
import { FooterComponent } from '../../Shared/Component/Footer/Footer.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  templateUrl: './main_layout.component.html',
})
export class MainLayoutComponent {}
