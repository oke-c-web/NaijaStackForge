/* ===== LEGAL SCREENS (Step 7): Privacy Policy + Terms of Service =====
   FILLED 3 Dec 2026 (best effort — review before launch):
   - contact email came from YOUR OWN public GitHub commit history (aguval007@gmail.com).
     Change it here if you prefer a different address.
   - operator name is your public GitHub handle (oke-c-web). Swap in your real name
     if you would rather not use the handle.
   - governing law defaults to Nigeria (the site is for Nigerian states under NDPA 2023).
   ⚠ This text is NOT legal advice — have a qualified person review it before launch. */
const LEGAL_EMAIL="aguval007@gmail.com";
const LEGAL_OPERATOR="oke-c-web";
const legalHead=t=>`<button class="o" onclick="go(U.leg||'login')">← Back</button><div class="card"><h2>${t}</h2><p class="demo">Last updated: 5 December 2026 · NaijaStackForge · Operated by ${esc(LEGAL_OPERATOR)}</p></div>`;

VIEWS.privacy=()=>legalHead("Privacy Policy")+`
<div class="card">
<h3>1. Who we are</h3>
<p>NaijaStackForge ("we", "us") is operated by ${esc(LEGAL_OPERATOR)}. Contact: ${esc(LEGAL_EMAIL)}. The service is free and is for members aged 13 and over.</p>
<h3>2. What we collect</h3>
<p><b>Account:</b> your email address, username, gender, date of birth, your state and the state you live in, a short bio and up to 5 interests.</p>
<p><b>Content you create:</b> posts, comments, private messages, events you add, and reports you file. Actions and text you submit in Gifts, Giving, and New Year (including wishlists and reflections) are also published as community posts. When you register, the app creates a short welcome post using your username and state so age-eligible members can welcome you; it can be liked and commented on like other posts.</p>
<p><b>Activity:</b> points, games played, daily streak, kindness log, gift-exchange and New Year entries.</p>
<p><b>Your profile avatar</b> is stored in private cloud storage. Signed-in members who are permitted to view your profile may see it; your age group and block settings continue to apply.</p>
<p><b>Photos attached to community posts</b> are uploaded to private cloud storage. Signed-in members who are permitted to view the linked post can view the photo. Community posts may include a caption, category, state and timestamp. Do not upload private or identifying images; posted content is not end-to-end encrypted.</p>
<h3>3. Where it is stored</h3>
<p>Account data and content are stored in our Supabase cloud database. Some app data (points, saved events, drafts) is kept in your browser's local storage. Messages and posts are <b>not end-to-end encrypted</b>.</p>
<h3>4. Who can see your information</h3>
<p><b>Other members</b> see your username, state, age group and — on the leaderboard — your points. A matched or friend chat is visible only to the two people in it.</p>
<p><b>Administrators</b> can review any conversation to prevent fraud and abuse — including conversations that were never reported. <b>Every access is written to an audit log recording the administrator's name, the time and the reason.</b> Administrators can also hide posts and comments, suspend or block accounts, and delete accounts.</p>
<p>We do not sell your personal data and we show no third-party advertising.</p>
<h3>5. Children and young people</h3>
<p>Membership is for ages 13 and over. Under-18s are matched only with under-18s (administrators are the exception when a young member asks). The system blocks adults from starting private chats with minors.</p>
<h3>6. Your choices and rights</h3>
<p>You can edit your profile at any time. To delete your account and its data, email ${esc(LEGAL_EMAIL)} and we will remove it. Guest data lives only in your browser — clearing it removes that data.</p>
<h3>7. Changes to this policy</h3>
<p>If this policy changes in a meaningful way we will update the date above and announce it in the app. Continuing to use NaijaStackForge means you accept the updated policy.</p>
</div>`;

VIEWS.terms=()=>legalHead("Terms of Service")+`
<div class="card">
<h3>1. Eligibility</h3>
<p>You must be 13 or older to use NaijaStackForge. One account per person. False information — including your age — may lead to suspension.</p>
<h3>2. Your account</h3>
<p>Keep your password private. You are responsible for everything that happens under your account.</p>
<h3>3. Community rules</h3>
<p>Be kind. No harassment, hate, bullying or threats. No nudity or sexual content. No spam, scams or fraud. No impersonation. <b>Never ask for or share home addresses, phone numbers, email addresses, bank details or money.</b> Never meet an online stranger alone, and tell a trusted adult about your online contacts.</p>
<h3>4. Chat rules</h3>
<p>Chat is one-to-one only — never groups. Adults cannot start private chats with under-18s. Administrators may review conversations to keep members safe; every review is logged with the admin's name and reason.</p>
<h3>5. Your content</h3>
<p>You keep ownership of what you post. You give us permission to store, display and moderate it in order to run the service — including hiding content that breaks these rules. A short welcome post using your username and state is created when you register. Text and actions you submit in Gifts, Giving, and New Year are also published as community posts for members permitted to view them.</p>
<h3>6. Moderation</h3>
<p>Administrators may hide content, suspend, block or delete accounts, and end chats or friendships, with reasons recorded in an audit log. You can block and report anyone at any time.</p>
<h3>7. Free service — no warranty</h3>
<p>The service is provided free and "as is". We cannot promise it will always be available or error-free, and we are not responsible for what members do.</p>
<h3>8. Ending your account</h3>
<p>You may stop using the service and request deletion by emailing ${esc(LEGAL_EMAIL)}. We may suspend or end accounts that break these rules.</p>
<h3>9. Changes and governing law</h3>
<p>These terms may be updated; the date on the Privacy Policy page shows the latest version. Governing law: the Federal Republic of Nigeria. Questions: ${esc(LEGAL_EMAIL)}.</p>
</div>`;
