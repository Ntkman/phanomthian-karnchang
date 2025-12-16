<template>
  <div class="product-page">
    <div class="page-content">
      <section v-if="!isCategorySelected" class="category-section">
        <h3 class="section-title">📦 หมวดหมู่สินค้า **อุปกรณ์รถยนต์**</h3>
        <div class="category-grid">
          <button
            v-for="category in categories"
            :key="category.id"
            class="category-card"
            @click="selectCategory(category)"
          >
            <span class="category-icon" v-html="category.icon"></span>
            <span class="category-name">{{ category.name }}</span>
          </button>
        </div>
      </section>

      <section v-else class="product-listing-section">
        <div class="listing-header">
          <h3 class="section-title">
            <button @click="clearCategory" class="back-button">
              &leftarrow;
            </button>
            รายการสินค้า: **{{ selectedCategory.name }}**
          </h3>
          <div class="sort-options">
            <label for="sort">เรียงตาม:</label>
            <select id="sort" v-model="sortCriteria">
              <option value="price_asc">ราคาน้อยไปมาก</option>
              <option value="price_desc">ราคามากไปน้อย</option>
              <option value="name_asc">ชื่อ (A-Z)</option>
            </select>
          </div>
        </div>

        <div class="listing-body">
          <aside class="product-filter">
            <div class="filter-header">
              <span class="filter-title">เลือกการค้นหาสินค้า</span>
            </div>

            <div class="filter-group">
              <label class="filter-checkbox-label">
                <input type="checkbox" v-model="filterOptions.inStock" />
                <span class="checkmark"></span>
                <span class="checkmark-text">มีสินค้าพร้อมจำหน่าย</span>
              </label>
            </div>

            <div class="filter-group">
              <h4>ช่วงราคา</h4>
              <div class="price-range">
                <input
                  type="number"
                  v-model.number="filterOptions.minPrice"
                  placeholder="0"
                  class="price-input"
                />
                <span> - </span>
                <input
                  type="number"
                  v-model.number="filterOptions.maxPrice"
                  placeholder="9999"
                  class="price-input"
                />
              </div>
            </div>

            <div class="filter-group">
              <h4>ยี่ห้อ (Brand)</h4>
              <div v-for="brand in brands" :key="brand">
                <label class="filter-checkbox-label">
                  <input
                    type="checkbox"
                    :value="brand"
                    v-model="filterOptions.selectedBrands"
                  />
                  <span class="checkmark"></span>
                  <span class="checkmark-text">{{ brand }}</span>
                </label>
              </div>
            </div>

            <button class="filter-apply-button">
              <span class="icon svg-icon" v-html="icons.search"></span>
              <span>ค้นหาสินค้า</span>
            </button>
            <button class="filter-reset-button" @click="resetFilters">
              ล้างตัวกรอง
            </button>
          </aside>

          <main class="product-grid">
            <p v-if="filteredProducts.length === 0" class="no-results">
              ไม่พบสินค้าในหมวดหมู่ "{{ selectedCategory.name }}"
            </p>
            <article
              v-else
              v-for="product in filteredProducts"
              :key="product.id"
              class="product-card"
            >
              <div class="product-image-placeholder">
                [รูปภาพ: {{ product.name }}]
              </div>
              <div class="product-info">
                <h4 class="product-name">{{ product.name }}</h4>
                <p class="product-specs">{{ product.specs }}</p>
                <div class="product-price">
                  {{ formatPrice(product.price) }}
                </div>
              </div>
            </article>
          </main>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
// Mock Icons (เปลี่ยน SVG ให้สื่อถึงอุปกรณ์รถยนต์)
const icons = {
  // แบตเตอรี่รถยนต์
  battery:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10" width="18" height="10" rx="2" ry="2"></rect><line x1="12" y1="21" x2="12" y2="24"></line><line x1="8" y1="7" x2="8" y2="10"></line><line x1="16" y1="7" x2="16" y2="10"></line></svg>',
  // ยางรถยนต์
  tire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2v2M12 20v2M22 12h-2M4 12H2"></path></svg>',
  // น้ำมันเครื่อง/หล่อลื่น
  oil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 10.7a4 4 0 0 0-5.4-5.4l-.7.7a4 4 0 0 0 5.4 5.4z"></path><path d="M11 7L4 4 3 15 11 18z"></path><path d="M12 11l4 2-2 4-4-2z"></path></svg>',
  // เบรก
  brake:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="8" y1="12" x2="16" y2="12"></line></svg>',
  // เครื่องมือค้นหา
  search:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
  };

