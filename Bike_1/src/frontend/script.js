// Configuración de la API
const API_BASE_URL = 'http://localhost:3000/api';

// Estado global de la aplicación
let currentUser = null;
let products = [];
let cart = [];
let editingProductId = null;

// Elementos del DOM
const elements = {
    // Modales
    loginModal: document.getElementById('loginModal'),
    registerModal: document.getElementById('registerModal'),
    cartModal: document.getElementById('cartModal'),
    productModal: document.getElementById('productModal'),
    
    // Botones
    loginBtn: document.getElementById('loginBtn'),
    registerBtn: document.getElementById('registerBtn'),
    cartBtn: document.getElementById('cartBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    addProductBtn: document.getElementById('addProductBtn'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    createUserBtn: document.getElementById("createUserBtn"),
    reporteVentasBtn: document.getElementById("reporteVentasBtn"),
    
    // Formularios
    loginForm: document.getElementById('loginForm'),
    registerForm: document.getElementById('registerForm'),
    productForm: document.getElementById('productForm'),
    
    // Contenedores
    productsGrid: document.getElementById('productsGrid'),
    featuredProducts: document.getElementById('featuredProducts'),
    cartItems: document.getElementById('cartItems'),
    adminPanel: document.getElementById('adminPanel'),
    adminProducts: document.getElementById('adminProducts'),
    userInfo: document.getElementById('userInfo'),
    userName: document.getElementById('userName'),
    featuredSection: document.getElementById("featuredSection"),
    productsSection: document.getElementById("productsSection"),
    
    // Contadores
    cartCount: document.getElementById('cartCount'),
    cartTotal: document.getElementById('cartTotal'),
    
    // Filtros
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    categoryFilter: document.getElementById('categoryFilter'),
    sortFilter: document.getElementById('sortFilter'),
    
    // Mensajes
    loginMessage: document.getElementById('loginMessage'),
    registerMessage: document.getElementById('registerMessage'),
    productMessage: document.getElementById('productMessage')
};

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadProducts();
    updateCartDisplay();
    loadCartFromStorage();

});

// Inicializar la aplicación
function initializeApp() {
    // Verificar si hay un usuario guardado en localStorage
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserInterface();
    }
}

// Configurar event listeners
function setupEventListeners() {
    // Modales
    elements.loginBtn.addEventListener('click', () => showModal(elements.loginModal));
    // elements.registerBtn.addEventListener('click', () => showModal(elements.registerModal));
    elements.registerBtn.addEventListener('click', () => {
    showModal(elements.registerModal);
    document.getElementById('register').style.display = 'none';
    }); // Aqui oculte el div del roles utlizando su Id (register)
    elements.createUserBtn.addEventListener("click", () => { showModal(elements.registerModal); document.getElementById('register').style.display = 'flex' }); // Aqui muestro de nuevo el div del roles utlizando su Id (register)
    elements.cartBtn.addEventListener('click', () => showModal(elements.cartModal));
    elements.addProductBtn.addEventListener('click', () => showProductModal());
    
    // Cerrar modales
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            hideModal(modal);
        });
    });
    
    // Cerrar modales al hacer clic fuera
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal);
            }
        });
    });
    
    // Formularios
    elements.loginForm.addEventListener('submit', handleLogin);
    elements.registerForm.addEventListener('submit', handleRegister);
    elements.productForm.addEventListener('submit', handleProductSubmit);
    
    // Carrito
    elements.checkoutBtn.addEventListener('click', handleCheckout);
    elements.logoutBtn.addEventListener('click', handleLogout);
    
    // Filtros y búsqueda
    elements.searchBtn.addEventListener('click', handleSearch);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    elements.categoryFilter.addEventListener('change', filterProducts);
    elements.sortFilter.addEventListener('change', filterProducts);

    // Reporte de ventas
    document.getElementById('reporteVentasBtn').addEventListener('click', handleReporteVentas);

    // Crear usuario
    const createUserBtn = document.getElementById('createUserBtn');
    if (createUserBtn) {
        createUserBtn.addEventListener('click', () => showModal(elements.registerModal));
    }
}

