<template>
  <div class="stock-adjustment">

    <!-- Adjustment Form -->
    <div class="form-card">
      <h3>ข้อมูลการปรับสต๊อก</h3>

      <p class="info-text">
        ℹ️ หน้านี้ใช้สำหรับปรับจำนวนสินค้าในระบบให้ตรงกับของจริง เช่น ตรวจนับสต๊อก หรือแก้ไขข้อมูลที่บันทึกผิด
      </p>

      <div class="form-grid">
        <div class="form-group">
  <label>หมวดอะไหล่</label>
  <select v-model="form.category">
    <option disabled value="">-- เลือกหมวด --</option>
    <option v-for="c in categories" :key="c" :value="c">
      {{ c }}
    </option>
  </select>
</div>

<div class="form-group">
  <label>ยี่ห้อ</label>
  <select v-model="form.brand" :disabled="!form.category">
    <option disabled value="">-- เลือกยี่ห้อ --</option>
    <option v-for="b in filteredBrands" :key="b" :value="b">
      {{ b }}
    </option>
  </select>
</div>

<div class="form-group">
  <label>อะไหล่</label>
  <select v-model="form.productId" :disabled="!form.brand">
    <option disabled value="">-- เลือกอะไหล่ --</option>
    <option v-for="p in filteredProducts" :key="p._id" :value="p._id">
      {{ p.productName }} ({{ p.sku }})
    </option>
  </select>
</div>


        <div class="form-group">
          <label>จำนวนในระบบ</label>
          <input type="number" :value="currentStock" disabled />
        </div>

        <div class="form-group">
          <label>จำนวนจริง</label>
          <input type="number" v-model="form.actualQty" />
        </div>

        <div class="form-group">
          <label>ผลต่าง</label>
          <input type="number" :value="diff" disabled />
        </div>


        <div class="form-group full">
          <label>หมายเหตุ</label>
          <textarea v-model="form.remark"></textarea>
        </div>
      </div>

      <div class="form-actions">
        <button
          type="button"
          class="btn-secondary"
          @click="resetForm"
        >
          รีเซ็ตฟอร์ม
        </button>
        <button class="btn-warning" @click="submitAdjustment">
          บันทึกการปรับสต๊อก
        </button>
      </div>
    </div>

    <!-- History Table -->
    <div class="table-card">
      <h3>ประวัติการปรับสต๊อก</h3>

      <table>
        <thead>
          <tr>
            <th>อะไหล่</th>
            <th>เดิม</th>
            <th>ใหม่</th>
            <th>ผลต่าง</th>
            <th>หมายเหตุ</th>
            <th>วันที่</th>
            <th>ผู้ปรับ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in transactions" :key="t._id">
            <td>{{ t.product?.productName }}</td>
            <td>{{ t.beforeQty }}</td>
            <td>{{ t.afterQty }}</td>
            <td :class="{ negative: t.afterQty - t.beforeQty < 0 }">
              {{ t.afterQty - t.beforeQty }}
            </td>
            <td>{{ t.remark }}</td>
            <td>{{ new Date(t.createdAt).toLocaleDateString() }}</td>
            <td>{{ t.performedBy?.employeeName || "-" }}</td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>


<script>
import api from "@/services/api";
import Swal from "sweetalert2";

