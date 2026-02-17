export interface Category {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Expense {
  id: string;
  amount: number;
  date: string;
  description: string | null;
  created_at: string;
}

export interface ExpenseWithCategory extends Expense {
  categories?: Category[];
}
