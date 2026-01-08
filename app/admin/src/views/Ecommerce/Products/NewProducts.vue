<script setup>
import { ref, onMounted, watch } from "vue";
import axios from "axios";
const SERVER_BASE_URL = "http://localhost:5000";
const URL = window.URL || window.webkitURL;
const steps = [
  { id: 1, label: "1. PRODUCT INFO" },
  { id: 2, label: "2. MEDIA" },
  { id: 3, label: "3. PRICING & STOCK" },
];

const currentStep = ref(1);
const showSuccessMessage = ref(false);

const currencies = ["THB", "USD", "EUR", "GBP", "CAD", "AUD"];

const productBrands = ref([]);

// *** แก้ไขหมวดหมู่ให้ตรงกับ Mongoose Schema ***
const categories = ref([
  "Engine Oil & Chemicals",
  "Tires & Suspension",
  "Brake Parts",
  "Filters & Consumables",
  "Tools",
  "Other",
]);

const availableTags = [
  "New Arrival",
  "Best Seller",
  "Clearance",
  "Discounted",
  "High Margin",
  "Low Stock",
];

// *** แก้ไข Model ให้ตรงกับ Mongoose Schema ***
const product = ref({
  productName: "", // ตรงกับ Schema
  productBrand: "Other", // ตรงกับ Schema
  description: "", // ตรงกับ Schema
  category: "Other", // ตรงกับ Schema
  images: [],
  price: 0, // ตรงกับ Schema
  currency: "THB",
  // sku ถูก Mongoose สร้างอัตโนมัติ ไม่ต้องใส่ค่าใน Model
  tags: ["New Arrival"],
});

const isDragging = ref(false);

function handleDrop(e) {
  e.preventDefault();
  isDragging.value = false;
  const files = e.dataTransfer.files;
  addFiles(files);
}

function handleFileInput(e) {
  const files = e.target.files;
  addFiles(files);
}

function addFiles(files) {
  for (const file of files) {
    if (file.type.startsWith("image/")) {
      product.value.images.push(file);
    }
  }
}

function removeImage(index) {
  product.value.images.splice(index, 1);
}

function handleTagSelection(e) {
  const selectedTag = e.target.value;
  if (selectedTag && !product.value.tags.includes(selectedTag)) {
    product.value.tags.push(selectedTag);
  }
  e.target.value = "";
}

function removeTag(tagToRemove) {
  product.value.tags = product.value.tags.filter((tag) => tag !== tagToRemove);
}

function nextStep() {
  // เพิ่ม Validation ก่อนไป Step ถัดไป
  if (currentStep.value === 1) {
    if (!product.value.productName || !product.value.category) {
      alert("กรุณากรอกชื่อสินค้าและเลือกหมวดหมู่ก่อน!");
      return;
    }
  }
  if (currentStep.value < steps.length) {
    currentStep.value++;
  }
}

function prevStep() {
  if (currentStep.value > 1) {
    currentStep.value--;
  }
}

