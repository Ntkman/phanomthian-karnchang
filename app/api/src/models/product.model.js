const mongoose = require('mongoose');
const CATEGORY_ABBREVIATIONS = {
  'Engine Oil & Chemicals': 'ENG',
  'Tires & Suspension': 'TYR',
  'Brake Parts': 'BRK',
  'Filters & Consumables': 'FIL',
  'Tools': 'TOL',
  'Other': 'OTH',
};

// ---------------------------------------------------------
// 2. ฟังก์ชันช่วยเหลือสำหรับสร้างรหัส SKU
// ---------------------------------------------------------
/**
 * สร้างรหัส SKU จากตัวย่อหมวดหมู่ ตามด้วยรหัสสุ่ม 6 หลัก (เช่น BRK-7A3B9E)
 * @param {string} category - หมวดหมู่สินค้า
 * @returns {string} รหัส SKU ที่สร้างขึ้น
 */
function generateSKU(category) {
    // ดึงตัวย่อจากหมวดหมู่ หรือใช้ OTH ถ้าไม่พบ
    const prefix = CATEGORY_ABBREVIATIONS[category] || 'OTH';

    // สร้างรหัสสุ่ม 6 หลัก ที่ประกอบด้วยตัวเลขและตัวอักษร
    // ใช้ Math.random() และ toString(36) เพื่อให้ได้ตัวอักษรและตัวเลข
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();

    // รวมกัน
    return `${prefix}-${randomPart}`;
}


// ==========================================================
// 3. PRODUCT MONGOOSE SCHEMA DEFINITION
// ==========================================================
const productSchema = new mongoose.Schema({
  // --- ข้อมูลระบุตัวตนและชื่อ ---
  productName: { // Product_Name (ชื่อสินค้า)
    type: String,
    required: [true, 'ชื่อสินค้าจำเป็นต้องระบุ'],
    trim: true,
    maxlength: [100, 'ชื่อสินค้าต้องมีความยาวไม่เกิน 100 ตัวอักษร'],
  },
  
  productBrand: {
    type: String,
    required: false,
    trim: true,
    default: 'No Brand',
  },

  // --- ข้อมูลราคาและหมวดหมู่ ---
  category: { // หมวดหมู่สินค้า
    type: String,
    required: [true, 'หมวดหมู่สินค้าจำเป็นต้องระบุ'],
    // ใช้ Object.keys() เพื่อให้แน่ใจว่าค่าที่ยอมรับได้ตรงกับ Keys ใน Mapping
    default: 'Other',
  },
  
  price: { // Price (ราคาต่อหน่วย)
    type: Number,
    required: [true, 'ราคาสินค้าจำเป็นต้องระบุ'],
    min: [0, 'ราคาต้องเป็นค่าบวก'],
  },
  
  currency: {
    type: String,
    enum: ['THB', 'USD', 'EUR'],
    default: 'THB',
  },

  // --- ข้อมูลสต็อกและการจัดการ ---
  sku: { // Stock Keeping Unit (รหัสสินค้าเฉพาะ)
    type: String,
    unique: true, // กำหนดให้ SKU ต้องไม่ซ้ำกัน
    trim: true,
  },

  // --- รายละเอียดเสริม ---
  description: { // Description (คำอธิบาย)
    type: String,
    required: false,
    maxlength: [1000, 'คำอธิบายต้องมีความยาวไม่เกิน 1000 ตัวอักษร'],
  },
  
  images: [ // รูปภาพสินค้า
    {
      url: { type: String, required: true },
      public_id: { type: String, required: true },
    },
  ],

  stock: {
    type: Number,
    default: 1,
    min: [0, 'จำนวนสต็อกไม่สามารถติดลบได้']
  },

  // --- ข้อมูลวันที่ ---
  dateAdded: { // Date_Added (วันที่เพิ่มสินค้าเข้าระบบ)
    type: Date,
    default: Date.now,
  },
  
}, {
  timestamps: true 
});

const brandSchema = new mongoose.Schema({
  name: String,
  category: String // เก็บชื่อหมวดหมู่ที่ยี่ห้อนี้สังกัดอยู่
});
// ==========================================================
// 4. PRE-SAVE HOOK: สร้างรหัส SKU อัตโนมัติก่อนบันทึก
// ==========================================================
productSchema.pre('save', async function(next) {
    const product = this;

    // ตรวจสอบ: ถ้า category ไม่ถูกตั้งค่า จะไม่สามารถสร้าง SKU ที่มี Prefix ได้
    if (!product.category) {
        return next(new Error('Category must be set to generate SKU prefix automatically.'));
    }

    // สร้าง SKU เฉพาะเมื่อเป็นสินค้าใหม่
    if (product.isNew) {
        // ค้นหาตัวย่อจาก Category Model ใน DB (ถ้ามี)
        const CategoryModel = mongoose.model('Category');
        const foundCategory = await CategoryModel.findOne({ name: product.category });
        
        const prefix = foundCategory ? foundCategory.abbreviation : 'OTH';
        
        let unique = false;
        while (!unique) {
            const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
            const attemptSKU = `${prefix}-${randomPart}`;
            const exists = await product.constructor.findOne({ sku: attemptSKU });
            if (!exists) {
                product.sku = attemptSKU;
                unique = true;
            }
        }
    }
    next();
});


// ==========================================================
// 5. EXPORT MODEL
// ==========================================================
const Product = mongoose.model('Product', productSchema);

module.exports = Product;

module.exports = {
  Product: mongoose.model('Product', productSchema),
  CATEGORY_ABBREVIATIONS,
  CURRENCIES: ['THB', 'USD', 'EUR'],
};