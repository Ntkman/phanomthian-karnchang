<template>
  <div class="stock-out">

    <!-- Form -->
    <div class="form-card">
      <h3>ข้อมูลการเบิกสินค้า</h3>

      <div class="form-grid">
        <div class="form-group">
  <label>หมวดสินค้า</label>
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
  <label>สินค้า</label>
  <select v-model="form.productId" :disabled="!form.brand">
    <option disabled value="">-- เลือกสินค้า --</option>
    <option v-for="p in filteredProducts" :key="p._id" :value="p._id">
      {{ p.productName }} ({{ p.sku }})
    </option>
  </select>
</div>


        <div class="form-group">
          <label>จำนวนที่เบิก</label>
          <input type="number" v-model="form.quantity" />
        </div>

        <div class="form-group">
          <label>คงเหลือ</label>
          <input type="number" :value="currentStock" disabled />
        </div>

        <div class="form-group">
          <label>วันที่เบิก</label>
          <input type="date" v-model="form.date" />
        </div>

        <div class="form-group">
          <label>ประเภทการเบิก</label>
          <select v-model="form.type">
            <option>ใช้งานซ่อม</option>
            <option>ขายหน้าร้าน</option>
            <option>เบิกภายใน</option>
          </select>
        </div>

        <div class="form-group full">
          <label>หมายเหตุ</label>
          <textarea v-model="form.remark"></textarea>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-secondary">ยกเลิก</button>
        <button class="btn-danger" @click="submitStockOut">บันทึกเบิกสินค้า</button>
      </div>
    </div>

    <!-- Preview Table -->
    <div class="table-card">
      <h3>รายการเบิกสินค้า (ตัวอย่าง)</h3>

      <table>
        <thead>
          <tr>
            <th>สินค้า</th>
            <th>จำนวน</th>
            <th>คงเหลือ</th>
            <th>ประเภท</th>
            <th>วันที่</th>
            <th>หมายเหตุ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in transactions" :key="t._id">
            <td>{{ t.product?.productName }}</td>
            <td class="danger">-{{ t.quantity }}</td>
            <td>{{ t.afterQty }}</td>
            <td>{{ t.remark?.split("]")[0].replace("[", "") }}</td>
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

export default {
  data() {
  return {
    products: [],
    transactions: [],
    currentStock: 0,

    categories: [],
    brands: [],

    form: {
      category: "",
      brand: "",
      productId: "",
      quantity: "",
      date: new Date().toISOString().slice(0, 10),
      type: "ใช้งานซ่อม",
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
  },
  "form.brand"() {
    this.form.productId = "";
    this.currentStock = 0;
  },
  "form.productId"(newVal) {
    if (newVal) {
      this.fetchStock(newVal);
    } else {
      this.currentStock = 0;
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
      } catch (err) {
        this.currentStock = 0;
      }
    },

    async fetchTransactions() {
      try {
        const res = await api.get("/stocks/transactions?type=OUT");
        this.transactions = res.data;
      } catch (err) {
        console.error("โหลดประวัติไม่สำเร็จ", err);
      }
    },

    async submitStockOut() {
      if (!this.form.productId || !this.form.quantity) {
        alert("กรุณากรอกข้อมูลให้ครบ");
        return;
      }

      if (Number(this.form.quantity) > this.currentStock) {
        alert("จำนวนที่เบิกมากกว่าสินค้าคงเหลือ");
        return;
      }

      try {
        await api.post("/stocks/out", {
          productId: this.form.productId,
          quantity: Number(this.form.quantity),
          remark: `[${this.form.type}] ${this.form.remark}`,
        });

        alert("บันทึกการเบิกสำเร็จ");

        this.form.quantity = "";
        this.form.remark = "";

        await this.fetchStock(this.form.productId);
        this.fetchTransactions();
      } catch (err) {
        console.error(err);
        alert("เกิดข้อผิดพลาด");
      }
    },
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
.stock-out {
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

.btn-danger {
  background: linear-gradient(180deg, #ef4444, #dc2626);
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

.danger {
  color: #fca5a5;
  font-weight: 600;
}
</style>