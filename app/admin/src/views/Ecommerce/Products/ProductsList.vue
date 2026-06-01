<script>
import api from "@/services/api";
import { BASE_URL } from "@/services/api";
import Swal from "sweetalert2";
const icons = {
  battery: "fas fa-car-battery",   // แบตเตอรี่
  tire: "fas fa-circle-notch",     // ยาง / ล้อ
  oil: "fas fa-oil-can",           // น้ำมันเครื่อง
  brake: "fas fa-stop-circle",     // เบรก
  engine: "fas fa-cog",            // เครื่องยนต์
  suspension: "fas fa-car-side",   // ช่วงล่าง
  tools: "fas fa-tools",           // เครื่องมือช่าง
  electrical: "fas fa-bolt",       // ระบบไฟฟ้า
  filter: "fas fa-filter",         // ไส้กรอง
  cooling: "fas fa-fan",           // ระบบระบายความร้อน
  search: "fas fa-search"          // หมวดอื่นๆ
};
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
      brands: [],
      filterOptions: {
        minPrice: 0,
        maxPrice: 10000000,
        selectedBrands: [],
      },
      cart: [],
      showCartModal: false,
      isSubmitting: false,
      orderStatus: null,
      currentOrderId: null,
      selectedQty: 1,
      editImages: [],
      showCategoryActions: false,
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
      return this.filterOptions.maxPrice === 10000000
        ? "Max"
        : this.filterOptions.maxPrice;
    },
    cartTotal() {
      return this.cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );
    },
    cartCount() {
      return this.cart.length;
    },
  },

  methods: {
    toggleCategoryMode() {
      this.showCategoryActions = !this.showCategoryActions;
    },
    increaseCartQty(index) {
      const item = this.cart[index];
      if (item.quantity < item.stock) {
        item.quantity++;
      }
    },
    decreaseCartQty(index) {
      const item = this.cart[index];
      if (item.quantity > 1) {
        item.quantity--;
      }
    },
    // *** ดึงรายการหมวดหมู่ (Category List) ***
    async addNewCategory() {
      const iconGrid = Object.keys(this.icons)
  .map(
    (key) => `
<label class="swal-icon-item">
  <input type="radio" name="swal-icon" value="${key}" hidden>

  <div style="font-size:22px">
    <i class="${this.icons[key]}"></i>
  </div>

  <span class="swal-icon-label">${key}</span>
</label>
`
  )
  .join("");
      const { value: formValues } = await Swal.fire({
        title: "เพิ่มหมวดหมู่ใหม่",
        width: 600,
        html: `
<div style="text-align:left">

<label style="display:block;font-weight:600;">
ชื่อหมวดหมู่
</label>

<input 
id="swal-input-name" 
class="swal2-input" 
placeholder="เช่น น้ำมันเครื่อง"
style="width:100%;margin:0;box-sizing:border-box;"
>

<label style="display:block;margin-top:15px;font-weight:600;">
เลือก Icon
</label>

<div class="swal-icon-grid">
${iconGrid}
</div>
</div>
`,
        showCancelButton: true,
        confirmButtonText: "บันทึก",

        preConfirm: () => {
  const name = document.getElementById("swal-input-name").value;

  const iconSelected = document.querySelector(
    'input[name="swal-icon"]:checked'
  );

  if (!name) {
    Swal.showValidationMessage("กรุณากรอกชื่อหมวดหมู่");
    return;
  }

  let iconValue = this.icons.search; // default icon

  if (iconSelected) {
    iconValue = this.icons[iconSelected.value];
  }

  return {
    name: name.trim(),
    icon: iconValue,
  };
},
      });

      // ❗ ถ้ากด Cancel จะหยุดตรงนี้
      if (!formValues) return;

      try {
        await api.post("/categories", {
          name: formValues.name,
          icon: formValues.icon,
        });

        Swal.fire("สำเร็จ", "เพิ่มหมวดหมู่เรียบร้อย", "success");

        // โหลด category ใหม่
        this.fetchCategories();
      } catch (error) {
        console.error(error);

        Swal.fire(
          "ผิดพลาด",
          error.response?.data?.message || "เพิ่มหมวดหมู่ไม่สำเร็จ",
          "error"
        );
      }
    },
    async deleteCategory(category, event) {
      event.stopPropagation();

      const result = await Swal.fire({
        title: "ยืนยันการลบ?",
        text: `คุณต้องการลบหมวดหมู่ "${category.name}" ใช่หรือไม่? (โปรดตรวจสอบว่าไม่มีสินค้าค้างอยู่)`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "ใช่, ลบเลย!",
        cancelButtonText: "ยกเลิก",
      });

      if (result.isConfirmed) {
        try {
          this.isLoading = true;
          await api.delete(`/categories/${category.name}`);
          await this.fetchCategories();
          Swal.fire("ลบสำเร็จ!", "หมวดหมู่ถูกลบออกแล้ว", "success");
        } catch (error) {
          Swal.fire(
            "ล้มเหลว",
            error.response?.data?.message || "ไม่สามารถลบได้",
            "error"
          );
        } finally {
          this.isLoading = false;
        }
      }
    },
    async fetchCategories() {
      this.isLoading = true;

      try {
        const response = await api.get("/categories");

        let dynamicCategories = [];

        if (Array.isArray(response.data)) {
          dynamicCategories = response.data.map((c) => ({
            name: c.name,
            icon: c.icon,
          }));
        }

        // ลบ other จาก DB
        const filteredDB = dynamicCategories.filter(
          (c) => c.name.toLowerCase() !== "other"
        );

        // เพิ่ม other ไว้ท้าย
        filteredDB.push({
          name: "Other",
          icon: this.icons.search,
        });

        this.categories = filteredDB.map((c, index) => ({
          id: index + 1,
          name: c.name,
          icon: c.icon || this.icons.search,
        }));
      } catch (error) {
        console.error("Fetch Categories Error:", error);
      } finally {
        this.isLoading = false;
      }
    },
    // *** ดึงรายการสินค้าเมื่อเลือกหมวดหมู่ ***
    async fetchProductsByCategory(categoryName) {
      this.isLoading = true;
      try {
        // ดึงสินค้า
        const resProducts = await api.get(`/products?category=${categoryName}`);
        this.currentCategoryProducts = resProducts.data;

        // ดึงยี่ห้อที่บันทึกไว้ใน DB ตามหมวดหมู่
        const resBrands = await api.get(`/brands?category=${categoryName}`);

        // รวมยี่ห้อจาก DB และยี่ห้อที่มีอยู่ในสินค้า (ป้องกันกรณียี่ห้อในสินค้าไม่มีในตาราง brands)
        const productBrands = new Set([
          ...resBrands.data.map((b) => b.name),
          ...resProducts.data.map((p) => p.productBrand).filter((b) => b),
        ]);

        this.brands = Array.from(productBrands).sort();
      } catch (error) {
        console.error("Error:", error);
      } finally {
        this.isLoading = false;
      }
    },
    // *** ดึงรายละเอียดสินค้าเดี่ยว ***
    async fetchProductDetail(productId) {
      this.isLoading = true;
      this.selectedProduct = null;
      try {
        const response = await api.get(`/products/${productId}`);
        this.selectedProduct = response.data;
      } catch (error) {
        console.error(`Error fetching product ID ${productId}:`, error);
        alert("ไม่สามารถดึงรายละเอียดสินค้าได้");
      } finally {
        this.isLoading = false;
      }
    },
    // ***  การเลือกหมวดหมู่ใหม่ ***
    async selectCategory(category) {
      this.selectedCategory = category;
      this.selectedProduct = null;
      this.resetFilters();

      // เรียกใช้ฟังก์ชันดึงข้อมูล
      await this.fetchDataBySubCategory(category.name);
    },

    selectProduct(product) {
      this.selectedProduct = product;
      this.selectedQty = 1;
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
      return `${BASE_URL}/${normalized}`;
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
      this.showDeleteConfirmModal = false; // ปิด Modal เดิมของคุณ

      const result = await Swal.fire({
        title: "ยืนยันการลบสินค้า?",
        text: "เมื่อลบแล้วจะไม่สามารถกู้คืนข้อมูลได้!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "ใช่, ลบเลย!",
        cancelButtonText: "ยกเลิก",
      });

      if (result.isConfirmed) {
        this.isLoading = true;
        try {
          await api.delete(`/products/${productId}`);
          this.selectedProduct = null;

          // แจ้งเตือนสำเร็จแบบไฟล์ที่ 2
          Swal.fire({
            icon: "success",
            title: "สำเร็จ!",
            text: "ลบสินค้าเรียบร้อยแล้ว",
            timer: 1500,
            showConfirmButton: false,
          });

          if (this.selectedCategory) {
            this.fetchProductsByCategory(this.selectedCategory.name);
          } else {
            this.clearCategory();
          }
        } catch (error) {
          Swal.fire("ผิดพลาด", "ไม่สามารถลบสินค้าได้", "error");
        } finally {
          this.isLoading = false;
        }
      }
    },

    cancelDelete() {
      this.showDeleteConfirmModal = false;
    },

    editProduct(product) {
      this.isEditing = true;
      this.editFormData = { ...product };

      // 🔥 preload brand ตาม category ของสินค้านี้
      this.fetchBrandsForEdit(product.category);

      this.editImages = (product.images || []).map((img) => ({
        preview: this.normalizeImageUrl(img.url),
        isOld: true,
        url: img.url,
      }));
    },
    async fetchBrandsForEdit(categoryName) {
      try {
        const res = await api.get(`/brands?category=${categoryName}`);

        const brandsFromDB = res.data.map((b) => b.name);
        this.brands = Array.from(new Set([...brandsFromDB, "Other"])).sort();
      } catch (err) {
        console.error("Error preload brands:", err);
        this.brands = ["Other"];
      }
    },
    handleEditImageUpload(e) {
      const files = Array.from(e.target.files);

      files.forEach((file) => {
        this.editImages.push({
          file,
          preview: URL.createObjectURL(file),
          isOld: false,
        });
      });

      e.target.value = null;
    },
    removeEditImage(index) {
      this.editImages.splice(index, 1);
    },
    // *** ฟังก์ชันยกเลิกการแก้ไข ***
    cancelEdit() {
      this.isEditing = false;
    },
    async fetchDataBySubCategory(categoryName) {
      this.isLoading = true;
      try {
        // 1. ดึงข้อมูลสินค้าทั้งหมดในหมวดหมู่นี้
        const productRes = await api.get(`/products?category=${categoryName}`);
        this.currentCategoryProducts = productRes.data;

        // 2. ดึงรายชื่อยี่ห้อที่บันทึกไว้ใน Database (ตาราง brands)
        const brandRes = await api.get(`/brands?category=${categoryName}`);

        // ดึงชื่อยี่ห้อจาก Brand API (สมมติว่าเป็น Array ของ Object { name: '...' })
        const brandsFromDB = brandRes.data.map((b) => b.name);

        // 3. ดึงชื่อยี่ห้อที่ "มีอยู่จริง" ในรายการสินค้า (เผื่อกรณีไม่มีในตาราง brands)
        const brandsInProducts = productRes.data
          .map((p) => p.productBrand)
          .filter((b) => b); // กรองค่าว่างออก

        // 4. รวมข้อมูลเข้าด้วยกันและกำจัดตัวซ้ำด้วย Set
        const finalBrandList = new Set([...brandsFromDB, ...brandsInProducts]);

        // แปลงกลับเป็น Array และเรียงลำดับ A-Z
        this.brands = Array.from(finalBrandList).sort();
      } catch (error) {
        console.error("Error loading category data:", error);
        this.brands = []; // ถ้า error ให้เป็น Array ว่างเพื่อไม่ให้ UI พัง
      } finally {
        this.isLoading = false;
      }
    },
    async addNewBrand() {
      const { value: formValues } = await Swal.fire({
        title: "เพิ่มยี่ห้อสินค้า",
        html: `
      <input id="brand-name" class="swal2-input" placeholder="ชื่อยี่ห้อ">
      <input id="brand-abbr" class="swal2-input" placeholder="ชื่อย่อ (เช่น BOS, TOY)">
    `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "บันทึก",
        preConfirm: () => {
          const name = document.getElementById("brand-name").value;
          const abbr = document.getElementById("brand-abbr").value;

          if (!name || !abbr) {
            Swal.showValidationMessage("กรุณากรอกชื่อและชื่อย่อ");
            return;
          }

          return {
            name: name.trim(),
            abbreviation: abbr.trim().toUpperCase(),
          };
        },
      });

      if (!formValues) return;

      try {
        this.isLoading = true;

        await api.post("/brands", {
          name: formValues.name,
          abbreviation: formValues.abbreviation,
          category: this.selectedCategory.name,
        });

        this.brands.push(formValues.name);
        this.brands.sort();

        Swal.fire("สำเร็จ", "เพิ่มยี่ห้อเรียบร้อย", "success");
      } catch (err) {
        Swal.fire(
          "ผิดพลาด",
          err.response?.data?.message || "ไม่สามารถเพิ่มยี่ห้อได้",
          "error"
        );
      } finally {
        this.isLoading = false;
      }
    },
    async deleteBrand(brandName) {
      const result = await Swal.fire({
        title: "ลบยี่ห้อสินค้า?",
        text: `ยืนยันการลบ "${brandName}" ออกจากหมวดหมู่หรือไม่?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        confirmButtonText: "ยืนยันการลบ",
        cancelButtonText: "ยกเลิก",
      });

      if (result.isConfirmed) {
        try {
          this.isLoading = true;
          await api.delete("/brands", {
            data: {
              name: brandName,
              category: this.selectedCategory.name,
            },
          });
          this.brands = this.brands.filter((b) => b !== brandName);

          Swal.fire({
            icon: "success",
            title: "สำเร็จ",
            text: "ลบยี่ห้อสินค้าเรียบร้อยแล้ว",
            timer: 1500,
            showConfirmButton: false,
          });
        } catch (error) {
          Swal.fire(
            "แจ้งเตือน",
            "ลบไม่ได้ ยี่ห้อนี้อาจถูกใช้งานอยู่",
            "warning"
          );
        } finally {
          this.isLoading = false;
        }
      }
    },
    // *** ฟังก์ชันบันทึกการแก้ไข (ส่งไป Backend) ***
    async updateProduct() {
      this.isLoading = true;

      try {
        const productId = this.editFormData._id;
        const formData = new FormData();

        // 1️⃣ ใส่ข้อมูลสินค้า
        Object.keys(this.editFormData).forEach((key) => {
          if (key !== "images") {
            formData.append(key, this.editFormData[key]);
          }
        });

        formData.set("price", Number(this.editFormData.price));

        // 2️⃣ รูปเก่าที่ยังเก็บไว้
        this.editImages
          .filter((img) => img.isOld)
          .forEach((img) => {
            formData.append("oldImages[]", img.url);
          });

        // 3️⃣ รูปใหม่ที่อัปโหลด
        // 3️⃣ รูปใหม่ที่อัปโหลด
        this.editImages
          .filter((img) => !img.isOld)
          .forEach((img) => {
            formData.append("productImages", img.file); // 👈 แก้ตรงนี้
          });
        // 4️⃣ ส่งไป Backend
        const response = await api.put(`/products/${productId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        this.selectedProduct = response.data.product;
        this.isEditing = false;

        if (this.selectedCategory) {
          this.fetchProductsByCategory(this.selectedCategory.name);
        }

        Swal.fire({
          icon: "success",
          title: "อัปเดตเรียบร้อย",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error(error);
        Swal.fire("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้", "error");
      } finally {
        this.isLoading = false;
      }
    },
    addToCart(product) {
      if (
        this.orderStatus === "confirmed" ||
        this.orderStatus === "cancelled"
      ) {
        this.orderStatus = null;
        this.currentOrderId = null;
      }

      const existingItem = this.cart.find((item) => item._id === product._id);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        this.cart.push({
          product: product._id,
          productName: product.productName,
          price: product.price,
          quantity: 1,
          stock: product.quantity, // ⭐ เพิ่มบรรทัดเดียว
          image: product.images?.[0]?.url,
        });
      }

      // ใช้ Toast (แจ้งเตือนมุมจอ) แทน Alert ที่ต้องกด OK
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      });
      Toast.fire({
        icon: "success",
        title: "เพิ่มลงตะกร้าแล้ว",
      });
    },

    async submitOrder() {
      const userJson = localStorage.getItem("user");
      const userData = userJson ? JSON.parse(userJson) : null;

      if (!userData || !userData._id) {
        Swal.fire({
          icon: "error",
          title: "กรุณาเข้าสู่ระบบ",
          text: "คุณต้องเข้าสู่ระบบก่อนทำการสั่งซื้อ",
        });
        return;
      }

      this.isSubmitting = true;
      this.orderStatus = "submitting";

      try {
        // 3. สร้างข้อมูลที่จะส่งไปยัง Backend
        const orderPayload = {
          employeeId: userData._id,
          employeeName: userData.employeeName,
          items: this.cart.map((item) => ({
            product: item.product,
            productName: item.productName,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
          totalAmount: this.cartTotal,
          status: "pending",
          createdAt: new Date(),
        };

        // 4. ส่งข้อมูลไปยัง API
        // หมายเหตุ: หาก Backend ของคุณมีการตรวจสอบ Token (Auth Middleware)
        // คุณต้องส่ง Token ไปใน Header ด้วย

        const response = await api.post("/orders", orderPayload);

        this.currentOrderId = response.data._id;
        this.orderStatus = "pending";
        this.startPollingStatus();
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.response?.data?.message || "ไม่สามารถส่งคำขอได้",
        });
        this.orderStatus = null;
      } finally {
        this.isSubmitting = false;
      }
    },
    async editCategory(category, event) {
  event.stopPropagation();

  const iconGrid = Object.keys(this.icons)
    .map(
      (key) => `
<label class="swal-icon-item">
  <input 
    type="radio" 
    name="swal-icon" 
    value="${key}" 
    hidden
    ${this.icons[key] === category.icon ? "checked" : ""}
  >

  <div style="font-size:22px">
    <i class="${this.icons[key]}"></i>
  </div>

  <span class="swal-icon-label">${key}</span>
</label>
`
    )
    .join("");

  const { value: formValues } = await Swal.fire({
    title: "แก้ไขหมวดหมู่",
    width: 600,
    html: `
<div style="text-align:left">

<label style="font-weight:600">ชื่อหมวดหมู่</label>

<input 
id="swal-input-name" 
class="swal2-input"
value="${category.name}"
style="width:100%;margin:0"
/>


<label style="margin-top:15px;font-weight:600;display:block">
เลือก Icon
</label>

<div class="swal-icon-grid">
${iconGrid}
</div>

</div>
`,
    showCancelButton: true,
    confirmButtonText: "บันทึก",
    cancelButtonText: "ยกเลิก",

    preConfirm: () => {
      const name = document.getElementById("swal-input-name").value;

      const iconSelected = document.querySelector(
        'input[name="swal-icon"]:checked'
      );

      if (!name) {
        Swal.showValidationMessage("กรุณากรอกชื่อหมวดหมู่");
        return;
      }

      let iconValue = category.icon;

      if (iconSelected) {
        iconValue = this.icons[iconSelected.value];
      }

      return {
        name: name.trim(),
        icon: iconValue,
      };
    },
  });

  if (!formValues) return;

  try {
    this.isLoading = true;

    const encodedOldName = encodeURIComponent(category.name);

    await api.put(`/categories/${encodedOldName}`, {
      name: formValues.name,
      icon: formValues.icon,
    });

    await this.fetchCategories();

    if (
      this.selectedCategory &&
      this.selectedCategory.name === category.name
    ) {
      this.selectedCategory.name = formValues.name;
      this.selectedCategory.icon = formValues.icon;
    }

    Swal.fire("สำเร็จ", "แก้ไขหมวดหมู่เรียบร้อย", "success");
  } catch (error) {
    Swal.fire(
      "ผิดพลาด",
      error.response?.data?.message || "ไม่สามารถแก้ไขหมวดหมู่ได้",
      "error"
    );
  } finally {
    this.isLoading = false;
  }
  
},
    // ฟังก์ชันตรวจสอบสถานะจาก Backend ทุกๆ 3 วินาที
    startPollingStatus() {
      const timer = setInterval(async () => {
        if (!this.currentOrderId) {
          clearInterval(timer);
          return;
        }

        try {
          const res = await api.get(`/orders/${this.currentOrderId}`);
          const latestStatus = res.data.status;

          if (latestStatus !== "pending") {
            this.orderStatus = latestStatus;
            clearInterval(timer);

            if (latestStatus === "confirmed") {
              this.cart = [];
              if (this.selectedCategory)
                this.fetchProductsByCategory(this.selectedCategory.name);
            }
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 3000);
    },
    async removeFromCart(index) {
      const result = await Swal.fire({
        title: "ยืนยันการลบ?",
        text: "คุณต้องการลบรายการนี้ออกจากตะกร้าใช่หรือไม่",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "ใช่, ลบเลย!",
        cancelButtonText: "ยกเลิก",
      });

      if (result.isConfirmed) {
        this.cart.splice(index, 1);
      }
    },
  },
  mounted() {
    this.fetchCategories();
  },
  watch: {
    "editFormData.category": async function (newCategory) {
      if (!this.isEditing) return;
      if (!newCategory) return;

      try {
        const res = await api.get(`/brands?category=${newCategory}`);

        const brandsFromDB = res.data.map((b) => b.name);

        // กัน brand หาย
        this.brands = Array.from(new Set([...brandsFromDB, "Other"])).sort();

        // ถ้า brand เดิมไม่อยู่ในหมวดใหม่ → reset
        if (!this.brands.includes(this.editFormData.productBrand)) {
          this.editFormData.productBrand = "Other";
        }
      } catch (err) {
        console.error("Error loading brands for edit:", err);
        this.brands = ["Other"];
        this.editFormData.productBrand = "Other";
      }
    },
  },
};
</script>

<template>
  <div class="product-page">
    <div class="page-content">
      <div class="cart-floating-btn" @click="showCartModal = true">
        <div class="cart-icon">
          <span v-if="orderStatus === 'pending'">⏳</span>
          <span v-else>🛒</span>

          <span
            v-if="cartCount > 0 && orderStatus !== 'pending'"
            class="cart-badge"
          >
            {{ cartCount }}
          </span>
        </div>

        <div class="cart-label">
          <span v-if="orderStatus === 'pending'">รอการยืนยัน</span>
          <span v-else>ตะกร้า: {{ formatPrice(cartTotal) }}</span>
        </div>
      </div>
      <section v-if="!isCategorySelected" class="category-section">
        <h3 class="section-title">
          <span v-if="isLoading" class="loading-text">(กำลังโหลด...)</span>
        </h3>

        <div class="settings-gear" @click="toggleCategoryMode">
          <i class="fa-solid fa-gear"></i>
        </div>

        <div v-if="categories.length > 0" class="category-grid">
          <button
            v-for="category in categories"
            :key="category.name"
            class="category-card"
            @click="selectCategory(category)"
            style="position: relative"
          >
            <!-- ปุ่ม edit delete -->
            <div
              v-if="showCategoryActions && category.name !== 'Other'"
              class="category-actions"
              @click.stop
            >
              <button
                class="cat-action edit"
                @click="editCategory(category, $event)"
              >
                <i class="fas fa-pen"></i>
              </button>

              <button
                class="cat-action delete"
                @click="deleteCategory(category, $event)"
              >
                <i class="fas fa-trash"></i>
              </button>
            </div>

            <!-- ICON -->
            <div class="category-icon">
  <i :class="category.icon"></i>
</div>

            <!-- NAME -->
            <span class="category-name">{{ category.name }}</span>
          </button>

          <!-- ADD CATEGORY -->
          <button class="category-card add-btn-dashed" @click="addNewCategory">
            <div class="category-icon add-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </div>
            <span class="category-name">เพิ่มหมวดหมู่</span>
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
            รายการสินค้า {{ selectedCategory.name }}
            <span v-if="isLoading" class="loading-text">(กำลังโหลด...)</span>
          </h3>
          <div class="sort-options">
            <label for="sort-by">จัดเรียงโดย </label>
            <select id="sort-by" v-model="sortCriteria">
              <option value="price_asc">ราคา น้อยไปมาก</option>
              <option value="price_desc">ราคา มากไปน้อย</option>
              <option value="name_asc">ชื่อสินค้า A-Z</option>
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
              <div
                v-for="brand in brands"
                :key="brand"
                class="brand-filter-item"
              >
                <label class="filter-checkbox-label">
                  {{ brand }}
                  <input
                    type="checkbox"
                    :value="brand"
                    :checked="filterOptions.selectedBrands.includes(brand)"
                    @change="toggleBrandFilter(brand)"
                  />
                  <span class="checkmark"></span>
                </label>
                <button
                  v-if="brand !== 'Other'"
                  @click="deleteBrand(brand)"
                  class="btn-delete-small"
                >
                  🗑️
                </button>
              </div>
            </div>
            <button @click="addNewBrand" class="add-brand-button">
              ➕ เพิ่มยี่ห้อใหม่
            </button>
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
              <div
                class="product-image-placeholder"
                :class="{ 'out-of-stock-wrapper': product.quantity <= 0 }"
              >
                <img
                  v-if="product.images && product.images.length > 0"
                  :src="normalizeImageUrl(product.images[0].url)"
                  :alt="product.productName"
                  :class="{ 'grayscale-img': product.quantity <= 0 }"
                  style="width: 100%; height: 100%; object-fit: contain"
                />
                <span v-else>[รูปภาพ: {{ product.productName }}]</span>
                <div v-if="product.quantity <= 0" class="out-of-stock-label">
                  หมด
                </div>
              </div>

              <div class="product-info">
                <div class="product-specs">
                  <span>ยี่ห้อ: {{ product.productBrand || "No Brand" }}</span
                  ><br />
                  <span>SKU: {{ product.sku || "N/A" }}</span>
                </div>

                <h4 class="product-name">{{ product.productName }}</h4>

                <div
                  class="product-stock"
                  :class="{ 'low-stock': product.quantity <= 5 }"
                >
                  คงเหลือ: {{ product.quantity ?? 0 }} ชิ้น
                </div>

                <div class="product-price">
                  {{ formatPrice(product.price) }}
                </div>

                <div class="product-card-actions">
                  <button
                    class="btn-add-cart-main"
                    @click.stop="addToCart(product)"
                    :disabled="product.quantity <= 0"
                  >
                    <span v-if="product.quantity > 0">ใส่ตะกร้า</span>
                    <span v-else>สินค้าหมด</span>
                  </button>
                </div>
              </div>
            </article>
          </main>
        </div>
      </section>
      <section v-else-if="isEditing" class="edit-product-section">
        <div class="detail-container">
          <div class="detail-header-actions">
            <h3 class="section-title" style="color: #ffffff; margin: 0">
              แก้ไขข้อมูลสินค้า
            </h3>
          </div>

          <form @submit.prevent="updateProduct" class="edit-form">
            <div class="form-group">
              <label>ชื่อสินค้า</label>
              <input
                v-model="editFormData.productName"
                type="text"
                required
                class="form-control"
              />
            </div>
            <!-- 🖼️ รูปสินค้า -->
            <div class="form-group">
              <label>รูปสินค้า</label>

              <div class="edit-image-grid">
                <!-- รูปเดิม + รูปใหม่ -->
                <div
                  v-for="(img, index) in editImages"
                  :key="index"
                  class="edit-image-item"
                >
                  <img :src="img.preview" />
                  <button
                    type="button"
                    class="remove-image-btn"
                    @click="removeEditImage(index)"
                  >
                    ✕
                  </button>
                </div>

                <!-- ปุ่มเพิ่มรูป -->
                <label class="add-image-box">
                  ➕ เพิ่มรูป
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    @change="handleEditImageUpload"
                  />
                </label>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>ราคา</label>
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
                    style="flex: 1;"
                  />
                </div>
              </div>
              <div class="form-group">
                <label>ยี่ห้อ</label>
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
                <label>หมวดหมู่</label>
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
            </div>

            <div class="form-group">
              <label>รายละเอียดสินค้า</label>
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
                {{ isLoading ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง" }}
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
                แก้ไขสินค้า
              </button>
              <button
                @click="confirmDelete(selectedProduct)"
                class="delete-button"
                :disabled="isLoading"
              >
                ลบสินค้า
              </button>
            </div>
          </div>
          <div class="main-content">
            <div class="product-image-gallery">
              <div
                class="main-image"
                :class="{
                  'out-of-stock-wrapper': selectedProduct.quantity <= 0,
                }"
              >
                <img
                  v-if="
                    selectedProduct.images && selectedProduct.images.length > 0
                  "
                  :src="normalizeImageUrl(selectedProduct.images[0].url)"
                  :alt="selectedProduct.productName"
                  :class="{ 'grayscale-img': selectedProduct.quantity <= 0 }"
                />
                <span v-else class="image-placeholder-text">ไม่มีรูปภาพ</span>

                <div
                  v-if="selectedProduct.quantity <= 0"
                  class="out-of-stock-label large"
                >
                  หมด
                </div>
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
              <button
                class="add-to-cart-under-image"
                @click="addToCart(selectedProduct)"
                :disabled="selectedProduct.quantity <= 0"
              >
                {{
                  selectedProduct.quantity > 0 ? "เพิ่มลงตะกร้า" : "สินค้าหมด"
                }}
              </button>
            </div>
            <div class="product-info-detail">
              <div class="info-card">
                <!-- ชื่อ -->
                <h1 class="product-name-detail">
                  {{ selectedProduct.productName }}
                </h1>

                <!-- ราคา -->
                <div class="price-stock-row">
                  <div class="price-detail">
                    {{ formatPrice(selectedProduct.price) }}
                  </div>

                  <span
                    class="stock-badge"
                    :class="{
                      low: selectedProduct.quantity <= 5,
                      out: selectedProduct.quantity <= 0,
                    }"
                  >
                    {{
                      selectedProduct.quantity > 0
                        ? `คงเหลือ ${selectedProduct.quantity} ชิ้น`
                        : "สินค้าหมด"
                    }}
                  </span>
                </div>

                <!-- รายละเอียด -->
                <h4 class="detail-heading">รายละเอียดสินค้า</h4>
                <p class="description-text">
                  {{
                    selectedProduct.description ||
                    "ไม่มีคำอธิบายสำหรับสินค้านี้"
                  }}
                </p>

                <!-- ข้อมูลจำเพาะ -->
                <h4 class="detail-heading">ข้อมูลจำเพาะ</h4>
                <ul class="specs-list">
                  <li>
                    <strong>ยี่ห้อ:</strong>
                    {{ selectedProduct.productBrand || "N/A" }}
                  </li>
                  <li>
                    <strong>หมวดหมู่:</strong> {{ selectedProduct.category }}
                  </li>
                  <li>
                    <strong>SKU:</strong> {{ selectedProduct.sku || "N/A" }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <p v-else class="no-results">ไม่พบรายละเอียดสินค้า</p>
      </section>
    </div>
    <div class="confirm-overlay" v-if="showCartModal">
      <div
        class="confirm-overlay"
        v-if="showCartModal"
        @click.self="showCartModal = false"
      >
        <div class="cart-modal">
          <div class="cart-header">
            <h3>
              <span v-if="!orderStatus">🛒 รายการเบิกสินค้า</span>
              <span v-else>📊 สถานะเบิกสินค้า</span>
            </h3>
            <button @click="showCartModal = false" class="close-x">×</button>
          </div>

          <div v-if="orderStatus" class="order-status-display">
            <div v-if="orderStatus === 'pending'" class="status-box pending">
              <div class="loader"></div>
              <p>⏳ ส่งคำขอสำเร็จ! กำลังรอยืนยันจากเจ้าของร้าน...</p>
            </div>

            <div
              v-if="orderStatus === 'confirmed'"
              class="status-box confirmed"
            >
              <p class="status-icon">✅</p>
              <p>เจ้าของร้านยืนยันคำขอเบิกอะไหล่แล้ว!</p>
              <button
                @click="
                  showCartModal = false;
                  orderStatus = null;
                "
                class="btn-close-modal"
              >
                ปิดหน้าต่าง
              </button>
            </div>

            <div
              v-if="orderStatus === 'cancelled'"
              class="status-box cancelled"
            >
              <p class="status-icon">❌</p>
              <p>คำขอเบิกอะไหล่ของคุณถูกยกเลิก</p>
              <button @click="orderStatus = null" class="btn-close-modal">
                กลับไปแก้ไขตะกร้า
              </button>
            </div>
          </div>

          <div v-else-if="cart.length === 0" class="empty-cart-state">
            <div class="empty-icon">🛒</div>
            <p>ยังไม่มีสินค้าในตะกร้าของคุณ</p>
            <button @click="showCartModal = false" class="btn-continue">
              เลือกซื้อสินค้า
            </button>
          </div>

          <div v-else class="cart-body-wrapper">
            <div class="cart-items-scroll">
              <div
                v-for="(item, index) in cart"
                :key="item._id"
                class="cart-item-card"
              >
                <div class="item-info">
                  <span class="item-name">{{ item.productName }}</span>
                  <div class="item-meta qty-control">
                    <button
                      @click="decreaseCartQty(index)"
                      :disabled="item.quantity <= 1"
                    >
                      −
                    </button>

                    <span>{{ item.quantity }}</span>

                    <button
                      @click="increaseCartQty(index)"
                      :disabled="item.quantity >= item.stock"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div class="item-right">
                  <span class="item-subtotal">{{
                    formatPrice(item.price * item.quantity)
                  }}</span>
                  <button
                    @click="removeFromCart(index)"
                    class="btn-remove-item"
                    title="ลบรายการนี้"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>

            <div class="cart-footer">
              <div class="total-section">
                <span>ยอดรวมทั้งหมด</span>
                <span class="total-amount">{{ formatPrice(cartTotal) }}</span>
              </div>
              <button
                @click="submitOrder"
                class="btn-submit-order"
                :disabled="isSubmitting || orderStatus === 'pending'"
              >
                <span v-if="!isSubmitting">ส่งคำขอเบิกอะไหล่</span>
                <span v-else class="small-loader"></span>
              </button>
            </div>
          </div>
        </div>
      </div>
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
<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

.product-page {
  background: var(--bg-main);
  padding: 0 20px 20px 20px;
  cursor: pointer;
  color: var(--text-primary);
  border-radius: 16px;
}

.section-title {
  font-size: 1.5em;
  margin-bottom: 24px;
  color: var(--text-primary);
}

/* *** Category Grid Styles (คงเดิม) *** */
.category-section {
  padding: 20px;
  border-radius: 8px;
}

.category-card {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 28px 16px;
  border: 1px solid var(--border);
  transition: 0.3s ease;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 12px; /* ⭐ เพิ่มบรรทัดนี้ */
}

.category-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-soft);
  border-color: rgba(59, 130, 246, 0.3);
}

.category-name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  order: 2; /* ชื่ออยู่ล่าง */
}

.category-icon {
  width: 32px;
  height: 32px;
  margin-bottom: 8px;
  color: var(--primary);
  order: 1;
  font-size: 28px;
}

.category-card:hover .category-icon {
  color: var(--primary-hover);
}

.category-name {
  font-weight: 600;
  font-size: 0.95em;
  color: var(--text-primary);
}

/* *** Product Listing Styles (คงเดิม) *** */

.listing-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}

.back-button {
  background: none;
  border: none;
  color: var(--primary);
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
  background: var(--bg-card);
  padding: 24px;
  border-radius: 8px;
  border: 1px solid var(--border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.filter-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.filter-title {
  font-weight: bold;
  color: var(--primary);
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
  color: var(--text-primary);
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
  background: var(--bg-card);
  color: var(--text-primary);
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
  color: var(--text-primary);
  font-weight: 500; /* เพิ่มความชัดเจนของตัวอักษร */
}

/* หากต้องการให้ข้อความข้างๆ Checkbox เด่นขึ้น */
.checkmark-text {
  color: #000000;
}

/* เพิ่มเติม: ปรับแต่งให้ปุ่มลบยี่ห้อ (ถังขยะ) ดูสะอาดตาขึ้น */
.btn-delete-small {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px; /* ขยายขนาดเล็กน้อยให้กดง่าย */
  opacity: 0.4;
  transition: 0.2s;
  padding: 0 5px;
}

.btn-delete-small:hover {
  opacity: 1;
  color: var(--danger); /* เปลี่ยนเป็นสีแดงเมื่อชี้ */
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
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 3px;
}
.checkmark-text {
  color: #0056b3;
}
.filter-checkbox-label input:checked ~ .checkmark {
  background-color: var(--primary);
  border-color: var(--primary);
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

.filter-apply-button {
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
  background-color: var(--primary);
  color: white;
}
.filter-apply-button:hover {
  background-color: #0056b3;
}

/* --- Product Grid (คงเดิม) --- */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
}

.product-image-placeholder {
  position: relative;
  height: 200px;
  overflow: hidden;
  background: var(--bg-elevated);
}

.product-image-placeholder img {
  transition: var(--transition);
}

.product-card:hover img {
  transform: scale(1.05);
}

.product-image-placeholder::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 50%, rgba(0, 0, 0, 0.6));
}

.product-specs {
  font-size: 0.75rem;
  color: var(--text-muted);
  line-height: 1.4;
}

.no-results {
  grid-column: 1 / -1;
  text-align: center;
  padding: 50px;
  color: #6c757d;
  font-style: italic;
}
.product-detail-section {
  background: var(--bg-main);
  border-radius: 8px;
}
.detail-container {
  padding: 30px;
  border-radius: 8px;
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
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-elevated);
}
.main-image img {
  width: 100%;
  height: 100%;
  object-fit: contain; /* เปลี่ยนเป็น contain เพื่อให้เห็นรูปภาพเต็ม */
}
.image-placeholder-text {
  color: var(--text-secondary);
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
  border: 1px solid var(--border);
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
  font-size: 2.2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 10px;
}

