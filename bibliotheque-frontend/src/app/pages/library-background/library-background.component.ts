import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';

@Component({
  selector: 'app-library-background',
  templateUrl: './library-background.component.html',
  styleUrls: ['./library-background.component.scss']
})
export class LibraryBackgroundComponent implements AfterViewInit, OnDestroy {

  @ViewChild('shelves', { static: true }) shelves!: ElementRef<HTMLDivElement>;

  private readonly bookColors: string[] = [
    '#2A3850', '#33455F', '#233042', '#3E5170', '#1F2B3B',
    '#5A5F68', '#70757E', '#4A4F58', '#878C94',
    '#8A7350', '#A08A63', '#77613F',
    '#6E3B33', '#7E4A3F', '#8C5B4E',
    '#2E4A48', '#3B5C59', '#42645E'
  ];

  private targetX = 0;
  private targetY = 0;
  private currentX = 0;
  private currentY = 0;
  private rafId: number | null = null;
  private layers: HTMLElement[] = [];
  private reactiveBooks: HTMLElement[] = [];

  constructor() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    this.animationsEnabled = !reduceMotion && !coarsePointer;
  }

  private animationsEnabled = false;

  ngAfterViewInit(): void {
    this.buildShelves();
    if (this.animationsEnabled) {
      this.startParallax();
    }
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
    }
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.animationsEnabled) {
      return;
    }
    this.targetX = event.clientX / window.innerWidth - 0.5;
    this.targetY = event.clientY / window.innerHeight - 0.5;

    const x = event.clientX;
    const y = event.clientY;
    this.reactiveBooks.forEach(book => {
      const rect = book.getBoundingClientRect();
      const near = x > rect.left - 70 && x < rect.right + 70
        && y > rect.top - 60 && y < rect.bottom + 60;
      book.classList.toggle('auth-scene__book--out', near);
    });
  }

  private buildShelves(): void {
    const container = this.shelves.nativeElement;
    const shelves = [
      { cls: 'auth-scene__shelf--back', depth: 0.4, rows: [2], n: 26, h: [56, 88], w: [12, 22] },
      { cls: 'auth-scene__shelf--mid', depth: 0.55, rows: [2, 1], n: 22, h: [72, 108], w: [14, 26] },
      { cls: 'auth-scene__shelf--front', depth: 0.75, rows: [2, 1, 0], n: 18, h: [88, 130], w: [16, 34] }
    ];

    shelves.forEach(shelf => {
      const el = document.createElement('div');
      el.className = 'auth-scene__shelf ' + shelf.cls;
      el.dataset['depth'] = String(shelf.depth);

      shelf.rows.forEach(level => {
        for (let i = 0; i < shelf.n; i++) {
          const book = document.createElement('div');
          book.className = 'auth-scene__book';
          const color = this.bookColors[Math.floor(Math.random() * this.bookColors.length)];
          const h = shelf.h[0] + Math.random() * (shelf.h[1] - shelf.h[0]);
          const w = shelf.w[0] + Math.random() * (shelf.w[1] - shelf.w[0]);
          book.style.setProperty('--c', color);
          book.style.setProperty('--h', Math.round(h) + 'px');
          book.style.setProperty('--w', Math.round(w) + 'px');
          book.style.marginBottom = (level * 6) + 'px';

          if (Math.random() < 0.16) {
            book.classList.add(Math.random() < 0.5
              ? 'auth-scene__book--lean'
              : 'auth-scene__book--lean-alt');
          }
          if (level === 0 && shelf.cls === 'auth-scene__shelf--front' && Math.random() < 0.3) {
            this.reactiveBooks.push(book);
          }
          el.appendChild(book);
        }
      });

      container.appendChild(el);
      this.layers.push(el);
    });
  }

  private startParallax(): void {
    const frame = () => {
      this.currentX += (this.targetX - this.currentX) * 0.05;
      this.currentY += (this.targetY - this.currentY) * 0.05;
      this.layers.forEach(layer => {
        const depth = parseFloat(layer.dataset['depth'] ?? '0.5');
        const tx = this.currentX * depth * -26;
        const ty = this.currentY * depth * -16;
        layer.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      });
      this.rafId = window.requestAnimationFrame(frame);
    };
    frame();
  }
}