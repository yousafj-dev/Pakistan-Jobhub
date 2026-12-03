# Pakistan JobHub — Phase 3 Starter (Supabase)

Ye file Phase 3 shuru karne ke liye tayyar hai. Tumhara kaam sirf **Step 1–3** hai — baqi Muse karega.

## Tumhare steps (ek dafa, ~10 minute)

1. **supabase.com** kholo → **Start your project** → **Continue with GitHub** (wahi GitHub login jo Vercel par kiya tha).
2. Dashboard par **New project** dabao:
   - **Name:** pakistan-jobhub
   - **Database Password:** ek mazboot password likho aur **apne paas save** kar lo (Muse ko kabhi mat bhejo).
   - **Region:** Singapore (ya sab se qareeb wala).
   - **Create new project** dabao — banne me 1–2 minute lagenge.
3. Project khul jaye to left menu me **SQL Editor** → **New query** → is folder ki file **`supabase-schema.sql`** ka poora text copy karke paste karo → **Run** dabao. Agar "Success. No rows returned" aye to tables ban gaye.

Phir mujhe bata do — mai aage ka kaam karunga.

## Us ke baad Muse kya karega

- Website ka code Supabase se jodega (login/register asal me chalna, `lib/jobs.ts` ka data Supabase se ana).
- Do chabiyan (Project URL + anon key) Vercel ke Environment Variables me lagayega — **ye chabiyan tum khud copy karke doge, mai kabhi password nahi mangunga**.
- Login/register pages asal banenge; job posting aur apply karne ka system Phase 4–5 me is hi database par banega.

## Yaad rakhne wali baatein

- Ye project **bilkul alag** hai — Quizistan/VibeShort wala shared Firebase is se kabhi nahi jodega.
- Database me **koi fake job, company ya user nahi** dala jayega — sirf 20 categories ke naam hain, ginti nahi.
- Har job tab hi public hogi jab **admin (tum) approve** karoge — ye database ke rules me likha hai.
- CVs ek band (private) jagah `resumes` me rahenge — sirf us ka malik dekh sakta hai.