.price-stock-row {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.price-detail {
  font-size: 2.4rem;
  font-weight: 800;
  color: var(--primary);
}
.stock-badge {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  background: rgba(34, 197, 94, 0.15);
  color: var(--success);
  border: 1px solid rgba(34, 197, 94, 0.4);
}

.stock-badge.low {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.4);
}

.stock-badge.out {
  background: rgba(239, 68, 68, 0.15);
  color: var(--danger);
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.detail-heading {
  font-size: 1.2em;
  color: var(--primary);
  margin-top: 25px;
  margin-bottom: 8px;
  border-bottom: 2px solid var(--primary);
  padding-bottom: 5px;
  font-weight: 600;
}

.description-text {
  background: rgba(255, 255, 255, 0.03);
  color: var(--text-secondary);
  padding: 18px;
  border-radius: 12px;
  line-height: 1.8;
  font-size: 1rem;
  white-space: pre-line;
}

.specs-list {
  list-style: none;
  padding: 0;
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 10px;
}

.specs-list li {
  background: rgba(255, 255, 255, 0.04);
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 0.95rem;
  color: var(--text-secondary);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.options-container {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
  padding: 15px 0;
  border-top: 1px solid var(--border);
}
.option-group label {
  display: block;
  font-size: 0.9em;
  color: var(--text-muted);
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
  background-color: var(--primary); /* สีน้ำเงิน */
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
  background-color: var(--danger);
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
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
}

.confirm-message {
  color: var(--text-primary);
  background: var(--bg-card);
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
  color: var(--danger); /* สีแดงสำหรับเตือน */
  margin-bottom: 15px;
}

.warning-text {
  color: var(--danger);
  font-weight: bold;
  margin: 10px 0 20px 0;
}

.modal {
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-soft);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

.modal-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
}

.btn {
  padding: 12px 18px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
}

.btn-primary {
  background: var(--primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}

.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

.btn-danger {
  background: var(--danger);
  color: white;
}

.btn-cancel {
  background-color: #6c757d; /* สีเทา */
  color: white;
}

.btn-confirm-delete {
  background-color: var(--danger); /* สีแดง */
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
  color: var(--text-primary);
  font-size: 0.95em;
}

.form-control {
  background: linear-gradient(
    145deg,
    rgba(15, 23, 42, 0.9),
    rgba(30, 41, 59, 0.9)
  );
  border: 1px solid rgba(148, 163, 184, 0.15);
  border-radius: 14px;
  padding: 12px 16px;
  color: #ffffff;
  caret-color: #ffffff;
  transition: all 0.25s ease;
}

.form-control option {
  background: #111827;
  color: #e5e7eb;
}

.form-control:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
  color: #ffffff;
}

.form-control::selection {
  background: rgba(99, 102, 241, 0.35);
  color: #ffffff;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* ปรับแต่งปุ่มในหน้าแก้ไข */
.edit-product-section .btn-confirm-delete {
  background-color: var(--success); /* สีเขียวสำหรับปุ่มบันทึก */
}

.edit-product-section .btn-confirm-delete:hover {
  background-color: #218838;
}

.edit-product-section .btn-confirm-delete:disabled {
  background-color: #94d3a2;
}

.add-btn-dashed {
  background: linear-gradient(
      145deg,
      rgba(255, 255, 255, 0.02),
      rgba(255, 255, 255, 0.01)
    ),
    var(--bg-card);

  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-lg);
  padding: 28px 16px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  cursor: pointer;
  transition: var(--transition);
  position: relative;
  overflow: hidden;
}

.add-btn-dashed:hover {
  transform: translateY(-6px);
  border-color: var(--primary);
  box-shadow: 0 10px 35px rgba(59, 130, 246, 0.25);
}

.add-icon {
  width: 42px;
  height: 42px;
  margin-bottom: 12px;
  color: var(--primary);
  transition: var(--transition);
}

.add-btn-dashed:hover .add-icon {
  transform: rotate(90deg) scale(1.1);
}

.add-btn-dashed .category-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-secondary);
  transition: var(--transition);
}

