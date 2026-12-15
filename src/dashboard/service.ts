/**
 * Datos del Business Dashboard. Con Supabase: tablas dash_* protegidas por usuario (RLS).
 * En modo demostración: localStorage del dispositivo.
 */
import { config } from '@/config/env';
import { SupabaseError, rest } from '@/services/supabase/client';
import { daysInMonth, monthsBetween } from './dates';

export type Kind = 'income' | 'expense' | 'customers';
export interface Category { id: string; kind: 'income' | 'expense'; name: string; sort: number; archived: boolean }
export interface Entry { id: string; kind: Kind; category_id: string | null; amount: number; day: string; note: string | null; recurring_id?: string; employee_id?: string | null; hours?: number | null }
/** Empleado: sueldo mensual o pago por hora. Sus pagos se anotan como gasto en "Sueldos". */
export interface Employee { id: string; name: string; role: string | null; pay_type: 'monthly' | 'hourly'; rate: number; active: boolean }
export interface Recurring { id: string; kind: 'income' | 'expense'; category_id: string | null; amount: number; day_of_month: number; start_month: string; end_month: string | null; note: string | null }
/** La moneda es siempre el shekel (₪); la columna "currency" de la base queda sin uso. */
export interface Settings { business_name: string | null }

export interface DashService {
  readonly demo: boolean;
  settings(): Promise<Settings>;
  saveSettings(s: Partial<Settings>): Promise<void>;
  categories(): Promise<Category[]>;
  addCategory(c: Omit<Category, 'id'>): Promise<Category>;
  updateCategory(id: string, patch: Partial<Category>): Promise<void>;
  entries(from: string, to: string): Promise<Entry[]>;
  addEntry(e: Omit<Entry, 'id'>): Promise<void>;
  updateEntry(id: string, patch: Partial<Entry>): Promise<void>;
  deleteEntry(id: string): Promise<void>;
  recurring(): Promise<Recurring[]>;
  addRecurring(r: Omit<Recurring, 'id'>): Promise<void>;
  updateRecurring(id: string, patch: Partial<Recurring>): Promise<void>;
  deleteRecurring(id: string): Promise<void>;
  employees(): Promise<Employee[]>;
  addEmployee(e: Omit<Employee, 'id'>): Promise<Employee>;
  updateEmployee(id: string, patch: Partial<Employee>): Promise<void>;
  deleteEmployee(id: string): Promise<void>;
}

const num = <T extends { amount: unknown }>(x: T) => ({ ...x, amount: Number(x.amount) });

