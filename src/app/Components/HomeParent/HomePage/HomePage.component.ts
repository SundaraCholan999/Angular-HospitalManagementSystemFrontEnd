import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { SpecialtiesCardComponent } from './SpecialtiesCard/SpecialtiesCard.component';
import { ISpecialtiesCard } from '../../../Shared/Interfaces/interface';

@Component({
  selector: 'app-HomePage',
  templateUrl: './HomePage.component.html',
  standalone: true,
  imports: [RouterLink, CommonModule, RouterOutlet, SpecialtiesCardComponent],
})
export class HomePageComponent implements OnInit {
  DepartmentList: ISpecialtiesCard[] = [
    {
      title: '❤️ Cardiology',
      description: ' Heart care, diagnostics and advanced cardiac treatments.',
    },
    { title: '🧠 Neurology', description: 'Stroke care, brain scans and neuro treatments.' },
    {
      title: '🦴 Orthopedics',
      description: 'Bone injuries, joint replacements and physiotherapy.',
    },
    { title: '👶 Pediatrics', description: 'Child care, immunization and newborn support.' },
    { title: '🔬 Diagnostics', description: 'Lab tests, X-ray, CT, MRI and pathology.' },
    { title: '🏥 Emergency', description: '24/7 emergency and trauma care.' },
  ];
  constructor() {}

  ngOnInit() {}
}
