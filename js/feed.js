/* DATA FEED – the single integration point for records the live BIX platform loads at runtime.
   Replace each array with an API/CMS response of the same shape. Only records visible on the live site are included. */
const GF = 'https://www.bixmalaysia.com/CMSPages/GetFile.aspx?guid=';
window.BIXFEED = {
 // Research reports: n=name, d=date YYYY-MM-DD, pub=publisher, c=category, u=download URL ('' = no file available)
 research: [
  {n: '201126 BIX - Bond Sukuk News Update', d: '2026-11-20', pub: 'BIX', c: 'News Update', u: GF + 'ac460ca6-80b1-4878-9d82-9e80f2e3452f'},
  {n: '201126 AmBank - Daily Market Snapshot', d: '2026-11-20', pub: 'AmBank', c: 'Daily Market Snapshot', u: GF + '16aa9937-5530-48ab-9f46-ecc5a1039282'},
  {n: '181126 BIX - Bond Sukuk News Update', d: '2026-11-18', pub: 'BIX', c: 'News Update', u: GF + '95fc2a4c-da84-4349-8a92-12c6ad78a5dd'},
  {n: '181126 AmBank - Weekly Market Snapshot', d: '2026-11-18', pub: 'AmBank', c: 'Weekly Market Snapshot', u: GF + '3c163989-bd45-41ec-9c81-3e9c3b00c1c0'},
  {n: '161126 HLBB - Fixed Income Daily Market Snapshot', d: '2026-11-16', pub: 'HLBB', c: 'Daily Market Snapshot', u: GF + 'a68f836d-7c0c-4a08-b8d4-605455df8d1f'},
  {n: '161126 AmBank - Daily Market Snapshot', d: '2026-11-16', pub: 'AmBank', c: 'Daily Market Snapshot', u: ''},
  {n: 'HLBB - Fixed Income Daily Market Snapshot', d: '2026-11-13', pub: 'HLBB', c: 'Daily Market Snapshot', u: GF + '9f6d4582-2a34-4349-989c-ae0adf14d45c'},
  {n: 'HLBB - Weekly Market Highlights', d: '2026-11-13', pub: 'HLBB', c: 'Weekly Market Highlights', u: GF + '730a6d8f-8e98-4746-aee8-c92d8db3f320'},
  {n: '090926 BIX - Bond Sukuk News Update', d: '2026-09-09', pub: 'BIX', c: 'News Update', u: GF + '9b86cd62-b211-4e19-bede-14d7c1093a61'},
  {n: '090926 AmBank - Daily Market Snapshot', d: '2026-09-09', pub: 'AmBank', c: 'Daily Market Snapshot', u: GF + 'add9ee5b-b092-448f-a215-981a9082c5b6'}],
 // MARC / RAM reports: n=name, d=date, c=report type, u=download URL (listings are served by the BIX platform)
 marc: [], ram: [],
 // Issuances (9 columns as on the live site): n, i=issuer, r=rating, c=category, d=issue date, t=tenure, cr=coupon, sz=issue size, os=O/S amount
 newIssuances: [], upcomingIssuances: [],
 // Eligible distributors for retail bonds: {n, desc, u}
 retailDistributors: [],
 events: null
};
// Upcoming events (real data from the live page). Format: date|event|organiser|url ; "$KEY" expands a repeated organiser; organiser "-" = public holiday
const ORG = {SC: 'Securities Commission Malaysia', MARC: 'Malaysian Rating Corporation Berhad (MARC)', MFPC: 'Malaysian Financial Planning Council (MFPC)', IS: 'InvestSmart®', MD: 'Moody’s Ratings'};
BIXFEED.events = `1 Jan. 2024|New Year HOLIDAY|-|
25 Jan. 2024|Thaipusam HOLIDAY|-|
29 - 30 Jan. 2024|39th ASEAN+3 Bond Market Forum (ABMF) Meeting Hybrid Event (By Invitation Only)|ADB, SET, ThaiBMA, TSD|https://asianbondsonline.adb.org/events/?events-39th-abmf-meeting
1 Feb. 2024|Federal Territory Day HOLIDAY|-|
10 - 11 Feb. 2024|Chinese New Year HOLIDAY|-|
12 Feb. 2024|Chinese New Year REPLACEMENT HOLIDAY|-|
22 Feb. 2024|[KOPItalk] Brewing Finance Conversation: Bond and Sukuk|Securities Commission Malaysia & BIX Malaysia|
1 Mar. 2024|SC-MARC Bond Market Dialogue 2024|Securities Commission Malaysia & MARC|
25 Mar. 2024|SC Annual Report 2023|$SC|https://www.sc.com.my/annual-report-2023
28 Mar. 2024|Nuzul Al-Quran HOLIDAY|-|
10 - 11 Apr. 2024|Aidil Fitri HOLIDAY|-|
27 Apr. 2024|My Money and Me Financial Planning Workshop Pulau Pinang|$MFPC|https://www.mfpc.org.my/event/penang/
1 May. 2024|Labour Day HOLIDAY|-|
17 - 19 May. 2024|Bersama InvestSmart® @Johor 2024|$IS|https://investsmartsc.my/bersama-investsmart-johor-2024/
22 May. 2024|Wesak Day HOLIDAY|-|
3 Jun. 2024|Birthday of His Majesty, the Yang Di-Pertuan Agong HOLIDAY|-|
17 Jun. 2024|Aidil Adha HOLIDAY|-|
20 Jun. 2024|Sustainable and Responsible Investment Conference (SRI) 2024 – Investing in Human Wellbeing and the planet|Securities Industry Development Corporation (SIDC)|https://programmes.sidc.com.my/sri-conference-2024/
22 - 23 Jun. 2024|InvestFair 2024 : Money • Finance • Technology|ShareInvestor & InvestingNote|https://bit.ly/4dY7w8Q
29 Jun. 2024|My Money and Me Financial Planning Workshop Taiping|$MFPC|https://www.mfpc.org.my/
7 Jul. 2024|Islamic New Year 1446H HOLIDAY|-|
8 Jul. 2024|Islamic New Year 1446H REPLACEMENT HOLIDAY|-|
1 Aug. 2024|SC-ATCM Bonds & Sukuk Trustee Forum 2024|Securities Commission Malaysia & Association of Trust Companies, Malaysia|
21 Aug. 2024|MARC Malaysian Bond & Sukuk Conference 2023 (MMBS) - Day 1|$MARC|https://zoom.us/webinar/register/WN_q8ciwzziTCC8Xudh67i4jQ
22 Aug. 2024|MARC Malaysian Bond & Sukuk Conference 2023 (MMBS) - Day 2|$MARC|https://zoom.us/webinar/register/WN_LPS1TtcWQtq5e2NaOyju4Q
28 Aug. 2024|BPAM Bond Market Workshop|Bond Pricing Agency Malaysia Sdn Bhd|https://ebpam.com.my/bpam-bond-market-workshop-2024
31 Aug. 2024|National Day HOLIDAY|-|
12 Sep. 2024|Islamic Financial Institutions Outlook|Moody's|https://events.moodys.com/2024-mie22312-islamic-finance-institutions-outlook-2024
16 Sep. 2024|Malaysia Day HOLIDAY|-|
16 Sep. 2024|Maulidur Rasul HOLIDAY|-|
24 Sep. 2024|Islamic Finance Briefing 2024, Kuala Lumpur|Moody's|https://events.moodys.com/2024-mip22248-if-asia-briefing
1 - 2 Oct. 2024|SCxSC Fintech Summit 2024|$SC|https://www.scxsc.my/
5 Oct. 2024|My Money and Me Financial Planning Workshop Kuching|$MFPC|https://1st.mfpc.org.my/PublicEventRegistration/517
11 - 13 Oct. 2024|InvestSmart® Fest 2024|$IS|https://investsmartsc.my/upcoming-initiatives/investsmart-fest-2024/
28 - 30 Oct. 2024|41st ASEAN+3 Bond Market Forum|Securities Commission Malaysia & Asian Development Bank|
31 Oct. 2024|Deepavali HOLIDAY|-|
5 - 7 Nov. 2024|Kuala Lumpur Islamic Finance Forum 2024|Centre for Research and Training (CERT)|https://kliff.com.my/registration/
19 Nov. 2024|Navigating Into Fixed Income Market: Introduction to Bond and Sukuk|BIX & University of Southampton Malaysia|https://www.facebook.com/UniSouthamptonMalaysia/photos/-dive-into-the-fixed-income-market-join-us-for-an-insightful-session-on-navigati/876908674623672/?_rdr
5 Dec. 2024|MARC360 Overview: MARC Economic and Corporate Credit Outlook 2025|$MARC|https://zoom.us/webinar/register/WN_XSrhTeWDShWZJw4QLekASw
25 Dec. 2024|Christmas HOLIDAY|-|
1 Jan. 2025|New Year's Day HOLIDAY|-|
29 - 30 Jan. 2025|Chinese New Year HOLIDAY|-|
1 Feb. 2025|Federal Territory Day|-|
11 Feb. 2025|Thaipusam HOLIDAY|-|
22 Feb. 2025|My Money & Me: Klang Valley|$MFPC|https://1st.mfpc.org.my/PublicEventRegistration/589
18 Mar. 2025|Nuzul Al-Quran HOLIDAY|-|
31 Mar. - 1 Apr. 2025|Hari Raya Aidilfitri HOLIDAY|-|
8 - 9 Apr. 2025|ASEAN Investment Conference 2025|$SC|https://www.sc.com.my/
21 - 23 Apr. 2025|SEFB FEST 2025|School of Economics, Finance and Banking-SEFB UUM|https://sefb.uum.edu.my/
24 Apr. 2025|Webinar: Key Developments and Innovations in Malaysia's Islamic Finance|Moody's Investors Service, Inc.|https://events.moodys.com/2025-mip23965-islamic-finance-malaysia-focus
1 May. 2025|Labour Day HOLIDAY|-|
12 May. 2025|Wesak Day HOLIDAY|-|
2 Jun. 2025|Agong's Birthday HOLIDAY|-|
7 Jun. 2025|Hari Raya Haji|-|
20 - 22 Jun. 2025|Bersama InvestSmart® @Pahang 2025|$IS|https://investsmartsc.my/investsmartpahang-2025/
21 - 22 Jun. 2025|Invest Fair 2025|ShareInvestor Malaysia Sdn Bhd|https://investfair.com.my/
27 Jun. 2025|Awal Muharram HOLIDAY|-|
16 Aug. 2025|My Money & Me: Perak|$MFPC|
31 Aug. 2025|Merdeka Day|-|
1 Sep. 2025|Merdeka Day Holiday REPLACEMENT HOLIDAY|-|
5 Sep. 2025|Prophet Muhammad's Birthday HOLIDAY|-|
15 Sep. 2025|Malaysia Day Special Holiday HOLIDAY|-|
16 Sep. 2025|Malaysia Day HOLIDAY|-|
23 Sep. 2025|IFN Asia Forum 2025|REDmoney Events|https://redmoneyevents.com/event/ifnasia2025/
24 Sep. 2025|Moody's Islamic Finance Briefing 2025|Moody’s Ratings|https://events.moodys.com/2025-mip23967-if-aia-briefing
25 Sep. 2025|BPAM Bond Market Workshop 2025|Bond Pricing Agency Malaysia Sdn Bhd|https://ebpam.com.my/training/search
25 Sep. 2025|IFN Investor Asia Forum 2025|REDmoney Events|https://redmoneyevents.com/event/ifninvestorasia2025/
20 Oct. 2025|Deepavali HOLIDAY|-|
24 - 26 Oct. 2025|InvestSmart® Fest 2025|$IS|https://investsmartsc.my/upcoming-initiatives/investsmart-fest-2025/
7 Nov. 2025|Live Webinar: MARC Malaysian Bond and Sukuk Conference 2025 (MMBS 2025) – From Tariffs to Tech: Powering Growth in a Transforming World|$MARC|https://www.marc.com.my/events/live-webinar-marc-malaysian-bond-and-sukuk-conference-2025-mmbs-2025-from-tariffs-to-tech-powering-growth-in-a-transforming-world/
18 - 19 Nov. 2025|20th Kuala Lumpur Islamic Finance Forum (KLIFF 2025)|CERT Events Sdn Bhd|https://kliff.com.my/registration/
19 - 20 Nov. 2025|Muzakarah Penasihat Syariah Institusi Kewangan Islam Kali Ke-18|CERT Events Sdn Bhd|https://kliff.com.my/registration/
25 Dec. 2025|Christmas Day HOLIDAY|-|
1 Jan. 2026|New Year's Day HOLIDAY|-|
10 Jan. 2026|FSMOne's Invest Expo 2026|FSMOne|https://connect.fsmone.com.my/lp-invest-expo-2026
1 Feb. 2026|Thaipusam|-|
1 Feb. 2026|Federal Territory Day|-|
2 Feb. 2026|Thaipusam Holiday REPLACEMENT HOLIDAY|-|
3 Feb. 2026|Federal Territory Day Holiday REPLACEMENT HOLIDAY|-|
7 Feb. 2026|My Money & Me: Putrajaya|$MFPC|https://www.mfpc.org.my/education/mymoneyme/
17 Feb. 2026|Chinese New Year HOLIDAY|-|
18 Feb. 2026|Chinese New Year Holiday HOLIDAY|-|
7 Mar. 2026|Nuzul Al-Quran|-|
21 Mar. 2026|Hari Raya Aidilfitri|-|
22 Mar. 2026|Hari Raya Aidilfitri Holiday|-|
23 Mar. 2026|Hari Raya Aidilfitri Holiday HOLIDAY|-|
25 Apr. 2026|My Money & Me: Penang|$MFPC|https://www.mfpc.org.my/education/mymoneyme/
30 Apr. 2026|BPAM Bond Market Workshop Series: An Introduction to Fixed Income and Market Applications|BPAM Bond Market Workshop Series|https://ebpam.com.my/training/search
1 May. 2026|Labour Day HOLIDAY|-|
12 - 14 May. 2026|CB+DC Conference 2026|Lighthouse Communications LLC|https://www.cbdc-conference.com/registration
14 May. 2026|Malaysia’s Islamic Finance: Key Trends and Themes|$MD|https://events.moodys.com/2026-mip26376-islamic-finance-malaysia-focus
18 May. 2026|MARC360 Special Edition Webinar – War, Power & Markets: Global Conflicts and the ASEAN Economic Outlook|$MARC|https://www.marc.com.my/events/marc360-special-edition-webinar-war-power-markets-global-conflicts-and-the-asean-economic-outlook/
27 May. 2026|Hari Raya Haji HOLIDAY|-|
31 May. 2026|Wesak Day|-|
1 Jun. 2026|Agong's Birthday HOLIDAY|-|
2 Jun. 2026|Wesak Day Holiday REPLACEMENT HOLIDAY|-|
17 Jun. 2026|Awal Muharram HOLIDAY|-|
11 Jul. 2026|FSMOne Mid-Year Review 2026 · Bubble or Breakout?|FSMOne Malaysia|https://connect.fsmone.com.my/lp-mid-year-review-2026
18 - 19 Jul. 2026|InvestFair 2026|AlphaInvest|https://investfair.com.my/
23 Jul. 2026|Unlocking Capital for Sustainability – Malaysia: Financing Growth for a Resilient Economy|Eco-Business|https://www.unlockingcapitalforsustainability.com/malaysia/2026
25 Aug. 2026|Prophet Muhammad's Birthday HOLIDAY|-|
31 Aug. 2026|Merdeka Day HOLIDAY|-|
5 - 6 Sep. 2026|InvestSmart® X Bursa Marketplace Fair|InvestSmart® & Bursa Marketplace|https://investsmartsc.my/investsmart-bursa-marketplace-fair-2026/
16 Sep. 2026|Malaysia Day HOLIDAY|-|
8 Nov. 2026|Deepavali|-|
9 Nov. 2026|Deepavali Holiday HOLIDAY|-|
17 Nov. 2026|Launch of Securities Commission Malaysia's Sukuk PRISMA Framework|$SC|https://www.facebook.com/share/p/1ELxfDduAu/
25 Dec. 2026|Christmas Day HOLIDAY|-|`.split('\n').map(l => { const p = l.split('|'); const o = p[2].startsWith('$') ? ORG[p[2].slice(1)] : p[2]; return {d: p[0], e: p[1], o, u: p[3] || '', y: p[0].slice(-4), h: o === '-'}; });

