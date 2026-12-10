import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Input } from '@angular/core';

@Component({
  selector: 'app-generic-status-icon',
  imports: [CommonModule],
  templateUrl: './generic-status-icon.component.html',
  styleUrl: './generic-status-icon.component.scss',
})
export class GenericStatusIconComponent {
  @Input() value: boolean = false;
}