function resetForm() {
  currentStep.value = 1;
  // แทนที่จะเขียน product.value = { ... }
  // ให้เข้าถึงทีละ property หรือมั่นใจว่า Object ใหม่มีโครงสร้างครบ
  Object.assign(product.value, {
    productName: "",
    productBrand: "Other",
    description: "",
    category: "Other",
    images: [],
    price: 0,
    currency: "THB",
    tags: ["New Arrival"],
  });
}
watch(
  () => product.value?.category, // ใช้ Optional Chaining (?.) เพื่อป้องกัน null
  (newCategory) => {
    if (newCategory) { // ตรวจสอบว่ามีค่าหมวดหมู่ส่งมาจริงๆ
      console.log("Category changed to:", newCategory);
      product.value.productBrand = "Other";
      fetchBrandsByCategory(newCategory);
    }
  },
  { immediate: false } // มั่นใจว่าจะไม่รันจนกว่าจะมีการเปลี่ยนค่าจริงๆ
);
async function fetchBrandsByCategory(categoryName) {
  if (!categoryName || categoryName === "Other") {
    productBrands.value = ["Other"];
    return;
  }

  try {
    const response = await axios.get(
      `${SERVER_BASE_URL}/api/brands?category=${categoryName}`
    );
    // ดึงชื่อยี่ห้อออกมาจาก Object ที่ Backend ส่งมา
    const brandsFromDB = response.data.map((b) => b.name);

    // รวมกับคำว่า "Other" และกำจัดชื่อที่ซ้ำกัน
    const combined = Array.from(new Set([...brandsFromDB, "Other"]));
    productBrands.value = combined.sort();
  } catch (error) {
    console.error("Error fetching brands:", error);
    productBrands.value = ["Other"]; // กรณี Error ให้มีตัวเลือกพื้นฐาน
  }
}
async function fetchCategories() {
  try {
    const response = await axios.get(`${SERVER_BASE_URL}/api/categories`);
    // สมมติว่า Backend ส่งกลับมาเป็น Array ของ String เช่น ["Oil", "Tires"]
    // หรือ Array ของ Object เช่น [{name: "Oil"}]
    const dynamicCategories = response.data.map((c) =>
      typeof c === "string" ? c : c.name
    );

    // นำมารวมกับค่าเริ่มต้น (ใช้ Set เพื่อไม่ให้ชื่อซ้ำ)
    const combined = Array.from(
      new Set([...categories.value, ...dynamicCategories])
    );

    // เรียงลำดับให้ "Other" อยู่ท้ายสุดเสมอ
    const filtered = combined.filter((name) => name !== "Other");
    categories.value = [...filtered, "Other"];
  } catch (error) {
    console.error("Error fetching categories:", error);
  }
}
onMounted(() => {
  fetchCategories();
});
async function saveProduct() {
  // Basic Validation for Step 3
  if (product.value.price <= 0) {
    alert("กรุณาระบุราคาและจำนวนสต็อกที่ถูกต้อง");
    return;
  }

  const formData = new FormData();

  // *** แก้ไขการ append FormData ให้ตรงกับ Controller และ Schema ***
  for (const key in product.value) {
    if (key === "images") {
      // ส่งรูปภาพในชื่อ 'productImages' ตาม Controller ที่แก้ไข
      product.value.images.forEach((file) => {
        formData.append("productImages", file);
      });
    } else if (key === "tags") {
      // Tags ต้องแปลงเป็น JSON string ก่อนส่ง
      formData.append(key, product.value[key].join(","));
    } else {
      // ส่งฟิลด์ที่เหลือทั้งหมดด้วยชื่อที่ถูกต้อง (productName, productBrand, ฯลฯ)
      formData.append(key, product.value[key]);
    }
  }
  // SKU ไม่ต้องส่ง เพราะ Mongoose จะสร้างอัตโนมัติ
  // ------------------------------------------------------------------

  const API_URL = "http://localhost:5000/api/products";

  try {
    const response = await axios.post(API_URL, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log("Product saved successfully:", response.data);
    showSuccessMessage.value = true;
    setTimeout(() => {
      showSuccessMessage.value = false;
      resetForm();
    }, 3000);
  } catch (error) {
    console.error("Error saving product:", error.response || error);
    // แสดงข้อความ error ที่ละเอียดขึ้น
    const errorMessage =
      error.response?.data?.message || "Failed to save product.";
    alert(`การบันทึกสินค้าล้มเหลว: ${errorMessage}`);
  }
}
</script>

<template>
  <div class="container">
    <div class="header">
      <h1>Add New Product</h1>
      <p>This information will describe more about the product.</p>
    </div>
    <div class="stepper">
      <div class="stepper-dots">
        <div
          v-for="step in steps"
          :key="step.id"
          class="step"
          :class="{
            active: currentStep >= step.id,
            completed: currentStep > step.id,
          }"
        >
          <div class="dot">{{ step.id }}</div>
          <span class="label">{{ step.label }}</span>
        </div>
      </div>
      <div class="progress-bar">
        <div
          class="progress-fill"
          :style="{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }"
        ></div>
      </div>
    </div>

    <div class="card" v-if="currentStep === 1">
      <h2>Product Information</h2>
      <div class="form-grid">
        <div class="column">
          <label>Product Name</label>
          <input
            v-model="product.productName"
            type="text"
            placeholder="Product name (เช่น น้ำมันเครื่องสังเคราะห์ 5W-30)"
          />
          <label class="top-margin">Product Brand (ยี่ห้อ)</label>
          <select v-model="product.productBrand" :disabled="!product.category">
            <option v-for="brand in productBrands" :key="brand" :value="brand">
              {{ brand }}
            </option>
          </select>
          <p v-if="!product.category" style="font-size: 12px; color: #666">
            * กรุณาเลือกหมวดหมู่ก่อนเพื่อดูรายชื่อยี่ห้อ
          </p>
          <label class="top-margin">Description (คำอธิบาย)</label>
          <textarea
            v-model="product.description"
            rows="5"
            placeholder="คำอธิบายโดยละเอียด"
          ></textarea>
        </div>
        <div class="column">
          <label>Category (หมวดหมู่) *</label>
          <div style="display: flex; gap: 8px">
            <select v-model="product.category" style="flex: 1">
              <option v-for="cat in categories" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </div>
        </div>
      </div>
      <div class="actions">
        <div class="back-placeholder"></div>
        <button @click="nextStep" class="btn-primary">Next</button>
      </div>
    </div>
    <div class="card" v-if="currentStep === 2">
      <h2>Media</h2>
      <label>Product Image</label>
      <div
        class="dropzone"
        :class="{ dragging: isDragging }"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="handleDrop"
      >
        <input
          type="file"
          accept="image/*"
          multiple
          hidden
          id="fileInput"
          @change="handleFileInput"
        />
        <label for="fileInput" class="dropzone-label">
          <div class="dropzone-content">
            <p>Drop files here to upload</p>
          </div>
        </label>
      </div>
      <div class="image-preview" v-if="product.images.length">
        <div
          v-for="(img, index) in product.images"
          :key="index"
          class="preview-item"
        >
          <img :src="URL.createObjectURL(img)" alt="preview" />
          <button class="remove-btn" @click="removeImage(index)">x</button>
        </div>
      </div>
      <div class="actions">
        <button @click="prevStep" class="btn-back">Back</button>
        <button @click="nextStep" class="btn-primary">Next</button>
      </div>
    </div>

    <div class="card" v-if="currentStep === 3">
      <h2>Pricing & Tags</h2>
      <div class="pricing-fields-list">
        <div class="price-sku-row-v2">
          <div class="price-field-item">
            <label>Price (ราคา) *</label>
            <input
              v-model="product.price"
              type="number"
              step="0.01"
              class="price-input-v2 text-input-v2"
              placeholder="0.00"
              min="0"
            />
          </div>
          <div class="currency-field-item">
            <label class="currency-label-v2">Currency</label>
            <select
              v-model="product.currency"
              class="currency-select-v2 text-input-v2 select-v2"
            >
              <option v-for="c in currencies" :key="c" :value="c">
                {{ c }}
              </option>
            </select>
          </div>
          <div class="sku-field-item">
            <label>SKU (รหัสสินค้า)</label>
            <input
              type="text"
              class="sku-input-v2 text-input-v2"
              value="Auto-Generated"
              disabled
            />
          </div>
        </div>
        <div class="tags-field-item">
          <label>Tags</label>
          <div class="tag-container">
            <div
              v-for="tag in product.tags"
              :key="tag"
              class="tag-chip custom-tag"
            >
              {{ tag }}
              <button class="tag-close-btn" @click="removeTag(tag)">x</button>
            </div>
            <select class="tag-dropdown" @change="handleTagSelection">
              <option value="" disabled selected hidden>Add tags...</option>
              <option
                v-for="tag in availableTags.filter(
                  (t) => !product.tags.includes(t)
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
      <div class="actions actions-pricing">
        <button @click="prevStep" class="btn-back">Back</button>
        <button @click="saveProduct" class="btn-primary">Save Product</button>
      </div>
    </div>

    <div class="success-overlay" v-if="showSuccessMessage">
      <div class="success-message">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="checkmark-icon"
        >
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <h2>Product Saved!</h2>
        <p>The product data has been successfully recorded.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1000px;
  margin: 10px auto;
  background: #f9f9f9;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  padding: 40px;
  border-radius: 8px;
}

