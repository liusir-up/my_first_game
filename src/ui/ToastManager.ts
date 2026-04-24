export class ToastManager {
  readonly element: HTMLDivElement;

  constructor(host: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'toast-stack';
    host.appendChild(this.element);
  }

  show(message: string, tone: 'info' | 'success' | 'danger' = 'info'): void {
    const toast = document.createElement('div');
    toast.className = `toast ${tone}`;
    toast.textContent = message;
    this.element.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add('leaving');
      window.setTimeout(() => toast.remove(), 260);
    }, 2600);
  }
}
