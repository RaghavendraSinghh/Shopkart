import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Product {
  id: number; name: string; category: string; price: number; mrp: number;
  rating: number; emoji: string; img?: string; description: string;
}
export const discountPct = (p: Product) => Math.round(((p.mrp - p.price) / p.mrp) * 100);

/** Products come from public/data/products.json; admin edits are kept in localStorage. */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly store = signal<Product[]>(this.saved());
  readonly products = this.store.asReadonly();
  readonly query = signal('');

  constructor() {
    if (localStorage.getItem('products') === null) {
      this.http.get<Product[]>('data/products.json').subscribe(p => this.store.set(p));
    }
  }
  byId(id: number): Product | undefined { return this.store().find(p => p.id === id); }

  save(p: Omit<Product, 'id'> & { id?: number }): void {
    if (p.id == null) {
      const id = Math.max(0, ...this.store().map(x => x.id)) + 1;
      this.store.update(l => [{ ...p, id }, ...l]);
    } else {
      this.store.update(l => l.map(x => (x.id === p.id ? ({ ...p, id: p.id } as Product) : x)));
    }
    this.persist();
  }
  remove(id: number): void { this.store.update(l => l.filter(x => x.id !== id)); this.persist(); }

  private persist(): void { localStorage.setItem('products', JSON.stringify(this.store())); }
  private saved(): Product[] {
    try { return JSON.parse(localStorage.getItem('products') ?? '[]'); } catch { return []; }
  }
}