// Funciones de autenticación
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, clave: password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.usuario;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            localStorage.setItem('userRole', currentUser.rol); // Guardar el rol del usuario
            updateUserInterface();
            loadProducts();
            hideModal(elements.loginModal);
            showMessage(elements.loginMessage, 'Inicio de sesión exitoso', 'success');
            elements.loginForm.reset();
        } else {
            showMessage(elements.loginMessage, data.message, 'error');
        }
    } catch (error) {
        showMessage(elements.loginMessage, 'Error al conectar con el servidor', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const rol = document.getElementById('registerRol').value;

    // Validar que las contraseñas coincidan
    if (password !== confirmPassword) {
      showMessage(elements.registerMessage, 'Las contraseñas no coinciden', 'error');
      return;
    }

    // Validar que se haya seleccionado un rol
    if (!rol) {
      showMessage(elements.registerMessage, 'Debes seleccionar un rol', 'error');
      return;
    }

    const userData = {
      nombre: document.getElementById('registerName').value,
      apellido: document.getElementById('registerLastName').value,
      telefono: document.getElementById('registerPhone').value,
      email: document.getElementById('registerEmail').value,
      clave: password,
      rol: rol,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/auth/registro`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (data.success) {
        showMessage(
          elements.registerMessage,
          'Usuario registrado correctamente',
          'success'
        );
        elements.registerForm.reset();
        setTimeout(() => {
          hideModal(elements.registerModal);
          showModal(elements.loginModal);
        }, 2000);
      } else {
        showMessage(elements.registerMessage, data.message, 'error');
      }
    } catch (error) {
      showMessage(
        elements.registerMessage,
        'Error al conectar con el servidor',
        'error'
      );
    }
  }

function handleLogout() {
    const userRole = localStorage.getItem('userRole');
    currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');
    updateUserInterface();
    showMessage(null, 'Sesión cerrada correctamente', 'success');

    if (userRole === 'admin' || userRole === 'super_usuario') {
        window.location.href = 'index.html';
    }
}
// Manejar reporte de ventas
async function handleReporteVentas() {
    try {
        const response = await fetch(`${API_BASE_URL}/ventas-detalles`);
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Error en la respuesta del servidor: ${response.status} ${response.statusText} - ${errorData.error}`);
        }

        try {
            const detallesVenta = await response.json();

            let reporteHTML = `
                <h3>Reporte de Ventas</h3>
                <table class="sales-table">
                    <thead>
                        <tr>
                            <th>ID Venta</th>
                            <th>Fecha</th>
                            <th>Método Pago</th>
                            <th>Total Productos</th>
                            <th>ID Usuario</th>
                            <th>Detalles Productos</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            const ventasAgrupadas = {};
            detallesVenta.forEach(detalle => {
                if (!ventasAgrupadas[detalle.id_venta]) {
                    ventasAgrupadas[detalle.id_venta] = {
                        fecha_venta: detalle.fecha_venta,
                        metodo_pago: detalle.metodo_pago,
                        // Aseguramos que precio_productos sea tratado como número
                        precio_productos: Number(detalle.precio_productos) || 0,
                        id_usuario: detalle.id_usuario,
                        productos: []
                    };
                }
                ventasAgrupadas[detalle.id_venta].productos.push({
                    nombre: detalle.nombre_producto,
                    // También aseguramos que precio_unitario sea número
                    precio_unitario: Number(detalle.precio_unitario) || 0,
                    id_producto: detalle.id_producto
                });
            });

            for (const [idVenta, venta] of Object.entries(ventasAgrupadas)) {
                reporteHTML += `
                    <tr>
                        <td>${idVenta}</td>
                        <td>${new Date(venta.fecha_venta).toLocaleString()}</td>
                        <td>${venta.metodo_pago}</td>
                        <td>$${venta.precio_productos.toFixed(2)}</td>
                        <td>${venta.id_usuario}</td>
                        <td>
                            <ul class="product-list">
                `;
                
                venta.productos.forEach(producto => {
                    reporteHTML += `
                        <li>${producto.nombre} (ID: ${producto.id_producto}) - $${producto.precio_unitario.toFixed(2)}</li>
                    `;
                });
                
                reporteHTML += `
                            </ul>
                        </td>
                    </tr>
                `;
            }

            reporteHTML += `
                    </tbody>
                </table>
            `;

            elements.adminProducts.innerHTML = reporteHTML;
        } catch (jsonError) {
            console.error('Error al parsear la respuesta JSON:', jsonError);
            showMessage(null, `Error al parsear la respuesta JSON: ${jsonError.message}`, 'error');
        }
    } catch (error) {
        console.error('Error al obtener el reporte de ventas:', error);
        showMessage(null, `Error al obtener el reporte de ventas: ${error.message}`, 'error');
    }
}
// Funciones de productos
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/productos`);
        products = await response.json();
        
        displayProducts();
        displayFeaturedProducts();
        
        if (isAdminOrSuperUser()) {
            displayAdminProducts();
        }
    } catch (error) {
        console.error('Error al cargar productos:', error);
    }
}