// Mock Data สำหรับอุปกรณ์รถยนต์
const mockCategories = [
  {
    id: 1,
    name: "น้ำมันเครื่อง",
    icon: icons.oil,
    products: [
      {
        id: "p1",
        name: "น้ำมันเครื่องสังเคราะห์ PTT 5W-30",
        specs: "สำหรับเครื่องยนต์เบนซิน, ระยะทาง: 10,000 กม.",
        price: 1590,
        brand: "PTT",
        inStock: true,
      },
      {
        id: "p2",
        name: "น้ำมันเครื่องกึ่งสังเคราะห์ Shell 10W-40",
        specs: "สำหรับเครื่องยนต์ดีเซล, API CI-4",
        price: 950,
        brand: "Shell",
        inStock: true,
      },
      {
        id: "p3",
        name: "น้ำมันเกียร์ออโต้ Castrol ATF Multi-Vehicle",
        specs: "รองรับมาตรฐาน DEXRON-III/MERCON",
        price: 650,
        brand: "Castrol",
        inStock: false,
      },
      {
        id: "p4",
        name: "น้ำมันเบรก Dot 4 Bosch",
        specs: "จุดเดือดแห้ง 265°C, ขนาด 1 ลิตร",
        price: 420,
        brand: "Bosch",
        inStock: true,
      },
    ],
  },
  {
    id: 2,
    name: "แบตเตอรี่",
    icon: icons.battery,
    products: [
      {
        id: "b1",
        name: "แบตเตอรี่ Yuasa MF 46B24L",
        specs: "กำลังไฟ 45 แอมป์, CCA 400",
        price: 2200,
        brand: "Yuasa",
        inStock: true,
      },
      {
        id: "b2",
        name: "แบตเตอรี่แห้ง 3K Battery 65D26R",
        specs: "กำลังไฟ 65 แอมป์, ไม่ต้องเติมน้ำกลั่น",
        price: 2890,
        brand: "3K Battery",
        inStock: true,
      },
    ],
  },
  {
    id: 3,
    name: "ยางรถยนต์",
    icon: icons.tire,
    products: [
      {
        id: "t1",
        name: "ยาง Michelin Primacy 4 205/55R16",
        specs: "เหมาะสำหรับรถเก๋ง, เน้นความนุ่มนวล",
        price: 3450,
        brand: "Michelin",
        inStock: true,
      },
      {
        id: "t2",
        name: "ยาง Bridgestone Potenza RE004 215/45R17",
        specs: "เหมาะสำหรับรถสปอร์ต, เน้นการยึดเกาะ",
        price: 4100,
        brand: "Bridgestone",
        inStock: false,
      },
    ],
  },
  { id: 4, name: "ระบบเบรก", icon: icons.brake, products: [] },
];

export default {
  name: "ProductPage",
  data() {
    return {
      icons,
      categories: mockCategories,
      selectedCategory: null,
      sortCriteria: "price_asc",
      // เปลี่ยนเป็นแบรนด์อุปกรณ์รถยนต์
      brands: [
        "PTT",
        "Shell",
        "Bosch",
        "Michelin",
        "Bridgestone",
        "3K Battery",
        "Castrol",
        "Yuasa",
      ],
      filterOptions: {
        inStock: false,
        minPrice: 0,
        maxPrice: 9999, // ปรับ MaxPrice ให้สอดคล้องกับราคาสินค้า
        selectedBrands: [],
      },
    };
  },
  computed: {
    isCategorySelected() {
      return !!this.selectedCategory;
    },
    currentProducts() {
      // คืนค่ารายการสินค้าทั้งหมดของหมวดหมู่ที่ถูกเลือก
      return this.selectedCategory ? this.selectedCategory.products : [];
    },
    filteredProducts() {
      let products = [...this.currentProducts];

      // 1. กรองตามตัวกรอง
      products = products.filter((product) => {
        let matches = true;

        // กรอง: มีสินค้าพร้อมจำหน่าย
        if (this.filterOptions.inStock && !product.inStock) {
          matches = false;
        }

        // กรอง: ช่วงราคา
        if (
          product.price < this.filterOptions.minPrice ||
          product.price > this.filterOptions.maxPrice
        ) {
          matches = false;
        }

        // กรอง: ยี่ห้อ
        // *** การใช้ product.brand จะต้องแน่ใจว่า Mock Data หรือ API มีฟิลด์ 'brand' ***
        if (
          this.filterOptions.selectedBrands.length > 0 &&
          !this.filterOptions.selectedBrands.includes(product.brand)
        ) {
          matches = false;
        }

        return matches;
      });

      // 2. จัดเรียง
      products.sort((a, b) => {
        if (this.sortCriteria === "price_asc") {
          return a.price - b.price;
        } else if (this.sortCriteria === "price_desc") {
          return b.price - a.price;
        } else if (this.sortCriteria === "name_asc") {
          return a.name.localeCompare(b.name);
        }
        return 0;
      });

      return products;
    },
  },
  methods: {
    selectCategory(category) {
      this.selectedCategory = category;
      this.resetFilters();
    },
    clearCategory() {
      this.selectedCategory = null;
      this.resetFilters();
    },
    resetFilters() {
      this.filterOptions = {
        inStock: false,
        minPrice: 0,
        maxPrice: 9999,
        selectedBrands: [],
      };
      this.sortCriteria = "price_asc";
    },
    formatPrice(price) {
      return price.toLocaleString("th-TH", {
        style: "currency",
        currency: "THB",
        minimumFractionDigits: 0,
      });
    },
  },
};
</script>

