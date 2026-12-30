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
   redemption: [['Allow Partial Call', 'No'], ['Last Call Date', '-'], ['Redeem to Nearest Denomination', 'No']]}},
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
 load(kind, id) { return Promise.resolve({docs: [], ann: [], rating: [], pay: [], call: [], lock: [], trade: [], chart: [], active: [], compare: []}); }
};