class SupabaseDash implements DashService {
  readonly demo = false;
  async settings() {
    const rows = (await rest('/dash_settings?select=business_name')) as Settings[];
    return rows[0] ?? { business_name: null };
  }
  async saveSettings(s: Partial<Settings>) {
    await rest('/dash_settings?on_conflict=user_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: { ...s, updated_at: new Date().toISOString() } });
  }
  async categories() {
    return (await rest('/dash_categories?select=id,kind,name,sort,archived&order=sort,created_at')) as Category[];
  }
  async addCategory(c: Omit<Category, 'id'>) {
    const rows = (await rest('/dash_categories?select=id,kind,name,sort,archived', { method: 'POST', prefer: 'return=representation', body: c })) as Category[];
    return rows[0];
  }
  async updateCategory(id: string, patch: Partial<Category>) {
    await rest(`/dash_categories?id=eq.${id}`, { method: 'PATCH', body: patch });
  }
  async entries(from: string, to: string) {
    const q = (cols: string) => `/dash_entries?select=${cols}&day=gte.${from}&day=lte.${to}&order=day.desc,created_at.desc&limit=5000`;
    let rows: Entry[];
    try {
      rows = (await rest(q('id,kind,category_id,amount,day,note,employee_id,hours'))) as Entry[];
    } catch {
      // Todavía sin la actualización (empleados): se leen las columnas de siempre.
      rows = (await rest(q('id,kind,category_id,amount,day,note'))) as Entry[];
    }
    return rows.map((r) => ({ ...num(r), hours: r.hours == null ? null : Number(r.hours) }));
  }
  async addEntry(e: Omit<Entry, 'id'>) {
    await rest('/dash_entries', { method: 'POST', body: e });
  }
  async updateEntry(id: string, patch: Partial<Entry>) {
    await rest(`/dash_entries?id=eq.${id}`, { method: 'PATCH', body: patch });
  }
  async deleteEntry(id: string) {
    await rest(`/dash_entries?id=eq.${id}`, { method: 'DELETE' });
  }
  async recurring() {
    return ((await rest('/dash_recurring?select=id,kind,category_id,amount,day_of_month,start_month,end_month,note&order=created_at')) as Recurring[]).map(num);
  }
  async addRecurring(r: Omit<Recurring, 'id'>) {
    await rest('/dash_recurring', { method: 'POST', body: r });
  }
  async updateRecurring(id: string, patch: Partial<Recurring>) {
    await rest(`/dash_recurring?id=eq.${id}`, { method: 'PATCH', body: patch });
  }
  async deleteRecurring(id: string) {
    await rest(`/dash_recurring?id=eq.${id}`, { method: 'DELETE' });
  }
  async employees() {
    return ((await rest('/dash_employees?select=id,name,role,pay_type,rate,active&order=created_at')) as Employee[]).map((e) => ({ ...e, rate: Number(e.rate) }));
  }
  async addEmployee(e: Omit<Employee, 'id'>) {
    const rows = (await rest('/dash_employees?select=id,name,role,pay_type,rate,active', { method: 'POST', prefer: 'return=representation', body: e })) as Employee[];
    return { ...rows[0], rate: Number(rows[0].rate) };
  }
  async updateEmployee(id: string, patch: Partial<Employee>) {
    await rest(`/dash_employees?id=eq.${id}`, { method: 'PATCH', body: patch });
  }
  async deleteEmployee(id: string) {
    await rest(`/dash_employees?id=eq.${id}`, { method: 'DELETE' });
  }
}

interface LocalDb { settings: Settings; categories: Category[]; entries: Entry[]; recurring: Recurring[]; employees?: Employee[] }
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`);

/** Solo modo demostración: datos en el dispositivo, por usuario de prueba. */
class LocalDash implements DashService {
  readonly demo = true;
  constructor(private user: string) {}
  private get key() {
    return `dash.demo.${this.user}`;
  }
  private load(): LocalDb {
    try {
      const d = JSON.parse(localStorage.getItem(this.key) ?? 'null') as LocalDb | null;
      if (d) return d;
    } catch {
      /* nada */
    }
    return { settings: { business_name: null }, categories: [], entries: [], recurring: [], employees: [] };
  }
  private save(d: LocalDb) {
    localStorage.setItem(this.key, JSON.stringify(d));
  }
  private edit(fn: (d: LocalDb) => void) {
    const d = this.load();
    fn(d);
    this.save(d);
  }
  async settings() {
    return this.load().settings;
  }
  async saveSettings(s: Partial<Settings>) {
    this.edit((d) => (d.settings = { ...d.settings, ...s }));
  }
  async categories() {
    return [...this.load().categories].sort((a, b) => a.sort - b.sort);
  }
  async addCategory(c: Omit<Category, 'id'>) {
    const row = { ...c, id: uid() };
    this.edit((d) => d.categories.push(row));
    return row;
  }
  async updateCategory(id: string, patch: Partial<Category>) {
    this.edit((d) => (d.categories = d.categories.map((c) => (c.id === id ? { ...c, ...patch } : c))));
  }
  async entries(from: string, to: string) {
    return this.load().entries.filter((e) => e.day >= from && e.day <= to).sort((a, b) => (a.day < b.day ? 1 : -1));
  }
  async addEntry(e: Omit<Entry, 'id'>) {
    this.edit((d) => d.entries.push({ ...e, id: uid() }));
  }
  async updateEntry(id: string, patch: Partial<Entry>) {
    this.edit((d) => (d.entries = d.entries.map((e) => (e.id === id ? { ...e, ...patch } : e))));
  }
  async deleteEntry(id: string) {
    this.edit((d) => (d.entries = d.entries.filter((e) => e.id !== id)));
  }
  async recurring() {
    return this.load().recurring;
  }
  async addRecurring(r: Omit<Recurring, 'id'>) {
    this.edit((d) => d.recurring.push({ ...r, id: uid() }));
  }
  async updateRecurring(id: string, patch: Partial<Recurring>) {
    this.edit((d) => (d.recurring = d.recurring.map((r) => (r.id === id ? { ...r, ...patch } : r))));
  }
  async deleteRecurring(id: string) {
    this.edit((d) => (d.recurring = d.recurring.filter((r) => r.id !== id)));
  }
  async employees() {
    return this.load().employees ?? [];
  }
  async addEmployee(e: Omit<Employee, 'id'>) {
    const row = { ...e, id: uid() };
    this.edit((d) => (d.employees = [...(d.employees ?? []), row]));
    return row;
  }
  async updateEmployee(id: string, patch: Partial<Employee>) {
    this.edit((d) => (d.employees = (d.employees ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x))));
  }
  async deleteEmployee(id: string) {
    // Como en la base: los pagos quedan como gasto, sin el vínculo al empleado.
    this.edit((d) => {
      d.employees = (d.employees ?? []).filter((x) => x.id !== id);
      d.entries = d.entries.map((e) => (e.employee_id === id ? { ...e, employee_id: null } : e));
    });
  }
}

export const dashServiceFor = (user: string): DashService => (config.dataProvider === 'supabase' ? new SupabaseDash() : new LocalDash(user));

/** Movimientos fijos convertidos en movimientos de cada mes dentro del rango. */
export function expandRecurring(list: Recurring[], from: string, to: string): Entry[] {
  const out: Entry[] = [];
  for (const r of list) {
    for (const m of monthsBetween(from, to)) {
      if (m < r.start_month.slice(0, 8) + '01' || (r.end_month && m >= r.end_month.slice(0, 8) + '01')) continue;
      const day = `${m.slice(0, 8)}${String(Math.min(r.day_of_month, daysInMonth(m))).padStart(2, '0')}`;
      if (day < from || day > to) continue;
      out.push({ id: `r:${r.id}:${m}`, kind: r.kind, category_id: r.category_id, amount: r.amount, day, note: r.note, recurring_id: r.id });
    }
  }
  return out;
}

/** "120+80+45" → 245 (solo sumas y restas, con coma o punto decimal). */
export function evalAmount(s: string): number | null {
  const clean = s.replace(/\s/g, '').replace(/,/g, '.');
  if (!clean) return null;
  if (!/^[+-]?\d*\.?\d+([+-]\d*\.?\d+)*[+-]?$/.test(clean)) return null;
  const parts = clean.replace(/[+-]$/, '').match(/[+-]?\d*\.?\d+/g) ?? [];
  const total = parts.reduce((n, p) => n + Number(p), 0);
  return Math.round(total * 100) / 100;
}

export function errorCode(e: unknown): string {
  if (e instanceof SupabaseError) return e.status === 404 || e.code === 'PGRST205' || e.code === '42P01' ? 'not_configured' : 'generic';
  if (e instanceof TypeError) return 'network';
  return 'generic';
}
