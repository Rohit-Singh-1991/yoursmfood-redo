// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDdRms3eG0vo90zaKjugB1BrgGJuf1vrfg",
  authDomain: "your-sm-food.firebaseapp.com",
  projectId: "your-sm-food",
  storageBucket: "your-sm-food.firebasestorage.app",
  messagingSenderId: "876854975042",
  appId: "1:876854975042:web:bcc79b10ec442bebfa2bdb",
  measurementId: "G-GJCZ3T6SEC"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// UI Elements
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const userEmailDisplay = document.getElementById('userEmailDisplay');

// Auth State Listener
auth.onAuthStateChanged(user => {
  if (user) {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'flex';
    userEmailDisplay.textContent = user.email;
    loadProducts();
    loadCategoriesSelect();
  } else {
    loginSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
  }
});

// Login
document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPassword').value;
  const btn = document.getElementById('loginBtn');
  btn.disabled = true;
  btn.textContent = 'Logging in...';

  auth.signInWithEmailAndPassword(email, pass).then(() => {
    showToast('Logged in successfully');
    btn.disabled = false;
    btn.textContent = 'Login';
  }).catch(err => {
    alert(err.message);
    btn.disabled = false;
    btn.textContent = 'Login';
  });
});

// Logout
function logout() {
  auth.signOut();
}

// Navigation Tabs
function showTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.sidebar nav a').forEach(a => a.classList.remove('active'));
  
  document.getElementById(`tab-${tabId}`).classList.add('active');
  
  // Update sidebar active link
  const links = document.querySelectorAll('.sidebar nav a');
  if(tabId === 'products') links[0].classList.add('active');
  if(tabId === 'add') links[1].classList.add('active');
  if(tabId === 'offers') links[2].classList.add('active');
  if(tabId === 'orders') links[3].classList.add('active');
  if(tabId === 'categories') links[4].classList.add('active');

  if(tabId === 'products') loadProducts();
  if(tabId === 'offers') loadOffers();
  if(tabId === 'orders') loadOrders();
  if(tabId === 'categories') loadCategories();
}

// Show Toast
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// Load Products
function loadProducts() {
  db.collection('products').orderBy('timestamp', 'desc').get().then(async snapshot => {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';
    
    if(snapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--gray);">No products found. Add one!</td></tr>';
      return;
    }

    // Auto-heal legacy products that do not have a productId
    let maxId = 0;
    const productsToUpdate = [];
    snapshot.forEach(doc => {
      const p = doc.data();
      if (p.productId && typeof p.productId === 'number') {
        if (p.productId > maxId) {
          maxId = p.productId;
        }
      } else {
        productsToUpdate.push({ docId: doc.id, data: p });
      }
    });

    if (productsToUpdate.length > 0) {
      console.log(`Auto-healing: assigning product IDs to ${productsToUpdate.length} items...`);
      for (let i = 0; i < productsToUpdate.length; i++) {
        maxId++;
        const item = productsToUpdate[i];
        await db.collection('products').doc(item.docId).update({ productId: maxId });
        item.data.productId = maxId;
      }
      // Update the counter in database to match maxId
      await db.collection('counters').doc('productCounter').set({ count: maxId });
      showToast(`Auto-assigned product IDs to ${productsToUpdate.length} legacy items!`);
      // Reload after update
      loadProducts();
      return;
    }

    snapshot.forEach(doc => {
      const p = doc.data();
      const id = doc.id;
      const imgHtml = p.imageUrl ? `<img src="${p.imageUrl}" alt="${p.name}">` : (p.emoji ? `<span style="font-size:24px">${p.emoji}</span>` : 'No Image');
      
      tbody.innerHTML += `
        <tr>
          <td><span style="font-family:monospace; font-weight:bold; color:var(--gold);">#${p.productId || 'N/A'}</span></td>
          <td>${imgHtml}</td>
          <td><strong>${p.name}</strong><br><small style="color:var(--gray)">${p.badge || ''} ${p.isNew?'(New)':''}</small></td>
          <td style="text-transform:capitalize;">${p.category}</td>
          <td style="color:var(--gold);font-weight:bold;">₹${p.price}</td>
          <td>
            <button class="btn-edit" onclick="editProduct('${id}')">Edit</button>
            <button class="btn-danger" onclick="deleteProduct('${id}')">Delete</button>
          </td>
        </tr>
      `;
    });

    // Apply any active search filter
    filterAdminProducts();
  }).catch(err => {
    console.error("Error loading products:", err);
    alert("Error loading products. Make sure Firestore rules are set.");
  });
}

