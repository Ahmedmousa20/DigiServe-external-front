import { Component, Input, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, ControlContainer, FormGroupDirective } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { EventManagerService } from '@core/services/event-manager/event-manager.service';
import { EventManager } from '@shared/models/event-manager';

/**
 * Manager Selector Component
 * Responsibility: Load and display managers from backend in a dropdown
 * Simple, focused component that just handles GET operations
 */
@Component({
  selector: 'app-manager-selector',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SelectModule, TranslateModule],
  viewProviders: [
    {
      provide: ControlContainer,
      useExisting: FormGroupDirective
    }
  ],
  templateUrl: './manager-selector.component.html',
  styleUrl: './manager-selector.component.scss',
})
export class ManagerSelectorComponent implements OnInit {
  @Input() controlName: string = 'fkEventManagerId';
  @Input() label: string = 'مدير الفعالية';
  @Input() placeholder: string = 'اختر مدير الفعالية';
  @Input() required: boolean = true;
  
  managerService = inject(EventManagerService);

  managers: any[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.loadManagers();
  }

  loadManagers(): void {
    this.isLoading = true;
    this.managerService.getManagers().subscribe({
      next: (managers: EventManager[]) => {
        this.managers = managers.map((m) => ({
          id: m.id,
          name: m.nameAr,
        }));
        this.isLoading = false;
        console.log('Managers loaded:', this.managers);
      },
      error: (err) => {
        console.error('Error loading managers:', err);
        this.isLoading = false;
        this.managers = [];
      },
    });
  }
}