.add-btn-dashed:hover .category-name {
  color: var(--text-primary);
}
/* ปรับ category-grid ให้แสดงผลสวยงาม */
.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
  padding: 20px;
}
.add-brand-button {
  width: 100%;
  padding: 10px;
  margin-bottom: 8px; /* เว้นระยะห่างจากปุ่มล้างตัวกรอง */
  background: var(--bg-card);
  border: 1px dashed var(--border-strong);
  color: var(--text-secondary);
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.add-brand-button:hover {
  background-color: #e9ecef;
  border-color: #333;
  color: #000;
}

/* ปรับปรุงปุ่มล้างตัวกรองเดิมเล็กน้อย */
.filter-reset-button {
  width: 100%;
  padding: 10px;
  background: var(--bg-elevated);
  color: var(--text-secondary);
  border: 1px solid var(--border);
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
}

.filter-reset-button:hover {
  background-color: #ddd;
}

/* ปุ่มลบหมวดหมู่บน Card */
.delete-cat-badge {
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(220, 53, 69, 0.8);
  color: white;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  cursor: pointer;
  transition: 0.2s;
}
.delete-cat-badge:hover {
  background: var(--danger);
  transform: scale(1.2);
}

/* ปุ่มลบยี่ห้อใน List */
.brand-filter-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.btn-delete-small:hover {
  opacity: 1;
  transform: scale(1.1);
}

.cart-badge {
  background: var(--danger);
  color: white;
  border-radius: 50%;
  padding: 2px 6px;
  font-size: 12px;
  position: absolute;
  top: -5px;
  right: -5px;
}

/* หน้าต่างตะกร้า */
.cart-modal {
  background: var(--bg-card);
  width: 95%;
  max-width: 500px;
  border: 1px solid var(--border);
  border-radius: 24px;
  overflow: hidden;
  box-shadow: var(--shadow-soft);
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  animation: slideUp 0.3s ease-out;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
}
.item-qty button {
  width: 30px;
  height: 30px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  color: var(--text-primary);
  cursor: pointer;
}
.confirm-order-btn {
  width: 100%;
  background: var(--success);
  color: white;
  padding: 15px;
  border: none;
  border-radius: 8px;
  margin-top: 15px;
  font-weight: bold;
  cursor: pointer;
}
.add-to-cart-btn {
  background: #ffc107;
  border: none;
  padding: 12px 20px;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  width: 100%;
}

.status-box {
  padding: 40px 20px;
  text-align: center;
  border-radius: 15px;
  margin: 20px;
}

.status-box.pending {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.status-box.confirmed {
  background: rgba(34, 197, 94, 0.1);
  color: var(--success);
}

.status-box.cancelled {
  background: rgba(239, 68, 68, 0.1);
  color: var(--danger);
}

.status-icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

/* --- Loader สวยๆ --- */
.loader {
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top: 4px solid var(--primary);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* ตกแต่งปุ่ม 'เลือกซื้อสินค้า' เมื่อตะกร้าว่าง */
.btn-continue {
  background-color: #3498db; /* สีฟ้า */
  color: white;
  border: none;
  padding: 12px 25px;
  border-radius: 30px; /* ทรงมนสวยงาม */
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 15px;
  box-shadow: 0 4px 6px rgba(52, 152, 219, 0.2);
}

.btn-continue:hover {
  background-color: #2980b9; /* สีฟ้าเข้มขึ้นเวลาเอาเมาส์วาง */
  transform: translateY(-2px); /* ลอยขึ้นเล็กน้อย */
  box-shadow: 0 6px 12px rgba(52, 152, 219, 0.3);
}

.btn-continue:active {
  transform: translateY(0);
}

/* ตกแต่งไอคอนและข้อความในหน้าว่าง */
.empty-cart-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 5rem; /* ขนาดไอคอนรถเข็น */
  margin-bottom: 20px;
  filter: grayscale(1); /* ทำให้เป็นสีเทาดูนวลตา */
  opacity: 0.2;
}

.empty-cart-state p {
  color: var(--text-secondary);
  font-size: 1.1rem;
  margin-bottom: 10px;
}

.cart-header {
  padding: 20px 25px;
  background: var(--bg-elevated);
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-header h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 10px;
}

.close-x {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border);
  font-size: 24px;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-x:hover {
  background: #ff4757;
  color: white;
}

.cart-items-scroll {
  padding: 20px;
  overflow-y: auto;
  flex-grow: 1;
}

.cart-item-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-radius: 12px;
  margin-bottom: 10px;
  transition: transform 0.2s;
}

.cart-item-card:hover {
  transform: translateX(5px);
  border-color: #3498db;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-name {
  font-weight: 600;
  color: var(--text-secondary);
}

.item-meta {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.item-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.item-subtotal {
  font-weight: bold;
  color: #27ae60;
}

.btn-remove-item {
  background: #fff0f0;
  border: none;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  filter: grayscale(1);
  transition: all 0.2s;
}

.btn-remove-item:hover {
  background: #ff4757;
  filter: grayscale(0);
}

.cart-footer {
  padding: 20px 25px;
  background: var(--bg-elevated);
  border-top: 2px dashed var(--border-strong);
}

.total-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 1.1rem;
}

.total-amount {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-muted);
}

