import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-DoctorParent',
  template: `<router-outlet></router-outlet>`,
  imports: [RouterOutlet],
})
export class DoctorParentComponent {
  constructor() {}
}
