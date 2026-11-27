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
    id: "sales-template",
    status: "placeholder",
    kind: "free",
    price: "",
    url: "",
    ar: {
      name: "قالب تحليل مبيعات",
      desc: "شيت جاهز: تنظيم البيانات، PivotTable و Slicers، وتقرير شهري بيتحدث بضغطة. مناسب لأول شغل تحليل.",
      tags: ["Excel", "PivotTable"]
    },
    en: {
      name: "Sales analysis template",
      desc: "A ready sheet: tidy data, PivotTables and slicers, and a monthly report you refresh in one click.",
      tags: ["Excel", "PivotTable"]
    }
  },
  {
    id: "inventory-tracker",
    status: "placeholder",
    kind: "paid",
    price: "",
    url: "",
    ar: {
      name: "ملف متابعة مخزون",
      desc: "مخزون وحدود إعادة الطلب وحركة الصرف اليومية، بمعادلات جاهزة وتنبيهات للنواقص.",
      tags: ["Excel", "Inventory"]
    },
    en: {
      name: "Inventory tracker",
      desc: "Stock, reorder points and daily movement, with formulas already wired and low-stock alerts.",
      tags: ["Excel", "Inventory"]
    }
  },
  {
    id: "power-query-cleaner",
    status: "placeholder",
    kind: "free",
    price: "",
    url: "",
    ar: {
      name: "Query جاهزة لتنظيف الملفات",
      desc: "بتستورد فولدر كامل مرة واحدة، توحّد الأعمدة، وتشيل التكرار — وبعدها Refresh بس.",
      tags: ["Power Query"]
    },
    en: {
      name: "Power Query cleaning kit",
      desc: "Import a whole folder once, align the columns, drop duplicates, then just hit Refresh.",
      tags: ["Power Query"]
    }
  }
];
