import { Injectable, computed, signal } from '@angular/core';

export interface CartLine { id: number; qty: number; }

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lines = signal<CartLine[]>(this.load());
  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));

  add(id: number): void {
    this.lines.update(ls => ls.some(l => l.id === id)
      ? ls.map(l => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { id, qty: 1 }]);
    this.save();
  }
  setQty(id: number, qty: number): void {
    this.lines.update(ls => ls.map(l => (l.id === id ? { ...l, qty: Math.max(1, qty) } : l)));
    this.save();
  }
  remove(id: number): void { this.lines.update(ls => ls.filter(l => l.id !== id)); this.save(); }
  clear(): void { this.lines.set([]); this.save(); }

  private save(): void { localStorage.setItem('cart', JSON.stringify(this.lines())); }
  private load(): CartLine[] {
    try { return JSON.parse(localStorage.getItem('cart') ?? '[]'); } catch { return []; }
  }
}
