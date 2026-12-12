import { Injectable, computed, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

export interface Order { id: number; date: string; items: { name: string; qty: number }[]; total: number; }

/** Orders are stored per user in localStorage (demo). */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly auth = inject(AuthService);
  private readonly version = signal(0);
  readonly orders = computed<Order[]>(() => {
    this.version();
    const email = this.auth.user()?.email;
    try { return email ? JSON.parse(localStorage.getItem('orders:' + email) ?? '[]') : []; } catch { return []; }
  });

  /** Every user's orders (admin view). */
  all(): (Order & { email: string })[] {
    const out: (Order & { email: string })[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? '';
      if (!k.startsWith('orders:')) continue;
      try { for (const o of JSON.parse(localStorage.getItem(k) ?? '[]')) out.push({ ...o, email: k.slice(7) }); } catch { /* skip */ }
    }
    return out.sort((a, b) => b.id - a.id);
  }

  place(items: Order['items'], total: number): void {
    const email = this.auth.user()?.email;
    if (!email) return;
    const order: Order = { id: Date.now(), date: new Date().toISOString(), items, total };
    localStorage.setItem('orders:' + email, JSON.stringify([order, ...this.orders()]));
    this.version.update(v => v + 1);
  }
}
