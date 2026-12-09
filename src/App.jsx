import React, { useState, useEffect, Suspense, lazy } from 'react';
import Topbar from './components/Topbar';
import Header from './components/Header';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import CartModal from './components/CartModal';
import DepositModal from './components/DepositModal';
import CheckoutModal from './components/CheckoutModal';
import OrderHistoryModal from './components/OrderHistoryModal';
import ProfileModal from './components/ProfileModal';
import Toast from './components/Toast';
import { showToast } from './utils/toast';
import { getAuthHeaders, setAuthToken, apiUrl } from './utils/authFetch';

import HomePage from './pages/HomePage';
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const PromoPage = lazy(() => import('./pages/PromoPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));



export default function App() {
  const [currentView, setCurrentView] = useState('HOME');
  const [productCategory, setProductCategory] = useState('XE MÁY');
  const [aboutSubTab, setAboutSubTab] = useState('GENERAL');
  const [activeNav, setActiveNav] = useState('TRANG CHỦ');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('ALL');
  
  // ================= 1. STATE NGUYÊN BẢN CỦA BẠN & KHÔI PHỤC USER =================
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authRole, setAuthRole] = useState('CUSTOMER'); // 'CUSTOMER' hoặc 'ADMIN'
  const [authTab, setAuthTab] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('Khách hàng');
  const [fullName, setFullName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // STATE USER ĐĂNG NHẬP (Bảo vệ chống lỗi JSON.parse làm trắng màn hình)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (!savedUser || savedUser === 'undefined' || savedUser === 'null') return null;
      return JSON.parse(savedUser);
    } catch (e) {
      console.error("Lỗi đọc thông tin user từ localStorage:", e);
      try { localStorage.removeItem('user'); } catch (_) {}
      return null;
    }
  });

  // STATE ĐƠN HÀNG COD & LỊCH SỬ
  const [orders, setOrders] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // ================= 2. HÀM TẢI ĐƠN HÀNG TỪ POSTGRESQL BACKEND =================
  const fetchOrdersByEmail = async (email) => {
    if (!email) return;
    try {
      const res = await fetch(apiUrl(`/api/orders/my-orders?email=${encodeURIComponent(email)}`), {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error("Lỗi tải đơn hàng từ PostgreSQL:", error);
    }
  };

  const fetchAllOrdersForAdmin = async (showFeedback = false) => {
    try {
      const res = await fetch(apiUrl('/api/orders/admin/all'), {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.status === 401 || res.status === 403) {
        if (showFeedback) {
          showToast(data.message || 'Phiên đăng nhập hết hạn. Vui lòng Đăng xuất và Đăng nhập lại!', 'error');
        }
        return;
      }
      if (data.success && data.orders) {
        setOrders(data.orders);
        if (showFeedback) {
          showToast(`Đã đồng bộ ${data.orders.length} đơn hàng mới nhất từ CSDL!`, 'success');
        }
      }
    } catch (error) {
      console.error("Lỗi tải toàn bộ đơn hàng cho Admin:", error);
      if (showFeedback) {
        showToast('Không thể kết nối tới Backend (port 5000)!', 'error');
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(apiUrl(`/api/orders/${orderId}/status`), {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        showToast(data.message || 'Cập nhật trạng thái thành công!', 'success');
        setOrders((prev) =>
          prev.map((o) => ((o.order_id || o.id) === orderId ? { ...o, status: newStatus } : o))
        );
      } else {
        showToast(data.message || 'Không thể cập nhật trạng thái đơn hàng', 'error');
      }
    } catch (err) {
      setOrders((prev) =>
        prev.map((o) => ((o.order_id || o.id) === orderId ? { ...o, status: newStatus } : o))
      );
      showToast(`Đã chuyển trạng thái đơn hàng sang "${newStatus}"!`, 'success');
    }
  };

  // 🔥 TỰ ĐỘNG KHÔI PHỤC ĐĂNG NHẬP & CHẶN PHÂN QUYỀN TRANG ADMIN KHI F5
  useEffect(() => {
    if (currentUser?.email) {
      setIsLoggedIn(true);
      setUserName(currentUser.full_name || currentUser.fullName || 'Khách hàng');
      if (currentUser.role === 'ADMIN') {
        fetchAllOrdersForAdmin();
        fetchAllUsersForAdmin();
        fetchAllAppointmentsForAdmin();
      } else {
        fetchOrdersByEmail(currentUser.email);
        // Nếu tài khoản hiện tại không phải ADMIN mà đang đứng ở trang ADMIN_DASHBOARD -> Đẩy về TRANG CHỦ lập tức
        if (currentView === 'ADMIN_DASHBOARD') {
          setCurrentView('HOME');
        }
      }
    } else {
      setIsLoggedIn(false);
      setOrders([]);
      if (currentView === 'ADMIN_DASHBOARD') {
        setCurrentView('HOME');
      }
    }
  }, []);

  // 🔄 TỰ ĐỘNG CẬP NHẬT ĐƠN HÀNG, LỊCH HẸN & TÀI KHOẢN MỖI 4 GIÂY KHI ĐANG Ở TRANG ADMIN
  useEffect(() => {
    if (currentUser?.role !== 'ADMIN' || currentView !== 'ADMIN_DASHBOARD') return;

    const intervalId = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchAllOrdersForAdmin();
      fetchAllAppointmentsForAdmin();
      fetchAllUsersForAdmin();
    }, 4000);

    return () => clearInterval(intervalId);
  }, [currentUser?.role, currentView]);

  // ================= 3. LOGIC ĐĂNG NHẬP & ĐỒNG BỘ TÀI KHOẢN (KHÁCH HÀNG & ADMIN) =================
  const handleAuthSubmit = async (e, selectedRole = 'CUSTOMER') => {
    e.preventDefault();
    setAuthError('');

    if (authTab === 'register' && selectedRole === 'CUSTOMER' && password !== confirmPassword) {
      setAuthError('Mật khẩu xác nhận không trùng khớp!');
      return;
    }

    setLoading(true);

    try {
      const userEmail = (emailOrPhone.includes('@') ? emailOrPhone : `${emailOrPhone}@gmail.com`).toLowerCase().trim();

      // XỬ LÝ ĐĂNG KÝ / ĐĂNG NHẬP GỌI API BACKEND XÁC THỰC CSDL POSTGRESQL
      const endpoint = authTab === 'register' ? apiUrl('/api/auth/register') : apiUrl('/api/auth/login');

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          fullName: fullName || 'Khách hàng',
          phone: emailOrPhone.includes('@') ? '' : emailOrPhone,
          password: password,
          role: selectedRole
        })
      });

      const data = await res.json();

      if (data.success) {
        if (authTab === 'register') {
          showToast('Đăng ký tài khoản thành công! Bạn có thể Đăng Nhập ngay bây giờ.', 'success');
          setAuthTab('login');
          setAuthError('');
        } else {
          // 🟢 ĐĂNG NHẬP THÀNH CÔNG VỚI TÀI KHOẢN VÀ MẬT KHẨU ĐÚNG TRONG CSDL
          const loggedUser = { ...data.user, role: data.user.role || 'CUSTOMER' };
          setAuthToken(data.token || '');
          setCurrentUser(loggedUser);
          localStorage.setItem('user', JSON.stringify(loggedUser));
          setIsLoggedIn(true);
          setUserName(loggedUser.full_name || (loggedUser.role === 'ADMIN' ? 'Quản trị viên Admin' : 'Khách hàng'));
          setIsAuthModalOpen(false);
          setPassword('');
          setConfirmPassword('');

          if (loggedUser.role === 'ADMIN') {
            fetchAllOrdersForAdmin();
            fetchAllUsersForAdmin();
            fetchAllAppointmentsForAdmin();
            setCurrentView('ADMIN_DASHBOARD');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            fetchOrdersByEmail(loggedUser.email);
            setCurrentView('HOME');
          }
        }
      } else {
        // 🔴 SAI TÀI KHOẢN HOẶC SAI MẬT KHẨU HOẶC CHƯA ĐĂNG KÝ -> HIỂN THỊ LỖI VÀ CHẶN TUYỆT ĐỐI!
        setAuthError(data.message || data.error || 'Đăng nhập thất bại!');
      }
    } catch (err) {
      setAuthError('❌ Không thể kết nối đến máy chủ CSDL! Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  // HÀM ĐĂNG XUẤT (TỰ ĐỘNG ĐĂNG XUẤT & VĂNG VỀ TRANG CHỦ, KHÔNG HIỆN MODAL)
  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    setOrders([]);
    setAuthToken('');
    localStorage.removeItem('user');
    setCurrentView('HOME'); // Văng khỏi Admin nếu đang ở Admin
    setAuthRole('CUSTOMER');
    setAuthTab('login');
    setAuthError('');
    setEmailOrPhone('');
    setPassword('');
    setConfirmPassword('');
    setIsAuthModalOpen(false); // 🌟 KHÔNG mở Modal Đăng Nhập sau khi Thoát
  };

  // ================= 4. HỦY & XÓA VĨNH VIỄN ĐƠN HÀNG Ở BACKEND =================
  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(apiUrl(`/api/orders/${orderId}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      const data = await res.json();

      if (data.success) {
        setOrders((prev) => prev.filter((order) => (order.order_id || order.id || order.order_code) !== orderId));
        showToast('Đã hủy đơn hàng thành công!', 'success');
      } else {
        showToast('Không thể xóa đơn: ' + data.message, 'error');
      }
    } catch (error) {
      console.error('Lỗi khi hủy đơn:', error);
      showToast('Lỗi kết nối tới server khi hủy đơn!', 'error');
    }
  };

  // 🔥 HÀM DÀNH CHO ADMIN: XÓA ĐƠN ĐÃ HỦY KHỎI CSDL
  const handleDeleteOrder = async (orderId) => {
    try {
      const res = await fetch(apiUrl(`/api/orders/${orderId}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Đã xóa đơn hàng thành công!', 'success');
        fetchAllOrdersForAdmin();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      showToast('Lỗi khi kết nối xóa đơn hàng!', 'error');
    }
  };

  // 🔥 HÀM DÀNH CHO ADMIN: XÓA HÀNG LOẠT TẤT CẢ ĐƠN ĐÃ HỦY
  const handleClearCancelledOrders = async () => {
    try {
      const res = await fetch(apiUrl('/api/orders/admin/clear-cancelled'), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchAllOrdersForAdmin();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      showToast('Lỗi khi kết nối xóa các đơn đã hủy!', 'error');
    }
  };
  // 🔥 STATE QUẢN LÝ TÀI KHOẢN NGƯỜI DÙNG LẤY ĐỘNG TỪ POSTGRESQL CSDL
  const [usersList, setUsersList] = useState([]);
  const [appointmentsList, setAppointmentsList] = useState([]);

  const fetchAllAppointmentsForAdmin = async () => {
    try {
      const res = await fetch(apiUrl('/api/appointments/admin/all'), {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.appointments)) {
        setAppointmentsList(data.appointments);
      }
    } catch (err) {
      console.error('Lỗi tải lịch hẹn cho Admin:', err);
    }
  };

  const handleUpdateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      const res = await fetch(apiUrl(`/api/appointments/${appointmentId}/status`), {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Cập nhật lịch hẹn thành công!', 'success');
        setAppointmentsList((prev) =>
          prev.map((a) => (a.appointment_id === appointmentId ? { ...a, status: newStatus } : a))
        );
      } else {
        showToast(data.message || 'Không thể cập nhật lịch hẹn!', 'error');
      }
    } catch (err) {
      console.error('Lỗi cập nhật lịch hẹn:', err);
      showToast('Lỗi kết nối khi cập nhật lịch hẹn!', 'error');
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    try {
      const res = await fetch(apiUrl(`/api/appointments/${appointmentId}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Đã xóa lịch hẹn thành công!', 'success');
        setAppointmentsList((prev) => prev.filter((a) => a.appointment_id !== appointmentId));
      } else {
        showToast(data.message || 'Không thể xóa lịch hẹn!', 'error');
      }
    } catch (err) {
      console.error('Lỗi xóa lịch hẹn:', err);
      showToast('Lỗi kết nối khi xóa lịch hẹn!', 'error');
    }
  };



  const fetchAllUsersForAdmin = async () => {
    try {
      const res = await fetch(apiUrl('/api/users/admin/all'), {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success && data.users && data.users.length > 0) {
        setUsersList(data.users);
      }
    } catch (err) {
      console.error("Lỗi tải danh sách người dùng:", err);
    }
  };

  const handleCreateUser = async (newUser) => {
    if (currentUser?.role !== 'ADMIN') {
      showToast('Chỉ tài khoản Admin mới có quyền tạo tài khoản quản trị!', 'error');
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/users'), {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newUser)
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchAllUsersForAdmin();
      } else {
        showToast(data.message || 'Không thể tạo tài khoản!', 'error');
      }
    } catch (err) {
      showToast('Lỗi khi kết nối tạo tài khoản mới!', 'error');
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'LOCKED' ? 'ACTIVE' : 'LOCKED';
    try {
      const res = await fetch(apiUrl(`/api/users/${userId}/status`), {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchAllUsersForAdmin();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      showToast('Lỗi khi cập nhật trạng thái tài khoản!', 'error');
    }
  };

  const handleDeleteUserAccount = async (userId) => {
    try {
      const res = await fetch(apiUrl(`/api/users/${userId}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message, 'success');
        fetchAllUsersForAdmin();
      } else {
        showToast(data.message, 'error');
      }
    } catch (err) {
      showToast('Lỗi khi xóa tài khoản!', 'error');
    }
  };

  const handlePlaceOrder = (newOrder) => {
    // Đẩy đơn mới trực tiếp vào state để hiển thị lập tức
    if (newOrder) {
      setOrders((prev) => [newOrder, ...prev.filter((o) => (o.order_id || o.id) !== (newOrder.order_id || newOrder.id))]);
    }
    if (currentUser?.email) {
      if (currentUser.role === 'ADMIN' || currentUser.email.toLowerCase().includes('admin')) {
        fetchAllOrdersForAdmin();
      } else {
        fetchOrdersByEmail(currentUser.email);
      }
    }
    setIsOrdersOpen(true);
  };

  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleViewProductDetail = (product) => {
    setSelectedProduct(product);
    setCurrentView('PRODUCT_DETAIL');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ================= STATE & LOGIC GIỎ HÀNG (YÊU CẦU ĐĂNG NHẬP ĐỂ MUA HÀNG) =================
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (product) => {
    // Yêu cầu đăng nhập trước khi thêm vào giỏ hàng
    if (!currentUser) {
      showToast('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!', 'error');
      setAuthRole('CUSTOMER');
      setAuthTab('login');
      setAuthError('');
      setIsAuthModalOpen(true);
      return;
    }
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.name === product.name);
      if (existingItem) {
        return prevCart.map((item) =>
          item.name === product.name
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    
    setIsCartOpen(true); // Mở giỏ hàng
  };

  const updateQuantity = (productName, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productName);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.name === productName ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (productName) => {
    setCart((prevCart) => prevCart.filter((item) => item.name !== productName));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const parsePrice = (priceStr) => {
    if (!priceStr) return 0;
    return parseInt(String(priceStr).replace(/[^\d]/g, ''), 10) || 0;
  };

  // 🌟 KHỞI TẠO DANH SÁCH SẢN PHẨM — Lấy hoàn toàn từ CSDL PostgreSQL (không dùng mockData)
  const [allProducts, setAllProducts] = useState([]);

  const fetchProductsFromBackend = async () => {
    try {
      const res = await fetch(apiUrl('/api/products'));
      const data = await res.json();
      if (data.success && Array.isArray(data.products) && data.products.length > 0) {
        setAllProducts(data.products);
      }
    } catch (err) {
      console.warn("⚠️ Chưa thể tải sản phẩm từ CSDL PostgreSQL, dùng dữ liệu mặc định:", err);
    }
  };

  useEffect(() => {
    fetchProductsFromBackend();
  }, []);

  // 🔄 TỰ ĐỘNG CẬP NHẬT ĐƠN HÀNG, LỊCH HẸN & TÀI KHOẢN MỖI 4 GIÂY KHI ĐANG Ở TRANG ADMIN
  useEffect(() => {
    if (currentUser?.role !== 'ADMIN' || currentView !== 'ADMIN_DASHBOARD') return;

    const intervalId = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchAllOrdersForAdmin();
      fetchAllAppointmentsForAdmin();
      fetchAllUsersForAdmin();
    }, 4000);

    return () => clearInterval(intervalId);
  }, [currentUser?.role, currentView]);

  const handleAddProduct = async (newProduct) => {
    try {
      const res = await fetch(apiUrl('/api/products'), {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newProduct)
      });
      const data = await res.json();
      if (data.success) {
        setAllProducts((prev) => [data.product, ...prev]);
        showToast("Đã thêm sản phẩm mới thành công vào CSDL!", "success");
      } else {
        showToast("Không thể thêm sản phẩm: " + data.message, "error");
      }
    } catch (err) {
      console.error("Lỗi kết nối CSDL khi thêm sản phẩm:", err);
      setAllProducts((prev) => [newProduct, ...prev]);
      showToast("Đã thêm sản phẩm!", "success");
    }
  };

  const handleEditProduct = async (updatedProduct) => {
    const targetId = updatedProduct.id || updatedProduct.product_id || updatedProduct.sku;
    try {
      const res = await fetch(apiUrl(`/api/products/${targetId}`), {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(updatedProduct)
      });
      const data = await res.json();
      if (data.success) {
        setAllProducts((prev) =>
          prev.map((p) => ((p.id || p.product_id || p.sku) === targetId ? data.product : p))
        );
        showToast("Đã cập nhật sản phẩm thành công vào CSDL!", "success");
      } else {
        showToast("Lỗi cập nhật sản phẩm: " + data.message, "error");
      }
    } catch (err) {
      console.error("Lỗi kết nối CSDL khi sửa sản phẩm:", err);
      setAllProducts((prev) =>
        prev.map((p) => ((p.id || p.sku || p.name) === targetId ? updatedProduct : p))
      );
      showToast("Đã cập nhật sản phẩm!", "success");
    }
  };

  const handleDeleteProduct = async (productIdOrSku) => {
    try {
      const res = await fetch(apiUrl(`/api/products/${productIdOrSku}`), {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (data.success) {
        setAllProducts((prev) =>
          prev.filter((p) => (p.id || p.product_id || p.sku || p.name) !== productIdOrSku)
        );
        showToast("Đã xóa sản phẩm khỏi CSDL!", "success");
      } else {
        showToast("Lỗi xóa sản phẩm: " + data.message, "error");
      }
    } catch (err) {
      console.error("Lỗi kết nối CSDL khi xóa sản phẩm:", err);
      setAllProducts((prev) =>
        prev.filter((p) => (p.id || p.sku || p.name) !== productIdOrSku)
      );
      showToast("Đã xóa sản phẩm!", "success");
    }
  };

  // STATE GARA XE CỦA TÔI (MY GARAGE FITMENT FILTER)
  const [selectedGarageBrand, setSelectedGarageBrand] = useState('');
  const [selectedGarageModel, setSelectedGarageModel] = useState('');
  const [isGarageFitOnly, setIsGarageFitOnly] = useState(false);

  const filteredProducts = allProducts.filter((bike) => {
    // 1. Lọc theo Danh mục (Nếu chọn TẤT CẢ / ALL / TẤT CẢ SẢN PHẨM -> Trả về tất cả sản phẩm)
    const isAllCategory = !productCategory || 
      productCategory === 'ALL' || 
      productCategory === 'TẤT CẢ' || 
      productCategory === 'TẤT CẢ SẢN PHẨM' || 
      productCategory === 'Tất cả';

    const matchesCategory = isAllCategory || 
      bike.category === productCategory || 
      (productCategory === 'XE MÁY' && (!bike.category || bike.category === 'XE MÁY')) ||
      (productCategory === 'PHỤ TÙNG' && (bike.category === 'PHỤ TÙNG' || bike.category === 'PHỤ TÙNG XE')) ||
      (productCategory === 'PHỤ KIỆN' && (bike.category === 'PHỤ KIỆN' || bike.category === 'PHỤ KIỆN BẢO HỘ'));

    // 2. Lọc theo từ khóa tìm kiếm (An toàn chống lỗi undefined bike.name)
    const bikeName = bike?.name || bike?.product_name || '';
    const bikeBrand = bike?.brand || '';
    const bikeSku = bike?.sku || '';
    const matchesSearch = !searchQuery || 
      bikeName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      bikeBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bikeSku.toLowerCase().includes(searchQuery.toLowerCase());

    // 3. Lọc theo Khoảng giá
    const price = parsePrice(bike.price);
    let matchesPrice = true;
    if (selectedPriceRange === 'UNDER_20') {
      matchesPrice = price < 20000000;
    } else if (selectedPriceRange === '20_TO_50') {
      matchesPrice = price >= 20000000 && price <= 50000000;
    } else if (selectedPriceRange === '50_TO_100') {
      matchesPrice = price > 50000000 && price <= 100000000;
    } else if (selectedPriceRange === 'ABOVE_100') {
      matchesPrice = price > 100000000;
    }

    // 4. Lọc theo Gara Xe Của Tôi (Fitment Filter)
    let matchesGarage = true;
    if (isGarageFitOnly && selectedGarageModel) {
      if (bike.category === 'XE MÁY') {
        matchesGarage = (bike.brand === selectedGarageBrand || bike.name.toLowerCase().includes(selectedGarageModel.toLowerCase()));
      } else {
        matchesGarage = (bike.compatibleModels || []).some(
          (m) => (!selectedGarageBrand || m.brand === selectedGarageBrand) && m.model === selectedGarageModel
        );
      }
    }

    return matchesCategory && matchesSearch && matchesPrice && matchesGarage;
  });

  // CHẶN PHÂN QUYỀN ADMIN (Chỉ cho phép khi role chính xác là ADMIN)
  const isAdmin = currentUser?.role === 'ADMIN';

  const handleNavClick = (itemId, brandName = '') => {
    setActiveNav(itemId);
    if (itemId === 'HOME') setCurrentView('HOME');
    else if (itemId === 'ABOUT') setCurrentView('ABOUT');
    else if (itemId === 'SERVICES') {
      setCurrentView('SERVICES');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else if (itemId === 'PROMO') {
      setCurrentView('PROMO');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else if (itemId === 'NEWS') {
      setCurrentView('NEWS');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else if (itemId === 'ADMIN_DASHBOARD') {
      if (!isAdmin) {
        setCurrentView('HOME');
        return;
      }
      fetchAllOrdersForAdmin();
      fetchAllUsersForAdmin();
      fetchAllAppointmentsForAdmin();
      setCurrentView('ADMIN_DASHBOARD');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else {
      setCurrentView('PRODUCTS');
      if (itemId === 'PARTS') setProductCategory('PHỤ TÙNG');
      else if (itemId === 'ACCESSORIES') setProductCategory('PHỤ KIỆN');
      else setProductCategory('XE MÁY');

      if (brandName && brandName !== 'Tất cả loại xe') {
        const keyword = brandName.replace('Xe ', '').split('&')[0].split('/')[0].trim();
        setSearchQuery(keyword);
      } else if (brandName === 'Tất cả loại xe') {
        setSearchQuery('');
      }
    }
  };

  // STATE ĐẶT CỌC XE (YÊU CẦU ĐĂNG NHẬP)
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [selectedBikeForDeposit, setSelectedBikeForDeposit] = useState(null);

  const handleDeposit = (bike) => {
    // Yêu cầu đăng nhập trước khi đặt cọc xe
    if (!currentUser) {
      showToast('Vui lòng đăng nhập để đặt cọc xe!', 'error');
      setAuthRole('CUSTOMER');
      setAuthTab('login');
      setAuthError('');
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedBikeForDeposit(bike);
    setIsDepositOpen(true);
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-slate-800 antialiased relative">
      <Topbar 
        isLoggedIn={isLoggedIn}
        userName={userName}
        setIsLoggedIn={handleLogout} // Đăng xuất
        setAuthRole={setAuthRole}
        setAuthTab={setAuthTab}
        setAuthError={setAuthError}
        setIsAuthModalOpen={setIsAuthModalOpen}
      />

      <Header 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        currentView={currentView}
        setCurrentView={setCurrentView}
        handleNavClick={handleNavClick}
        setIsAuthModalOpen={setIsAuthModalOpen}
        setIsProfileOpen={setIsProfileOpen}
        isLoggedIn={isLoggedIn}
        userName={userName}
        cartCount={cartCount}
        setIsCartOpen={setIsCartOpen}
        setIsOrdersOpen={setIsOrdersOpen}
        orderCount={orders ? orders.length : 0}
        isAdmin={isAdmin}
      />

      <Navbar activeNav={activeNav} handleNavClick={handleNavClick} />

      {currentView === 'HOME' && (
        <HomePage 
          currentSlide={currentSlide}
          setCurrentSlide={setCurrentSlide}
          handleNavClick={handleNavClick}
          allProducts={allProducts}
          addToCart={addToCart}
          onDeposit={handleDeposit}
          onViewDetail={handleViewProductDetail}
        />
      )}

      <Suspense fallback={<div className="py-20 text-center text-slate-500 font-medium">Đang tải trang...</div>}>
      {currentView === 'PRODUCTS' && (
        <ProductsPage 
          handleNavClick={handleNavClick}
          productCategory={productCategory}
          setProductCategory={setProductCategory}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filteredProducts={filteredProducts}
          addToCart={addToCart}
          onDeposit={handleDeposit}
          selectedPriceRange={selectedPriceRange} 
          setSelectedPriceRange={setSelectedPriceRange}
          onViewDetail={handleViewProductDetail}
          selectedGarageBrand={selectedGarageBrand}
          setSelectedGarageBrand={setSelectedGarageBrand}
          selectedGarageModel={selectedGarageModel}
          setSelectedGarageModel={setSelectedGarageModel}
          isGarageFitOnly={isGarageFitOnly}
          setIsGarageFitOnly={setIsGarageFitOnly}
          bikeProducts={allProducts}
        />
      )}

      {currentView === 'PRODUCT_DETAIL' && (
        <ProductDetailPage 
          product={selectedProduct}
          handleNavClick={handleNavClick}
          onDeposit={handleDeposit}
          addToCart={addToCart}
          onViewDetail={handleViewProductDetail}
          allProducts={allProducts}
        />
      )}

      {currentView === 'ADMIN_DASHBOARD' && isAdmin && (
        <AdminDashboardPage 
          orders={orders}
          bikeProducts={allProducts}
          handleNavClick={handleNavClick}
          currentUser={currentUser}
          onAddProduct={handleAddProduct}
          onEditProduct={handleEditProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onRefreshOrders={() => fetchAllOrdersForAdmin(true)}
          onDeleteOrder={handleDeleteOrder}
          onClearCancelledOrders={handleClearCancelledOrders}
          usersList={usersList}
          onFetchUsers={fetchAllUsersForAdmin}
          onCreateUser={handleCreateUser}
          onToggleUserStatus={handleToggleUserStatus}
          onDeleteUserAccount={handleDeleteUserAccount}
          appointments={appointmentsList}
          onRefreshAppointments={fetchAllAppointmentsForAdmin}
          onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
          onDeleteAppointment={handleDeleteAppointment}
        />
      )}

      {currentView === 'ABOUT' && (
        <AboutPage 
          handleNavClick={handleNavClick}
          aboutSubTab={aboutSubTab}
          setAboutSubTab={setAboutSubTab}
        />
      )}

      {currentView === 'SERVICES' && (
        <ServicesPage 
          handleNavClick={handleNavClick}
          currentUser={currentUser}
          bikeProducts={allProducts}
        />
      )}

      {currentView === 'PROMO' && (
        <PromoPage 
          handleNavClick={handleNavClick}
        />
      )}

      {currentView === 'NEWS' && (
        <NewsPage 
          handleNavClick={handleNavClick}
        />
      )}
      </Suspense>

      <Footer />

      <AuthModal 
        isAuthModalOpen={isAuthModalOpen}
        setIsAuthModalOpen={setIsAuthModalOpen}
        authRole={authRole}
        setAuthRole={setAuthRole}
        authTab={authTab}
        setAuthTab={setAuthTab}
        authError={authError}
        setAuthError={setAuthError}
        fullName={fullName}
        setFullName={setFullName}
        emailOrPhone={emailOrPhone}
        setEmailOrPhone={setEmailOrPhone}
        password={password}
        setPassword={setPassword}
        confirmPassword={confirmPassword}
        setConfirmPassword={setConfirmPassword}
        loading={loading}
        handleAuthSubmit={handleAuthSubmit}
      />

      {/* GIỎ HÀNG MODAL */}
      <CartModal 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* MODAL ĐẶT CỌC XE MÁY */}
      <DepositModal 
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        bike={selectedBikeForDeposit}
        currentUser={currentUser}
        onPlaceOrder={handlePlaceOrder}
        onRefreshOrders={() => fetchOrdersByEmail(currentUser?.email)}
      />

      {/* MODAL THÔNG TIN GIAO HÀNG COD */}
      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        clearCart={clearCart}
        currentUser={currentUser}
        onPlaceOrder={handlePlaceOrder}
        onRefreshOrders={() => fetchOrdersByEmail(currentUser?.email)}
      />

      {/* MODAL LỊCH SỬ ĐƠN HÀNG & HỦY ĐƠN */}
      <OrderHistoryModal 
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        orders={orders}
        onCancelOrder={handleCancelOrder}
        onRefreshOrders={() => fetchOrdersByEmail(currentUser?.email)}
      />

      {/* MODAL HỒ SƠ CÁ NHÂN & ĐỔI MẬT KHẨU */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        currentUser={currentUser}
        onUserUpdated={(updatedUser) => {
          const merged = { ...currentUser, ...updatedUser };
          setCurrentUser(merged);
          setUserName(merged.full_name || 'Khách hàng');
          try {
            localStorage.setItem('user', JSON.stringify(merged));
          } catch {}
        }}
      />

      <Toast />
    </div>
  );
}