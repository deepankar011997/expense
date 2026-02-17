# Why data isn’t showing and how to fix it

The app reads and writes **categories** and **expenses** from **Supabase**. If Supabase isn’t set up or the tables don’t exist, the UI will be empty (no errors, just no data).

---

## 1. Supabase not configured

**Symptom:** You see the yellow **“Setup not finished”** banner and lists stay empty.

**Cause:** The app needs two env vars. Without them, it never calls Supabase.

**Fix:**

1. Copy the example env file:
   ```bash
   cp .env.example .env.local
   ```
2. Get your values from [Supabase Dashboard](https://supabase.com/dashboard):
   - Open your project (or create one).
   - Go to **Project Settings** (gear) → **API**.
   - Use **Project URL** and **anon public** key.
3. Edit `.env.local` and set:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   ```
4. Restart the dev server (`npm run dev`). Reload the app in the browser.

The banner should disappear once both variables are set and the server is restarted.

---

## 2. Database tables missing

**Symptom:** No setup banner (env is set), but lists are still empty and adding an expense/category might fail or do nothing.

**Cause:** The `categories` and `expenses` tables don’t exist yet.

**Fix:**

1. In Supabase Dashboard go to **SQL Editor**.
2. Open `supabase/migrations/001_initial.sql` in this repo (or copy its contents).
3. Paste the SQL into the editor and **Run**.
4. Refresh the app and try **Categories → Add category**, then **Expenses → +** to add an expense.

---

## 3. No data yet

**Symptom:** Setup is done, no errors, but you see “No expenses yet” / “No categories yet”.

**Cause:** The tables are empty.

**Fix:**

- **Categories:** Open **Categories**, click **Add category**, enter a name and pick a color.
- **Expenses:** Open **Expenses**, click the **+** button, enter amount, date, and optional description/category.

After that, data will show on Expenses, Analytics, and Categories.

---

## Quick checklist

| Step | Action |
|------|--------|
| 1 | Create `.env.local` from `.env.example` and add Supabase URL + anon key |
| 2 | Restart dev server (`npm run dev`) |
| 3 | Run `supabase/migrations/001_initial.sql` in Supabase SQL Editor |
| 4 | Add at least one category, then add an expense |

Once these are done, data will show up in the app.

---

## 4. Multi-category (optional)

To use **multiple categories per expense** and **categories on the go**, run the second migration after the app is working with the initial schema:

1. In Supabase SQL Editor, run the contents of **`supabase/migrations/002_expense_categories_many_to_many.sql`**.
2. This creates the `expense_categories` junction table, backfills from existing `category_id`, and removes the old column. Restart or refresh the app afterward.
