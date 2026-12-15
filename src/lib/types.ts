export type Note = {
  id: string;
  user_id: string;
  title: string | null;
  description: string | null;
  image_url: string | null;
  tags: string[] | null;
  reminder_at: string | null;
  created_at: string;
  updated_at: string;
};
