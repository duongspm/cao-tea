// Sửa nội dung quán tại đây. Giá tính theo nghìn đồng.
const img = (n) => `assets/img/${n}.webp`;
window.SHOP = {
  phone: "0328818203",
  zalo: "0328818203",
  email: "duongtv071199@gmail.com", // TODO
  address: "Địa chỉ quán (đang cập nhật)", // TODO
  hours: "Giờ mở cửa (đang cập nhật)", // TODO
  mapQuery: "Thành phố Hồ Chí Minh", // TODO: địa chỉ thật
};
window.SLIDES = [
  // item = đúng tên món trong MENU
  {
    item: "Bạc Xỉu",
    title: ["Bạc Xỉu", "& Sữa Tươi"],
    desc: "Nhiều sữa, thơm vị cà phê, uống mát và êm.",
    image: img("latte"),
    bit: img("coffee-bean"),
    bg: "#6b442a",
    accent: "#f4d5b0",
  },
  {
    item: "Trà Sữa Choco",
    title: ["Trà Sữa", "& Choco Đậm"],
    desc: "Sô cô la đậm, sữa béo và đá lạnh.",
    image: img("chocolate"),
    bit: img("coffee-bean"),
    bg: "#3f2018",
    accent: "#e9bf9f",
  },
  {
    item: "Matcha Latte",
    title: ["Matcha Latte", "& Trà Xanh"],
    desc: "Matcha xanh đậm vị trên nền sữa tươi.",
    image: img("matcha"),
    bit: img("leaf"),
    bg: "#3d5a2c",
    accent: "#dcebb0",
  },
  {
    item: "Trà Tắc Xí Muội",
    title: ["Trà Tắc", "& Xí Muội"],
    desc: "Chua ngọt, mặn nhẹ vị xí muội, giải khát.",
    image: img("lemon-tea"),
    bit: img("lemon"),
    bg: "#9a4f14",
    accent: "#ffe09a",
  },
];
window.CATS = {
  coffee: ["Cà phê", "latte"],
  tea: ["Trà", "lemon-tea"],
  milk: ["Trà sữa", "chocolate"],
  latte: ["Latte", "matcha"],
};
const list = (s) =>
  s.split(";").map((x) => {
    const [n, p] = x.split(":");
    return { name: n, price: +p };
  });
window.MENU = {
  coffee: list(
    "Cà Phê Đen:15;Cà Phê Sữa:18;Bạc Xỉu:20;Cà Phê Muối:20;Cà Phê Sữa Tươi Sương Sáo:25",
  ),
  tea: list(
    "Trà Đào:25;Trà Đào Hoa Nhài:25;Trà Đào Xoài:25;Trà Đào Hạt Chia:28;Trà Đào Cam Sả:28;Trà Vải Hoa Hồng:25;Trà Xoài Chanh Leo:25;Trà Mãng Cầu:25;Trà Ổi Hồng:25;Trà Ổi Hồng Thanh Long Đỏ:25;Trà Ổi Hồng Dâu Tây:25;Trà Bưởi Hồng:25;Trà Tắc Xí Muội:18",
  ),
  milk: list(
    "Trà Sữa Truyền Thống:20;Trà Sữa Olong Lài:20;Trà Sữa Matcha:25;Trà Sữa Choco:25",
  ),
  latte: list(
    "Matcha Latte:30;Matcha Latte Dâu:30;Matcha Latte Xoài:30;Choco Latte:30;Choco Mint:30",
  ),
};
window.TOPPINGS = list(
  "Trân Châu Đen:5;Trân Châu Hoàng Kim:5;Trân Châu Trắng:5;Trân Châu Olong:7;Sương Sáo:5;Hạt Chia:5;Thạch Nổ:7;Thạch Dừa:5;Thạch Núng Nính:5;Kem Muối:7",
);
window.OPTIONS = {
  size: [
    ["M", 0],
    ["L", 5],
  ], // TODO: số thứ hai là tiền cộng thêm, ví dụ ["L",5]
  sugar: ["100%", "70%", "50%", "30%", "0%"],
  ice: ["Đá bình thường", "Ít đá", "Không đá"],
};

window.SHOP.facebook = "https://facebook.com/"; // TODO: link trang Facebook của quán
window.DRINKS = SLIDES.map((s, i) => ({
  id: ["latte", "chocolate", "matcha", "tea"][i],
  item: s.item,
  titleTop: s.title[0],
  titleBottom: s.title[1],
  desc: s.desc,
  marquee: s.item,
  image: s.image,
  particle: ["bean", "bean", "leaf", "lemon"][i],
  accent: ["#c9a46a", "#c79a7a", "#b7c98a", "#e0b458"][i],
}));
window.PARTICLE_SRC = {
  bean: img("coffee-bean"),
  leaf: img("leaf"),
  lemon: img("lemon"),
};

/* ===== Giờ mở cửa, món tạm hết, giao hàng ===== */
window.OPEN_HOURS = { open: "07:00", close: "22:00", offDays: [] };  // TODO: giờ thật; offDays: 0 = Chủ nhật ... 6 = Thứ 7
window.SHOP.hours = `${OPEN_HOURS.open} – ${OPEN_HOURS.close}`;
window.SOLD_OUT = [""];  // ví dụ: ["Trà Mãng Cầu", "Choco Mint"]
window.DELIVERY = [    // TODO: fee tính theo nghìn đồng; để null = quán báo phí sau
  { name: "Gần quán (dưới 2 km)", fee: null },
  { name: "Từ 2 đến 5 km", fee: null }
];
window.PREP_MINUTES = 20;  // thời gian pha chế tối thiểu
