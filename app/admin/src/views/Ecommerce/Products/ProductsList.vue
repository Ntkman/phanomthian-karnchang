<script>
import axios from "axios"; // นำเข้า axios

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

const SERVER_BASE_URL = "http://localhost:5000";
const API_PRODUCTS_ENDPOINT = "/api/products";

export default {
  name: "ProductPage",
  data() {
    return {
      icons,
      categories: [],
      selectedCategory: null,
      selectedProduct: null,
      isLoading: false,
      isEditing: false,
      showDeleteConfirmModal: false,
      currentCategoryProducts: [],
      editFormData: {},
      sortCriteria: "price_asc",
      brands: mockProductBrands.sort(),
      filterOptions: {
        minPrice: 0,
        maxPrice: 9999,
        selectedBrands: [],
      },
      availableTags: [
        "New Arrival",
        "Best Seller",
        "Clearance",
        "Discounted",
        "High Margin",
        "Low Stock",
      ],
    };
  },

  computed: {
    isCategorySelected() {
      return !!this.selectedCategory;
    },

    isViewingList() {
      return !!this.selectedCategory && !this.selectedProduct; // แสดงรายการเมื่อเลือกหมวดหมู่ แต่ยังไม่เลือกสินค้า
    },

    isViewingDetail() {
      return !!this.selectedProduct; // แสดงรายละเอียดเมื่อมี selectedProduct
    },

    filteredProducts() {
      let products = [...this.currentCategoryProducts];
      products = products.filter((product) => {
        let matches = true;
        if (
          product.price < this.filterOptions.minPrice ||
          product.price > this.filterOptions.maxPrice
        ) {
          matches = false;
        }
        if (
          this.filterOptions.selectedBrands.length > 0 &&
          !this.filterOptions.selectedBrands.includes(product.productBrand)
        ) {
          matches = false;
        }
        return matches;
      });

      products.sort((a, b) => {
        if (this.sortCriteria === "price_asc") {
          return a.price - b.price;
        } else if (this.sortCriteria === "price_desc") {
          return b.price - a.price;
        } else if (this.sortCriteria === "name_asc") {
          return a.productName.localeCompare(b.productName);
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
    // *** ดึงรายการหมวดหมู่ (Category List) ***
    async fetchCategories() {
      this.isLoading = true;
      const catData = mockCategories;
      const iconMap = {
        "Engine Oil & Chemicals": this.icons.oil,
        "Tires & Suspension": this.icons.tire,
        "Brake Parts": this.icons.brake,
        "Filters & Consumables": this.icons.search,
        Tools: this.icons.search,
        Other: this.icons.search,
      };

      this.categories = catData.map((catName, index) => ({
        name: catName,
        id: index + 1,
        icon: iconMap[catName] || this.icons.search,
      }));

      this.isLoading = false;
    },
    // *** ดึงรายการสินค้าเมื่อเลือกหมวดหมู่ ***
    async fetchProductsByCategory(categoryName) {
      this.isLoading = true;
      this.currentCategoryProducts = [];
      try {
        const response = await axios.get(
          `${SERVER_BASE_URL}${API_PRODUCTS_ENDPOINT}?category=${categoryName}`
        );
        console.log("Products received:", response.data);
        this.currentCategoryProducts = response.data;
        const productBrands = new Set(
          response.data.map((p) => p.productBrand).filter((b) => b)
        );
        this.brands = Array.from(productBrands).sort();
      } catch (error) {
        console.error(`Error fetching products for ${categoryName}:`, error);
        this.currentCategoryProducts = [];
      } finally {
        this.isLoading = false;
      }
    },
    // *** ดึงรายละเอียดสินค้าเดี่ยว ***
    async fetchProductDetail(productId) {
      this.isLoading = true;
      this.selectedProduct = null;
      try {
        const response = await axios.get(
          `${SERVER_BASE_URL}${API_PRODUCTS_ENDPOINT}/${productId}`
        );
        this.selectedProduct = response.data;
      } catch (error) {
        console.error(`Error fetching product ID ${productId}:`, error);
        alert("ไม่สามารถดึงรายละเอียดสินค้าได้");
      } finally {
        this.isLoading = false;
      }
    },
    // ***  การเลือกหมวดหมู่ใหม่ ***
    selectCategory(category) {
      this.selectedCategory = category;
      this.selectedProduct = null;
      this.resetFilters();
      this.fetchProductsByCategory(category.name);
    },

    selectProduct(product) {
      this.selectedProduct = product;
    },

    backToProductList() {
      this.selectedProduct = null;
    },

    clearCategory() {
      this.selectedCategory = null;
      this.currentCategoryProducts = [];
      this.resetFilters();
    },

    resetFilters() {
      this.filterOptions = {
        minPrice: 0,
        maxPrice: 10000000,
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

    normalizeImageUrl(url) {
      if (!url) return "";
      let normalized = url.replace(/\\/g, "/");
      while (normalized.startsWith("/")) {
        normalized = normalized.substring(1);
      }
      return `${SERVER_BASE_URL}/${normalized}`;
    },

    toggleBrandFilter(brand) {
      const index = this.filterOptions.selectedBrands.indexOf(brand);
      if (index === -1) {
        this.filterOptions.selectedBrands.push(brand);
      } else {
        this.filterOptions.selectedBrands.splice(index, 1);
      }
    },

    confirmDelete(product) {
      this.selectedProduct = product;
      this.showDeleteConfirmModal = true;
    },

    async deleteProduct(productId) {
      this.showDeleteConfirmModal = false;
      this.isLoading = true;
      try {
        await axios.delete(
          `${SERVER_BASE_URL}${API_PRODUCTS_ENDPOINT}/${productId}`
        );
        this.selectedProduct = null;
        if (this.selectedCategory) {
          this.fetchProductsByCategory(this.selectedCategory.name);
        } else {
          this.clearCategory();
        }
      } catch (error) {
        console.error(`Error deleting product ID ${productId}:`, error);
        alert("เกิดข้อผิดพลาดในการลบสินค้า");
      } finally {
        this.isLoading = false;
      }
    },

    cancelDelete() {
      this.showDeleteConfirmModal = false;
    },

    editProduct(product) {
      this.isEditing = true;
      // คัดลอกข้อมูลสินค้าไปไว้ใน Form (ใช้ spread เพื่อไม่ให้กระทบตัวจริงทันที)
      this.editFormData = { ...product };
    },

    // *** ฟังก์ชันยกเลิกการแก้ไข ***
    cancelEdit() {
      this.isEditing = false;
    },

    // *** ฟังก์ชันบันทึกการแก้ไข (ส่งไป Backend) ***
    async updateProduct() {
      this.isLoading = true;
      try {
        const productId = this.editFormData._id;

        // ส่ง editFormData ทั้งก้อนไปยัง API
        const response = await axios.put(
          `${SERVER_BASE_URL}${API_PRODUCTS_ENDPOINT}/${productId}`,
          this.editFormData
        );

        alert("อัปเดตข้อมูลสำเร็จ");

        // อัปเดต UI
        this.selectedProduct = response.data;
        this.isEditing = false;

        // โหลดรายการใหม่เพื่อให้หน้า List อัปเดตด้วย
        if (this.selectedCategory) {
          this.fetchProductsByCategory(this.selectedCategory.name);
        }
      } catch (error) {
        console.error("Update Error:", error);
        alert("ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่");
      } finally {
        this.isLoading = false;
      }
    },
    handleEditTagSelection(e) {
      const selectedTag = e.target.value;
      if (!this.editFormData.tags) {
        this.editFormData.tags = [];
      }
      if (selectedTag && !this.editFormData.tags.includes(selectedTag)) {
        this.editFormData.tags.push(selectedTag);
      }
      e.target.value = ""; // reset dropdown
    },

    removeEditTag(tagToRemove) {
      this.editFormData.tags = this.editFormData.tags.filter(
        (tag) => tag !== tagToRemove
      );
    },
  },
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
      <section
        v-else-if="isViewingList && !isEditing"
        class="product-listing-section"
      >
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
              @click="selectProduct(product)"
            >
              <div class="product-image-placeholder">
                <img
                  v-if="product.images && product.images.length > 0"
                  :src="normalizeImageUrl(product.images[0].url)"
                  :alt="product.productName"
                  style="width: 100%; height: 100%; object-fit: cover"
                />
                <span v-else>[รูปภาพ: {{ product.productName }}]</span>
              </div>
              <div class="product-info">
                <div class="product-specs">
                  <span>ยี่ห้อ: {{ product.productBrand || "No Brand" }}</span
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
      <section v-else-if="isEditing" class="edit-product-section">
        <div class="detail-container">
          <div class="detail-header-actions">
            <h3 class="section-title" style="color: #333; margin: 0">
              ✏️ แก้ไขข้อมูลสินค้า
            </h3>
            <button @click="cancelEdit" class="back-button">✖ ยกเลิก</button>
          </div>

          <form @submit.prevent="updateProduct" class="edit-form">
            <div class="form-group">
              <label>ชื่อสินค้า (Product Name)</label>
              <input
                v-model="editFormData.productName"
                type="text"
                required
                class="form-control"
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>ราคา (Price)</label>
                <div style="display: flex; gap: 5px">
                  <input
                    v-model.number="editFormData.price"
                    type="number"
                    required
                    class="form-control"
                    style="flex: 2"
                  />
                  <input
                    v-model="editFormData.currency"
                    type="text"
                    readonly
                    class="form-control"
                    style="flex: 1; background: #eee"
                  />
                </div>
              </div>
              <div class="form-group">
                <label>ยี่ห้อ (Brand)</label>
                <select
                  v-model="editFormData.productBrand"
                  class="form-control"
                >
                  <option v-for="brand in brands" :key="brand" :value="brand">
                    {{ brand }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>หมวดหมู่ (Category)</label>
                <select v-model="editFormData.category" class="form-control">
                  <option
                    v-for="cat in categories"
                    :key="cat.name"
                    :value="cat.name"
                  >
                    {{ cat.name }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label>แท็ก (Tags)</label>
                <div
                  class="tag-container"
                  style="
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    border: 1px solid #ccc;
                    padding: 10px;
                    border-radius: 8px;
                    min-height: 45px;
                    background: white;
                  "
                >
                  <div
                    v-for="tag in editFormData.tags"
                    :key="tag"
                    class="tag-chip"
                    style="
                    color: #000;
                      background: #e0e0e0;
                      padding: 4px 10px;
                      border-radius: 16px;
                      display: flex;
                      align-items: center;
                      gap: 5px;
                      font-size: 14px;
                    "
                  >
                    {{ tag }}
                    <button
                      type="button"
                      @click="removeEditTag(tag)"
                      style="
                        border: none;
                        background: none;
                        cursor: pointer;
                        font-weight: bold;
                        color: #666;
                      "
                    >
                      ×
                    </button>
                  </div>

                  <select
                    @change="handleEditTagSelection"
                    class="tag-dropdown"
                    style="
                      border: none;
                      outline: none;
                      flex-grow: 1;
                      min-width: 120px;
                    "
                  >
                    <option value="" disabled selected hidden>
                      Add tags...
                    </option>
                    <option
                      v-for="tag in availableTags.filter(
                        (t) => !editFormData.tags?.includes(t)
                      )"
                      :key="tag"
                      :value="tag"
                    >
                      {{ tag }}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label>รายละเอียดสินค้า (Description)</label>
              <textarea
                v-model="editFormData.description"
                rows="5"
                class="form-control"
              ></textarea>
            </div>

            <div
              class="modal-actions"
              style="justify-content: flex-end; gap: 10px"
            >
              <button type="button" @click="cancelEdit" class="btn btn-cancel">
                ยกเลิก
              </button>
              <button
                type="submit"
                class="btn btn-confirm-delete"
                style="background-color: #28a745"
                :disabled="isLoading"
              >
                {{ isLoading ? "กำลังบันทึก..." : "💾 บันทึกการเปลี่ยนแปลง" }}
              </button>
            </div>
          </form>
        </div>
      </section>
      <section
        v-else-if="isViewingDetail && !isEditing"
        class="product-detail-section"
      >
        <div v-if="isLoading" class="loading-message">
          กำลังดึงรายละเอียดสินค้า...
        </div>
        <div v-else-if="selectedProduct" class="detail-container">
          <div class="detail-header-actions">
            <button @click="backToProductList" class="back-button detail-back">
              &leftarrow; กลับไปรายการสินค้า: {{ selectedCategory.name }}
            </button>
            <div class="product-actions-group">
              <button
                @click="editProduct(selectedProduct)"
                class="edit-button"
                :disabled="isLoading"
              >
                ✏️ แก้ไขสินค้า (Edit Product)
              </button>
              <button
                @click="confirmDelete(selectedProduct)"
                class="delete-button"
                :disabled="isLoading"
              >
                🗑️ ลบสินค้า (Delete Product)
              </button>
            </div>
          </div>
          <div class="main-content">
            <div class="product-image-gallery">
              <div class="main-image">
                <img
                  v-if="
                    selectedProduct.images && selectedProduct.images.length > 0
                  "
                  :src="normalizeImageUrl(selectedProduct.images[0].url)"
                  :alt="selectedProduct.productName"
                />
                <span v-else class="image-placeholder-text">ไม่มีรูปภาพ</span>
              </div>
              <div
                v-if="
                  selectedProduct.images && selectedProduct.images.length > 1
                "
                class="thumbnail-gallery"
              >
                <div
                  v-for="(image, index) in selectedProduct.images"
                  :key="index"
                  class="thumbnail-item"
                >
                  <img :src="normalizeImageUrl(image.url)" alt="Thumbnail" />
                </div>
              </div>
            </div>
            <div class="product-info-detail">
              <h1 class="product-name-detail">
                {{ selectedProduct.productName }}
              </h1>
              <div class="price-detail">
                {{ formatPrice(selectedProduct.price) }}
              </div>
              <h4 class="detail-heading">รายละเอียดสินค้า</h4>
              <p class="description-text">
                {{
                  selectedProduct.description || "ไม่มีคำอธิบายสำหรับสินค้านี้"
                }}
              </p>
              <h4 class="detail-heading">ข้อมูลจำเพาะ</h4>
              <ul class="specs-list">
                <li>ยี่ห้อ : {{ selectedProduct.productBrand || "N/A" }}</li>
                <li>หมวดหมู่ : {{ selectedProduct.category }}</li>
                <li>SKU : {{ selectedProduct.sku || "N/A" }}</li>
                <li>
                  แท็ก :
                  {{
                    selectedProduct.tags && selectedProduct.tags.length > 0
                      ? selectedProduct.tags.join(", ")
                      : "-"
                  }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p v-else class="no-results">ไม่พบรายละเอียดสินค้า</p>
      </section>
    </div>
    <div class="confirm-overlay" v-if="showDeleteConfirmModal">
      <div class="confirm-message">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#dc3545"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="warning-icon"
        >
          <path
            d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
          ></path>

          <line x1="12" y1="9" x2="12" y2="13"></line>

          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <h2>ยืนยันการลบสินค้า</h2>
        <p>
          คุณแน่ใจหรือไม่ว่าต้องการลบสินค้า:
          <strong
            >"{{ selectedProduct ? selectedProduct.productName : "" }}"</strong
          >?
        </p>
        <p class="warning-text">การกระทำนี้ไม่สามารถยกเลิกได้!</p>
        <div class="modal-actions">
          <button @click="cancelDelete" class="btn btn-cancel">ยกเลิก</button>
          <button
            @click="
              deleteProduct(selectedProduct._id, selectedProduct.productName)
            "
            class="btn btn-confirm-delete"
          >
            ยืนยันการลบ
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-page {
  padding: 0 20px 20px 20px;
  cursor: pointer;
}

.section-title {
  font-size: 1.5em;
  margin-bottom: 20px;
  color: #f8f9fa;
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
.product-detail-section {
  background: #f8f9fa;
  border-radius: 8px;
}
.detail-container {
  background: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
}

.detail-back {
  margin-bottom: 20px;
  font-size: 1.1em;
}

.main-content {
  display: flex;
  gap: 40px;
  flex-wrap: wrap; /* เพื่อรองรับจอเล็ก */
}

/* 1. Image Gallery */
.product-image-gallery {
  flex: 1 1 40%; /* ใช้พื้นที่อย่างน้อย 40% */
  min-width: 300px;
}
.main-image {
  width: 100%;
  height: 350px;
  margin-bottom: 10px;
  overflow: hidden;
  border-radius: 6px;
  border: 1px solid #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
}
.main-image img {
  width: 100%;
  height: 100%;
  object-fit: contain; /* เปลี่ยนเป็น contain เพื่อให้เห็นรูปภาพเต็ม */
}
.image-placeholder-text {
  color: #999;
  font-style: italic;
}
.thumbnail-gallery {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 5px;
}
.thumbnail-item {
  width: 60px;
  height: 60px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  overflow: hidden;
  flex-shrink: 0;
}
.thumbnail-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 2. Product Info Detail */
.product-info-detail {
  flex: 1 1 50%; /* ใช้พื้นที่อย่างน้อย 50% */
  min-width: 300px;
}
.product-name-detail {
  font-size: 2em;
  margin-bottom: 15px;
  color: #333;
}
.price-detail {
  font-size: 2.2em;
  font-weight: 700;
  color: #dc3545;
  margin-bottom: 20px;
}

.detail-heading {
  font-size: 1.2em;
  color: #007bff;
  margin-top: 25px;
  margin-bottom: 8px;
  border-bottom: 2px solid #007bff;
  padding-bottom: 5px;
  font-weight: 600;
}
.description-text {
  color: #555;
  line-height: 1.6;
}
.specs-list {
  list-style: none;
  padding: 0;
  margin-top: 10px;
}
.specs-list li {
  font-size: 0.95em;
  color: #666;
  margin-bottom: 8px;
  background-color: #f9f9f9;
  padding: 5px 10px;
  border-radius: 4px;
}

.options-container {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
  padding: 15px 0;
  border-top: 1px solid #eee;
}
.option-group label {
  display: block;
  font-size: 0.9em;
  color: #444;
  margin-bottom: 5px;
  font-weight: bold;
}

.detail-header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.product-actions-group {
  display: flex;
  gap: 10px; /* ระยะห่างระหว่างปุ่มแก้ไขกับปุ่มลบ */
}

/* Style สำหรับปุ่มแก้ไข */
.edit-button {
  padding: 10px 15px;
  background-color: #007bff; /* สีน้ำเงิน */
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.2s;
}

.edit-button:hover {
  background-color: #0056b3;
}

.edit-button:disabled {
  background-color: #a0c3e6;
  cursor: not-allowed;
}

/* ปรับปุ่มลบเล็กน้อยให้อยู่ในกลุ่ม */
.delete-button {
  padding: 10px 15px;
  background-color: #dc3545;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.2s;
}

.delete-button:hover {
  background-color: #c82333;
}

.delete-button:disabled {
  background-color: #f1a9b1;
  cursor: not-allowed;
}
/* *** เพิ่มในส่วน <style> ของ ProductsList.vue *** */

.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000; /* ต้องอยู่เหนือทุกอย่าง */
}

.confirm-message {
  color: #333;
  background: white;
  padding: 30px 40px;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  text-align: center;
  max-width: 400px;
  animation: fadeIn 0.3s ease-out;
}

.warning-icon {
  width: 60px;
  height: 60px;
  color: #dc3545; /* สีแดงสำหรับเตือน */
  margin-bottom: 15px;
}

.warning-text {
  color: #dc3545;
  font-weight: bold;
  margin: 10px 0 20px 0;
}

.modal-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1em;
  font-weight: bold;
  transition: background-color 0.2s;
}

.btn-cancel {
  background-color: #6c757d; /* สีเทา */
  color: white;
}

.btn-confirm-delete {
  background-color: #dc3545; /* สีแดง */
  color: white;
}

.btn-cancel:hover {
  background-color: #5a6268;
}

.btn-confirm-delete:hover {
  background-color: #c82333;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}

.form-group label {
  font-weight: bold;
  color: #444;
  font-size: 0.95em;
}

.form-control {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  background-color: #fff;
  transition: border-color 0.2s;
}

.form-control:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* ปรับแต่งปุ่มในหน้าแก้ไข */
.edit-product-section .btn-confirm-delete {
  background-color: #28a745; /* สีเขียวสำหรับปุ่มบันทึก */
}

.edit-product-section .btn-confirm-delete:hover {
  background-color: #218838;
}

.edit-product-section .btn-confirm-delete:disabled {
  background-color: #94d3a2;
}
</style>