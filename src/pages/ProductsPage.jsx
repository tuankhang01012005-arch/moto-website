import React from 'react';
import ProductCard from '../components/ProductCard';

export default function ProductsPage({ 
  handleNavClick, 
  productCategory, 
  setProductCategory,
  searchQuery, 
  setSearchQuery, 
  filteredProducts, 
  addToCart, 
  onDeposit,
  selectedPriceRange,
  setSelectedPriceRange,
  onViewDetail,
  selectedGarageBrand,
  setSelectedGarageBrand,
  selectedGarageModel,
  setSelectedGarageModel,
  isGarageFitOnly,
  setIsGarageFitOnly
}) {

  const priceRanges = [
    { id: 'ALL', label: 'Tất cả mức giá' },
    { id: 'UNDER_20', label: 'Dưới 20 triệu' },
    { id: '20_TO_50', label: '20 - 50 triệu' },
    { id: '50_TO_100', label: '50 - 100 triệu' },
    { id: 'ABOVE_100', label: 'Trên 100 triệu' },
  ];




  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedPriceRange('ALL');
    setProductCategory('TẤT CẢ');
    setIsGarageFitOnly(false);
    setSelectedGarageBrand('');
    setSelectedGarageModel('');
  };

  return (
    <div className="bg-slate-100 pb-16 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-slate-200/70 border-b border-slate-200 py-3 px-4 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <span className="hover:text-blue-600 cursor-pointer font-medium" onClick={() => handleNavClick('HOME')}>Trang chủ</span>
          <span>›</span>
          <span>Cửa hàng</span>
          <span>›</span>
          <span className="font-bold text-slate-900">{productCategory || 'Tất cả sản phẩm'}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* ================= SIDEBAR BÊN TRÁI (3 CỘT) ================= */}
          <aside className="lg:col-span-3 space-y-5">
            


            {/* 2. BỘ LỌC DANH MỤC SẢN PHẨM */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="relative border-b-2 border-slate-900 pb-2 mb-3">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-wide">DANH MỤC SẢN PHẨM</h3>
                <div className="absolute bottom-[-2px] left-0 w-10 h-[2px] bg-amber-500"></div>
              </div>
              
              <div className="space-y-1 text-xs font-bold text-slate-700">
                {[
                  { id: 'TẤT CẢ', label: 'TẤT CẢ SẢN PHẨM' },
                  { id: 'XE MÁY', label: 'XE MÁY & MÔTÔ' },
                  { id: 'PHỤ TÙNG', label: 'PHỤ TÙNG XE' },
                  { id: 'PHỤ KIỆN', label: 'PHỤ KIỆN BẢO HỘ' },
                ].map((cat) => {
                  const isSelected = (productCategory === cat.id) || (cat.id === 'TẤT CẢ' && (!productCategory || productCategory === 'TẤT CẢ'));
                  return (
                    <div 
                      key={cat.id}
                      onClick={() => setProductCategory(cat.id)}
                      className={`flex justify-between items-center py-2 px-2.5 rounded-lg cursor-pointer transition ${
                        isSelected 
                          ? 'bg-red-600 text-white font-extrabold shadow-sm' 
                          : 'hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span>›</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. BỘ LỌC KHOẢNG GIÁ */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="relative border-b-2 border-slate-900 pb-2 mb-3 flex justify-between items-center">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-wide">KHOẢNG GIÁ BÁN</h3>
                <div className="absolute bottom-[-2px] left-0 w-10 h-[2px] bg-amber-500"></div>
                {selectedPriceRange !== 'ALL' && (
                  <button 
                    onClick={() => setSelectedPriceRange('ALL')}
                    className="text-[10px] text-red-600 font-bold hover:underline"
                  >
                    Bỏ lọc
                  </button>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                {priceRanges.map((range) => {
                  const isSelected = selectedPriceRange === range.id;
                  return (
                    <label 
                      key={range.id} 
                      className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition border ${
                        isSelected 
                          ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold' 
                          : 'border-transparent hover:bg-slate-50 text-slate-700 font-medium'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="priceRange" 
                        checked={isSelected}
                        onChange={() => setSelectedPriceRange(range.id)}
                        className="accent-blue-600 w-3.5 h-3.5"
                      />
                      <span>{range.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

          </aside>

          {/* ================= DANH SÁCH SẢN PHẨM BÊN PHẢI (9 CỘT) ================= */}
          <main className="lg:col-span-9 space-y-4">
            
            {/* THANH NÂNG CAO: TIÊU ĐỀ & Ô TÌM KIẾM */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <span>🛍️</span>
                    <span>{productCategory === 'TẤT CẢ' ? 'TẤT CẢ SẢN PHẨM' : (productCategory || 'SẢN PHẨM')}</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hiển thị <strong className="text-red-600 font-extrabold">{filteredProducts.length}</strong> sản phẩm phù hợp
                  </p>
                </div>

                {/* Ô TÌM KIẾM TRỰC TIẾP */}
                <div className="relative shrink-0 w-full sm:w-64">
                  <input 
                    type="text" 
                    placeholder="Tìm tên sản phẩm, mã SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-100 text-xs text-slate-800 rounded-lg pl-3 pr-8 py-2 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-2 text-xs text-slate-400 hover:text-slate-700"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* LƯỚI SẢN PHẨM */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((bike, index) => (
                  <ProductCard 
                    key={index} 
                    bike={bike} 
                    addToCart={addToCart} 
                    onDeposit={onDeposit} 
                    productCategory={productCategory}
                    onViewDetail={onViewDetail} 
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-16 bg-white rounded-2xl border border-slate-200 space-y-4 shadow-sm">
                  <span className="text-6xl block">🔍</span>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-800">
                      Không tìm thấy sản phẩm nào phù hợp với bộ lọc hiện tại!
                    </p>
                    <p className="text-xs text-slate-500">
                      Thử nới lỏng mức giá hoặc chọn lại dòng xe tương thích khác.
                    </p>
                  </div>
                  <button 
                    onClick={resetAllFilters}
                    className="text-xs bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition shadow-sm"
                  >
                    Xóa tất cả bộ lọc & Xem lại toàn bộ
                  </button>
                </div>
              )}
            </div>

          </main>

        </div>
      </div>
    </div>
  );
}