.header {
  text-align: center;
  margin-bottom: 40px;
}
.header h1 {
  font-size: 28px;
  font-weight: bold;
  margin: 0 0 8px;
  color: #000;
}
.header p {
  color: #666;
}

/* Stepper */
.stepper {
  position: relative;
  margin-bottom: 50px;
}
.stepper-dots {
  display: flex;
  justify-content: space-between;
  position: relative;
  z-index: 2;
}
.step {
  text-align: center;
  flex: 1;
}
.dot {
  width: 40px;
  height: 40px;
  background: #ccc;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px;
  font-weight: bold;
  font-size: 14px;
}
.step.active .dot,
.step.completed .dot {
  background: #000;
}
.label {
  font-size: 12px;
  color: #888;
}
.step.active .label {
  color: #000;
  font-weight: 500;
}
.progress-bar {
  position: absolute;
  top: 20px;
  left: 0;
  width: 100%;
  height: 4px;
  background: #ddd;
  z-index: 1;
}
.progress-fill {
  height: 100%;
  background: #000;
  transition: width 0.3s ease;
}

/* Card */
.card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  padding: 40px;
}
.card h2 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 30px;
}

/* Form Grid (Step 1) */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}
.column label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}
.column input,
.column select,
.column textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 15px;
  box-sizing: border-box;
}
.column input:focus,
.column select:focus,
.column textarea:focus {
  outline: none;
  border-color: #000;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
}
.top-margin {
  margin-top: 24px;
}
.toolbar {
  margin-top: 8px;
  display: flex;
  gap: 8px;
}
.toolbar button {
  padding: 6px 10px;
  background: #f0f0f0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

/* Dropzone (Step 2) */
.dropzone {
  border: 2px dashed #ccc;
  border-radius: 12px;
  padding: 60px 20px;
  text-align: center;
  background: #fafafa;
  transition: all 0.2s;
}
.dropzone.dragging {
  border-color: #000;
  background: #f0f0f0;
}
.dropzone-label {
  cursor: pointer;
  display: block;
}
.dropzone-content p {
  margin: 0;
  color: #666;
  font-size: 16px;
}
.or {
  margin: 12px 0;
  color: #999;
}
.btn-secondary {
  background: #000;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 30px;
  cursor: pointer;
  font-size: 14px;
}
.btn-secondary:hover {
  background: #333;
}

/* Image Preview */
.image-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 24px;
}
.preview-item {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #ddd;
}
.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.remove-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 24px;
}

