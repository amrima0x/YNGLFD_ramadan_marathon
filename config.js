/* ============================================================
   إعدادات السباق — عدّل هنا فقط
   ============================================================ */
window.RACE_CONFIG = {
  nameAr: "الماراثون الرمضاني",
  nameEn: "Ramadan Marathon",
  city: "ينبع",
  distance: "5K",
  capacity: 300,

  // فترة التسجيل (بتوقيت السعودية)
  regOpen: "2027-01-01T00:00:00+03:00",
  regClose: "2027-01-30T23:59:59+03:00",

  // موعد السباق
  raceDateText: "١٦ أو ١٧ فبراير ٢٠٢٧",
  raceTimeText: "بعد صلاة التراويح",
  raceDayISO: "2027-02-16",          // لحساب العمر يوم السباق
  venueText: "ينبع · يُعلن الموقع قريباً",
  guardianUnder: 18,                  // أقل من هذا العمر يحتاج موافقة ولي الأمر
  minAge: 6,

  // مقاسات التيشيرت
  sizesAdult: ["XS", "S", "M", "L", "XL", "XXL", "3XL"],
  sizesKid: ["6", "8", "10", "12", "14"],

  // مدن الإقامة المعروضة (ويقدر المسجّل يكتب غيرها)
  cities: ["ينبع", "المدينة المنورة", "جدة", "الرياض", "مكة المكرمة", "الدمام"],

  // ربط Firebase
  firebase: {
    apiKey: "AIzaSyAn_fjzmRA7SyoKAFrTE3xBTM3_NJ54VVY",
    authDomain: "ynglfd-ramadan-marathon.firebaseapp.com",
    projectId: "ynglfd-ramadan-marathon",
    appId: "1:505792818075:web:6cdd070eed35d181c54f3e"
  },
  // مفتاح reCAPTCHA v3 للحماية من التسجيل الآلي (Firebase App Check)
  recaptchaSiteKey: ""
};
