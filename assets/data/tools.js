/* =========================================================
   أدواتي — Tools data
   ---------------------------------------------------------
   ده الملف الوحيد اللي بتعدل فيه لو عايز تضيف أداة أو قالب.
   كل أداة: id + kind + url + ar + en.
   kind: "free" = مجاني، "paid" = بفلوس (وحط السعر في price لو عايزه يظهر).
   url:  لينك الموقع اللي الأداة بتفتح عليه (Gumroad / Drive / Notion / أي حاجة).
         سيبها فاضية لحد ما اللينك يجهز — الكارت هيظهر "قريبًا" من غير زرار.
   status: "placeholder" = بيانات مؤقتة، "live" = الأداة جاهزة.
   ========================================================= */
window.TOOLS = [
  {
    id: "Excel Password Remover",
    status: "live",
    kind: "free",
    price: "",
    url: "https://bit.ly/4v7s3Pt",
    ar: {
      name: "حذف كلمة سر الشيت",
      desc: "اداه لحذف كلمة سر شيت الاكسل لو نسيته او لديك ملف قديم تريد فتحه.",
      tags: ["Excel", "VBA"]
    },
    en: {
      name: "Excel Password Remover",
      desc: "A tool for removing the password from an Excel sheet, in case you have forgotten it or need to open an old file.",
      tags: ["Excel", "VBA"]
    }
  },
  {
    id: "inventory-tracker",
    status: "live",
    kind: "paid",
    price: "",
    url: "https://ahmedsamir00003.nzmly.com/l/excelinventory",
    ar: {
      name: "ملف متابعة مخزون",
      desc: "مخزون وحدود إعادة الطلب وحركة الصرف اليومية، بمعادلات جاهزة وتنبيهات للنواقص.",
      tags: ["Excel", "Inventory", "VBA"]
    },
    en: {
      name: "Inventory tracker",
      desc: "Stock, reorder points and daily movement, with formulas already wired and low-stock alerts.",
      tags: ["Excel", "Inventory", "VBA"]
    }
  }
];