/* Actions */
.actions {
  /* ย้ายการจัดวางจาก flex-end ไปเป็น space-between */
  text-align: right;
  margin-top: 40px;
  display: flex;
  justify-content: space-between; /* <--- แก้ไขตรงนี้ */
  gap: 12px;
}

/* สำหรับ Step 1 ที่มีแค่ปุ่ม Next จะยังคงชิดขวาไว้ */
.card:nth-child(3) > .actions {
  justify-content: flex-end;
}
.card:nth-child(3) > .actions > .back-placeholder {
  display: none;
}

.btn-back {
  background: #f0f0f0;
  color: #333;
  border: none;
  padding: 12px 32px;
  border-radius: 30px;
  font-size: 16px;
  cursor: pointer;
}
.btn-primary {
  background: #000;
  color: white;
  border: none;
  padding: 12px 32px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}
.btn-primary:hover {
  background: #333;
}
/* ------------------------------------- */
/* Step 4: PRICING Responsive Styles */
/* ------------------------------------- */

.pricing-fields-list {
  max-width: 90%;
  margin-bottom: 40px;
}

.price-sku-row-v2 {
  display: grid;
  grid-template-columns: 2fr 1.5fr 2fr;
  gap: 30px;
  margin-bottom: 30px;
}

.price-field-item,
.currency-field-item,
.sku-field-item {
  padding-bottom: 8px;
  border-bottom: 1px solid #ddd;
}

/* Label Style */
.price-field-item label,
.sku-field-item label,
.tags-field-item label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.currency-label-v2 {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

/* Input/Select Base Style (เส้นขอบด้านล่างเท่านั้น) */
.text-input-v2 {
  width: 100%;
  padding: 0;
  border: none;
  font-size: 16px;
  color: #555;
  background-color: transparent;
  box-sizing: border-box;
}
.text-input-v2:focus {
  outline: none;
}

.select-v2 {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  cursor: pointer;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="%23666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>');
  background-repeat: no-repeat;
  background-position: right 0px center;
  background-size: 12px;
}

/* Tags Area Styling (สำหรับ Tag หลายตัวเลือก) */
.tags-field-item {
  margin-top: 30px;
}

.tag-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid #ddd;
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  background-color: #f0f0f0;
  color: #333;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.tag-chip.custom-tag {
  /* สไตล์ Tag ที่เลือกแล้ว เช่น Expired, Black Friday */
  background-color: #000;
  color: white;
}

