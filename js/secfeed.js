/* SECFEED – data for the Security / Facility information pages.
   REAL (from the live BIX pages, as server-rendered): security 14557 and facility 246 header data below.
   RUNTIME (loaded by the live BIX platform, empty in its static HTML): documents, rating movements, payment schedules,
   call/lockout schedules, trading activities, chart history, active bond+sukuk, compare list.
   >>> Integration point: replace SECFEED.load(kind, id) so it resolves with the arrays below from the BIX data source. <<< */
window.SECFEED = {
 live: 'https://www.bixmalaysia.com',
 securities: {
  14557: {
   name: 'AMBANK MTN 1826D 19.6.2029', issuer: {name: 'AMBANK (M) BERHAD', url: 'issuer-info.html?issuerID=706'},
   groups: [
    ['Security Information', [['Principal', 'Corporate'], ['ISIN Code', 'MYBUI2401965'], ['Islamic Concept', 'N/A'], ['Stock Code', 'UI240196'], ['Instrument Code', 'MTN'], ['Category', 'Corporate'], ['Issue Date', '19-06-2024'], ['Maturity Date', '19-06-2029'], ['Coupon Rate', '4.0000'], ['Coupon Type', 'Fixed Rate'], ['Coupon Frequency', 'Semi-annually'], ['Day Count', 'ACTUAL/365'], ['Issue Tenure (Years)', '5.0027'], ['Residual Tenure (Years)', '0'], ['Sub Category', 'Non SRI and ASEAN Bond']]],
    ['Latest Trading', [['Last Traded Yield (%)', '4.30'], ['Last Traded Price (RM)', '99.26'], ["Last Traded Amount (RM'mil)", '10.00'], ['Last Traded Date', '17-11-2026']]],
    ['Ratings', [['Ratings', 'AA2 (RAM)']]],
    ['Coupon Payment Details', [['Coupon Accrual', '19-Jun-2024'], ['Prev Coupon Payment Date', '19-Jun-2026'], ['First Coupon Payment Date', '19-Dec-2024'], ['Next Coupon Payment Date', '21-Dec-2026'], ['Last Coupon Payment Date', '19-Jun-2029']]],
    ['Issuance', [["Amount Issued (RM'mil)", '300'], ["Amount Outstanding (RM'mil)", '300']]],
    ['Additional Info', [['Lead Arranger', 'AMINV'], ['Facility Agent', ''], ['Facility Code', '201000004', 'facility-info.html?FacilityID=246']]]],
   redemption: [['Allow Partial Call', 'No'], ['Last Call Date', '–'], ['Redeem to Nearest Denomination', 'No']]}},
 facilities: {
  246: {
   name: 'AmBank RM7.0B Senior Notes', issuer: {name: 'AMBANK (M) BERHAD', url: 'issuer-info.html?issuerID=706'},
   general: [['Facility Code', '201000004'], ['Facility Number', '201000000007'], ['Principle', 'Conventional'], ['Islamic Concept', 'N/A'], ['Maturity Date', '23-Mar-2040'], ['Instrument', 'Senior Notes'], ['Instrument Type', 'Medium Term Notes'], ['Guaranteed', 'False'], ['Total Guaranteed (RM)', '0.0000'], ['Indicator', 'Rated'], ['Facility Rating', 'AA2 (RAM)']],
   info: [['Facility Amount (RM)', '7000000000.00', 'money'], ['Available Limit (RM)', '4250000000.00', 'money'], ['Trustee/Security Agent', 'PACIFIC TRUSTEES BERHAD'], ['Lead Arranger (LA)', 'AMINV'], ['Availability', '23-Mar-2040'], ['Outstanding (RM)', '2750000000.00', 'money'], ['Facility Agent (FA)', 'AMINV']]}},
 issuers: {706: {name: 'AMBANK (M) BERHAD', short: 'AMBANK', reg: '08515D'}},   // real record for issuerID 706 (add more issuers here or load them from the BIX data source)
 /* Runtime datasets. Record keys per table (see infopages.js TABLES):
    docs {seq,type,name,url} · rating {agency,date,tenure,rating,action,outlook,watch} · pay {seq,start,end,pay,ex,rate,adj}
    call {start,end,price} · lock {start,end} · trade {date,time,amt,price,yield,value} · chart [{d:'YYYY-MM-DD',p,y}]
    ann {date,cat,title,url} · active {name,sbid,rating,cat,date,yield,price,amt,os,tenure} · compare [{id,type,cat,issuer,name,chart:[...]}] */
 /* SAMPLE rows from the Figma design, shown with a "Sample data" label. Replace with the real BIX feed. */
 sample: {14557: {
   docs: [{seq: "1", type: "Information Memorandum", name: "Information Memorandum (sample)"},
    {seq: "2", type: "Pricing Supplement", name: "Pricing Supplement – MTN 1826D (sample)"},
    {seq: "3", type: "Trust Deed", name: "Trust Deed (sample)"},
    {seq: "4", type: "Rating Report", name: "RAM Rating Report 2026 (sample)"},
    {seq: "5", type: "Financial Statements", name: "Audited Financial Statements FY2026 (sample)"},
    {seq: "6", type: "Financial Statements", name: "Audited Financial Statements FY2025 (sample)"}],
   rating: [{agency: "RAM", date: "18-06-2026", tenure: "Long term", rating: "AA2", action: "Reaffirmed", outlook: "Stable", watch: "–"},
    {agency: "RAM", date: "19-06-2025", tenure: "Long term", rating: "AA2", action: "Reaffirmed", outlook: "Stable", watch: "–"},
    {agency: "RAM", date: "19-06-2024", tenure: "Long term", rating: "AA2", action: "Assigned", outlook: "Stable", watch: "–"}],
   pay: [{seq: "1", start: "19-06-2024", end: "19-12-2024", pay: "19-12-2024", ex: "05-12-2024", rate: "4.0000", adj: "–"},
    {seq: "2", start: "19-12-2024", end: "19-06-2025", pay: "19-06-2025", ex: "05-06-2025", rate: "4.0000", adj: "–"},
    {seq: "3", start: "19-06-2025", end: "19-12-2025", pay: "19-12-2025", ex: "05-12-2025", rate: "4.0000", adj: "–"},
    {seq: "4", start: "19-12-2025", end: "19-06-2026", pay: "19-06-2026", ex: "05-06-2026", rate: "4.0000", adj: "–"},
    {seq: "5", start: "19-06-2026", end: "19-12-2026", pay: "21-12-2026", ex: "07-12-2026", rate: "4.0000", adj: "21-12-2026"},
    {seq: "6", start: "19-12-2026", end: "19-06-2027", pay: "21-06-2027", ex: "07-06-2027", rate: "4.0000", adj: "21-06-2027"},
    {seq: "7", start: "19-06-2027", end: "19-12-2027", pay: "20-12-2027", ex: "06-12-2027", rate: "4.0000", adj: "20-12-2027"},
    {seq: "8", start: "19-12-2027", end: "19-06-2028", pay: "19-06-2028", ex: "05-06-2028", rate: "4.0000", adj: "–"},
    {seq: "9", start: "19-06-2028", end: "19-12-2028", pay: "19-12-2028", ex: "05-12-2028", rate: "4.0000", adj: "–"},
    {seq: "10", start: "19-12-2028", end: "19-06-2029", pay: "19-06-2029", ex: "05-06-2029", rate: "4.0000", adj: "–"}],
   trade: [{date: "17-11-2026", time: "16:42", amt: "10.00", price: "99.26", yield: "4.30", value: "19-11-2026"},
    {date: "17-11-2026", time: "11:08", amt: "5.00", price: "99.25", yield: "4.31", value: "19-11-2026"},
    {date: "12-11-2026", time: "15:21", amt: "15.00", price: "99.29", yield: "4.29", value: "16-11-2026"},
    {date: "05-11-2026", time: "10:35", amt: "20.00", price: "99.34", yield: "4.27", value: "09-11-2026"},
    {date: "28-10-2026", time: "16:05", amt: "5.00", price: "99.38", yield: "4.25", value: "30-10-2026"},
    {date: "28-10-2026", time: "09:47", amt: "10.00", price: "99.35", yield: "4.26", value: "30-10-2026"},
    {date: "14-10-2026", time: "14:30", amt: "5.00", price: "99.44", yield: "4.22", value: "16-10-2026"},
    {date: "01-10-2026", time: "11:52", amt: "30.00", price: "99.39", yield: "4.24", value: "05-10-2026"},
    {date: "17-09-2026", time: "15:58", amt: "10.00", price: "99.51", yield: "4.19", value: "21-09-2026"},
    {date: "03-09-2026", time: "10:16", amt: "5.00", price: "99.55", yield: "4.17", value: "07-09-2026"},
    {date: "26-08-2026", time: "14:12", amt: "10.00", price: "99.57", yield: "4.16", value: "28-08-2026"},
    {date: "20-08-2026", time: "10:41", amt: "5.00", price: "99.60", yield: "4.15", value: "24-08-2026"},
    {date: "13-08-2026", time: "16:20", amt: "15.00", price: "99.64", yield: "4.13", value: "17-08-2026"},
    {date: "05-08-2026", time: "11:35", amt: "5.00", price: "99.67", yield: "4.12", value: "07-08-2026"},
    {date: "27-07-2026", time: "15:07", amt: "20.00", price: "99.70", yield: "4.10", value: "29-07-2026"},
    {date: "21-07-2026", time: "09:58", amt: "10.00", price: "99.62", yield: "4.14", value: "23-07-2026"},
    {date: "14-07-2026", time: "12:16", amt: "5.00", price: "99.65", yield: "4.13", value: "16-07-2026"},
    {date: "06-07-2026", time: "14:12", amt: "10.00", price: "99.69", yield: "4.11", value: "08-07-2026"},
    {date: "26-06-2026", time: "10:41", amt: "5.00", price: "99.72", yield: "4.10", value: "30-06-2026"},
    {date: "19-06-2026", time: "16:20", amt: "15.00", price: "99.75", yield: "4.08", value: "23-06-2026"},
    {date: "12-06-2026", time: "11:35", amt: "5.00", price: "99.67", yield: "4.12", value: "16-06-2026"},
    {date: "04-06-2026", time: "15:07", amt: "20.00", price: "99.70", yield: "4.11", value: "08-06-2026"},
    {date: "26-05-2026", time: "09:58", amt: "10.00", price: "99.73", yield: "4.09", value: "28-05-2026"},
    {date: "20-05-2026", time: "12:16", amt: "5.00", price: "99.77", yield: "4.08", value: "22-05-2026"}]}},
 load(kind, id) { return Promise.resolve({docs: [], ann: [], rating: [], pay: [], call: [], lock: [], trade: [], chart: [], active: [], compare: [], ...(kind === 'security' ? this.sample[id] : {})}); }
};
