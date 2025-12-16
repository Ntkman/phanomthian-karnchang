<script>
import axios from "axios"; // นำเข้า axios
// ------------------------------------------------------------------
// Mock Icons (คงไว้เพื่อใช้งานใน Template)
// ------------------------------------------------------------------
const mockCategories = [
  "Engine Oil & Chemicals",
  "Tires & Suspension",
  "Brake Parts",
  "Filters & Consumables",
  "Tools",
  "Other",
];

const mockProductBrands = [
  "Shell",
  "Castrol",
  "Michelin",
  "Bridgestone",
  "Bosch",
  "Denso",
  "Liqui Moly",
  "Other",
];
const icons = {
  battery:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10" width="18" height="10" rx="2" ry="2"></rect><line x1="12" y1="21" x2="12" y2="24"></line><line x1="8" y1="7" x2="8" y2="10"></line><line x1="16" y1="7" x2="16" y2="10"></line></svg>',
  tire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2v2M12 20v2M22 12h-2M4 12H2"></path></svg>',
  oil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 10.7a4 4 0 0 0-5.4-5.4l-.7.7a4 4 0 0 0 5.4 5.4z"></path><path d="M11 7L4 4 3 15 11 18z"></path><path d="M12 11l4 2-2 4-4-2z"></path></svg>',
  brake:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="8" y1="12" x2="16" y2="12"></line></svg>',
  search:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
};

// ------------------------------------------------------------------
// API Endpoints
// *** ควรปรับปรุง URL ให้เป็นของจริงเมื่อนำไปใช้งาน ***
// ------------------------------------------------------------------
const API_BASE_URL = "http://localhost:5000/api/products";