.tag-close-btn {
  background: none;
  border: none;
  color: inherit;
  margin-left: 6px;
  padding: 0;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.tag-dropdown {
  border: none;
  padding: 4px 0;
  font-size: 15px;
  color: #666;
  background-color: transparent;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  cursor: pointer;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none" stroke="%23666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>');
  background-repeat: no-repeat;
  background-position: right 0px center;
  background-size: 12px;
  min-width: 150px;
  flex-grow: 1;
}
.tag-dropdown:focus {
  outline: none;
}

/* Action Buttons V2 Style */
.actions-pricing {
  margin-top: 40px;
  /* แก้ไขให้ใช้ space-between เพื่อย้าย Back ไปซ้ายสุด */
  display: flex;
  justify-content: space-between; /* <--- แก้ไขตรงนี้ */
}
.btn-back-v2 {
  background: #f0f0f0;
  color: #333;
  border: none;
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
}

.btn-send-v2 {
  background: #212121;
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}
.btn-send-v2:hover {
  background: #444;
}

.success-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.4); /* Dark overlay */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000; /* ให้อยู่เหนือทุกองค์ประกอบ */
}

.success-message {
  background-color: white;
  padding: 40px 60px;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  text-align: center;
  transform: scale(1);
  transition: transform 0.3s ease-out;
}

.checkmark-icon {
  width: 60px;
  height: 60px;
  background-color: #000; /* สีพื้นหลังของเครื่องหมายถูก */
  border-radius: 50%;
  padding: 10px;
  margin-bottom: 15px;
}

.success-message h2 {
  font-size: 26px;
  color: #000;
  margin-top: 0;
  margin-bottom: 8px;
}

.success-message p {
  color: #666;
}
/* Responsive */
@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  .container {
    margin: 20px;
    padding: 20px;
  }
  .actions {
    /* จัดปุ่มในแนวตั้งสำหรับมือถือ */
    flex-direction: column;
    gap: 12px;
    justify-content: flex-end;
  }

  /* กำหนดลำดับปุ่มในโหมด Responsive */
  .actions .btn-primary,
  .actions .btn-send-v2 {
    order: 2; /* ปุ่ม Next/Send อยู่ล่าง */
    width: 100%;
  }
  .actions .btn-back,
  .actions .btn-back-v2 {
    order: 1; /* ปุ่ม Back อยู่บน */
    width: 100%;
  }

  .social-fields {
    max-width: 600px;
  }

  .field {
    margin-bottom: 28px;
  }

  .field label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #333;
    margin-bottom: 8px;
  }

  .field input {
    width: 100%;
    padding: 14px 16px;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 16px;
    background-color: #fff;
    box-sizing: border-box;
  }

  .field input:focus {
    outline: none;
    border-color: #000;
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
  }

  .field input::placeholder {
    color: #aaa;
  }
  .pricing-fields {
    max-width: 800px;
  }

  .price-sku-row {
    display: flex;
    align-items: flex-end;
    gap: 24px;
    margin-bottom: 32px;
  }

  .price-group {
    display: flex;
    flex: 1;
  }

  .price-input {
    width: 100%;
    padding: 14px 16px;
    border: 1px solid #ccc;
    border-right: none;
    border-radius: 6px 0 0 6px;
    font-size: 16px;
  }

  .currency-select {
    padding: 14px 12px;
    border: 1px solid #ccc;
    border-radius: 0 6px 6px 0;
    background: white;
    font-size: 16px;
    min-width: 100px;
  }

  .sku-group {
    min-width: 200px;
  }

  .sku-label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #333;
    margin-bottom: 8px;
  }

  .sku-input {
    width: 100%;
    padding: 14px 16px;
    border: 1px solid #ccc;
    border-radius: 6px;
    font-size: 16px;
  }

  .form-group {
    margin-bottom: 28px;
  }

  .form-group label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    color: #333;
    margin-bottom: 8px;
  }

  .form-group input {
    width: 100%;
    padding: 14px 16px;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 16px;
    box-sizing: border-box;
  }

  .form-group input:focus,
  .price-input:focus,
  .sku-input:focus,
  .currency-select:focus {
    outline: none;
    border-color: #000;
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.1);
  }

  .top-margin {
    margin-top: 32px;
  }

  .stock-toggles {
    display: flex;
    gap: 16px;
  }

  .stock-toggle {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 20px;
    background: #f0f0f0;
    border: none;
    border-radius: 30px;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .stock-toggle.active {
    background: #000;
    color: white;
  }

  .toggle-dot {
    width: 12px;
    height: 12px;
    background: #000;
    border-radius: 50%;
  }

  .stock-toggle.active .toggle-dot {
    background: white;
  }

  /* Ensure inputs match existing style */
  input,
  select {
    font-family: inherit;
  }
}
</style>