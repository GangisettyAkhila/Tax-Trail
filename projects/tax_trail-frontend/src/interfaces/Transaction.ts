export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  status: string;
  receipt_id?: string;
}
