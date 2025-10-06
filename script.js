// Datos de productos
const products = [
    {
        id: 1,
        name: "Nachos Tradicionales",
        description: "Deliciosos nachos cubiertos con queso derretido, frijoles refritos, guacamole, crema agria y jalapeños en rodajas.",
        category: "tradicionales",
        sizes: [
            { name: "Individual", price: 5.99 },
        ],
        ingredients: ["Tortilla chips", "Queso cheddar", "Frijoles refritos", "Guacamole", "Crema agria", "Jalapeños"],
        nutrition: [
            { name: "Calorías", value: "450-850" },
            { name: "Proteína", value: "12-25g" },
            { name: "Grasa", value: "18-35g" },
            { name: "Carbohidratos", value: "45-85g" }
        ],
        featured: true
    },
    {
        id: 2,
        name: "Nachos Supremos",
        description: "Nachos cargados con carne molida sazonada, queso, pico de gallo, crema agria, guacamole y jalapeños.",
        category: "especiales",
        sizes: [
            { name: "Individual", price: 7.99 },
        ],
        ingredients: ["Tortilla chips", "Carne molida", "Queso mixto", "Pico de gallo", "Crema agria", "Guacamole", "Jalapeños"],
        nutrition: [
            { name: "Calorías", value: "550-1050" },
            { name: "Proteína", value: "20-40g" },
            { name: "Grasa", value: "25-45g" },
            { name: "Carbohidratos", value: "45-85g" }
        ],
        featured: true
    },
];

// Carrito de compras
let cart = [];
let currentCategory = 'all';

// Elementos del DOM
const homeLink = document.getElementById('home-link');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const cartIcon = document.getElementById('cart-icon');
const cartModal = document.getElementById('cart-modal');
const closeCart = document.getElementById('close-cart');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.querySelector('.cart-count');
const checkoutBtn = document.getElementById('checkout-btn');
const paymentModal = document.getElementById('payment-modal');
const closePayment = document.getElementById('close-payment');
const paymentForm = document.getElementById('payment-form');
const categoryTabs = document.querySelectorAll('.category-tab');
const exploreBtn = document.getElementById('explore-btn');
const quickAccessItems = document.querySelectorAll('.quick-access-item');
const quickCart = document.getElementById('quick-cart');
const quickOffers = document.getElementById('quick-offers');

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadFeaturedProducts();
    loadMenuProducts();
    updateCartCount();
    
    // Mostrar sección de inicio por defecto
    showSection('home');
});

// Navegación entre secciones
function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(sectionId).classList.add('active');
    
    // Actualizar categoría activa en el menú
    if (sectionId === 'menu') {
        filterProductsByCategory(currentCategory);
    }
}

// Event listeners para navegación
homeLink.addEventListener('click', function(e) {
    e.preventDefault();
    showSection('home');
});

navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const section = this.getAttribute('data-section');
        showSection(section);
    });
});

exploreBtn.addEventListener('click', function(e) {
    e.preventDefault();
    showSection('menu');
});

quickAccessItems.forEach(item => {
    item.addEventListener('click', function() {
        const section = this.getAttribute('data-section');
        if (section) {
            showSection(section);
        }
    });
});

quickCart.addEventListener('click', function() {
    openCart();
});

quickOffers.addEventListener('click', function() {
    showSection('menu');
    // Aquí podrías destacar productos en oferta si los tuvieras
    alert('¡Próximamente tendremos ofertas especiales! Mientras tanto, disfruta de nuestro delicioso menú.');
});

// Funciones del carrito
function addToCart(productId, sizeIndex) {
    const product = products.find(p => p.id === productId);
    const selectedSize = product.sizes[sizeIndex];
    
    const existingItem = cart.find(item => 
        item.productId === productId && item.sizeIndex === sizeIndex
    );
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            productId: productId,
            sizeIndex: sizeIndex,
            quantity: 1,
            name: product.name,
            sizeName: selectedSize.name,
            price: selectedSize.price
        });
    }
    
    updateCartCount();
    showNotification(`${product.name} (${selectedSize.name}) agregado al carrito`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    updateCartDisplay();
}

