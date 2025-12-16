<template>
  <div class="login-container">
    <div class="topbar">
      <div class="text-head">
        Test PAGE
      </div>
    </div>
    <div class="content">
      <div class="login-content">
        <h1>Test PAGE</h1>
      </div>
    </div>
  </div>
</template>

<script>
export default {

}
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;          /* สูงเต็มหน้าจอ */
  background-color: #1E1E29; /* สีพื้นหลังที่คุณต้องการ */
  overflow: hidden;       /* ไม่ให้เลื่อน */
}
.topbar {
  display: flex;
  align-items: center;
  height: 10%;
  padding-left: 5%;
}
.text-head {
  color: #ffffff;
  font-size: 18px;
}
.content {
  height: 90%;
  display: flex;
  justify-content: center;
  align-items: center;
}
.login-content {
  width: 25%;
  height: 70%;
  background-color: #ffffff;
  border-radius: 5px;
}
</style>
