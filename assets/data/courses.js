/* =========================================================
   كورساتي — Courses data
   ---------------------------------------------------------
   ده الملف الوحيد اللي بتعدل فيه لو عايز تضيف أو تغير كورس.
   كل كورس: id + lang + udemy + ar + en.  سيب udemy فاضي لحد ما اللينك يوصلك.
   lang: لغة شرح الكورس — "ar" عربي أو "en" إنجليزي. لو الكورس إنجليزي،
         بتكتب المحتوى في ar و en برضه (ar للزوار العرب، en للصفحة الإنجليزية)،
         والموقع بيعلّم على التاب إن الكورس بالإنجليزي.
   status: "draft" = بيانات مؤقتة (بيظهر عليها علامة)، "live" = كورس جاهز.

   COURSES_SOON: true = الموقع يعرض "قريبًا" لكل كورس (من غير منهج ولا لينك).
   لما الكورس يجهز: حط COURSES_SOON = false، اكتب المنهج في modules، وحط لينك udemy.
   ========================================================= */
window.COURSES_SOON = true;

window.COURSES = [
  {
    id: "excel-powerbi",
    lang: "ar",
    status: "draft",
    udemy: "",
    ar: {
      name: "Excel & Power BI: من الصفر للاحتراف",
      short: "Excel & Power BI",
      flag: "لينك Udemy هيضاف",
      summary: "من الشيت الخام لحد Dashboard واقف قدام الإدارة. 6 أجزاء، كل جزء بيبني على اللي قبله، وفي آخر كل جزء تمرين على ملف حقيقي.",
      level: "من الصفر",
      parts: "6 + مشروع",
      format: "فيديو + ملفات",
      support: "أسئلة على واتساب",
      modules: [
        { t: "Excel من الأساس", p: ["تنسيق الشيت وتنظيم البيانات بشكل يصلح للتحليل.", "الدوال اللي بتستخدمها فعليًا: VLOOKUP و XLOOKUP و INDEX/MATCH و SUMIFS و COUNTIFS.", "الجداول (Tables) و PivotTable و Slicers.", "أشهر أخطاء الشيتات اللي بتوقف كل التحليل."] },
        { t: "Power Query: نضّف مرة، وحدّث بضغطة", p: ["استيراد من Excel و CSV و فولدر كامل مرة واحدة.", "Unpivot، تقسيم الأعمدة، تغيير الأنواع، وإزالة التكرار.", "دمج وضم الجداول (Merge / Append) من غير VLOOKUP.", "Query بتشتغل لوحدها كل شهر بدل الشغل اليدوي."] },
        { t: "Data Modeling و Power Pivot", p: ["ليه العلاقات أهم من الفلاتر؟", "Star Schema بشكل مبسّط، وجداول الأبعاد والوقائع.", "جدول تاريخ (Date Table) صح من أول مرة."] },
        { t: "DAX من غير رعب", p: ["Calculated Column و Measure: امتى تستخدم إيه.", "CALCULATE و FILTER وسياق الفلتر (Filter Context).", "Time Intelligence: مقارنة بالشهر اللي فات ونفس الفترة السنة اللي فاتت.", "Measures بتشتغل صح مهما المستخدم فلتر."] },
        { t: "Power BI: الشكل اللي بيقنع", p: ["اختيار الرسم الصح للسؤال الصح.", "تصميم صفحة نضيفة: ترتيب، ألوان، ومساحات.", "KPIs و Drill-through و Tooltips تفاعلية.", "قصة الصفحة: إيه اللي عايز المدير يشوفه في أول 5 ثواني."] },
        { t: "المشروع النهائي", p: ["ملف بيانات خام كامل تدخل بيه من أول خطوة.", "تنضيف بـ Power Query، موديل، Measures، وDashboard.", "تسليم الشغل بشكل احترافي + طريقة عرضه."] }
      ],
      who: ["بتشتغل على إكسيل كل يوم، وعايز تطلع منه تقارير في دقايق مش ساعات.", "محاسب أو مسؤول مخزون أو مبيعات، وعايز Dashboard بدل ملفات مبعترة.", "طالب أو خريج عايز يدخل تحليل البيانات بملف شغل حقيقي مش شهادة بس."]
    },
    en: {
      name: "Excel & Power BI: zero to pro",
      short: "Excel & Power BI",
      flag: "Udemy link coming",
      summary: "From a raw sheet to a dashboard in front of management. Six parts, each building on the last, each ending with an exercise on a real file.",
      level: "From zero",
      parts: "6 + project",
      format: "Video + files",
      support: "Questions on WhatsApp",
      modules: [
        { t: "Excel, from the ground up", p: ["Formatting a sheet and structuring data so it can actually be analysed.", "The functions you really use: VLOOKUP, XLOOKUP, INDEX/MATCH, SUMIFS, COUNTIFS.", "Tables, PivotTables and Slicers.", "The usual spreadsheet mistakes that quietly stop every analysis."] },
        { t: "Power Query: clean once, refresh forever", p: ["Import from Excel, CSV, or a whole folder in one go.", "Unpivot, split columns, change types, remove duplicates.", "Merge and append tables instead of VLOOKUP.", "A query that runs itself every month instead of manual work."] },
        { t: "Data modelling and Power Pivot", p: ["Why relationships matter more than filters.", "Star schema, simply: fact tables and dimension tables.", "A date table done right the first time."] },
        { t: "DAX without the fear", p: ["Calculated columns vs measures: when to use which.", "CALCULATE, FILTER and filter context.", "Time intelligence: month over month and year over year.", "Measures that stay correct no matter what the user filters."] },
        { t: "Power BI: the layout that convinces", p: ["Choosing the right visual for the right question.", "Designing a clean page: order, colour, white space.", "KPIs, drill-through and interactive tooltips.", "The story of the page: what a manager should see in the first five seconds."] },
        { t: "The final project", p: ["A full raw dataset to start from.", "Clean it in Power Query, model it, write the measures, build the dashboard.", "Deliver and present it properly."] }
      ],
      who: ["You use Excel every day and want reports out in minutes, not hours.", "You work in finance, inventory or sales and want a dashboard instead of scattered files.", "You are a student or graduate who wants a real portfolio piece, not just a certificate."]
    }
  },

  {
    id: "power-query",
    lang: "ar",
    status: "placeholder",
    udemy: "",
    ar: {
      name: "Power Query من الصفر",
      short: "Power Query",
      flag: "نموذج مؤقت",
      summary: "المكان ده محجوز للكورس التاني. ابعتلي اسمه ومنهجه ولينك Udemy، وهيتحول لكورس كامل زي الأول. الأجزاء تحت مجرد هيكل مؤقت.",
      level: "من الصفر",
      parts: "4 أجزاء",
      format: "فيديو + ملفات",
      support: "أسئلة على واتساب",
      modules: [
        { t: "الجزء الأول (هيتحدد)", p: ["محتوى الجزء ده هيجي منك."] },
        { t: "الجزء التاني (هيتحدد)", p: ["محتوى الجزء ده هيجي منك."] },
        { t: "الجزء التالت (هيتحدد)", p: ["محتوى الجزء ده هيجي منك."] },
        { t: "المشروع (هيتحدد)", p: ["مشروع تطبيقي في آخر الكورس."] }
      ],
      who: ["العنوان والوصف هنا مؤقتين لحد ما تبعتلي تفاصيل الكورس."]
    },
    en: {
      name: "Power Query from scratch",
      short: "Power Query",
      flag: "Placeholder",
      summary: "This slot is reserved for the second course. Send me its name, curriculum and Udemy link and it becomes a full course like the first one. The parts below are a temporary skeleton.",
      level: "From zero",
      parts: "4 parts",
      format: "Video + files",
      support: "Questions on WhatsApp",
      modules: [
        { t: "Part 1 (to be defined)", p: ["Content for this part comes from you."] },
        { t: "Part 2 (to be defined)", p: ["Content for this part comes from you."] },
        { t: "Part 3 (to be defined)", p: ["Content for this part comes from you."] },
        { t: "Project (to be defined)", p: ["A hands-on project at the end."] }
      ],
      who: ["The title and description here are temporary until you send the course details."]
    }
  },

  {
    id: "dax",
    lang: "ar",
    status: "placeholder",
    udemy: "",
    ar: {
      name: "DAX للتقارير",
      short: "DAX",
      flag: "نموذج مؤقت",
      summary: "المكان ده محجوز لكورس DAX. نفس الحكاية: ابعت التفاصيل وأنا أظبطها. الهيكل تحت مؤقت.",
      level: "متوسط",
      parts: "3 أجزاء",
      format: "فيديو + ملفات",
      support: "أسئلة على واتساب",
      modules: [
        { t: "الجزء الأول (هيتحدد)", p: ["محتوى الجزء ده هيجي منك."] },
        { t: "الجزء التاني (هيتحدد)", p: ["محتوى الجزء ده هيجي منك."] },
        { t: "مشروع (هيتحدد)", p: ["مشروع تطبيقي في آخر الكورس."] }
      ],
      who: ["العنوان والوصف هنا مؤقتين لحد ما تبعتلي تفاصيل الكورس."]
    },
    en: {
      name: "DAX for reports",
      short: "DAX",
      flag: "Placeholder",
      summary: "This slot is reserved for a DAX course. Same deal: send the details and I will wire it up. The structure below is temporary.",
      level: "Intermediate",
      parts: "3 parts",
      format: "Video + files",
      support: "Questions on WhatsApp",
      modules: [
        { t: "Part 1 (to be defined)", p: ["Content for this part comes from you."] },
        { t: "Part 2 (to be defined)", p: ["Content for this part comes from you."] },
        { t: "Project (to be defined)", p: ["A hands-on project at the end."] }
      ],
      who: ["The title and description here are temporary until you send the course details."]
    }
  }
];