function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function updateCartDisplay() {
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: var(--color-muted-text); padding: 40px;">Tu carrito está vacío</p>';
        cartTotal.textContent = '$0.00';
        return;
    }
    
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-size">Tamaño: ${item.sizeName}</div>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn decrease" data-index="${index}">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn increase" data-index="${index}">+</button>
            </div>
            <div class="cart-item-price">$${itemTotal.toFixed(2)}</div>
            <button class="remove-item" data-index="${index}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        cartItems.appendChild(cartItemElement);
    });
    
    cartTotal.textContent = `$${total.toFixed(2)}`;
    
    // Agregar event listeners a los botones de cantidad y eliminar
    document.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            } else {
                cart.splice(index, 1);
            }
            updateCartCount();
            updateCartDisplay();
        });
    });
    
    document.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            cart[index].quantity += 1;
            updateCartCount();
            updateCartDisplay();
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            removeFromCart(index);
        });
    });
}

function openCart() {
    updateCartDisplay();
    cartModal.style.display = 'block';
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeCartModal() {
    cartModal.style.display = 'none';
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function openPaymentModal() {
    paymentModal.style.display = 'block';
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closePaymentModal() {
    paymentModal.style.display = 'none';
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Event listeners para el carrito
cartIcon.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartModal);
overlay.addEventListener('click', function() {
    closeCartModal();
    closePaymentModal();
});

checkoutBtn.addEventListener('click', function() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío. Agrega algunos productos antes de proceder al pago.');
        return;
    }
    closeCartModal();
    openPaymentModal();
});

closePayment.addEventListener('click', closePaymentModal);

// Procesar formulario de pago
paymentForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const deliveryTime = document.getElementById('delivery-time').value;
    const paymentMethod = document.getElementById('payment-method').value;
    const specialNotes = document.getElementById('special-notes').value;
    
    // Calcular total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Simular procesamiento de pedido
    processOrder(name, phone, email, address, deliveryTime, paymentMethod, specialNotes, total);
});