function displayProducts(filteredProducts = null) {
    const productsToShow = filteredProducts || products;
    elements.productsGrid.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        elements.productsGrid.appendChild(productCard);
    });
}

function displayFeaturedProducts() {
    // Mostrar los primeros 3 productos como destacados
    const featured = products.slice(0, 3);
    elements.featuredProducts.innerHTML = '';
    
    featured.forEach(product => {
        const productCard = createProductCard(product);
        elements.featuredProducts.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';

    let imageUrl = '';
    if (product.imagen && product.imagen.data) {
        const byteArray = new Uint8Array(product.imagen.data);
        let base64String = '';
        for (let i = 0; i < byteArray.length; i++) {
            base64String += String.fromCharCode(byteArray[i]);
        }
        imageUrl = `data:image/jpeg;base64,${btoa(base64String)}`;
    }

    card.innerHTML = `
        <div class="product-image">
            ${imageUrl ? `<img src="${imageUrl}" alt="${product.nombre}">` : '<i class="fas fa-bicycle"></i>'}
        </div>
        <div class="product-info">
            <h4 class="product-name">${product.nombre}</h4>
            <p class="product-description">${product.descripcion || 'Sin descripción'}</p>
            <span class="product-category">${product.categoria || 'Sin categoría'}</span>
            <div class="product-price">$${isNaN(Number(product.precio)) ? '0.00' : Number(product.precio)?.toFixed(2) || '0.00'}</div>
            <div class="product-stock">Stock: ${product.stock || 0} unidades</div>
            <div class="product-actions">
                ${product.stock > 0 ? 
                    `<button class="btn btn-primary" onclick="addToCart(${product.id_producto})">
                        <i class="fas fa-cart-plus"></i> Agregar
                    </button>` : 
                    '<button class="btn btn-secondary" disabled>Sin stock</button>'
                }
                ${isAdminOrSuperUser() ? `
                    <button class="btn btn-edit" onclick="editProduct(${product.id_producto})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-delete" onclick="deleteProduct(${product.id_producto})">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </div>
        </div>
    `;
    
    return card;
}

function displayAdminProducts() {
    elements.adminProducts.innerHTML = '';
    
    products.forEach(product => {
        const adminCard = document.createElement('div');
        adminCard.className = 'admin-product-card';
        
        const imageUrl = typeof product.imagen === 'string' ? `data:image/jpeg;base64,${product.imagen}` : '';

        adminCard.innerHTML = `
            <div class="admin-product-header">
                <div class="admin-product-image">
                    ${imageUrl ? `<img src="${imageUrl}" alt="${product.nombre}">` : '<i class="fas fa-bicycle"></i>'}
                </div>
                <div>
                    <h4>${product.nombre}</h4>
                    <p>Stock: ${product.stock || 0} | Precio: $${isNaN(Number(product.precio)) ? '0.00' : Number(product.precio)?.toFixed(2) || '0.00'}</p>
                </div>
                <div class="admin-product-actions">
                    <button class="btn btn-edit" onclick="editProduct(${product.id_producto})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-delete" onclick="deleteProduct(${product.id_producto})">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        `;

        elements.adminProducts.appendChild(adminCard);
    });
}

// Funciones de gestión de productos (Admin/Super User)
function showProductModal(productId = null) {
    editingProductId = productId;
    const title = productId ? 'Editar Producto' : 'Agregar Producto';
    document.getElementById('productModalTitle').textContent = title;
    
    if (productId) {
        const product = products.find(p => p.id_producto === productId);
        if (product) {
            document.getElementById('productName').value = product.nombre;
            document.getElementById('productDescription').value = product.descripcion || '';
            document.getElementById('productCategory').value = product.categoria || '';
            document.getElementById('productPrice').value = product.precio || '';
            document.getElementById('productEntradas').value = product.entradas || 0;
        }
    } else {
        elements.productForm.reset();
    }
    
    showModal(elements.productModal);
}

async function handleProductSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('nombre', document.getElementById('productName').value);
    formData.append('descripcion', document.getElementById('productDescription').value);
    formData.append('categoria', document.getElementById('productCategory').value);
    formData.append('precio', document.getElementById('productPrice').value);
    formData.append('entradas', document.getElementById('productEntradas').value);
    
    const imageFile = document.getElementById('productImage').files[0];
    if (imageFile) {
        formData.append('imagen', imageFile);
    }
    
    try {
        const url = editingProductId ? 
            `${API_BASE_URL}/productos/${editingProductId}` : 
            `${API_BASE_URL}/productos`;
        
        const response = await fetch(url, {
            method: editingProductId ? 'PUT' : 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage(elements.productMessage, 
                editingProductId ? 'Producto actualizado correctamente' : 'Producto creado correctamente', 
                'success');
            
            hideModal(elements.productModal);
            loadProducts();
        } else {
            showMessage(elements.productMessage, data.error || 'Error al procesar el producto', 'error');
        }
    } catch (error) {
        showMessage(elements.productMessage, 'Error al conectar con el servidor', 'error');
    }
}

async function deleteProduct(productId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/productos/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showMessage(null, 'Producto eliminado correctamente', 'success');
            loadProducts();
        } else {
            const data = await response.json();
            showMessage(null, data.error || 'Error al eliminar el producto', 'error');
        }
    } catch (error) {
        showMessage(null, 'Error al conectar con el servidor', 'error');
    }
}

function editProduct(productId) {
    showProductModal(productId);
}

// Funciones del carrito
function addToCart(productId) {
    if (!currentUser) {
        showModal(elements.loginModal);
        showMessage(elements.loginMessage, 'Debes iniciar sesión para agregar productos al carrito', 'error');
        return;
    }
    
    const product = products.find(p => p.id_producto === productId);
    if (!product || product.stock <= 0) {
        showMessage(null, 'Producto no disponible', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id_producto === productId);
    
    if (existingItem) {
        if (existingItem.quantity < product.stock) {
            existingItem.quantity++;
        } else {
            showMessage(null, 'No hay más stock disponible', 'error');
            return;
        }
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    saveCartToStorage();
    updateCartDisplay();
    showMessage(null, 'Producto agregado al carrito', 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id_producto !== productId);
    saveCartToStorage();
    updateCartDisplay();
}

function updateCartQuantity(productId, change) {
    const item = cart.find(item => item.id_producto === productId);
    if (item) {
        const newQuantity = item.quantity + change;
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else if (newQuantity <= item.stock) {
            item.quantity = newQuantity;
            saveCartToStorage();
            updateCartDisplay();
        } else {
            showMessage(null, 'No hay más stock disponible', 'error');
        }
    }
}

function updateCartDisplay() {
    // Actualizar contador del carrito
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    elements.cartCount.textContent = totalItems;
    
    // Actualizar items del carrito
    elements.cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        elements.cartItems.innerHTML = '<p>No hay productos en el carrito</p>';
        elements.cartTotal.textContent = '$0.00';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.precio * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        const imageUrl = typeof item.imagen === 'string' ? `data:image/jpeg;base64,${item.imagen}` : '';
        
        cartItem.innerHTML = `
            <div class="cart-item-image">
                ${imageUrl ? `<img src="${imageUrl}" alt="${item.nombre}">` : '<i class="fas fa-bicycle"></i>'}
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.nombre}</div>
                <div class="cart-item-price">$${isNaN(Number(item.precio)) ? '0.00' : Number(item.precio)?.toFixed(2) || '0.00'}</div>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="updateCartQuantity(${item.id_producto}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn" onclick="updateCartQuantity(${item.id_producto}, 1)">+</button>
            </div>
            <button class="btn btn-delete" onclick="removeFromCart(${item.id_producto})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        elements.cartItems.appendChild(cartItem);
    });
    
    elements.cartTotal.textContent = `$${total.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

    // elements.cartTotal.textContent = `$${total.toFixed(2)}`;
}

async function handleCheckout() {
    if (cart.length === 0) {
        showMessage(null, 'El carrito está vacío', 'error');
        return;
    }
    
    if (!currentUser) {
        showMessage(null, 'Debes iniciar sesión para realizar una compra', 'error');
        return;
    }
    
    try {
        // Calcular total de la venta
        const totalVenta = cart.reduce((total, item) => {
            const product = products.find(p => p.id_producto === item.id_producto);
            return total + (product.precio * item.quantity);
        }, 0);
        
        // Crear la venta
        const ventaData = {
            cantidad_productos: cart.reduce((total, item) => total + item.quantity, 0),
            precio_productos: totalVenta,
            metodo_pago: 'visa', // Por defecto, podrías agregar un modal para seleccionar método de pago
            id_usuario: currentUser.id_usuario
        };
        
        const ventaResponse = await fetch(`${API_BASE_URL}/ventas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(ventaData)
        });
        
        if (!ventaResponse.ok) {
            throw new Error('Error al crear la venta');
        }
        
        const ventaCreada = await ventaResponse.json();
        
        // Crear detalles de venta para cada producto
        for (const item of cart) {
            const product = products.find(p => p.id_producto === item.id_producto);
            if (product) {
                const detalleVentaData = {
                    cantidad_producto: item.quantity,
                    precio_unitario: product.precio,
                    id_producto: item.id_producto,
                    id_venta: ventaCreada.id
                };
                
                const detalleResponse = await fetch(`${API_BASE_URL}/detalles-venta`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(detalleVentaData)
                });
                
                if (!detalleResponse.ok) {
                    throw new Error('Error al crear detalle de venta');
                }
                
                // Actualizar stock del producto
                const newSalidas = (product.salidas || 0) + item.quantity;
                
                await fetch(`${API_BASE_URL}/productos/${item.id_producto}/stock`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        salidas: newSalidas
                    })
                });
            }
        }
        
        // Limpiar carrito
        cart = [];
        saveCartToStorage();
        updateCartDisplay();
        hideModal(elements.cartModal);
        
        showMessage(null, 'Compra realizada con éxito', 'success');
        loadProducts(); // Recargar productos para actualizar stock
    } catch (error) {
        console.error('Error en checkout:', error);
        showMessage(null, 'Error al procesar la compra: ' + error.message, 'error');
    }
}

