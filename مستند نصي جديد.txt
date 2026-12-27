import fs from 'fs';

const file = ['app/page.tsx', 'src/app/page.tsx'].find((f) => fs.existsSync(f));
if (!file) {
  console.log('لم أجد page.tsx. ضع fix.mjs في مجلد المشروع الرئيسي.');
  process.exit(1);
}
if (fs.existsSync(file + '.bak')) {
  console.log('تم تشغيل السكربت سابقاً (توجد نسخة .bak).');
  process.exit(0);
}

let code = fs.readFileSync(file, 'utf8');
fs.writeFileSync(file + '.bak', code);

function fix(name, find, replace) {
  const next = code.replaceAll(find, replace);
  console.log((next === code ? '❌ لم يطبق: ' : '✅ ') + name);
  code = next;
}

fix(
  'خطأ النشر (export)',
  'export const deliveryRates',
  'const deliveryRates'
);

fix(
  'منع الطلب بدون ولاية أو لولاية بلا توصيل',
  'const orderItems = ',
  "if (selectedWilayaObj?.home == null) return alert('اختر ولاية يتوفر فيها التوصيل.');\n\n    const orderItems = "
);

fix(
  'تعطيل الولايات بلا توصيل في القائمة',
  '<option key={w.code} value={w.code}>',
  '<option key={w.code} value={w.code} disabled={w.home === null}>'
);

fix(
  'تبديل صور المنتج عند الضغط',
  '<div key={idx} className="h-24',
  '<div key={idx} onClick={() => setSelectedProduct({ ...selectedProduct, images: [img, ...selectedProduct.images.filter((i) => i !== img)] })} className="h-24'
);

fix(
  'منع تعطل الموقع عند تلف بيانات الزوار',
  'let visits: VisitLog[] = savedVisits ? JSON.parse(savedVisits) : [];',
  'let visits: VisitLog[] = [];\n    try { visits = savedVisits ? JSON.parse(savedVisits) : []; } catch {}'
);

fix(
  'إغلاق لوحة التحكم في الموقع المنشور',
  /setViewMode\('store'\);\s*setShowDashboard\(true\);/g,
  "setViewMode('store');\n                    if (process.env.NODE_ENV === 'development') setShowDashboard(true);"
);

fs.writeFileSync(file, code);
console.log('انتهى. النسخة الأصلية محفوظة في ' + file + '.bak');