.btn-submit-order {
  width: 100%;
  padding: 16px;
  border-radius: 16px;
  border: none;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
}

.btn-submit-order:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.4);
}

.btn-submit-order:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.edit-cat-badge {
  position: absolute;
  top: 5px;
  right: 35px; /* เว้นระยะจากปุ่มลบเล็กน้อย */
  background: #ffc107;
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
  transition: transform 0.2s;
}

.edit-cat-badge:hover {
  transform: scale(1.2);
  background: #e0a800;
}

.grayscale-img {
  filter: grayscale(100%);
  opacity: 0.7;
}

.out-of-stock-label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: var(--danger);
  font-size: 2rem;
  font-weight: bold;
  text-transform: uppercase;
  z-index: 10;
  background: rgba(0, 0, 0, 0.7);
  padding: 5px 15px;
  border-radius: 5px;
  border: 2px solid var(--danger);
  pointer-events: none; /* เพื่อให้ยังคลิกผ่านตัวหนังสือไปที่การ์ดสินค้าได้ */
  white-space: nowrap;
}

/* ขนาดตัวหนังสือ "หมด" สำหรับหน้าละเอียดสินค้า */
.out-of-stock-label.large {
  font-size: 4rem;
  padding: 10px 30px;
  border-width: 4px;
}

