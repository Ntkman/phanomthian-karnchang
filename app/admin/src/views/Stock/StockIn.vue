<template>
  <div class="stock-in">

    <!-- Form -->
    <div class="form-card">
      <h3>ข้อมูลการรับอะไหล่</h3>
        <p class="info-text">
          ℹ️ หน้านี้ใช้สำหรับบันทึกรายการรับสินค้าเข้าสต๊อก เช่น รับของจากซัพพลายเออร์ หรือเพิ่มสินค้าใหม่เข้าสู่ระบบ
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
          <label>จำนวนที่รับเข้า</label>
          <input type="number" v-model="form.quantity" />
        </div>

        <div class="form-group">
          <label>หน่วย</label>
          <input type="text" value="ชิ้น" disabled />
        </div>

        <div class="form-group">
          <label>วันที่รับเข้า</label>
          <input type="date" v-model="form.date" />
        </div>

        <div class="form-group full">
          <label>หมายเหตุ</label>
          <textarea v-model="form.remark"></textarea>
        </div>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-secondary" @click="resetForm">
          รีเซ็ตฟอร์ม
        </button>
        <button class="btn-primary" @click="submitStockIn">บันทึกรับสินค้า</button>
      </div>
    </div>

    <!-- Preview Table -->
    <div class="table-card">
      <h3>รายการรับอะไหล่</h3>

      <table>
        <thead>
          <tr>
            <th>อะไหล่</th>
            <th>จำนวน</th>
            <th>หน่วย</th>
            <th>วันที่</th>
            <th>หมายเหตุ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in transactions" :key="t._id">
            <td>
              <span v-if="t.product">
                {{ t.product.productName }}
              </span>
              <span v-else style="color:#f87171">
                สินค้าถูกลบ
              </span>
            </td>
            <td>{{ t.quantity }}</td>
            <td>ชิ้น</td>
            <td>{{ new Date(t.createdAt).toLocaleDateString() }}</td>
            <td>{{ t.remark }}</td>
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
    categories: [],
    brands: [],

    form: {
      category: "",
      brand: "",
      productId: "",
      quantity: "",
      date: new Date().toISOString().slice(0, 10),
      remark: "",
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
        this.categories = [...new Set(res.data.map(p => p.category))];
      } catch (err) {
        console.error("โหลดสินค้าไม่สำเร็จ", err);
      }
    },

    async fetchTransactions() {
      try {
        const res = await api.get("/stocks/transactions?type=IN");
        this.transactions = res.data;
      } catch (err) {
        console.error("โหลด transaction ไม่สำเร็จ", err);
      }
    },

    async submitStockIn() {
      if (!this.form.productId || Number(this.form.quantity) <= 0) {
        Swal.fire({
          icon: "warning",
          title: "กรุณากรอกข้อมูลให้ถูกต้อง",
          text: "จำนวนต้องมากกว่า 0",
          confirmButtonText: "ตกลง"
        });
        return;
      }

      try {
        await api.post("/stocks/in", {
          productId: this.form.productId,
          quantity: Number(this.form.quantity),
          remark: this.form.remark,
        });

        Swal.fire({
          icon: "success",
          title: "บันทึกรับสินค้าเรียบร้อย",
          timer: 1500,
          showConfirmButton: false
        });

        this.resetForm();
        this.fetchTransactions();

      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: err.response?.data?.error || "ไม่สามารถบันทึกได้"
        });
      }
    },
    resetForm() {
      this.form = {
        category: "",
        brand: "",
        productId: "",
        quantity: "",
        date: new Date().toISOString().slice(0, 10),
        remark: "",
      };
        this.brands = [];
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
.stock-in {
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

.btn-primary {
  background: linear-gradient(180deg, #3b82f6, #2563eb);
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  cursor: pointer;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.12);
  color: #e5e7ff;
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

.info-text {
  font-size: 13px;
  color: #9ca3af;
  margin: 4px 0 16px;
}
</style>
