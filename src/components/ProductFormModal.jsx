import React, { useState, useEffect } from 'react';
import { showToast } from '../utils/toast';

export default function ProductFormModal({
  isOpen,
  onClose,
  onSubmit,
  editingProduct = null
}) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'PHỤ TÙNG',
    brand: 'Honda',
    price: '',
    origin: 'Nhật Bản',
    warranty: '12 tháng chính hãng',
    stock: 10,
    img: '',
    description: ''
  });
  const [specRows, setSpecRows] = useState([{ key: '', value: '' }]);

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name || '',
        sku: editingProduct.sku || '',
        category: editingProduct.category || 'PHỤ TÙNG',
        brand: editingProduct.brand || 'Honda',
        price: editingProduct.price || '',
        origin: editingProduct.origin || 'Nhật Bản',
        warranty: editingProduct.warranty || '12 tháng chính hãng',
        stock: editingProduct.stock !== undefined ? editingProduct.stock : 10,
        img: editingProduct.img || '',
        description: editingProduct.description || ''
      });
      const entries = Object.entries(editingProduct.specs || {});
      setSpecRows(entries.length > 0 ? entries.map(([key, value]) => ({ key, value: String(value ?? '') })) : [{ key: '', value: '' }]);
    } else {
      setFormData({
        name: '',
        sku: 'SKU-' + Math.floor(1000 + Math.random() * 9000),
        category: 'PHỤ TÙNG',
        brand: 'Honda',
        price: '',
        origin: 'Nhật Bản',
        warranty: '12 tháng chính hãng',
        stock: 10,
        img: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80',
        description: ''
      });
      setSpecRows([{ key: '', value: '' }]);
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      showToast('Vui lòng điền tên sản phẩm và giá bán!', 'warning');
      return;
    }

    // Format giá bán nếu người dùng nhập số thuần
    let formattedPrice = formData.price;
    if (!formattedPrice.includes('đ')) {
      const num = parseInt(String(formattedPrice).replace(/[^\d]/g, ''), 10) || 0;
      formattedPrice = `${num.toLocaleString('vi-VN')} đ`;
    }

    const specsObj = {};
    specRows.forEach((row) => {
      const k = String(row.key || '').trim();
      const v = String(row.value || '').trim();
      if (k && v) {
        specsObj[k] = v;
      }
    });

    const payload = {
      ...formData,
      price: formattedPrice,
      stock: Number(formData.stock) || 0,
      specs: specsObj,
      id: editingProduct?.id || Math.floor(1000 + Math.random() * 9000),
      compatibleModels: editingProduct?.compatibleModels || []
    };

    onSubmit(payload);
    onClose();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, img: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 text-white rounded-2xl max-w-2xl w-full border border-slate-700 shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Header Modal */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-850">
          <div className="flex items-center gap-2">
            <span className="text-xl">{editingProduct ? '✏️' : '➕'}</span>
            <h3 className="font-black text-lg uppercase tracking-wide text-white">
              {editingProduct ? 'CHỈNH SỬA SẢN PHẨM' : 'THÊM SẢN PHẨM MỚI'}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold text-sm"
          >
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Tên Sản phẩm */}
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-300 mb-1">Tên sản phẩm *</label>
              <input 
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="VD: Lọc dầu nhớt K&N KN-204 Môtô"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500 font-semibold"
              />
            </div>

            {/* Mã SKU */}
            <div>
              <label className="block font-bold text-slate-300 mb-1">Mã OEM / SKU *</label>
              <input 
                type="text"
                name="sku"
                required
                value={formData.sku}
                onChange={handleChange}
                placeholder="VD: KN-204"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500 font-mono"
              />
            </div>

            {/* Danh mục */}
            <div>
              <label className="block font-bold text-slate-300 mb-1">Danh mục sản phẩm *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500 font-bold"
              >
                <option value="XE MÁY">XE MÁY & MÔTÔ</option>
                <option value="PHỤ TÙNG">PHỤ TÙNG XE</option>
                <option value="PHỤ KIỆN">PHỤ KIỆN BẢO HỘ</option>
              </select>
            </div>

            {/* Thương hiệu */}
            <div>
              <label className="block font-bold text-slate-300 mb-1">Thương hiệu / Hãng sản xuất</label>
              <input 
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="VD: Honda, Yamaha, Brembo, K&N..."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Giá bán */}
            <div>
              <label className="block font-bold text-slate-300 mb-1">Giá bán niêm yết *</label>
              <input 
                type="text"
                name="price"
                required
                value={formData.price}
                onChange={handleChange}
                placeholder="VD: 380,000 đ hoặc 380000"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-amber-400 font-black focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Xuất xứ */}
            <div>
              <label className="block font-bold text-slate-300 mb-1">Xuất xứ</label>
              <input 
                type="text"
                name="origin"
                value={formData.origin}
                onChange={handleChange}
                placeholder="VD: Nhật Bản, Ý, Mỹ..."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Số lượng Tồn kho */}
            <div>
              <label className="block font-bold text-slate-300 mb-1">Số lượng tồn kho (Stock) *</label>
              <input 
                type="number"
                name="stock"
                min="0"
                required
                value={formData.stock}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-emerald-400 font-black focus:outline-none focus:border-red-500"
              />
            </div>

            {/* HÌNH ẢNH SẢN PHẨM: CHO PHÉP TẢI FILE TỪ MÁY HOẶC NHẬP URL */}
            <div className="sm:col-span-2 space-y-2">
              <label className="block font-bold text-slate-300">Hình ảnh sản phẩm *</label>
              
              <div className="flex flex-wrap items-center gap-3 bg-slate-800 p-3 rounded-xl border border-slate-700">
                {/* Xem trước ảnh */}
                <div className="w-16 h-16 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow">
                  {formData.img ? (
                    <img src={formData.img} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-500 text-[10px] text-center">Chưa chọn ảnh</span>
                  )}
                </div>

                <div className="space-y-1.5 flex-1 min-w-[200px]">
                  {/* Nút chọn tệp ảnh từ máy */}
                  <label className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition shadow">
                    <span>📁</span> Chọn tệp ảnh từ máy tính
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                  </label>
                  <p className="text-[11px] text-slate-400">Chọn ảnh trực tiếp từ máy tính của bạn (JPG, PNG, WEBP...).</p>
                </div>
              </div>

              {/* Nhập URL ảnh thủ công */}
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">Hoặc dán Đường dẫn ảnh (Image URL) trực tiếp:</span>
                <input 
                  type="text"
                  name="img"
                  value={formData.img}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-red-500 font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Mô tả */}
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-300 mb-1">Mô tả sản phẩm ngắn</label>
              <textarea 
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Nhập giới thiệu chi tiết sản phẩm..."
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-red-500 leading-relaxed"
              ></textarea>
            </div>

            {/* Thông số kỹ thuật (JSONB specs) */}
            <div className="sm:col-span-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block font-bold text-slate-300">Thông số kỹ thuật (Specs)</label>
                <button
                  type="button"
                  onClick={() => setSpecRows((prev) => [...prev, { key: '', value: '' }])}
                  className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition"
                >
                  + Thêm thông số
                </button>
              </div>
              <div className="space-y-2 bg-slate-800/60 p-3 rounded-xl border border-slate-700">
                {specRows.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={row.key}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSpecRows((prev) => prev.map((r, i) => (i === idx ? { ...r, key: val } : r)));
                      }}
                      placeholder="Tên thông số (VD: Động cơ)"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-red-500"
                    />
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSpecRows((prev) => prev.map((r, i) => (i === idx ? { ...r, value: val } : r)));
                      }}
                      placeholder="Giá trị (VD: 321 cc, DOHC)"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="button"
                      onClick={() => setSpecRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : [{ key: '', value: '' }]))}
                      className="px-2.5 py-2 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white text-xs font-bold transition"
                      title="Xóa dòng này"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl font-black bg-red-600 hover:bg-red-700 text-white uppercase tracking-wider transition shadow-lg shadow-red-600/30"
            >
              {editingProduct ? 'CẬP NHẬT SẢN PHẨM' : 'LƯU SẢN PHẨM MỚI'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
