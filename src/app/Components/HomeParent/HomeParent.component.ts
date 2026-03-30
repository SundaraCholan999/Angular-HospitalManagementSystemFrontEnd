import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-HomeParent',
  template: `<router-outlet></router-outlet>`,
  imports: [RouterOutlet],
})
export class HomeParentComponent {
  constructor() {}
}
