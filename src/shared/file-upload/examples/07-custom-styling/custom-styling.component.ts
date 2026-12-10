import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent, FileUploadItem, ValidationError } from '../../index';

/**
 * Custom Styling Example
 * 
 * This example demonstrates how to customize the visual appearance of the FileUploadComponent.
 * It shows how to:
 * - Apply custom CSS classes using the customClass input
 * - Create different visual themes (blue, minimal)
 * - Customize upload zone and file item styling
 * - Support RTL (Right-to-Left) layouts with Arabic text
 * - Override default colors and spacing
 * 
 * This example is useful when you need to match the component to your application's design system.
 */
@Component({
  selector: 'app-custom-styling',
  standalone: true,
  imports: [
    CommonModule,
    FileUploadComponent
  ],
  templateUrl: './custom-styling.component.html',
  styleUrl: './custom-styling.component.scss'
})
export class CustomStylingComponent {
  /**
   * Files for the blue theme example
   * Each theme maintains its own file list
   */
  blueThemeFiles: FileUploadItem[] = [];

  /**
   * Files for the minimal theme example
   */
  minimalThemeFiles: FileUploadItem[] = [];

  /**
   * Files for the RTL layout example
   */
  rtlThemeFiles: FileUploadItem[] = [];

  /**
   * Handle file selection for blue theme
   * The customClass input allows us to apply theme-specific styling
   * 
   * @param files - Array of native File objects that passed validation
   */
  onBlueThemeFilesSelected(files: File[]): void {
    // In a real application, you would handle file upload here
  }

  /**
   * Handle validation errors for blue theme
   * Error styling is also affected by the custom theme
   * 
   * @param error - Validation error details
   */
  onBlueThemeValidationError(error: ValidationError): void {
  }

  /**
   * Handle file selection for minimal theme
   * The minimal theme uses simplified styling with less visual decoration
   * 
   * @param files - Array of native File objects that passed validation
   */
  onMinimalThemeFilesSelected(files: File[]): void {
    console.log('Minimal theme - Files selected:', files);
  }

  /**
   * Handle validation errors for minimal theme
   * 
   * @param error - Validation error details
   */
  onMinimalThemeValidationError(error: ValidationError): void {
    console.error('Minimal theme - Validation error:', error);
  }

  /**
   * Handle file selection for RTL theme
   * RTL layout automatically mirrors the component for right-to-left languages
   * 
   * @param files - Array of native File objects that passed validation
   */
  onRtlThemeFilesSelected(files: File[]): void {
    console.log('RTL theme - Files selected:', files);
  }

  /**
   * Handle validation errors for RTL theme
   * 
   * @param error - Validation error details
   */
  onRtlThemeValidationError(error: ValidationError): void {
    console.error('RTL theme - Validation error:', error);
  }
}