/* ปรับแต่ง card หากสินค้าหมด (เลือกทำหรือไม่ทำก็ได้) */
/* 1. เปลี่ยนชื่อคลาสให้ตรงกับ HTML (ใช้ btn-add-cart-main) */
.product-card-actions {
  margin-top: auto; /* ดันปุ่มลงล่างสุดเสมอ */
  width: 100%;
  padding-top: 10px;
}

.btn-add-cart-main {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--primary), var(--primary-hover));
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  display: block;
  position: relative;
  overflow: hidden;
}

.btn-add-cart-main:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.35);
}

.btn-add-cart-main:disabled {
  background: var(--border-strong);
  color: var(--text-muted);
  cursor: not-allowed;
}

.btn-add-cart-main::after {
  content: "";
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(45deg);
  transition: 0.5s;
  pointer-events: none;
  opacity: 0;
}

.btn-add-cart-main:hover::after {
  left: 120%;
  opacity: 1;
}

.product-info {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ตกแต่งปุ่มลอยตะกร้าสินค้า */
.cart-floating-btn {
  position: fixed;
  bottom: 25px;
  right: 25px;
  background: linear-gradient(135deg, #6e8efb, #a777e3);
  color: white;
  padding: 15px 25px;
  border-radius: 60px;
  box-shadow: 0 12px 30px rgba(59, 130, 246, 0.4);
  cursor: pointer;
  transition: var(--transition);
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 10px;
}

.cart-floating-btn:hover {
  transform: translateY(-4px) scale(1.03);
  box-shadow: 0 15px 25px rgba(0, 0, 0, 0.3);
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* ปรับปรุง Card สินค้า */
.product-card {
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.02),
    rgba(255, 255, 255, 0.01)
  );
  border: 1px solid var(--border);
  border-radius: 20px;
  overflow: hidden;
  transition: var(--transition);
}

.product-card:hover {
  transform: translateY(-8px);
  border-color: rgba(59, 130, 246, 0.4);
  box-shadow: 0 15px 45px rgba(59, 130, 246, 0.2);
}

.product-card img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-bottom: 1px solid var(--border-soft);
}

