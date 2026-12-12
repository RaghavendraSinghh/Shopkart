import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../core/auth.service';
import { OrderService } from '../../core/order.service';
import { Product, ProductService } from '../../core/product.service';

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, MatTabsModule],
  template: `
    <header class="page-head"><div><h1>Admin panel</h1><p>{{ auth.user()?.email }} <span class="rating">ADMIN</span></p></div></header>
    <div class="stats">
      <div class="stat"><span>Products</span><strong>{{ svc.products().length }}</strong></div>
      <div class="stat"><span>Users</span><strong>{{ users.length }}</strong></div>
      <div class="stat"><span>Orders</span><strong>{{ orders.length }}</strong></div>
      <div class="stat"><span>Revenue</span><strong>{{ revenue | currency:'INR':'symbol':'1.0-0' }}</strong></div>
    </div>
    <mat-tab-group>
      <mat-tab label="Products">
        <div class="box">
          <form [formGroup]="form" (ngSubmit)="save()" class="aform">
            <input formControlName="name" placeholder="Product name">
            <input formControlName="category" placeholder="Category">
            <input type="number" formControlName="price" placeholder="Price">
            <input type="number" formControlName="mrp" placeholder="MRP">
            <input type="number" formControlName="rating" placeholder="Rating (0-5)" step="0.1">
            <input formControlName="img" placeholder="Image URL (optional)">
            <button class="abtn" [disabled]="form.invalid">{{ editId() === null ? 'Add product' : 'Update product' }}</button>
            @if (editId() !== null) { <button type="button" (click)="reset()">Cancel</button> }
          </form>
          <div class="scroll"><table>
            <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>MRP</th><th>Rating</th><th></th></tr></thead>
            <tbody>
              @for (p of svc.products(); track p.id) {
                <tr><td>{{ p.name }}</td><td>{{ p.category }}</td><td>{{ p.price | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td>{{ p.mrp | currency:'INR':'symbol':'1.0-0' }}</td><td>{{ p.rating }}</td>
                  <td><button class="lnk" (click)="edit(p)">Edit</button><button class="lnk del" (click)="remove(p)">Delete</button></td></tr>
              }
            </tbody>
          </table></div>
        </div>
      </mat-tab>
      <mat-tab label="Orders">
        <div class="box scroll"><table>
          <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th></tr></thead>
          <tbody>
            @for (o of orders; track o.id) {
              <tr><td>#{{ o.id }}</td><td>{{ o.email }}</td><td>{{ o.date | date:'mediumDate' }}</td>
                <td>@for (i of o.items; track i.name) { <div>{{ i.name }} × {{ i.qty }}</div> }</td>
                <td>{{ o.total | currency:'INR':'symbol':'1.0-0' }}</td></tr>
            } @empty { <tr><td colspan="5" class="none">No orders yet.</td></tr> }
          </tbody>
        </table></div>
      </mat-tab>
      <mat-tab label="Users">
        <div class="box scroll"><table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
          <tbody>@for (u of users; track u.email) { <tr><td>{{ u.name }}</td><td>{{ u.email }}</td><td><span class="rating">{{ u.role }}</span></td></tr> }</tbody>
        </table></div>
      </mat-tab>
    </mat-tab-group>`
})
export class AdminComponent {
  readonly auth = inject(AuthService);
  readonly svc = inject(ProductService);
  private readonly os = inject(OrderService);
  readonly orders = this.os.all();
  readonly users = this.auth.users();
  readonly revenue = this.orders.reduce((s, o) => s + o.total, 0);
  readonly editId = signal<number | null>(null);
  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required], category: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(1)]], mrp: [0, [Validators.required, Validators.min(1)]],
    rating: [4, [Validators.min(0), Validators.max(5)]], img: ['']
  });

  edit(p: Product): void {
    this.editId.set(p.id);
    this.form.patchValue({ name: p.name, category: p.category, price: p.price, mrp: p.mrp, rating: p.rating, img: p.img ?? '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  save(): void {
    if (this.form.invalid) return;
    const old = this.editId() === null ? undefined : this.svc.byId(this.editId()!);
    this.svc.save({ id: this.editId() ?? undefined, ...this.form.getRawValue(),
      emoji: old?.emoji ?? '🛍️', description: old?.description ?? 'Added by admin.' });
    this.reset();
  }
  reset(): void { this.editId.set(null); this.form.reset({ name: '', category: '', price: 0, mrp: 0, rating: 4, img: '' }); }
  remove(p: Product): void { if (confirm('Delete "' + p.name + '"?')) this.svc.remove(p.id); }
}