/* ===== ANNOUNCEMENTS =====
   announcementCategories: the 19 category values of the live Announcement Search dropdown.
   categoryBuckets: how those categories map onto the 5 UI tabs. EDIT HERE. Categories not listed appear only under "All".
   announcements: {id, d: YYYY-MM-DD, t: title, i: issuer, c: category, u: detail URL}. '' = not known from the static page.
   fetchAnnouncements: THE integration point. Replace the body with a call to the live BIX announcement endpoint
   (params: q, issuer, categories[]|null, from, to, page, per) returning {total, rows, counts?}. */
BIXFEED.announcementCategories = ['BNM SPECIAL ANNOUNCEMENT', 'EXPIRY/MATURITY OF THE SECURITIES', 'FORTHCOMING TENDER (CONVENTIONAL)', 'FORTHCOMING TENDER (ISLAMIC)', 'GENERAL ANNOUNCEMENT', 'GOVERNMENT SECURITIES (CONVENTIONAL)', 'GOVERNMENT SECURITIES (ISLAMIC) IND', 'GREEN FINANCING', 'INTEREST BEARING TENDER RESULT', 'LIQUIDITY POSITION', 'MGS INDICATIVE PRICE', 'NEWS FROM MEMBERS', 'PDS INDICATIVE YTM', 'RATING ANNOUNCEMENT', 'SWITCH AUCTION TENDER RESULT', 'TENDER ABORTION', 'TENDER RESULT (CONVENTIONAL)', 'TENDER RESULT (ISLAMIC)', 'YIELD ANNOUNCEMENT'];
BIXFEED.categoryBuckets = {
  new: ['FORTHCOMING TENDER (CONVENTIONAL)', 'FORTHCOMING TENDER (ISLAMIC)', 'TENDER RESULT (CONVENTIONAL)', 'TENDER RESULT (ISLAMIC)', 'INTEREST BEARING TENDER RESULT', 'SWITCH AUCTION TENDER RESULT', 'TENDER ABORTION'],
  corp: ['EXPIRY/MATURITY OF THE SECURITIES'],
  reg: ['BNM SPECIAL ANNOUNCEMENT'],
  mkt: ['MGS INDICATIVE PRICE', 'PDS INDICATIVE YTM', 'YIELD ANNOUNCEMENT', 'GOVERNMENT SECURITIES (CONVENTIONAL)', 'GOVERNMENT SECURITIES (ISLAMIC) IND', 'LIQUIDITY POSITION', 'RATING ANNOUNCEMENT']
};
BIXFEED.announcements = [{"id": 84171, "d": "2026-12-11", "t": "XA260434 REVREPO C C 18.12.2026 7D", "i": "", "c": ""}, {"id": 84170, "d": "2026-12-11", "t": "XA260433 REVREPO C C 11.01.2027 31D", "i": "", "c": ""}, {"id": 84169, "d": "2026-12-11", "t": "XA260432 REVREPO C C 12.03.2027 91D", "i": "", "c": ""}, {"id": 84168, "d": "2026-12-11", "t": "ZA260178 REVSBBA C I 18.12.2026 7D", "i": "", "c": ""}, {"id": 84167, "d": "2026-12-11", "t": "ZA260177 REVSBBA C I 12.03.2027 91D", "i": "", "c": ""}].map(a => ({...a, u: 'https://www.bixmalaysia.com/news-announcements/announcement-details?id=' + a.id}));
BIXFEED.fetchAnnouncements = p => new Promise(res => setTimeout(() => {
  const B = BIXFEED.categoryBuckets, q = (p.q || '').toLowerCase(), is = (p.issuer || '').toLowerCase();
  const base = BIXFEED.announcements.filter(a => (!q || (a.t + ' ' + a.i).toLowerCase().includes(q)) && (!is || a.i.toLowerCase().includes(is)) && (!p.from || a.d >= p.from) && (!p.to || a.d <= p.to));
  const sort = r => r.slice().sort((x, y) => y.d.localeCompare(x.d) || y.id - x.id);
  const r = sort(base.filter(a => !p.categories || p.categories.includes(a.c)));
  const counts = {all: base.length}; Object.keys(B).forEach(k => counts[k] = base.filter(a => B[k].includes(a.c)).length);
  res({total: r.length, rows: r.slice((p.page - 1) * p.per, p.page * p.per), counts});
}, 250));