.product-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text-primary);
}

.product-brand {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.product-price {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--primary);
}

/* สถานะสินค้าหมด */
.out-of-stock-wrapper {
  position: relative;
  filter: grayscale(0.8);
  opacity: 0.6;
}

.btn-close-modal {
  margin-top: 20px;
  padding: 12px 25px;
  border: none;
  border-radius: 10px;
  background-color: #2c3e50; /* สีเข้มดูเป็นทางการ */
  color: white;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  width: auto; /* ไม่ให้ปุ่มยาวเต็มจอง่ายเกินไป */
  min-width: 160px;
  display: inline-block;
}

.btn-close-modal:hover {
  background-color: #34495e;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-close-modal:active {
  transform: translateY(0);
}

/* ปรับให้สถานะที่โดนยกเลิก ปุ่มเป็นสีอื่น (เลือกได้ตามชอบ) */
.status-box.cancelled .btn-close-modal {
  background-color: #e74c3c;
}
.status-box.cancelled .btn-close-modal:hover {
  background-color: #c0392b;
}

.product-name {
  font-size: 2em;
  font-weight: 600;
  margin: 8px 0;
  color: var(--text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2; /* แสดงได้สูงสุด 2 บรรทัด ถ้าเกินจะเป็น ... */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;

  /* กำหนดความสูงคงที่เพื่อให้ Card เท่ากัน (Optional) */
  min-height: 40px;
}

/* สำหรับชื่อสินค้าในตะกร้า (Cart Item) */
.item-name {
  white-space: nowrap; /* ไม่ให้ขึ้นบรรทัดใหม่ */
  overflow: hidden; /* ซ่อนส่วนที่เกิน */
  text-overflow: ellipsis; /* แสดงเป็น ... */
  max-width: 150px; /* กำหนดความกว้างสูงสุดตามความเหมาะสม */
  display: inline-block;
}

.info-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  padding: 30px;
  border-radius: 18px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
  animation: fadeInUp 0.4s ease;
}

