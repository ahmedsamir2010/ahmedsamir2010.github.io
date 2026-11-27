/* =========================================================
   كورساتي — Courses data
   ---------------------------------------------------------
   ده الملف الوحيد اللي بتعدل فيه لو عايز تضيف أو تغير كورس.
   كل كورس: id + lang + delivery + mode + platform + link + start + price + ar + en.
   delivery: "recorded" = مسجّل، "live" = لايف (أونلاين أو حضوري).
   mode:     "online" أو "onsite" (حضوري). بيتحسب بس مع delivery: "live".
   platform: اسم المنصة أو الطريقة، أي نص: "Udemy" أو "Zoom" أو "Teachable" أو "لينك مباشر". اختياري.
   link:     لينك الحجز أو التسجيل. سيبه فاضي لحد ما يجهز.
   start:    موعد البداية للكورس اللايف بالشكل ده: "2026-12-20 20:00" (توقيت القاهرة). اختياري.
   price:    السعر كنص حر، مثلًا "999 جنيه". اختياري.
   location: مكان الكورس الحضوري كنص حر. اختياري.
   lang: لغة شرح الكورس — "ar" عربي أو "en" إنجليزي. لو الكورس إنجليزي،
         بتكتب المحتوى في ar و en برضه (ar للزوار العرب، en للصفحة الإنجليزية)،
         والموقع بيعلّم على التاب إن الكورس بالإنجليزي.
   status: "draft" = بيانات مؤقتة (بيظهر عليها علامة)، "live" = كورس جاهز.

   COURSES_SOON: true = الموقع يعرض "قريبًا" لكل كورس (من غير منهج ولا لينك).
   لما الكورس يجهز: حط COURSES_SOON = false، اكتب المنهج في modules، وحط link.
   ========================================================= */
window.COURSES_SOON = false;