// Funciones de filtrado y búsqueda
function handleSearch() {
    const searchTerm = elements.searchInput.value.toLowerCase();
    const filteredProducts = products.filter(product => 
        product.nombre.toLowerCase().includes(searchTerm) ||
        product.descripcion?.toLowerCase().includes(searchTerm) ||
        product.categoria?.toLowerCase().includes(searchTerm)
    );
    
    displayProducts(filteredProducts);
}

function filterProducts() {
    let filteredProducts = [...products];
    
    // Filtro por categoría
    const categoryFilter = elements.categoryFilter.value;
    if (categoryFilter) {
        filteredProducts = filteredProducts.filter(product => 
            product.categoria?.toLowerCase() === categoryFilter.toLowerCase()
        );
    }
    
    // Ordenamiento
    const sortFilter = elements.sortFilter.value;
    switch (sortFilter) {
        case 'price-asc':
            filteredProducts.sort((a, b) => (a.precio || 0) - (b.precio || 0));
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => (b.precio || 0) - (a.precio || 0));
            break;
        case 'stock':
            filteredProducts.sort((a, b) => (b.stock || 0) - (a.stock || 0));
            break;
        case 'name':
        default:
            filteredProducts.sort((a, b) => a.nombre.localeCompare(b.nombre));
            break;
    }
    
    displayProducts(filteredProducts);
}

