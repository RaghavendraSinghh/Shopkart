import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { OrderService } from '../../core/order.service';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  template: `
    <header class="page-head"><div><h1>Hello, {{ auth.user()?.name }}</h1><p>{{ auth.user()?.email }}</p></div><button class="logout" (click)="logout()">Logout</button></header>
    <div class="stats">
      <div class="stat"><span>Orders placed</span><strong>{{ orders.orders().length }}</strong></div>
      <div class="stat"><span>Total spent</span><strong>{{ spent() | currency:'INR':'symbol':'1.0-0' }}</strong></div>
      <a class="stat" routerLink="/cart"><span>Items in cart</span><strong>{{ cart.count() }}</strong></a>
    </div>
    <section class="box">
      <h2>My orders</h2>
      @if (orders.orders().length) {
        <div class="scroll"><table>
          <thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            @for (o of orders.orders(); track o.id) {
              <tr>
                <td>#{{ o.id }}</td><td>{{ o.date | date:'mediumDate' }}</td>
                <td>@for (i of o.items; track i.name) { <div>{{ i.name }} × {{ i.qty }}</div> }</td>
                <td>{{ o.total | currency:'INR':'symbol':'1.0-0' }}</td>
                <td><span class="rating">Placed</span></td>
              </tr>
            }
          </tbody>
        </table></div>
      } @else { <p class="none">No orders yet. <a routerLink="/">Start shopping</a></p> }
    </section>`
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  logout(): void { this.auth.logout(); this.router.navigate(['/']); }
  readonly spent = computed(() => this.orders.orders().reduce((s, o) => s + o.total, 0));
}
