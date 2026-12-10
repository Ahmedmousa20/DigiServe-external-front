declare var require: any;

export class GlobalFunctions {
  static formatFileSize(bytes: number, decimalPoint: number) {
    if (bytes == 0) return '0 Bytes';
    var k = 1000,
      dm = decimalPoint || 2,
      sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'],
      i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  static downloadPdfFileInNewTab(blob: any) {
    const file = new Blob([blob], { type: 'application/pdf' });
    const fileUrl = URL.createObjectURL(file);
    window.open(fileUrl, '_blank');
  }

  static imageExtensions() {
    return ['jpg', 'jpeg', 'png', 'gif'];
  }
  static documentExtensions() {
    return ['pdf'];
  }

  static canBePreviewedExtensions() {
    return [...this.imageExtensions(), ...this.documentExtensions()];
  }

  static getStreamFileSizeInMB(stream: string) {
    const decoded = atob(stream);
    const fileSizeInByte = decoded.length;
    // const sizeInMB = +fileSizeInByte / 40000;
    const sizeInMB = +fileSizeInByte / (1024 * 1024);
    return sizeInMB;
  }
}