// Funciones de utilidad
function showModal(modal) {
    modal.classList.add('show');
}

function hideModal(modal) {
    modal.classList.remove('show');
}

function showMessage(element, message, type) {
    if (element) {
        element.textContent = message;
        element.className = `message ${type}`;
        
        setTimeout(() => {
            element.textContent = '';
            element.className = 'message';
        }, 5000);
    } else {
        // Crear un mensaje temporal
        const tempMessage = document.createElement('div');
        tempMessage.className = `message ${type}`;
        tempMessage.textContent = message;
        tempMessage.style.position = 'fixed';
        tempMessage.style.top = '20px';
        tempMessage.style.right = '20px';
        tempMessage.style.zIndex = '3000';
        tempMessage.style.padding = '1rem 2rem';
        tempMessage.style.borderRadius = '8px';
        tempMessage.style.color = type === 'success' ? 'white' : 'white';
        tempMessage.style.backgroundColor = type === 'success' ? '#10b981' : '#ef4444';
        
        document.body.appendChild(tempMessage);
        
        setTimeout(() => {
            document.body.removeChild(tempMessage);
        }, 3000);
    }
}

function updateUserInterface() {
    if (currentUser) {
        elements.loginBtn.style.display = 'none';
        elements.registerBtn.style.display = 'none';
        elements.userInfo.style.display = 'flex';
        elements.userName.textContent = `${currentUser.nombre} ${currentUser.apellido}`;
        
        if (isAdminOrSuperUser()) {
            elements.adminPanel.style.display = 'block';
            elements.featuredSection.style.display = "none";
            elements.productsSection.style.display = "none";
            elements.addProductBtn.style.display = 'inline-block'; // Mostrar el botón "Agregar Producto"
            
        } else {
            elements.adminPanel.style.display = 'none';
            elements.addProductBtn.style.display = 'none'; // Ocultar el botón "Agregar Producto"
        }
    } else {
        elements.loginBtn.style.display = 'inline-block';
        elements.registerBtn.style.display = 'inline-block';
        elements.userInfo.style.display = 'none';
        elements.adminPanel.style.display = 'none';
        elements.addProductBtn.style.display = 'none'; // Ocultar el botón "Agregar Producto"
    }
}

function isAdminOrSuperUser() {
    return currentUser && (currentUser.rol === 'admin' || currentUser.rol === 'super_usuario');
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}


// function validarUsuariRol (){

//     document.addEventListener('DOMContentLoaded', function() {
//             const userRole = localStorage.getItem('userRole');
//             const adminPanel = document.getElementById('adminPanel');
//             const heroSection = document.getElementById('heroSection');
//             const featuredSection = document.getElementById('featuredSection');
//             const productsSection = document.getElementById('productsSection');
//             const registerDiv = document.getElementById('register');

            

//             if (userRole === 'admin' || userRole === 'super_usuario') {
//                 adminPanel.style.display = 'block';
//                 heroSection.style.display = 'none';
//                 featuredSection.style.display = 'none';
//                 productsSection.style.display = 'none';
              

//             } else {
//                 adminPanel.style.display = 'none';
//                 heroSection.style.display = 'block';
//                 featuredSection.style.display = 'block';
//                 productsSection.style.display = 'block';
//             }
//         });
// }
