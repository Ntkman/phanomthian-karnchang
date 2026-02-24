<template>
  <div class="stock-history">
    <!-- Filters -->
    <div class="filter-card">
      <div class="filters">
        <select v-model="filters.type">
          <option value="ALL">ทั้งหมด</option>
          <option value="IN">รับเข้า</option>
          <option value="OUT">เบิกออก</option>
          <option value="ADJUST">ปรับสต๊อก</option>
        </select>

        <!-- หมวด -->
        <select v-model="filters.category">
          <option value="">-- เลือกหมวด --</option>
          <option v-for="c in categories" :key="c" :value="c">
            {{ c }}
          </option>
        </select>

        <!-- ยี่ห้อ -->
        <select v-model="filters.brand" :disabled="!filters.category">
          <option value="">-- เลือกยี่ห้อ --</option>
          <option v-for="b in filteredBrands" :key="b" :value="b">
            {{ b }}
          </option>
        </select>

        <!-- อะไหล่ -->
        <select v-model="filters.productId" :disabled="!filters.brand">
          <option value="">-- เลือกอะไหล่ --</option>
          <option v-for="p in filteredProducts" :key="p._id" :value="p._id">
            {{ p.productName }} ({{ p.sku }})
          </option>
        </select>

        <input type="date" v-model="filters.startDate" />
        <input type="date" v-model="filters.endDate" />

        <button class="btn-filter" @click="fetchTransactions">
          ค้นหา
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="table-card">
      <table>
        <thead>
          <tr>
            <th>วันที่</th>
            <th>ประเภท</th>
            <th>อะไหล่</th>
            <th>ก่อนหน้า</th>
            <th>เปลี่ยนแปลง</th>
            <th>คงเหลือ</th>
            <th>ผู้ดำเนินการ</th>
            <th>หมายเหตุ</th>
          </tr>
        </thead>

        <tbody>
          <!-- Empty State -->
          <tr v-if="transactions.length === 0">
            <td colspan="8" class="empty">
              ไม่มีข้อมูลประวัติสต๊อก
            </td>
          </tr>

          <!-- Data Rows -->
          <tr v-for="t in transactions" :key="t._id">
            <td>{{ formatDate(t.createdAt) }}</td>

            <td>
              <span class="badge" :class="changeClass(t.type)">
                {{ typeLabel(t.type) }}
              </span>
            </td>

            <td>
              {{ t.product?.productName || "สินค้าถูกลบ" }}
            </td>

            <td>{{ t.beforeQty }}</td>

            <td :class="changeAmountClass(t.beforeQty, t.afterQty)">
              {{ formatDiff(t.beforeQty, t.afterQty) }}
            </td>

            <td>{{ t.afterQty }}</td>

            <td>
              {{ t.performedBy?.employeeName || "ไม่ทราบผู้ดำเนินการ" }}
            </td>

            <td>{{ t.remark || "-" }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import api from "@/services/api";

export default {
  data() {
    return {
      transactions: [],
      products: [],
      categories: [],
      brands: [],

      filters: {
        type: "ALL",
        productId: "",
        category: "",
        brand: "",
        startDate: "",
        endDate: "",
      },
    };
  },

  mounted() {
  this.fetchProducts();
  this.fetchTransactions();
},

  methods: {
    async fetchProducts() {
      try {
        const res = await api.get("/products");
        this.products = res.data;

        // สร้าง category จาก product
        this.categories = [...new Set(res.data.map((p) => p.category))];
      } catch (err) {
        console.error("โหลดสินค้าไม่สำเร็จ", err);
      }
    },
    async fetchTransactions() {
  try {
    const params = {};

    if (this.filters.type && this.filters.type !== "ALL") {
      params.type = this.filters.type;
    }

    if (this.filters.productId) {
      params.productId = this.filters.productId;
    }

    if (this.filters.category) {
  params.category = this.filters.category;
}

if (this.filters.brand) {
  params.brand = this.filters.brand;
}

    if (this.filters.startDate) {
      params.startDate = this.filters.startDate;
    }

    if (this.filters.endDate) {
      params.endDate = this.filters.endDate;
    }

    const res = await api.get("/stocks/transactions", { params });
    this.transactions = res.data;
  } catch (err) {
    console.error("โหลดประวัติไม่สำเร็จ", err);
  }
},
    typeLabel(type) {
      switch (type) {
        case "IN":
          return "รับเข้า";
        case "OUT":
          return "เบิกออก";
        case "ADJUST":
          return "ปรับสต๊อก";
        default:
          return type;
      }
    },

    formatDate(date) {
      return new Date(date).toLocaleString();
    },

    formatDiff(before, after) {
      const diff = after - before;
      if (diff > 0) return `+${diff}`;
      return diff;
    },

    changeClass(type) {
      return {
        in: type === "IN",
        out: type === "OUT",
        adjust: type === "ADJUST",
      };
    },

    changeAmountClass(before, after) {
      return {
        positive: after - before > 0,
        negative: after - before < 0,
      };
    },
  },
  computed: {
  filteredBrands() {
    if (!this.filters.category) return [];

    return [...new Set(
      this.products
        .filter(p => p.category === this.filters.category)
        .map(p => p.productBrand)
    )];
  },

  filteredProducts() {
    return this.products.filter(p =>
      (!this.filters.category || p.category === this.filters.category) &&
      (!this.filters.brand || p.productBrand === this.filters.brand)
    );
  }
},
watch: {
  "filters.category"() {
    this.filters.brand = "";
    this.filters.productId = "";
  },
  "filters.brand"() {
    this.filters.productId = "";
  }
},
};
</script>

<style scoped>
.stock-history {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

/* Filters */
.filter-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

select,
input[type="date"] {
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  padding: 8px 10px;
  color: #ffffff;
  font-size: 13px;
}

.btn-filter {
  background: linear-gradient(90deg, #3b82f6, #06b6d4);
  border: none;
  border-radius: 999px;
  padding: 8px 18px;
  font-size: 13px;
  color: #ffffff;
  cursor: pointer;
}

/* Table */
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
  padding: 10px;
  text-align: left;
}

thead {
  background: rgba(255, 255, 255, 0.08);
}

tbody tr {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

tbody tr:hover {
  background: rgba(255, 255, 255, 0.04);
}

/* Empty state */
.empty {
  text-align: center;
  opacity: 0.6;
  padding: 20px;
}

/* Badges */
.badge {
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

.badge.in {
  background: rgba(34, 197, 94, 0.2);
  color: #4ade80;
}

.badge.out {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

.badge.adjust {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

/* Numbers */
.positive {
  color: #4ade80;
  font-weight: 600;
}

.negative {
  color: #fca5a5;
  font-weight: 600;
}
</style>