function processOrder(name, phone, email, address, deliveryTime, paymentMethod, specialNotes, total) {
    // Aquí normalmente enviarías los datos a un servidor
    // Por ahora, solo mostraremos una confirmación
    
    const orderDetails = cart.map(item => 
        `${item.quantity}x ${item.name} (${item.sizeName}) - $${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');
    
    const orderSummary = `
¡Pedido Confirmado!

Gracias, ${name}. Tu pedido ha sido recibido y está siendo preparado.

Detalles del pedido:
${orderDetails}

Total: $${total.toFixed(2)}

Información de entrega:
Dirección: ${address}
Teléfono: ${phone}
Email: ${email}
Horario de entrega: ${document.getElementById('delivery-time').options[document.getElementById('delivery-time').selectedIndex].text}
Método de pago: ${document.getElementById('payment-method').options[document.getElementById('payment-method').selectedIndex].text}
Notas especiales: ${specialNotes || 'Ninguna'}

Tiempo estimado de entrega: 25-35 minutos

¡Gracias por elegir Nachos Don Juan!
    `;
    
    alert(orderSummary);
    
    // Limpiar carrito y formulario
    cart = [];
    updateCartCount();
    paymentForm.reset();
    closePaymentModal();
    
    // Mostrar mensaje de agradecimiento
    showSection('home');
    showNotification('¡Pedido realizado con éxito! Gracias por tu compra.');
}

// Funciones para cargar productos
function loadFeaturedProducts() {
    const featuredContainer = document.getElementById('featured-products');
    const featuredProducts = products.filter(product => product.featured);
    
    featuredContainer.innerHTML = '';
    
    featuredProducts.forEach(product => {
        const productElement = createProductElement(product);
        featuredContainer.appendChild(productElement);
    });
}

function loadMenuProducts() {
    const menuContainer = document.getElementById('menu-products');
    
    menuContainer.innerHTML = '';
    
    products.forEach(product => {
        const productElement = createProductElement(product);
        menuContainer.appendChild(productElement);
    });
}

function createProductElement(product) {
    const productElement = document.createElement('div');
    productElement.className = 'product-card';
    productElement.setAttribute('data-category', product.category);
    
    // Generar opciones de tamaño
    const sizeOptions = product.sizes.map((size, index) => `
        <div class="size-option ${index === 0 ? 'active' : ''}" data-index="${index}">
            <div class="size-name">${size.name}</div>
            <div class="size-price">$${size.price.toFixed(2)}</div>
        </div>
    `).join('');
    
    // Generar lista de ingredientes
    const ingredientsList = product.ingredients.map(ingredient => 
        `<li>${ingredient}</li>`
    ).join('');
    
    // Generar información nutricional
    const nutritionInfo = product.nutrition.map(nut => 
        `<div class="nutrition-item">
            <span>${nut.name}</span>
            <span>${nut.value}</span>
        </div>`
    ).join('');
    
    productElement.innerHTML = `
        <div class="product-img">
            <i class="fas fa-pepper-hot" style="font-size: 5rem; color: var(--color-accent);"></i>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            
            <div class="size-options">
                ${sizeOptions}
            </div>
            
            <div class="nutrition-info">
                <h4>Información Nutricional (por porción)</h4>
                <div class="nutrition-values">
                    ${nutritionInfo}
                </div>
            </div>
            
            <ul class="ingredients-list">
                ${ingredientsList}
            </ul>
            
            <div class="product-price">$${product.sizes[0].price.toFixed(2)}</div>
            <button class="add-to-cart" data-product-id="${product.id}">
                <i class="fas fa-cart-plus"></i> Agregar al Carrito
            </button>
        </div>
    `;
    
    // Event listeners para opciones de tamaño
    const sizeOptionsElements = productElement.querySelectorAll('.size-option');
    const priceElement = productElement.querySelector('.product-price');
    
    sizeOptionsElements.forEach(option => {
        option.addEventListener('click', function() {
            sizeOptionsElements.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            const sizeIndex = parseInt(this.getAttribute('data-index'));
            priceElement.textContent = `$${product.sizes[sizeIndex].price.toFixed(2)}`;
        });
    });
    
    // Event listener para agregar al carrito
    const addToCartBtn = productElement.querySelector('.add-to-cart');
    addToCartBtn.addEventListener('click', function() {
        const activeSize = productElement.querySelector('.size-option.active');
        const sizeIndex = parseInt(activeSize.getAttribute('data-index'));
        
        addToCart(product.id, sizeIndex);
    });
    
    return productElement;
}

// Filtrar productos por categoría
function filterProductsByCategory(category) {
    currentCategory = category;
    
    const productCards = document.querySelectorAll('#menu-products .product-card');
    
    productCards.forEach(card => {
        if (category === 'all' || card.getAttribute('data-category') === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
    
    // Actualizar pestañas activas
    categoryTabs.forEach(tab => {
        if (tab.getAttribute('data-category') === category) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
}

// Event listeners para pestañas de categorías
categoryTabs.forEach(tab => {
    tab.addEventListener('click', function() {
        const category = this.getAttribute('data-category');
        filterProductsByCategory(category);
    });
});

// Función para mostrar notificaciones
function showNotification(message) {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, var(--color-secondary), #00875A);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 1000;
        font-weight: 600;
        transform: translateX(150%);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animación de entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Animación de salida después de 3 segundos
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Efectos visuales adicionales
document.querySelectorAll('.btn, .add-to-cart, .category-tab, .quick-access-item').forEach(element => {
    element.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-3px)';
    });
    
    element.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// Animación de carga para productos
function animateProductCards() {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Llamar a la animación cuando se cargan los productos
setTimeout(animateProductCards, 500);
