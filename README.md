# AMRAHU – Website Selling Marketplace (Netlify + Supabase)

Static frontend (HTML/CSS/JS, কোনো build লাগে না) + Supabase (Database, Auth, Storage)।

## ধাপ ১ – Supabase সেটআপ (একবারই)
1. Supabase Dashboard → আপনার প্রজেক্ট → **SQL Editor → New query**
2. `supabase/setup.sql` ফাইলের পুরোটা paste করে **Run** চাপুন।
   এটি টেবিল, সিকিউরিটি (RLS), ছবির বাকেট, অ্যাডমিন ইউজার ও ৫টি ডেমো ওয়েবসাইট তৈরি করবে।
3. যদি Supabase-এ *Authentication → Providers → Email* বন্ধ থাকে, তাহলে চালু করুন (অ্যাডমিন লগইন Email/Password দিয়ে চলে)। Signup বন্ধ রাখলেও সমস্যা নেই।

## ধাপ ২ – Netlify Deploy
- **Drag & drop:** পুরো `amrahu` ফোল্ডার (বা শুধু `public` ফোল্ডার) Netlify-তে ড্রপ করুন।
- **Git:** repo কানেক্ট করুন; `netlify.toml` অনুযায়ী publish directory = `public`, build command লাগবে না।

## ব্যবহার
- সাইট: `/`   |   অ্যাডমিন: `/adminhu`
- ডিফল্ট লগইন: **arifhu / arifhu** → Settings থেকে বদলে নিন।
- Supabase URL/Key বদলাতে হলে `public/config.js` এডিট করুন (publishable key ব্রাউজারে ব্যবহারের জন্যই, নিরাপদ; ডেটা RLS দিয়ে সুরক্ষিত)। **service_role key কখনো এখানে দেবেন না।**