export default {
  name: "ProductPage",
  data() {
    return {
      icons,
      categories: [],
      selectedCategory: null,
      isLoading: false,
      currentCategoryProducts: [],
      sortCriteria: "price_asc",
      brands: mockProductBrands.sort(),
      filterOptions: {
        minPrice: 0,
        maxPrice: 9999,
        selectedBrands: [],
      },
    };
  },
  computed: {
    isCategorySelected() {
      return !!this.selectedCategory;
    },
    // เปลี่ยน currentProducts ให้ดึงจาก state แทน mock data
    currentProducts() {
      return this.currentCategoryProducts;
    },
    // ... (filteredProducts เหมือนเดิม) ...
    filteredProducts() {
      let products = [...this.currentProducts];
      // 1. กรองตามตัวกรอง
      products = products.filter((product) => {
        let matches = true;
        // กรอง: ช่วงราคา (ใช้ฟิลด์ price จาก Schema)
        if (
          product.price < this.filterOptions.minPrice ||
          product.price > this.filterOptions.maxPrice
        ) {
          matches = false;
        }
        // กรอง: ยี่ห้อ (ใช้ฟิลด์ productBrand จาก Schema)
        if (
          this.filterOptions.selectedBrands.length > 0 &&
          !this.filterOptions.selectedBrands.includes(product.productBrand) // ใช้ productBrand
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
          return a.productName.localeCompare(b.productName); // ใช้ productName
        }
        return 0;
      });
      return products;
    },
    maxPriceDisplay() {
      return this.filterOptions.maxPrice === 9999
        ? "Max"
        : this.filterOptions.maxPrice;
    },
  },
  methods: {
    // ------------------------------------------------------------------
    // *** METHOD: ดึงรายการหมวดหมู่ (Category List) ***
    // ------------------------------------------------------------------
    async fetchCategories() {
      this.isLoading = true;
      // 💡 แทนการเรียก API ให้ใช้ Mock Data โดยตรง
      const catData = mockCategories;
      // จำลองการ Mapping icons
      const iconMap = {
        "Engine Oil & Chemicals": this.icons.oil,
        "Tires & Suspension": this.icons.tire,
        "Brake Parts": this.icons.brake,
        "Filters & Consumables": this.icons.search, // หรือหา icon ที่เหมาะสม
        Tools: this.icons.search, // หรือหา icon ที่เหมาะสม
        Other: this.icons.search,
      };
      this.categories = catData.map((catName, index) => ({
        name: catName,
        id: index + 1,
        icon: iconMap[catName] || this.icons.search,
      }));
      this.isLoading = false;
    },
    // ------------------------------------------------------------------
    // *** METHOD: ดึงรายการสินค้าเมื่อเลือกหมวดหมู่ ***
    // ------------------------------------------------------------------
    async fetchProductsByCategory(categoryName) {
      this.isLoading = true;
      this.currentCategoryProducts = [];
      try {
        // สมมติว่ามี API สำหรับดึงสินค้าตามหมวดหมู่
        const response = await axios.get(
          `${API_BASE_URL}?category=${categoryName}`
        );
        this.currentCategoryProducts = response.data;
        // อัพเดต Brands สำหรับ Filter
        const productBrands = new Set(
          response.data.map((p) => p.productBrand).filter((b) => b) // ใช้ productBrand
        );
        this.brands = Array.from(productBrands).sort();
      } catch (error) {
        console.error(`Error fetching products for ${categoryName}:`, error);
        // แสดงข้อความไม่พบสินค้า
        this.currentCategoryProducts = [];
      } finally {
        this.isLoading = false;
      }
    },
    // ------------------------------------------------------------------
    // *** METHOD: การเลือกหมวดหมู่ใหม่ ***
    // ------------------------------------------------------------------
    selectCategory(category) {
      this.selectedCategory = category;
      this.resetFilters();
      // เรียก API ดึงสินค้าเมื่อเลือกหมวดหมู่
      this.fetchProductsByCategory(category.name);
    },
    clearCategory() {
      this.selectedCategory = null;
      this.currentCategoryProducts = []; // ล้างรายการสินค้า
      this.resetFilters();
    },
    resetFilters() {
      this.filterOptions = {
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
    toggleBrandFilter(brand) {
      const index = this.filterOptions.selectedBrands.indexOf(brand);
      if (index === -1) {
        this.filterOptions.selectedBrands.push(brand);
      } else {
        this.filterOptions.selectedBrands.splice(index, 1);
      }
    },
  },
  // ------------------------------------------------------------------
  // *** LIFECYCLE HOOK: โหลดหมวดหมู่เมื่อ Component ถูกสร้าง ***
  // ------------------------------------------------------------------
  mounted() {
    this.fetchCategories();
  },
};
</script>
<template>
  <div class="product-page">
    <div class="page-content">
      <section v-if="!isCategorySelected" class="category-section">
        <h3 class="section-title">
          📦 หมวดหมู่สินค้า อุปกรณ์รถยนต์
          <span v-if="isLoading" class="loading-text">(กำลังโหลด...)</span>
        </h3>
        <div v-if="categories.length > 0" class="category-grid">
          <button
            v-for="category in categories"
            :key="category.name"
            class="category-card"
            @click="selectCategory(category)"
          >
            <span class="category-icon" v-html="category.icon"></span>
            <span class="category-name">{{ category.name }}</span>
          </button>
        </div>
        <p v-else-if="!isLoading">ไม่พบหมวดหมู่สินค้าในระบบ</p>
      </section>
      <section v-else class="product-listing-section">
        <div class="listing-header">
          <h3 class="section-title">
            <button @click="clearCategory" class="back-button">
              &leftarrow;
            </button>
            รายการสินค้า: {{ selectedCategory.name }}
            <span v-if="isLoading" class="loading-text">(กำลังโหลด...)</span>
          </h3>
          <div class="sort-options">
            <label for="sort-by">จัดเรียงโดย : </label>
            <select id="sort-by" v-model="sortCriteria">
              <option value="price_asc">ราคา: น้อยไปมาก</option>
              <option value="price_desc">ราคา: มากไปน้อย</option>
              <option value="name_asc">ชื่อสินค้า: A-Z</option>
            </select>
          </div>
        </div>
        <div class="listing-body">
          <aside class="product-filter">
            <div class="filter-group">
              <h4>ราคา (Price)</h4>
              <div class="price-range">
                <input
                  type="number"
                  v-model.number="filterOptions.minPrice"
                  min="0"
                  class="price-input"
                  placeholder="Min"
                />
                <span>-</span>
                <input
                  type="number"
                  v-model.number="filterOptions.maxPrice"
                  min="0"
                  class="price-input"
                  placeholder="Max"
                />
              </div>
            </div>
            <div class="filter-group">
              <h4>ยี่ห้อ (Brand)</h4>
              <p v-if="brands.length === 0 && !isLoading">ไม่มีข้อมูลยี่ห้อ</p>
              <label
                v-for="brand in brands"
                :key="brand"
                class="filter-checkbox-label"
              >
                {{ brand }}
                <input
                  type="checkbox"
                  :value="brand"
                  :checked="filterOptions.selectedBrands.includes(brand)"
                  @change="toggleBrandFilter(brand)"
                />
                <span class="checkmark"></span>
              </label>
            </div>
            <button @click="resetFilters" class="filter-reset-button">
              🔄 ล้างตัวกรอง
            </button>
          </aside>
          <main class="product-grid">
            <p v-if="isLoading" class="loading-message">
              กำลังดึงข้อมูลสินค้า...
            </p>
            <p v-else-if="filteredProducts.length === 0" class="no-results">
              ไม่พบสินค้าในหมวดหมู่ "{{ selectedCategory.name }}"
            </p>
            <article
              v-else
              v-for="product in filteredProducts"
              :key="product._id"
              class="product-card"
            >
              <div class="product-image-placeholder">
                <img
                  v-if="product.images && product.images.length > 0"
                  :src="product.images[0].url"
                  :alt="product.productName"
                  tyle="width: 100%; height: 100%; object-fit: cover;"
                />
                <span v-else>[รูปภาพ: {{ product.productName }}]</span>
              </div>
              <div class="product-info">
                <div class="product-specs">
                  <span
                    >ยี่ห้อ: {{ product.productBrand || "No Brand" }}</span
                  ><br />
                  <span>SKU: {{ product.sku || "N/A" }}</span>
                </div>
                <h4 class="product-name">{{ product.productName }}</h4>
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

<style scoped>

.product-page {
  padding: 0 20px 20px 20px;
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

.listing-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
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
.checkmark-text {
  color: #0056b3;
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