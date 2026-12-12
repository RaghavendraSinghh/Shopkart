import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { OrderService } from '../../core/order.service';
import { Product, ProductService } from '../../core/product.service';
import { ProductImageComponent } from '../product-image/product-image.component';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, ProductImageComponent],
  template: `
    @if (items().length) {
      <section class="cart">
        <div class="col">
          <div class="ship box">
            @if (delivery()) {
              <p>Add <b>{{ 500 - total() | currency:'INR':'symbol':'1.0-0' }}</b> more to get <b>FREE delivery</b></p>
            } @else { <p>🎉 Yay! You get <b>FREE delivery</b> on this order</p> }
            <mat-progress-bar mode="determinate" [value]="shipPct()" />
          </div>
          <div class="lines">
            <h2>My Cart ({{ cart.count() }})</h2>
            @for (i of items(); track i.p.id) {
              <article class="line">
                <div class="mini"><app-product-image [product]="i.p" /></div>
                <div class="grow">
                  <a [routerLink]="['/product', i.p.id]">{{ i.p.name }}</a>
                  <div class="cat">{{ i.p.category }}</div>
                  <div class="price"><b>{{ i.p.price * i.qty | currency:'INR':'symbol':'1.0-0' }}</b> <s>{{ i.p.mrp * i.qty | currency:'INR':'symbol':'1.0-0' }}</s></div>
                  <div class="eta">Delivery by {{ eta | date:'EEE, d MMM' }}</div>
                  <div class="qty">
                    <button mat-icon-button aria-label="Decrease" (click)="cart.setQty(i.p.id, i.qty - 1)" [disabled]="i.qty === 1"><mat-icon>remove</mat-icon></button>
                    <span>{{ i.qty }}</span>
                    <button mat-icon-button aria-label="Increase" (click)="cart.setQty(i.p.id, i.qty + 1)"><mat-icon>add</mat-icon></button>
                    <button mat-button class="rm" (click)="cart.remove(i.p.id)">REMOVE</button>
                  </div>
                </div>
              </article>
            }
          </div>
        </div>
        <aside class="summary">
          <h3>PRICE DETAILS</h3>
          <div><span>Price ({{ cart.count() }} items)</span><span>{{ mrpTotal() | currency:'INR':'symbol':'1.0-0' }}</span></div>
          <div><span>Discount</span><span class="green">− {{ (mrpTotal() - total()) | currency:'INR':'symbol':'1.0-0' }}</span></div>
          <div><span>Delivery charges</span><span [class.green]="!delivery()">{{ delivery() ? (delivery() | currency:'INR':'symbol':'1.0-0') : 'FREE' }}</span></div>
          <div class="grand"><span>Total amount</span><span>{{ total() + delivery() | currency:'INR':'symbol':'1.0-0' }}</span></div>
          <p class="save">You will save {{ (mrpTotal() - total()) | currency:'INR':'symbol':'1.0-0' }} on this order</p>
          <button mat-flat-button class="buy" (click)="order()">Place order</button>
          <p class="secure">🔒 Safe and secure payments · 100% authentic products</p>
        </aside>
      </section>
    } @else {
      <section class="empty"><div class="big">🛒</div><h2>Your cart is empty</h2><p>Add items to it now.</p>
        <a mat-flat-button class="add" routerLink="/">Shop now</a></section>
    }`
})
export class CartComponent {
  readonly cart = inject(CartService);
  private readonly svc = inject(ProductService);
  private readonly snack = inject(MatSnackBar);
  private readonly auth = inject(AuthService);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  readonly eta = new Date(Date.now() + 3 * 86400000);

  readonly items = computed(() => this.cart.lines()
    .map(l => ({ p: this.svc.byId(l.id) as Product, qty: l.qty })).filter(i => i.p));
  readonly total = computed(() => this.items().reduce((s, i) => s + i.p.price * i.qty, 0));
  readonly mrpTotal = computed(() => this.items().reduce((s, i) => s + i.p.mrp * i.qty, 0));
  readonly delivery = computed(() => (this.total() >= 500 ? 0 : 40));
  readonly shipPct = computed(() => Math.min(100, (this.total() / 500) * 100));

  order(): void {
    if (!this.auth.user()) { this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } }); return; }
    this.orders.place(this.items().map(i => ({ name: i.p.name, qty: i.qty })), this.total() + this.delivery());
    this.cart.clear();
    this.snack.open('Order placed successfully!', 'OK', { duration: 3000 });
    this.router.navigate(['/dashboard']);
  }
}
