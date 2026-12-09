import cbrImg from '../assets/2026-Honda-CBR650R3-1536x864.jpg';
import brembo1Img from '../assets/brembo1.jpg';
import vespaImg from '../assets/vespa.jpg';

// mockData.js — Chỉ giữ lại dữ liệu tĩnh (menu & banners).
// Dữ liệu sản phẩm (bikeProducts) đã được chuyển hoàn toàn vào CSDL PostgreSQL.

export const menuItems = [
  { id: 'HOME', label: 'TRANG CHỦ' },
  { id: 'ABOUT', label: 'GIỚI THIỆU' },
  {
    id: 'PRODUCTS',
    label: 'XE MÁY',
    subMenu: [
      { name: 'Tất cả loại xe' },
      { name: 'Xe Honda' },
      { name: 'Xe Yamaha' },
      { name: 'Xe Vespa / Piaggio' },
      { name: 'Xe Ducati' },
      { name: 'Xe Kawasaki' }
    ]
  },
  { id: 'PARTS', label: 'PHỤ TÙNG' },
  { id: 'ACCESSORIES', label: 'PHỤ KIỆN' },
  { id: 'SERVICES', label: 'DỊCH VỤ' },
  { id: 'PROMO', label: 'KHUYẾN MÃI' },
  { id: 'NEWS', label: 'TIN TỨC' }
];

export const banners = [
  {
    title: "HONDA CBR650R 2026",
    subtitle: "BỨC PHÁ GIỚI HẠN • ĐỘNG CƠ 4 XI-LANH UY LỰC",
    tag: "XE MÔTÔ HOT",
    img: cbrImg
  },
  {
    title: "PHỤ TÙNG CHÍNH HÃNG BREMBO & AKRAPOVIC",
    subtitle: "NÂNG CẤP HIỆU NĂNG • CHUẨN ZIN 100% CHO MỌI DÒNG XE",
    tag: "PHỤ TÙNG CAO CẤP",
    img: brembo1Img
  },
  {
    title: "VESPA SPRINT 80TH ANNIVERSARY",
    subtitle: "BIỂU TƯỢNG THỜI TRANG Ý • ĐẶT CỌC GIỮ XE NGAY HÔM NAY",
    tag: "PHIÊN BẢN ĐẶC BIỆT",
    img: vespaImg
  }
];