// Save Product (Add or Edit)
document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const saveBtn = document.getElementById('saveBtn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  const id = document.getElementById('editProductId').value;
  const name = document.getElementById('pName').value;
  const price = Number(document.getElementById('pPrice').value);
  const category = document.getElementById('pCategory').value;
  const desc = document.getElementById('pDesc').value;
  const badge = document.getElementById('pBadge').value;
  const isNew = document.getElementById('pIsNew').checked;
  const fileInput = document.getElementById('pImage');
  const emojiInput = document.getElementById('pEmoji').value;
  let finalImageUrl = document.getElementById('existingImageUrl').value;

  try {
    // If a new image is selected, upload it via Hostinger PHP script
    if (fileInput.files.length > 0) {
      saveBtn.textContent = 'Uploading: 50%...';
      const file = fileInput.files[0];
      const formData = new FormData();
      formData.append('image', file);
      
      try {
        const response = await fetch('upload.php', { method: 'POST', body: formData });
        const result = await response.json();
        
        if (result.success) {
          finalImageUrl = result.url;
          saveBtn.textContent = 'Saving Data...';
        } else {
          throw new Error(result.error || 'Upload failed');
        }
      } catch (err) {
        alert("Image upload failed: " + err.message + "\nMake sure upload.php is on your server.");
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Product';
        return;
      }
    }

    // Require image OR emoji for new products
    if (!id && !finalImageUrl && !emojiInput) {
      alert("Please select a product image OR enter an emoji.");
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Product';
      return;
    }

    const productData = {
      name, price, category, desc, badge, isNew,
      imageUrl: finalImageUrl,
      emoji: emojiInput,
      timestamp: new Date().toISOString()
    };

    if (id) {
      // Update existing
      delete productData.timestamp; // Don't overwrite original creation time
      await db.collection('products').doc(id).update(productData);
      showToast('Product updated successfully!');
    } else {
      // Add new
      // Generate sequential productId via transaction
      const counterRef = db.collection('counters').doc('productCounter');
      const nextProductId = await db.runTransaction(async (transaction) => {
        const doc = await transaction.get(counterRef);
        let newCount = 1;
        if (doc.exists) {
          newCount = (doc.data().count || 0) + 1;
        }
        transaction.set(counterRef, { count: newCount });
        return newCount;
      });
      productData.productId = nextProductId;
      await db.collection('products').add(productData);
      showToast('Product added successfully!');
    }

    resetForm();
    showTab('products');

  } catch (error) {
    console.error("Error saving product:", error);
    alert("Error saving product: " + error.message);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Product';
  }
});

function editProduct(id) {
  db.collection('products').doc(id).get().then(doc => {
    if (doc.exists) {
      const p = doc.data();
      document.getElementById('formTitle').textContent = 'Edit Product';
      document.getElementById('editProductId').value = doc.id;
      document.getElementById('existingImageUrl').value = p.imageUrl || '';
      
      document.getElementById('pName').value = p.name;
      document.getElementById('pPrice').value = p.price;
      document.getElementById('pCategory').value = p.category;
      document.getElementById('pDesc').value = p.desc || '';
      document.getElementById('pBadge').value = p.badge || '';
      document.getElementById('pEmoji').value = p.emoji || '';
      document.getElementById('pIsNew').checked = p.isNew || false;
      
      if (p.imageUrl) {
        document.getElementById('imagePreviewContainer').style.display = 'block';
        document.getElementById('imagePreview').src = p.imageUrl;
      } else {
        document.getElementById('imagePreviewContainer').style.display = 'none';
      }

      showTab('add');
    }
  });
}

function deleteProduct(id) {
  if (confirm("Are you sure you want to delete this product?")) {
    db.collection('products').doc(id).delete().then(() => {
      showToast('Product deleted!');
      loadProducts();
    }).catch(err => {
      alert("Error deleting product: " + err.message);
    });
  }
}

function resetForm() {
  document.getElementById('productForm').reset();
  document.getElementById('editProductId').value = '';
  document.getElementById('existingImageUrl').value = '';
  document.getElementById('pEmoji').value = '';
  document.getElementById('formTitle').textContent = 'Add New Product';
  document.getElementById('imagePreviewContainer').style.display = 'none';
  document.getElementById('imagePreview').src = '';
}

// ========== OFFERS ==========
function loadOffers() {
  db.collection('offers').orderBy('timestamp', 'desc').get().then(snapshot => {
    const tbody = document.getElementById('offersTableBody');
    tbody.innerHTML = '';
    if(snapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--gray);">No offers found. Add one!</td></tr>';
      return;
    }
    snapshot.forEach(doc => {
      const o = doc.data();
      tbody.innerHTML += `
        <tr>
          <td><span class="offer-badge ${o.bgColor==='gold-bg'?'gold':o.bgColor==='red-bg'?'red':'green'}">${o.badge}</span></td>
          <td><strong>${o.title}</strong><br><small style="color:var(--gray)">${o.discount}</small></td>
          <td>${o.bgColor}</td>
          <td>
            <button class="btn-edit" onclick="editOffer('${doc.id}')">Edit</button>
            <button class="btn-danger" onclick="deleteOffer('${doc.id}')">Delete</button>
          </td>
        </tr>
      `;
    });
  }).catch(err => {
    console.error("Error loading offers:", err);
    document.getElementById('offersTableBody').innerHTML = `<tr><td colspan="4" style="color:red;text-align:center;">Error loading offers: ${err.message}</td></tr>`;
  });
}

