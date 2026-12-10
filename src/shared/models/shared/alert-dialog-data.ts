export class AlertDialogData {
  declare icon: 'success' | 'error' | 'info' | 'warning'; // Extendable
  title?: string;
  declare messages: string[];
  okText?: string;
  /**
   * Drops the confirm button, leaving just the icon and the message. For alerts
   * that only report an outcome: the dialog closes itself after two seconds, so
   * there is nothing for the button to do.
   */
  hideButton?: boolean;
}