.add-to-cart-under-image {
  margin-top: 18px;
  width: 100%;
  padding: 16px;
  font-size: 1.2rem;
  font-weight: 700;
  border-radius: 14px;
  border: none;
  cursor: pointer;

  background: linear-gradient(135deg, #d32f2f, #b71c1c);
  color: #fff;

  box-shadow: 0 6px 20px rgba(211, 47, 47, 0.45);
  transition: all 0.25s ease;
}

.add-to-cart-under-image:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(211, 47, 47, 0.6);
}

.add-to-cart-under-image:disabled {
  background: #ccc;
  box-shadow: none;
  cursor: not-allowed;
}

.qty-control {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qty-control button {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #ccc;
  background: #f8f9fa;
  font-weight: bold;
  cursor: pointer;
}

.qty-control button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-control span {
  min-width: 24px;
  text-align: center;
  font-weight: 600;
}

.edit-image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, 120px);
  gap: 12px;
}

.edit-image-item {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border);
}

.edit-image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(220, 53, 69, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  cursor: pointer;
  font-size: 14px;
}

.add-image-box {
  width: 120px;
  height: 120px;
  border: 2px dashed var(--primary);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: var(--primary);
  cursor: pointer;
}

.product-stock {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.product-stock.low-stock {
  color: var(--danger);
  font-weight: 600;
}

.category-actions {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 8px;
}

.cat-action {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: 0.25s ease;
  font-size: 13px;
}

/* Hover Edit */
.cat-action.edit:hover {
  background: rgba(59, 130, 246, 0.15);
  color: var(--primary);
  border-color: rgba(59, 130, 246, 0.4);
  transform: translateY(-2px);
}

/* Hover Delete */
.cat-action.delete:hover {
  background: rgba(239, 68, 68, 0.15);
  color: var(--danger);
  border-color: rgba(239, 68, 68, 0.4);
  transform: translateY(-2px);
}
.settings-gear {
  position: fixed;
  top: 80px;
  right: 25px;
  width: 45px;
  height: 45px;
  background: white;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 999;
}

.settings-gear i {
  font-size: 18px;
  color: #333;
  transition: transform 0.3s ease;
}

.settings-gear:hover {
  background: #f5f5f5;
  transform: rotate(90deg);
}

.swal-icon-grid{
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:12px;
  margin-top:10px;
}

.swal-icon-item{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:14px;
  border:1px solid #e5e7eb;
  border-radius:10px;
  cursor:pointer;
  transition:all .2s ease;
  background:white;
}

.swal-icon-item:hover{
  border-color:#6366f1;
  background:#f5f7ff;
  transform:translateY(-2px);
}

.swal-icon-item svg{
  width:26px;
  height:26px;
}

.swal-icon-label{
  font-size:12px;
  margin-top:4px;
  color:#6b7280;
}

.swal-icon-item input:checked ~ *{
  color:#6366f1;
}

.swal-icon-item:has(input:checked){
  border-color:#6366f1;
  background:#eef2ff;
}
</style>