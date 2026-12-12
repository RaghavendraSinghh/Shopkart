import { Injectable, signal } from '@angular/core';

export type Role = 'admin' | 'user';
export interface User { name: string; email: string; role: Role; }
interface StoredUser extends User { passwordHash: string; }

/** Demo only: replace with HttpClient calls to your API. Demo admin: admin@shopkart.com / Admin@123 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly current = signal<User | null>(this.session());
  readonly user = this.current.asReadonly();
  private readonly ready = this.seedAdmin();

  users(): User[] {
    return this.read<StoredUser[]>('users', []).map(({ name, email, role }) => ({ name, email, role: role ?? 'user' }));
  }

  async register(name: string, email: string, password: string): Promise<boolean> {
    await this.ready;
    const users = this.read<StoredUser[]>('users', []);
    const key = email.trim().toLowerCase();
    if (users.some(u => u.email === key)) return false;
    users.push({ name, email: key, role: 'user', passwordHash: await this.hash(password) });
    localStorage.setItem('users', JSON.stringify(users));
    return true;
  }

  async login(email: string, password: string): Promise<boolean> {
    await this.ready;
    const passwordHash = await this.hash(password);
    const found = this.read<StoredUser[]>('users', []).find(
      u => u.email === email.trim().toLowerCase() && u.passwordHash === passwordHash);
    if (!found) return false;
    const user: User = { name: found.name, email: found.email, role: found.role ?? 'user' };
    localStorage.setItem('session', JSON.stringify(user));
    this.current.set(user);
    return true;
  }

  logout(): void { localStorage.removeItem('session'); this.current.set(null); }

  private session(): User | null {
    const s = this.read<User | null>('session', null);
    return s ? { ...s, role: s.role ?? 'user' } : null;
  }
  private async seedAdmin(): Promise<void> {
    const users = this.read<StoredUser[]>('users', []);
    if (users.some(u => u.email === 'admin@shopkart.com')) return;
    users.push({ name: 'Admin', email: 'admin@shopkart.com', role: 'admin', passwordHash: await this.hash('Admin@123') });
    localStorage.setItem('users', JSON.stringify(users));
  }
  private read<T>(key: string, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; }
  }
  private async hash(value: string): Promise<string> {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  }
}