window.COURSES = [
  
  {
    id: "excel-level-1",
    lang: "ar",
    status: "live",
    delivery: "recorded",
    mode: "online",
    platform: "youtube",
    link: "https://www.youtube.com/playlist?list=PLkEPY-SWk1RFZSQb8nMbwKzpPYiocqdyN",
    start: "",
    price: "0",
    location: "egypt",
    ar: {
    name: "كورس الاكسل المستوي الاول",
    short: "كورس الاكسل المستوي الاول",
    flag: "",
    summary: "كورس الاكسل المستوي الاول",
    level: "1",
    parts: "25",
    format: "فيديو",
    support: "نعم",
    modules: [
      { t: "إيه هو الإكسل؟ واستخداماته في حياتك اليومية والمهنية.", p: ["إيه هو الإكسل؟ واستخداماته في حياتك اليومية والمهنية."] },
      { t: "أنواع نسخ Excel وطريقة فتح كل ملف — شرح بسيط وسريع.", p: ["أنواع نسخ Excel وطريقة فتح كل ملف — شرح بسيط وسريع."] },
      { t: "شرح واجهة Excel بالتفصيل + قائمة File خطوة بخطوة.", p: ["شرح واجهة Excel بالتفصيل + قائمة File خطوة بخطوة."] },
      { t: "الخلايا في Excel التنقل + الإدخال + أسرار بسيطة للمبتدئين.", p: ["الخلايا في Excel التنقل + الإدخال + أسرار بسيطة للمبتدئين."] },
      { t: "شرح قائمة Home.", p: ["قائمة Home الجزء الاول التنسيق + النطاق + انواع البيانات.", "قائمة Home الجزء الثاني التنسيق الشرطي + أهم الدوال."] },
      { t: "شرح قائمة Insert.", p: ["قائمة Insert الجزء الاول الجداول Tables.", "قائمة Insert الجزء الثاني الجداول المحورية Pivot Table.", "قائمة Insert الجزء الثالث الرسومات البيانية Charts.", "قائمة Insert الجزء الرابع اضافة اشكال - صوره - ايقونات."] },
      { t: "شرح قائمة Formulas.", p: ["قائمة Formulas العمليات الحسابية في الاكسل.", "قائمة Formulas دوال الارقام في الاكسل Number Functions.", "قائمة Formulas دوال النصوص في الاكسل Text Functions.", "قائمة Formulas دوال التاريخ و الوقت في الاكسل Date & Time Functions.", "قائمة Formulas دوال البحث الذكية Vlookup & Xlookup & Filter.", "قائمة Formulas دوال المنطق و الشروط IF & IFS & SWITCH."] },
      { t: "قائمةPage Layout اعدادات الطباعة في الاكسل.", p: ["قائمةPage Layout اعدادات الطباعة في الاكسل."] },
      { t: "قائمة View & Review كتابة تعليقات و تغير اسم الشيت في الاكسل.", p: ["قائمة View & Review كتابة تعليقات و تغير اسم الشيت في الاكسل."] },
      { t: "طرق الحماية في الاكسل.", p: ["طرق الحماية في الاكسل."] },
      { t: "شرح قائمة Data.", p: ["قائمة Data الترتيب و الفلاتر و عمل قائمة منسدلة و التاكد من صحة البيانات في Excel.", "قائمة Data و الفلاتر المتقدمة في Excel."] },
      { t: "التنسيق الشرطي Conditional Formatting Excel.", p: ["التنسيق الشرطي Conditional Formatting Excel."] },
      { t: "أهم اختصارات هتسهل شغلك في Excel.", p: ["أهم اختصارات هتسهل شغلك في Excel."] },
      { t: "تمرين", p: ["تقرير مبيعات وتحليل بيانات بشكل احترافي وبسيط", "تمرين عملي سريع على Pivot Table والرسوم البيانية"] },
    ],
    who: ["مناسب للمبتدئين"]
    },
    en: {
    name: "Excel Course - Level 1",
    short: "Excel - Level 1",
    flag: "",
    summary: "Excel Course - Level 1",
    level: "1",
    parts: "25",
    format: "video",
    support: "yes",
    modules: [
      { t: "What is Excel? Its uses in your daily and professional life.", p: ["What is Excel? Its uses in your daily and professional life."] },
      { t: "Types of Excel versions and how to open each file type — a quick and simple guide.", p: ["Types of Excel versions and how to open each file type — a quick and simple guide."] },
      { t: "A detailed explanation of the Excel interface + a step-by-step guide to the \"File\" menu.", p: ["A detailed explanation of the Excel interface + a step-by-step guide to the \"File\" menu."] },
      { t: "Cells in Excel: Navigation, data entry, and simple tips for beginners.", p: ["Cells in Excel: Navigation, data entry, and simple tips for beginners."] },
      { t: "Explaining the \"Home\" menu.", p: ["\"Home\" menu, Part 1: Formatting, ranges, and data types.", "\"Home\" menu, Part 2: Conditional formatting and essential functions."] },
      { t: "Explaining the \"Insert\" menu.", p: ["\"Insert\" menu, Part 1: Tables.", "\"Insert\" menu, Part 2: Pivot Tables.", "\"Insert\" menu, Part 3: Charts.", "\"Insert\" menu, Part 4: Adding shapes, images, and icons."] },
      { t: "Explaining the \"Formulas\" menu.", p: ["\"Formulas\" menu: Arithmetic operations in Excel.", "\"Formulas\" menu: Number functions in Excel.", "\"Formulas\" menu: Text functions in Excel.", "\"Formulas\" menu: Date and time functions in Excel.", "\"Formulas\" menu: Smart lookup functions (VLOOKUP, XLOOKUP, and FILTER).", "\"Formulas\" menu: Logical and conditional functions (IF, IFS, and SWITCH)."] },
      { t: "\"Page Layout\" menu: Print settings in Excel.", p: ["\"Page Layout\" menu: Print settings in Excel."] },
      { t: "\"View\" & \"Review\" menus: Adding comments and renaming sheets in Excel.", p: ["\"View\" & \"Review\" menus: Adding comments and renaming sheets in Excel."] },
      { t: "Security methods in Excel.", p: ["Security methods in Excel. # Explaining the 'Data' Tab.", "The 'Data' tab: sorting, filtering, creating drop-down lists, and ensuring data validity in Excel.", "The 'Data' tab and advanced filtering in Excel."] },
      { t: "Conditional Formatting in Excel.", p: ["Conditional Formatting in Excel."] },
      { t: "Essential shortcuts to streamline your work in Excel.", p: ["Essential shortcuts to streamline your work in Excel."] },
      { t: "Exercise", p: ["Creating a professional yet simple sales report and data analysis.", "A quick, practical exercise on Pivot Tables and charts."] },
    ],
    who: ["Suitable for beginners"]
    }
  }
];