document.getElementById('offerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('saveOfferBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';
  
  const id = document.getElementById('oId').value;
  const data = {
    title: document.getElementById('oTitle').value,
    discount: document.getElementById('oDiscount').value,
    badge: document.getElementById('oBadge').value,
    emoji: document.getElementById('oEmoji').value,
    desc: document.getElementById('oDesc').value,
    bgColor: document.getElementById('oBgColor').value,
    timestamp: new Date().toISOString()
  };

  try {
    if (id) {
      delete data.timestamp;
      await db.collection('offers').doc(id).update(data);
      showToast('Offer updated!');
    } else {
      await db.collection('offers').add(data);
      showToast('Offer added!');
    }
    document.getElementById('offerForm').reset();
    document.getElementById('oId').value = '';
    document.getElementById('offerFormContainer').style.display = 'none';
    loadOffers();
  } catch (err) { alert(err.message); }
  finally { btn.disabled = false; btn.textContent = 'Save Offer'; }
});

function editOffer(id) {
  db.collection('offers').doc(id).get().then(doc => {
    if (doc.exists) {
      const o = doc.data();
      document.getElementById('oId').value = doc.id;
      document.getElementById('oTitle').value = o.title;
      document.getElementById('oDiscount').value = o.discount;
      document.getElementById('oBadge').value = o.badge;
      document.getElementById('oEmoji').value = o.emoji;
      document.getElementById('oDesc').value = o.desc;
      document.getElementById('oBgColor').value = o.bgColor;
      document.getElementById('offerFormContainer').style.display = 'block';
      showTab('offers');
    }
  });
}

function deleteOffer(id) {
  if (confirm("Delete this offer?")) {
    db.collection('offers').doc(id).delete().then(() => {
      showToast('Offer deleted'); loadOffers();
    });
  }
}

// ========== ORDERS ==========
function loadOrders() {
  db.collection('orders').orderBy('timestamp', 'desc').get().then(snapshot => {
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = '';
    
    if(snapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--gray);padding:30px;">No orders placed yet.</td></tr>';
      return;
    }
    
    snapshot.forEach(doc => {
      const order = doc.data();
      const id = doc.id;
      
      // Format items list
      const itemsHtml = order.items.map(item => {
        const imgHtml = item.imageUrl ? 
          `<a href="${item.imageUrl}" target="_blank"><img src="${item.imageUrl}" style="width:32px;height:32px;object-fit:cover;border-radius:4px;vertical-align:middle;margin-right:6px;border:1px solid rgba(212,175,55,0.3);" title="Click to view design"></a>` : 
          `<span style="font-size:18px;margin-right:6px;vertical-align:middle;">${item.emoji}</span>`;
        return `<div style="margin-bottom:8px;font-size:0.85rem;">${imgHtml} ${item.qty}x <strong>${item.name}</strong> (₹${item.price})</div>`;
      }).join('');
      
      const date = new Date(order.timestamp).toLocaleString();
      
      // Status selector
      const statusSelect = `
        <select class="status-select" onchange="updateOrderStatus('${id}', this.value)" style="background:var(--black3);color:var(--white);border:1px solid rgba(212,175,55,0.25);padding:6px 10px;border-radius:6px;outline:none;cursor:pointer;font-family:var(--font-body);font-size:0.8rem;">
          <option value="Pending" ${order.status==='Pending'?'selected':''}>⏳ Pending</option>
          <option value="Delivered" ${order.status==='Delivered'?'selected':''}>✅ Delivered</option>
          <option value="Cancelled" ${order.status==='Cancelled'?'selected':''}>❌ Cancelled</option>
        </select>
      `;
      
      tbody.innerHTML += `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
          <td><span style="font-family:monospace;font-weight:bold;color:var(--gold);font-size:1rem;">#${order.orderId || 'N/A'}</span><br><small style="color:var(--gray);font-size:0.75rem;">${date}</small></td>
          <td>
            <strong style="font-size:0.9rem;">${order.customerName}</strong><br>
            <a href="tel:${order.customerPhone}" style="color:var(--gold);text-decoration:none;font-size:0.85rem;font-weight:600;">📞 ${order.customerPhone}</a><br>
            <small style="color:var(--gray);display:block;margin-top:4px;font-size:0.78rem;line-height:1.3;max-width:220px;">📍 ${order.customerAddress}</small>
          </td>
          <td>${itemsHtml}</td>
          <td style="color:var(--gold);font-weight:bold;font-size:1rem;">₹${order.total}</td>
          <td>${statusSelect}</td>
          <td>
            <button class="btn-danger" onclick="deleteOrder('${id}')" style="padding:6px 10px;font-size:0.75rem;border-radius:6px;">Delete</button>
          </td>
        </tr>
      `;
    });
  }).catch(err => {
    console.error("Error loading orders:", err);
    document.getElementById('ordersTableBody').innerHTML = `<tr><td colspan="6" style="color:red;text-align:center;padding:20px;">Error loading orders: ${err.message}</td></tr>`;
  });
}

function updateOrderStatus(id, newStatus) {
  db.collection('orders').doc(id).update({ status: newStatus }).then(() => {
    showToast(`Order status updated to ${newStatus}`);
  }).catch(err => {
    alert("Error updating status: " + err.message);
  });
}

