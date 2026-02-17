<template>
  <div class="stock-overview">
    <div class="summary-grid">
      <div class="summary-card">
        <span class="label">สินค้าทั้งหมด</span>
        <span class="value">{{ summary.totalItems }} รายการ</span>
      </div>
      <div class="summary-card">
        <span class="label">คงเหลือทั้งหมด</span>
        <span class="value"
          >{{ summary.totalQuantity.toLocaleString() }} ชิ้น</span
        >
      </div>
      <div class="summary-card warning">
        <span class="label">ใกล้หมด</span>
        <span class="value">{{ summary.lowStock }} รายการ</span>
      </div>
      <div class="summary-card danger">
        <span class="label">หมดสต๊อก</span>
        <span class="value">{{ summary.outOfStock }} รายการ</span>
      </div>
    </div>

    <div class="filter-card">
      <div class="filters">
        <input
          type="text"
          v-model="filter.search"
          placeholder="ค้นหาชื่อสินค้า หรือ SKU..."
          class="search-input"
        />

        <select v-model="filter.category">
          <option value="">ทุกหมวดหมู่</option>
          <option v-for="cat in uniqueCategories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>

        <select v-model="filter.brand">
          <option value="">ทุกยี่ห้อ</option>
          <option v-for="brand in uniqueBrands" :key="brand" :value="brand">
            {{ brand }}
          </option>
        </select>

        <select v-model="filter.status">
          <option value="">ทุกสถานะ</option>
          <option value="ok">ปกติ</option>
          <option value="warning">ใกล้หมด</option>
          <option value="danger">หมดสต๊อก</option>
        </select>

        <button class="btn-filter" @click="resetFilters">ล้างตัวกรอง</button>
      </div>
    </div>

    <div class="table-card">
      <div class="table-header">
        <h3>รายการสต๊อก ({{ filteredProducts.length }})</h3>
      </div>

      <table v-if="!loading && filteredProducts.length > 0">
        <thead>
          <tr>
            <th>รหัสสินค้า (SKU)</th>
            <th>หมวดหมู่</th>
            <th>ยี่ห้อ</th>
            <th>ชื่อสินค้า</th>
            <th>คงเหลือ</th>
            <th>หน่วย</th>
            <th>สถานะ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in filteredProducts" :key="product._id">
            <td>{{ product.sku }}</td>
            <td class="small-text">{{ product.category }}</td>
            <td class="small-text">{{ product.productBrand || "-" }}</td>
            <td class="product-name-cell" :title="product.productName">
              {{ product.productName }}
            </td>
            <td :class="{ 'text-danger': product.quantity === 0 }">
              {{ product.quantity }}
            </td>
            <td>ชิ้น</td>
            <td>
              <span :class="['status', getStatusClass(product.quantity)]">
                {{ getStatusText(product.quantity) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else-if="loading" class="info-state">กำลังดึงข้อมูลจากระบบ...</div>
      <div v-else class="info-state">ไม่พบข้อมูลสินค้าที่ค้นหา</div>
    </div>
  </div>
</template>

<script>
import api from "@/services/api";
export default {
  data() {
    return {
      products: [],
      loading: true,
      filter: {
        search: "",
        category: "",
        brand: "",
        status: "",
      },
    };
  },
  computed: {
    // 1. กรองข้อมูลสินค้าตามเงื่อนไขใน Filter
    filteredProducts() {
      return this.products.filter((p) => {
        const matchesSearch =
          p.productName
            .toLowerCase()
            .includes(this.filter.search.toLowerCase()) ||
          p.sku.toLowerCase().includes(this.filter.search.toLowerCase());
        const matchesCategory =
          this.filter.category === "" || p.category === this.filter.category;
        const matchesBrand =
          this.filter.brand === "" || p.productBrand === this.filter.brand;
        const matchesStatus =
          this.filter.status === "" ||
          this.getStatusClass(p.quantity) === this.filter.status;

        return (
          matchesSearch && matchesCategory && matchesBrand && matchesStatus
        );
      });
    },

    // 2. สรุปยอด (ใช้จากข้อมูลที่กรองแล้ว หรือทั้งหมดก็ได้ แล้วแต่ความต้องการ)
    summary() {
      const stats = {
        totalItems: this.products.length,
        totalQuantity: 0,
        lowStock: 0,
        outOfStock: 0,
      };
      this.products.forEach((item) => {
        const qty = item.quantity || 0;
        stats.totalQuantity += qty;
        if (qty === 0) stats.outOfStock++;
        else if (qty <= 5) stats.lowStock++;
      });
      return stats;
    },

    // 3. ดึงหมวดหมู่และยี่ห้อที่มีทั้งหมดมาทำ Dropdown
    uniqueCategories() {
      return [...new Set(this.products.map((p) => p.category))].filter(Boolean);
    },
    uniqueBrands() {
      return [...new Set(this.products.map((p) => p.productBrand))].filter(
        Boolean
      );
    },
  },
  mounted() {
    this.fetchProducts();
    const statusFromQuery = this.$route.query.status;
    if (statusFromQuery) {
    this.filter.status = statusFromQuery;
  }
  },
  methods: {
    async fetchProducts() {
      try {
        this.loading = true;
        const response = await api.get("/products");
    this.products = response.data;
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        this.loading = false;
      }
    },
    resetFilters() {
      this.filter = { search: "", category: "", brand: "", status: "" };
    },
    getStatusText(qty) {
      if (qty <= 0) return "หมดสต๊อก";
      if (qty <= 5) return "ใกล้หมด";
      return "ปกติ";
    },
    getStatusClass(qty) {
      if (qty <= 0) return "danger";
      if (qty <= 5) return "warning";
      return "ok";
    },
  },
};
</script>

<style scoped>
/* ---------- Filters ---------- */
.filter-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  margin-bottom: 20px;
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.search-input,
select {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px 12px;
  color: #ffffff;
  font-size: 13px;
  outline: none;
  min-width: 150px;
}

.search-input {
  min-width: 250px;
}

select option {
  background: #1f2937;
  color: #e5e7eb;
}

.btn-filter {
  background: linear-gradient(90deg, #3b82f6, #06b6d4);
  border: none;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 13px;
  color: #ffffff;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-filter:hover {
  opacity: 0.9;
}

/* ---------- Table & Name Ellipsis ---------- */
.product-name-cell {
  max-width: 200px; /* กำหนดความกว้างสูงสุด */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; /* ใส่จุดไข่ปลา ... */
}

.small-text {
  font-size: 11px;
  color: #a5b4fc;
}

/* ส่วน CSS อื่นๆ คงเดิมตามสไตล์ที่คุณมี */
.stock-overview {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.summary-card {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.summary-card .label {
  font-size: 11px;
  color: #a5b4fc;
}
.summary-card .value {
  font-size: 20px;
  font-weight: 600;
}
.table-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
th,
td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.status {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
}
.status.ok {
  background: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}
.status.warning {
  background: rgba(251, 191, 36, 0.25);
  color: #facc15;
}
.status.danger {
  background: rgba(239, 68, 68, 0.25);
  color: #f87171;
}
.text-danger {
  color: #f87171;
  font-weight: bold;
}
</style>