export default {
  data() {
  return {
    products: [],
    transactions: [],
    currentStock: 0,
    diff: 0,

    categories: [],
    brands: [],

    form: {
      category: "",
      brand: "",
      productId: "",
      actualQty: "",
      remark: "",
    },
  };
},


  mounted() {
    this.fetchProducts();
    this.fetchTransactions();
  },

  watch: {
  "form.category"() {
    this.form.brand = "";
    this.form.productId = "";
    this.currentStock = 0;
    this.diff = 0;
  },
  "form.brand"() {
    this.form.productId = "";
    this.currentStock = 0;
    this.diff = 0;
  },
  "form.productId"(newVal) {
    if (newVal) {
      this.fetchStock(newVal);
    } else {
      this.currentStock = 0;
      this.diff = 0;
    }
  },
  "form.actualQty"(val) {
    if (val === "" || isNaN(val)) {
      this.diff = 0;
    } else {
      this.diff = Number(val) - this.currentStock;
    }
  },
},


  methods: {
    async fetchProducts() {
      try {
        const res = await api.get("/products");
        this.products = res.data;
        this.categories = [...new Set(res.data.map(p => p.category))];
      } catch (err) {
        console.error("โหลดสินค้าไม่สำเร็จ", err);
      }
    },

    async fetchStock(productId) {
      try {
        const res = await api.get(`/stocks/${productId}`);
        this.currentStock = res.data.quantity || 0;
      } catch {
        this.currentStock = 0;
      }
    },

    async fetchTransactions() {
      try {
        const res = await api.get("/stocks/transactions?type=ADJUST");
        this.transactions = res.data;
      } catch (err) {
        console.error("โหลด history ไม่สำเร็จ", err);
      }
    },

    async submitAdjustment() {
      if (!this.form.productId || this.form.actualQty === "" || Number(this.form.actualQty) < 0) {
        Swal.fire({
          icon: "warning",
          title: "กรุณากรอกข้อมูลให้ถูกต้อง",
          text: "จำนวนจริงต้องเป็นตัวเลขและมากกว่าหรือเท่ากับ 0",
          confirmButtonText: "ตกลง"
        });
        return;
      }

      const confirm = await Swal.fire({
        icon: "question",
        title: "ยืนยันการปรับสต๊อก?",
        text: `จำนวนในระบบ ${this.currentStock} → จำนวนจริง ${this.form.actualQty}`,
        showCancelButton: true,
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก"
      });

      if (!confirm.isConfirmed) return;

      try {
        await api.post("/stocks/adjust", {
          productId: this.form.productId,
          actualQty: Number(this.form.actualQty),
          remark: this.form.remark,
        });

        Swal.fire({
          icon: "success",
          title: "ปรับสต๊อกเรียบร้อย",
          timer: 1500,
          showConfirmButton: false
        });

        this.form.actualQty = "";
        this.form.remark = "";
        this.diff = 0;

        await this.fetchStock(this.form.productId);
        this.fetchTransactions();

      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: "ไม่สามารถปรับสต๊อกได้"
        });
      }
    },
    resetForm() {
      this.form = {
        category: "",
        brand: "",
        productId: "",
        actualQty: "",
        remark: "",
      };

      this.currentStock = 0;
      this.diff = 0;
    }
  },
  computed: {
  filteredBrands() {
    if (!this.form.category) return [];
    return [...new Set(
      this.products
        .filter(p => p.category === this.form.category)
        .map(p => p.productBrand)
    )];
  },

  filteredProducts() {
    return this.products.filter(p =>
      (!this.form.category || p.category === this.form.category) &&
      (!this.form.brand || p.productBrand === this.form.brand)
    );
  }
}

};
</script>

<style scoped>
.stock-adjustment {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ---------- Form Card ---------- */
.form-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.form-card h3 {
  margin-bottom: 16px;
  font-size: 16px;
}

/* ---------- Form ---------- */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group.full {
  grid-column: span 2;
}

label {
  font-size: 12px;
  color: #c7d2fe;
}

input,
select,
textarea {
  background: rgba(255, 255, 255, 0.08);
  border: none;
  border-radius: 8px;
  padding: 8px 10px;
  color: #fff;
  font-size: 13px;
  outline: none;
}

select option {
  background: #111827; /* dark */
  color: #e5e7eb;
}

input:disabled {
  opacity: 0.6;
}

textarea {
  resize: none;
}

/* ---------- Actions ---------- */
.form-actions {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.12);
  color: #e5e7ff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-warning {
  background: linear-gradient(180deg, #f59e0b, #d97706);
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  cursor: pointer;
}

/* ---------- Table ---------- */
.table-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 16px;
}

.table-card h3 {
  font-size: 15px;
  margin-bottom: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th, td {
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

.negative {
  color: #fca5a5;
  font-weight: 600;
}

.info-text {
  font-size: 13px;
  color: #9ca3af;
  margin-bottom: 14px;
}
</style>