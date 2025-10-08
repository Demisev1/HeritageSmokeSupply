
export type Profile = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: 'admin' | 'customer';
  created_at?: string;
};

export type Product = {
  id: string;
  title: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
  active: boolean;
  created_at: string;
};
