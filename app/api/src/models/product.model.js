const mongoose = require('mongoose');
const CATEGORY_ABBREVIATIONS = {
  'Engine Oil': 'ENG',
  'Tires': 'TYR',
  'Brake Parts': 'BRK',
  'Filters': 'FIL',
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
    match: [/^[a-zA-Zก-๙0-9\s\-()]+$/, 'ชื่อสินค้าไม่ถูกต้อง']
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

  quantity: {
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
productSchema.pre('save', async function (next) {
  // สร้างใหม่ → ผ่าน
  // แก้ไข → ผ่านเฉพาะตอน category หรือ brand เปลี่ยน
  if (
    !this.isNew &&
    !this.isModified('category') &&
    !this.isModified('productBrand')
  ) {
    return next();
  }

  try {
    const Category = mongoose.model('Category');
    const Brand = mongoose.model('Brand');

    // 1. หา category prefix
    const foundCategory = await Category.findOne({ name: this.category });
    const categoryPrefix = foundCategory?.abbreviation || 'OTH';

    // 2. หา brand prefix
    let brandPrefix = 'NOB';
    if (this.productBrand) {
      const foundBrand = await Brand.findOne({ name: this.productBrand });
      if (foundBrand?.abbreviation) {
        brandPrefix = foundBrand.abbreviation;
      }
    }

    // 3. หา running number ใหม่ (reset ตาม category+brand)
    const skuRegex = new RegExp(`^${categoryPrefix}-${brandPrefix}-`);
    const lastProduct = await this.constructor
      .findOne({ sku: skuRegex })
      .sort({ createdAt: -1 })
      .select('sku');

    let nextNumber = 1;
    if (lastProduct?.sku) {
      const lastSeq = parseInt(lastProduct.sku.split('-')[2], 10);
      if (!isNaN(lastSeq)) {
        nextNumber = lastSeq + 1;
      }
    }

    // 4. ตั้ง SKU ใหม่
    this.sku = `${categoryPrefix}-${brandPrefix}-${String(nextNumber).padStart(4, '0')}`;

    next();
  } catch (err) {
    next(err);
  }
});

// ==========================================================
// 5. EXPORT MODEL
// ==========================================================
const Product = mongoose.model('Product', productSchema);

module.exports = {
  Product: mongoose.model('Product', productSchema),
  CATEGORY_ABBREVIATIONS,
  CURRENCIES: ['THB', 'USD', 'EUR'],
};