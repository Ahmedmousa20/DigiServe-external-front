import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';

@Component({
  selector: 'app-venue-images-modal',
  imports: [CommonModule],
  templateUrl: './venue-images-modal.component.html',
  styleUrl: './venue-images-modal.component.scss',
})
export class VenueImagesModalComponent {
  private dialogRef = inject(MatDialogRef<VenueImagesModalComponent>);
  public data: any = inject(MAT_DIALOG_DATA, { optional: true });
  private fileUploadService = inject(GlobalFileUploadService);

  currentImageIndex = 0;

  // Uses passed data or defaults to placeholders if none available
  venueImages: string[] = this.data?.images?.length ?
    this.data.images.map((g: any) => this.fileUploadService.showFile(g.photoId)) :
    [
      '/assets/imgs/small-carousel-img.png',
      '/assets/imgs/small-carousel-img.png',
      '/assets/imgs/small-carousel-img.png',
      '/assets/imgs/small-carousel-img.png',
      '/assets/imgs/small-carousel-img.png',
    ];

  nextImage(): void {
    if (this.currentImageIndex < this.venueImages.length - 1) {
      this.currentImageIndex++;
      this.scrollToActiveThumbnail();
    }
  }

  previousImage(): void {
    if (this.currentImageIndex > 0) {
      this.currentImageIndex--;
      this.scrollToActiveThumbnail();
    }
  }

  selectImage(index: number): void {
    this.currentImageIndex = index;
    this.scrollToActiveThumbnail();
  }

  private scrollToActiveThumbnail(): void {
    // Use setTimeout to wait for DOM update
    setTimeout(() => {
      const activeThumbnail = document.querySelector('.thumbnail-item.active') as HTMLElement;
      if (activeThumbnail) {
        activeThumbnail.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }, 0);
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