function deleteOrder(id) {
  if (confirm("Are you sure you want to delete this order?")) {
    db.collection('orders').doc(id).delete().then(() => {
      showToast('Order deleted!');
      loadOrders();
    }).catch(err => {
      alert("Error deleting order: " + err.message);
    });
  }
}

// ========== PRODUCT SEARCH & CATEGORIES ==========
function filterAdminProducts() {
  const queryInput = document.getElementById('adminSearchInput');
  if (!queryInput) return;
  const query = queryInput.value.toLowerCase().trim();
  const rows = document.querySelectorAll('#productsTableBody tr');
  
  rows.forEach(row => {
    if (row.cells.length < 5) return;
    
    const idText = row.cells[0].textContent.toLowerCase();
    const nameText = row.cells[2].textContent.toLowerCase();
    const catText = row.cells[3].textContent.toLowerCase();
    
    if (idText.includes(query) || nameText.includes(query) || catText.includes(query)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

async function loadCategories() {
  const tbody = document.getElementById('categoriesTableBody');
  tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--gray);padding:30px;">Loading categories...</td></tr>';

  try {
    // 1. Fetch categories
    let categoriesList = [];
    const catSnap = await db.collection('categories').get();
    catSnap.forEach(doc => {
      categoriesList.push({ id: doc.id, ...doc.data() });
    });

    // Seeding fallback if categories is empty
    if (categoriesList.length === 0) {
      const defaultCategories = [
        { id: 'cake', name: 'Cakes', emoji: '🎂' },
        { id: 'pizza', name: 'Pizza', emoji: '🍕' },
        { id: 'fastfood', name: 'Fast Food', emoji: '🍔' },
        { id: 'hotelfood', name: 'Indian & Thali', emoji: '🍛' },
        { id: 'sweet', name: 'Sweets', emoji: '🍬' },
        { id: 'drinks', name: 'Ice Cream & Shakes', emoji: '🥤' },
        { id: 'accessories', name: 'Party Decor', emoji: '🎈' }
      ];
      // Seed Firestore in background
      for (const cat of defaultCategories) {
        await db.collection('categories').doc(cat.id).set(cat);
      }
      categoriesList = defaultCategories;
    }
    
    window.categories = categoriesList;

    // Update the Add Product dropdown select options
    const select = document.getElementById('pCategory');
    if (select) {
      select.innerHTML = categoriesList.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
    }

    // 2. Fetch all products to find fallbacks
    const prodSnap = await db.collection('products').get();
    const prods = [];
    prodSnap.forEach(doc => prods.push(doc.data()));

    tbody.innerHTML = '';
    
    categoriesList.forEach(cat => {
      let displayImageHtml = '';
      let sourceText = '';
      let sourceClass = '';
      let imgUrl = '';

      if (cat.imageUrl) {
        imgUrl = cat.imageUrl;
        displayImageHtml = `<img src="${imgUrl}" style="width:50px;height:50px;object-fit:cover;border-radius:8px;">`;
        sourceText = '✨ Custom Uploaded';
        sourceClass = 'color:var(--gold);font-weight:bold;';
      } else {
        const prod = prods.find(p => p.category === cat.id && p.imageUrl);
        if (prod) {
          imgUrl = prod.imageUrl;
          displayImageHtml = `<img src="${imgUrl}" style="width:50px;height:50px;object-fit:cover;border-radius:8px;opacity:0.75;">`;
          sourceText = '📦 Product Image (Fallback)';
          sourceClass = 'color:var(--gray);';
        } else {
          displayImageHtml = `<span style="font-size:2rem;">${cat.emoji || '🍔'}</span>`;
          sourceText = '🍔 Emoji (Fallback)';
          sourceClass = 'color:var(--gray);';
        }
      }

      const resetBtnHtml = cat.imageUrl ? 
        `<button class="btn-secondary" onclick="resetCategoryImg('${cat.id}')" style="padding:6px 12px;font-size:0.8rem;border-radius:6px;margin-right:5px;">Reset Img</button>` : 
        '';

      const deleteBtnHtml = `<button class="btn-danger" onclick="deleteCategory('${cat.id}')" style="padding:6px 12px;font-size:0.8rem;border-radius:6px;">Delete</button>`;

      tbody.innerHTML += `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
          <td><strong style="font-size:1rem;color:var(--white);">${cat.name} ${cat.emoji || ''}</strong><br><small style="color:var(--gray);font-family:monospace;">Slug: ${cat.id}</small></td>
          <td>${displayImageHtml}</td>
          <td><span style="${sourceClass}">${sourceText}</span></td>
          <td>
            <div style="display:flex;gap:10px;align-items:center;">
              <input type="file" id="catFile_${cat.id}" accept="image/png, image/jpeg, image/webp" style="font-size:0.8rem;width:180px;">
              <button class="btn-edit" id="catBtn_${cat.id}" onclick="saveCategoryImg('${cat.id}')" style="padding:6px 12px;font-size:0.8rem;">Upload</button>
            </div>
          </td>
          <td>
            <div style="display:flex;gap:5px;">
              ${resetBtnHtml}
              ${deleteBtnHtml}
            </div>
          </td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("Error loading categories:", err);
    tbody.innerHTML = `<tr><td colspan="5" style="color:red;text-align:center;padding:20px;">Error loading categories: ${err.message}</td></tr>`;
  }
}

async function saveCategoryImg(cat) {
  const fileInput = document.getElementById(`catFile_${cat}`);
  const btn = document.getElementById(`catBtn_${cat}`);
  if (!fileInput || fileInput.files.length === 0) {
    alert("Please select a file to upload first!");
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Uploading...';

  try {
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('upload.php', { method: 'POST', body: formData });
    const result = await response.json();

    if (result.success) {
      await db.collection('categories').doc(cat).update({
        imageUrl: result.url
      });
      showToast('Category image updated successfully!');
      loadCategories();
    } else {
      throw new Error(result.error || 'Upload failed');
    }
  } catch (err) {
    console.error("Error uploading category image:", err);
    alert("Upload failed: " + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Upload';
  }
}

async function resetCategoryImg(cat) {
  if (confirm(`Are you sure you want to reset the image for category '${cat}' to its default?`)) {
    try {
      await db.collection('categories').doc(cat).update({
        imageUrl: firebase.firestore.FieldValue.delete()
      });
      showToast('Category image reset to default.');
      loadCategories();
    } catch (err) {
      alert("Error resetting category image: " + err.message);
    }
  }
}

async function deleteCategory(catId) {
  if (confirm(`Are you sure you want to delete the category '${catId}'? Any products in this category will no longer be filterable by it.`)) {
    try {
      await db.collection('categories').doc(catId).delete();
      showToast('Category deleted successfully!');
      loadCategories();
    } catch (err) {
      alert("Error deleting category: " + err.message);
    }
  }
}

async function loadCategoriesSelect() {
  const select = document.getElementById('pCategory');
  if (!select) return;
  try {
    let categoriesList = [];
    const catSnap = await db.collection('categories').get();
    catSnap.forEach(doc => {
      categoriesList.push({ id: doc.id, ...doc.data() });
    });
    
    if (categoriesList.length === 0) {
      categoriesList = [
        { id: 'cake', name: 'Cakes', emoji: '🎂' },
        { id: 'pizza', name: 'Pizza', emoji: '🍕' },
        { id: 'fastfood', name: 'Fast Food', emoji: '🍔' },
        { id: 'hotelfood', name: 'Indian & Thali', emoji: '🍛' },
        { id: 'sweet', name: 'Sweets', emoji: '🍬' },
        { id: 'drinks', name: 'Ice Cream & Shakes', emoji: '🥤' },
        { id: 'accessories', name: 'Party Decor', emoji: '🎈' }
      ];
    }
    
    select.innerHTML = categoriesList.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
  } catch (err) {
    console.error("Error loading categories select:", err);
  }
}

// Add New Category submit handler
document.addEventListener('DOMContentLoaded', () => {
  setupCategoryForm();
});

// Run immediately as well since DOM might already be loaded
setupCategoryForm();

function setupCategoryForm() {
  const catForm = document.getElementById('categoryForm');
  if (catForm && !catForm.dataset.listenerAttached) {
    catForm.dataset.listenerAttached = "true";
    catForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('saveCatBtn');
      btn.disabled = true;
      btn.textContent = 'Saving...';
      
      const name = document.getElementById('catFormName').value.trim();
      const emoji = document.getElementById('catFormEmoji').value.trim();
      const fileInput = document.getElementById('catFormImage');
      
      // Generate id/slug: lowercase, alphanumeric and dashes only
      const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      
      if (!id) {
        alert("Invalid category name.");
        btn.disabled = false;
        btn.textContent = 'Add Category';
        return;
      }

      try {
        let imageUrl = '';
        if (fileInput.files.length > 0) {
          btn.textContent = 'Uploading image...';
          const file = fileInput.files[0];
          const formData = new FormData();
          formData.append('image', file);
          
          const response = await fetch('upload.php', { method: 'POST', body: formData });
          const result = await response.json();
          if (result.success) {
            imageUrl = result.url;
          } else {
            throw new Error(result.error || 'Upload failed');
          }
        }

        const categoryData = {
          id: id,
          name: name,
          emoji: emoji,
          imageUrl: imageUrl,
          timestamp: new Date().toISOString()
        };

        await db.collection('categories').doc(id).set(categoryData);
        showToast('New category added successfully!');
        catForm.reset();
        loadCategories();
      } catch (error) {
        console.error("Error adding category:", error);
        alert("Error adding category: " + error.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Add Category';
      }
    });
  }
}

function importDefaultProducts() {
  if (confirm('Do you want to import the 99 original products?')) {
    const oldProducts = [
      { name:'Matka 1 Kg Cake', emoji:'🎂', price:799, desc:'Premium Matka Cake', category:'cake', badge:'Premium' },
      { name:'Matka Cake Half Kg', emoji:'🎂', price:499, desc:'Delicious Matka Cake', category:'cake', badge:'' },
      { name:'Butterscotch 1 Kg Cake', emoji:'🎂', price:499, desc:'Classic Butterscotch', category:'cake', badge:'' },
      { name:'Pineapple 1 Kg Cake', emoji:'🍍', price:499, desc:'Fresh Pineapple flavor', category:'cake', badge:'' },
      { name:'Chocolate 1 Kg Cake', emoji:'🍫', price:499, desc:'Rich Chocolate Cake', category:'cake', badge:'Best Seller' },
      { name:'Black Forest 1 Kg Cake', emoji:'🍒', price:499, desc:'Classic Black Forest', category:'cake', badge:'' },
      { name:'Red Forest 1 Kg Cake', emoji:'🍓', price:499, desc:'Red Forest delight', category:'cake', badge:'' },
      { name:'Strawberry 1 Kg Cake', emoji:'🍓', price:499, desc:'Fresh Strawberry Cake', category:'cake', badge:'' },
      { name:'Red Velvet 1 Kg Cake', emoji:'🍰', price:799, desc:'Premium Red Velvet', category:'cake', badge:'Popular' },
      { name:'Red Choco 1 Kg Cake', emoji:'🍫', price:999, desc:'Red Velvet & Chocolate mix', category:'cake', badge:'' },
      { name:'1 Kg Premium Cake', emoji:'🎂', price:999, desc:'Chef special premium cake', category:'cake', badge:'Premium' },
      { name:'Quality 100% Cake 1 Kg', emoji:'🎂', price:499, desc:'Best quality fresh cake', category:'cake', badge:'' },
      { name:'Full Chocolate 1 Kg Premium Cake', emoji:'🍫', price:1199, desc:'Loaded with premium chocolate', category:'cake', badge:'Premium' },
      { name:'Chocolate 1 Kg Premium Cake', emoji:'🍫', price:499, desc:'Premium Chocolate Cake', category:'cake', badge:'' },
      { name:'Butterscotch 1 Kg Premium Cake', emoji:'🎂', price:499, desc:'Premium Butterscotch Cake', category:'cake', badge:'' },
      { name:'Pineapple Half Kg Cake', emoji:'🍍', price:499, desc:'Fresh Pineapple half kg', category:'cake', badge:'' },
      { name:'2 Kg Cake', emoji:'🎂', price:1799, desc:'2 Kg Party Cake', category:'cake', badge:'' },
      { name:'Chocolate 2 Kg Cake', emoji:'🍫', price:999, desc:'2 Kg Chocolate Cake', category:'cake', badge:'' },
      { name:'Strawberry 2 Kg Cake', emoji:'🍓', price:799, desc:'2 Kg Strawberry Cake', category:'cake', badge:'' },
      { name:'2 Kg Heart Cake', emoji:'❤️', price:1799, desc:'Special Heart Shaped 2 Kg Cake', category:'cake', badge:'Special' },
      { name:'3 Kg Cake', emoji:'🎂', price:1199, desc:'3 Kg Celebration Cake', category:'cake', badge:'' },
      { name:'3 Kg Birthday Cake', emoji:'🎉', price:799, desc:'3 Kg Birthday Cake', category:'cake', badge:'' },
      { name:'Pineapple 3 Kg Cake', emoji:'🍍', price:899, desc:'3 Kg Pineapple Cake', category:'cake', badge:'' },
      { name:'3 Kg Designer Cake', emoji:'🎀', price:1299, desc:'Premium Designer Cake', category:'cake', badge:'Designer' },
      { name:'4 Kg Cake', emoji:'🎂', price:1599, desc:'4 Kg Big Party Cake', category:'cake', badge:'' },
      { name:'5 Kg Cake', emoji:'🎂', price:1499, desc:'5 Kg Celebration Cake', category:'cake', badge:'' },
      { name:'5 Kg Chocolate Cake', emoji:'🍫', price:1299, desc:'5 Kg Chocolate Party Cake', category:'cake', badge:'' },
      { name:'10 Kg Cake', emoji:'🎂', price:1899, desc:'10 Kg Grand Celebration Cake', category:'cake', badge:'Mega' },
      { name:'Tomato Small Pizza', emoji:'🍅', price:149, desc:'Fresh tomato on cheese base', category:'pizza', badge:'' },
      { name:'Capsicum Small Pizza', emoji:'🫑', price:149, desc:'Fresh capsicum pizza', category:'pizza', badge:'' },
      { name:'Onion Small Pizza', emoji:'🧅', price:155, desc:'Crispy onion pizza', category:'pizza', badge:'' },
      { name:'Paneer Tomato Small Pizza', emoji:'🍕', price:199, desc:'Paneer and tomato loaded', category:'pizza', badge:'' },
      { name:'Onion Capsicum Small Pizza', emoji:'🍕', price:199, desc:'Onion and capsicum mix', category:'pizza', badge:'' },
      { name:'Golden Corn Small Pizza', emoji:'🌽', price:169, desc:'Sweet corn pizza', category:'pizza', badge:'' },
      { name:'Paneer Golden Corn Small Pizza', emoji:'🍕', price:199, desc:'Paneer and corn combo', category:'pizza', badge:'' },
      { name:'Paneer Capsicum Small Pizza', emoji:'🫑', price:199, desc:'Paneer with capsicum', category:'pizza', badge:'' },
      { name:'Paneer Onion Small Pizza', emoji:'🧅', price:199, desc:'Paneer and onion', category:'pizza', badge:'' },
      { name:'Golden Corn Onion Small Pizza', emoji:'🌽', price:199, desc:'Corn and onion mix', category:'pizza', badge:'' },
      { name:'Mix Veg Pizza Small', emoji:'🥗', price:299, desc:'Loaded mix vegetables', category:'pizza', badge:'Veggie' },
      { name:'Paneer Mix Veg Small Pizza', emoji:'🍕', price:299, desc:'Paneer and mix vegetables', category:'pizza', badge:'' },
      { name:'Full Mix Veg Small Pizza', emoji:'🍕', price:349, desc:'Fully loaded mix veg', category:'pizza', badge:'Loaded' },
      { name:'Red Pepper Paneer Mix Veg Pizza', emoji:'🌶️', price:399, desc:'Spicy red pepper with paneer', category:'pizza', badge:'Spicy' },
      { name:'Steam Momos', emoji:'🥟', price:149, desc:'Hot steamed momos', category:'fastfood', badge:'Hot' },
      { name:'6 Samosa', emoji:'🥠', price:199, desc:'Crispy hot samosas', category:'fastfood', badge:'' },
      { name:'Burger', emoji:'🍔', price:149, desc:'Classic veg burger', category:'fastfood', badge:'' },
      { name:'Cheese Burger', emoji:'🍔', price:249, desc:'Loaded cheese burger', category:'fastfood', badge:'' },
      { name:'Egg Roll', emoji:'🌯', price:149, desc:'Tasty egg roll', category:'fastfood', badge:'' },
      { name:'Masala Dosa', emoji:'🥞', price:199, desc:'Crispy masala dosa', category:'fastfood', badge:'' },
      { name:'Bread Pakoda Sada', emoji:'🥪', price:149, desc:'Plain bread pakoda', category:'fastfood', badge:'' },
      { name:'Noodles Half', emoji:'🍜', price:149, desc:'Half portion veg noodles', category:'fastfood', badge:'' },
      { name:'Noodles Full', emoji:'🍜', price:249, desc:'Full portion veg noodles', category:'fastfood', badge:'' },
      { name:'Chilly Potato Half', emoji:'🍟', price:149, desc:'Spicy chilly potato half', category:'fastfood', badge:'' },
      { name:'Chilly Potato Full', emoji:'🍟', price:249, desc:'Spicy chilly potato full', category:'fastfood', badge:'' },
      { name:'4 Breads Sandwich', emoji:'🥪', price:180, desc:'Big 4-bread veg sandwich', category:'fastfood', badge:'' },
      { name:'Chap 5 Piece', emoji:'🍖', price:199, desc:'Delicious soya chap', category:'fastfood', badge:'' },
      { name:'Pau Bhaji', emoji:'🥘', price:199, desc:'Spicy pav bhaji with butter', category:'fastfood', badge:'Popular' },
      { name:'Chole Bhature', emoji:'🍛', price:159, desc:'Classic chole bhature', category:'fastfood', badge:'' },
      { name:'Popcorn', emoji:'🍿', price:99, desc:'Hot butter popcorn', category:'fastfood', badge:'' },
      { name:'Khane Ki Thali', emoji:'🍱', price:399, desc:'Complete Indian meal thali', category:'hotelfood', badge:'Meal' },
      { name:'4 Roti 2 Sabji Aur Salad', emoji:'🍛', price:159, desc:'Mini meal combo', category:'hotelfood', badge:'' },
      { name:'Matter Paneer 6 Roti', emoji:'🍲', price:399, desc:'Matar paneer with 6 rotis', category:'hotelfood', badge:'' },
      { name:'Sahi Paneer 6 Roti', emoji:'🍲', price:399, desc:'Shahi paneer with 6 rotis', category:'hotelfood', badge:'' },
      { name:'Dal Makhani 6 Roti', emoji:'🍲', price:399, desc:'Dal makhani with 6 rotis', category:'hotelfood', badge:'' },
      { name:'Mix Veg 6 Roti', emoji:'🍲', price:399, desc:'Mix veg with 6 rotis', category:'hotelfood', badge:'' },
      { name:'Soya Chap 6 Roti', emoji:'🍲', price:399, desc:'Soya chap with 6 rotis', category:'hotelfood', badge:'' },
      { name:'Do Chur Chur Naan Shahi Paneer', emoji:'🫓', price:249, desc:'Chur chur naan with shahi paneer', category:'hotelfood', badge:'Special' },
      { name:'Do Tandoori Shahi Paneer Dal Makhani', emoji:'🍛', price:249, desc:'Tandoori combo meal', category:'hotelfood', badge:'' },
      { name:'Chole Kulcha', emoji:'🫓', price:159, desc:'Classic chole kulche', category:'hotelfood', badge:'' },
      { name:'Puri Sabji', emoji:'🫓', price:99, desc:'Puri with spicy aloo sabji', category:'hotelfood', badge:'' },
      { name:'Biryani 500 Gram', emoji:'🍚', price:149, desc:'Aromatic veg biryani', category:'hotelfood', badge:'' },
      { name:'Butter Roti 10 Piece', emoji:'🫓', price:199, desc:'10 pieces of hot butter roti', category:'hotelfood', badge:'' },
      { name:'Tandoori Roti 10 Piece', emoji:'🫓', price:149, desc:'10 pieces tandoori roti', category:'hotelfood', badge:'' },
      { name:'Kadi Pakoda Half', emoji:'🍲', price:189, desc:'Traditional Punjabi kadhi pakoda', category:'hotelfood', badge:'' },
      { name:'Rasgulla 1 Kg', emoji:'⚪', price:399, desc:'1 Kg fresh rasgulla', category:'sweet', badge:'' },
      { name:'Gulab Jamun 1 Kg', emoji:'🟫', price:399, desc:'1 Kg hot gulab jamun', category:'sweet', badge:'' },
      { name:'Rasmalai 1 Piece', emoji:'🍮', price:59, desc:'Fresh spongy rasmalai', category:'sweet', badge:'' },
      { name:'Ghevar 1 Kg', emoji:'🍩', price:350, desc:'Traditional Rajasthani ghevar', category:'sweet', badge:'' },
      { name:'Ghevar Special 1 Kg', emoji:'🍩', price:799, desc:'Special rich ghevar', category:'sweet', badge:'Premium' },
      { name:'Besan Ke 1 Kg Laddu', emoji:'🟡', price:280, desc:'Pure desi ghee besan laddu', category:'sweet', badge:'' },
      { name:'Bundi Ke 1 Kg Laddu', emoji:'🟠', price:280, desc:'Fresh bundi laddu', category:'sweet', badge:'' },
      { name:'1 Kg Mava', emoji:'🥛', price:599, desc:'Pure fresh mava/khoya', category:'sweet', badge:'' },
      { name:'All Shake Available Juice', emoji:'🍹', price:149, desc:'Refreshing fruit shake/juice', category:'drinks', badge:'' },
      { name:'Mango Shake', emoji:'🥭', price:149, desc:'Thick fresh mango shake', category:'drinks', badge:'' },
      { name:'Cold Coffee', emoji:'🧋', price:299, desc:'Creamy cold coffee with ice cream', category:'drinks', badge:'' },
      { name:'Vanilla Ice Cream 250gm', emoji:'🍦', price:299, desc:'Classic vanilla ice cream', category:'drinks', badge:'' },
      { name:'Strawberry Ice Cream 250gm', emoji:'🍧', price:299, desc:'Strawberry flavor ice cream', category:'drinks', badge:'' },
      { name:'Pineapple Ice Cream 250gm', emoji:'🍨', price:299, desc:'Pineapple flavor ice cream', category:'drinks', badge:'' },
      { name:'Butterscotch Ice Cream 250gm', emoji:'🍦', price:299, desc:'Butterscotch flavor ice cream', category:'drinks', badge:'' },
      { name:'Ice Cream', emoji:'🍦', price:99, desc:'Single scoop ice cream', category:'drinks', badge:'' },
      { name:'Candle Per Letter', emoji:'🕯️', price:15, desc:'Birthday letter candles', category:'accessories', badge:'' },
      { name:'Letter Balloon Per Letter', emoji:'🎈', price:40, desc:'Foil letter balloons', category:'accessories', badge:'' },
      { name:'Balloon Pack', emoji:'🎈', price:89, desc:'Pack of colorful balloons', category:'accessories', badge:'' },
      { name:'Happy Birthday Balloons', emoji:'🎈', price:199, desc:'Happy birthday balloon set', category:'accessories', badge:'' },
      { name:'Happy Anniversary Balloon', emoji:'🎈', price:199, desc:'Happy anniversary balloon set', category:'accessories', badge:'' },
      { name:'Happy Birthday Reels Decoration', emoji:'🎉', price:199, desc:'Birthday decoration props', category:'accessories', badge:'' },
      { name:'Jalar Birthday Decoration', emoji:'🎊', price:79, desc:'Decorative jalar', category:'accessories', badge:'' },
      { name:'Cap Birthday', emoji:'🧢', price:49, desc:'Birthday party caps', category:'accessories', badge:'' },
      { name:'Party Pop', emoji:'🎉', price:199, desc:'Party popper spray', category:'accessories', badge:'' },
      { name:'Toppy 100 Piece', emoji:'🍬', price:89, desc:'100 pieces of toffees/candies', category:'accessories', badge:'' }
    ];

    showToast('Importing 99 products...');
    let batch = db.batch();
    let count = 0;
    let nextId = 1;
    
    oldProducts.forEach((p, idx) => {
      const docRef = db.collection('products').doc();
      batch.set(docRef, { 
        ...p, 
        productId: nextId++, 
        imageUrl: '', 
        isNew: false, 
        timestamp: new Date().toISOString() 
      });
      count++;
      if (count === 50 || idx === oldProducts.length - 1) {
        const currentIdx = idx;
        batch.commit().then(() => {
          if (currentIdx === oldProducts.length - 1) {
            db.collection('counters').doc('productCounter').set({ count: nextId - 1 });
            showToast('99 Products imported successfully!');
            setTimeout(() => loadProducts(), 1000);
          }
        });
        batch = db.batch();
        count = 0;
      }
    });
  }
}
