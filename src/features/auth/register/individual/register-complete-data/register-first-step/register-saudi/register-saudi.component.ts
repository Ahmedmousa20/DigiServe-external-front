import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-register-saudi',
  standalone: true,
  imports: [SelectModule, CommonModule, FormsModule, PasswordModule, InputTextModule],
  templateUrl: './register-saudi.component.html',
  styleUrl: './register-saudi.component.scss',
})
export class RegisterSaudiComponent {
  cities = [
    { name: 'New York', code: 'NY' },
    { name: 'Rome', code: 'RM' },
    { name: 'London', code: 'LDN' },
    { name: 'Istanbul', code: 'IST' },
    { name: 'Paris', code: 'PRS' },
  ];

  selected!: string;
}