<style scoped>
/* *** General Styles (คงเดิม) *** */
.product-page {
  padding: 20px;
}
.section-title {
  font-size: 1.5em;
  margin-bottom: 20px;
  color: #444;
}

/* *** Category Grid Styles (คงเดิม) *** */
.category-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
}

.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 10px;
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
}

.category-card:hover {
  border-color: #007bff;
  box-shadow: 0 4px 8px rgba(0, 123, 255, 0.1);
  transform: translateY(-2px);
}

.category-icon {
  width: 32px;
  height: 32px;
  margin-bottom: 8px;
  color: #007bff;
}
.category-card:hover .category-icon {
  color: #0056b3;
}

.category-name {
  font-weight: 600;
  font-size: 0.95em;
  color: #333;
}

/* *** Product Listing Styles (คงเดิม) *** */
.product-listing-section {
  margin-top: 20px;
}

.listing-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.back-button {
  background: none;
  border: none;
  color: #007bff;
  font-size: 1em;
  cursor: pointer;
  margin-right: 10px;
  font-weight: bold;
}

.sort-options select {
  padding: 5px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.listing-body {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 20px;
}

/* --- Product Filter (Sidebar) (คงเดิม) --- */
.product-filter {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #ddd;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.filter-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.filter-title {
  font-weight: bold;
  color: #007bff;
}

.filter-group {
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #eee;
}
.filter-group:last-of-type {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.filter-group h4 {
  font-size: 1em;
  margin-bottom: 10px;
  color: #555;
}

.price-range {
  display: flex;
  align-items: center;
  gap: 5px;
}

.price-input {
  width: 80px;
  padding: 5px;
  border: 1px solid #ccc;
  border-radius: 4px;
  text-align: center;
}

/* Custom Checkbox styles (คงเดิม) */
.filter-checkbox-label {
  display: block;
  position: relative;
  padding-left: 25px;
  margin-bottom: 8px;
  cursor: pointer;
  font-size: 0.9em;
  user-select: none;
}
.filter-checkbox-label input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}
.checkmark {
  position: absolute;
  top: 2px;
  left: 0;
  height: 16px;
  width: 16px;
  background-color: #eee;
  border: 1px solid #ccc;
  border-radius: 3px;
}
.checkmark-text{
  color:#0056b3;
}
.filter-checkbox-label input:checked ~ .checkmark {
  background-color: #007bff;
  border-color: #007bff;
}
.checkmark:after {
  content: "";
  position: absolute;
  display: none;
  left: 5px;
  top: 1px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.filter-checkbox-label input:checked ~ .checkmark:after {
  display: block;
}

.filter-apply-button,
.filter-reset-button {
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 5px;
  margin-top: 10px;
  cursor: pointer;
  transition: background-color 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
.filter-apply-button {
  background-color: #007bff;
  color: white;
}
.filter-apply-button:hover {
  background-color: #0056b3;
}

.filter-reset-button {
  background-color: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}
.filter-reset-button:hover {
  background-color: #e2e6ea;
}

/* --- Product Grid (คงเดิม) --- */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.product-card {
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.2s;
  padding: 15px;
  height: 350px;
}

.product-card:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.product-image-placeholder {
  width: 100%;
  height: 150px;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  border-radius: 4px;
  color: #999;
}

.product-info {
  text-align: left;
}

.product-name {
  font-size: 1.1em;
  font-weight: 600;
  margin: 0 0 5px 0;
  min-height: 40px;
  color: #0056b3;
}

.product-specs {
  font-size: 0.8em;
  color: #666;
  margin-bottom: 10px;
  min-height: 30px;
}

.product-price {
  font-size: 1.3em;
  color: #dc3545;
  font-weight: bold;
}

.no-results {
  grid-column: 1 / -1;
  text-align: center;
  padding: 50px;
  color: #6c757d;
  font-style: italic;
}
</style>