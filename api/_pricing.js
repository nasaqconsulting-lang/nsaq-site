// ============================================================
// بيانات التسعير الداخلية لنسق — تبقى على الخادم فقط ولا تظهر في كود الصفحة.
// تُرسل للمتصفح بعد تسجيل دخول الإدارة فقط (عبر /api/crm?action=pricing).
// الملفات التي يبدأ اسمها بـ _ داخل مجلد api لا تتحول إلى روابط عامة في Vercel.
// ============================================================

export const PRICING_FACTORS = {
  branchIncrement: 0.10,
  urgencyIncrement: 0.25,
  commitmentDiscount: 0.125
};

export const DEFAULT_PACKAGES = [
            {
                key: 'diagnostic', name: 'التشخيص المؤسسي',
                prices: { micro: [8000, 15000], small: [15000, 28000], medium: [30000, 50000], large: [50000, 100000] },
                items: { p0_i0: 'full', p0_i1: 'full', p0_i2: 'full', p0_i3: 'full', p1_i0: 'none', p1_i1: 'none', p1_i2: 'none', p1_i3: 'none', p1_i4: 'none', p2_i0: 'none', p2_i1: 'none', p2_i2: 'none', p2_i3: 'none', p2_i4: 'none', p3_i0: 'none', p3_i1: 'none', p3_i2: 'none', p3_i3: 'none', p4_i0: 'none', p4_i1: 'none', p4_i2: 'none', p4_i3: 'none' },
                quant: { q0: '٢–٣ أسابيع', q1: '١', q2: '—', q3: '—', q4: '١', q5: '—' }
            },
            {
                key: 'foundation', name: 'الباقة التأسيسية',
                prices: { micro: [25000, 40000], small: [45000, 75000], medium: null, large: null },
                items: { p0_i0: 'full', p0_i1: 'full', p0_i2: 'partial', p0_i3: 'full', p1_i0: 'partial', p1_i1: 'partial', p1_i2: 'none', p1_i3: 'none', p1_i4: 'none', p2_i0: 'partial', p2_i1: 'none', p2_i2: 'none', p2_i3: 'none', p2_i4: 'none', p3_i0: 'none', p3_i1: 'partial', p3_i2: 'none', p3_i3: 'none', p4_i0: 'none', p4_i1: 'none', p4_i2: 'none', p4_i3: 'none' },
                quant: { q0: '٤–٦ أسابيع', q1: '٢–٣', q2: '١٠–١٥', q3: '—', q4: '٣', q5: 'شهر واحد' }
            },
            {
                key: 'growth', name: 'باقة النمو المؤسسي',
                prices: { micro: null, small: [80000, 130000], medium: [130000, 230000], large: [250000, 420000] },
                items: { p0_i0: 'full', p0_i1: 'full', p0_i2: 'full', p0_i3: 'full', p1_i0: 'full', p1_i1: 'full', p1_i2: 'full', p1_i3: 'full', p1_i4: 'partial', p2_i0: 'full', p2_i1: 'full', p2_i2: 'full', p2_i3: 'partial', p2_i4: 'none', p3_i0: 'full', p3_i1: 'full', p3_i2: 'partial', p3_i3: 'partial', p4_i0: 'partial', p4_i1: 'none', p4_i2: 'none', p4_i3: 'none' },
                quant: { q0: '١٠–١٢ أسبوعاً', q1: '٥–٧', q2: '٢٥–٤٠', q3: '١٥–٢٥', q4: '٦–٨', q5: '٣ أشهر' }
            },
            {
                key: 'excellence', name: 'التميز المتكامل',
                prices: { micro: null, small: null, medium: [230000, 400000], large: [420000, 850000] },
                items: { p0_i0: 'full', p0_i1: 'full', p0_i2: 'full', p0_i3: 'full', p1_i0: 'full', p1_i1: 'full', p1_i2: 'full', p1_i3: 'full', p1_i4: 'full', p2_i0: 'full', p2_i1: 'full', p2_i2: 'full', p2_i3: 'full', p2_i4: 'full', p3_i0: 'full', p3_i1: 'full', p3_i2: 'full', p3_i3: 'full', p4_i0: 'full', p4_i1: 'full', p4_i2: 'full', p4_i3: 'partial' },
                quant: { q0: '٦–١٢ شهراً', q1: '١٠+', q2: '٤٠+', q3: '٣٠+', q4: '١٢+', q5: '٦–١٢ شهراً' }
            },
            {
                key: 'retainer', name: 'الدعم الشهري (Retainer)',
                prices: { micro: [4000, 7000], small: [7000, 12000], medium: [12000, 22000], large: [22000, 50000] },
                items: { p0_i0: 'none', p0_i1: 'none', p0_i2: 'none', p0_i3: 'none', p1_i0: 'none', p1_i1: 'none', p1_i2: 'none', p1_i3: 'none', p1_i4: 'none', p2_i0: 'none', p2_i1: 'none', p2_i2: 'none', p2_i3: 'none', p2_i4: 'none', p3_i0: 'full', p3_i1: 'partial', p3_i2: 'none', p3_i3: 'full', p4_i0: 'full', p4_i1: 'full', p4_i2: 'none', p4_i3: 'full' },
                quant: { q0: 'شهرياً متجدد', q1: '١ شهرياً', q2: 'متابعة القائم', q3: 'تحديث دوري', q4: '١ شهرياً', q5: 'مستمر' }
            }
        ];
