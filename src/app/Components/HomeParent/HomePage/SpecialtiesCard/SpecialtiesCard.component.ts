import { Component, Input, OnInit } from '@angular/core';
import { ISpecialtiesCard } from '../../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-SpecialtiesCard',
  templateUrl: './SpecialtiesCard.component.html',
  standalone: true,
})
export class SpecialtiesCardComponent {
  @Input() cardDetails!: ISpecialtiesCard;
}
