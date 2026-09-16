const fs = require('fs');

const projectId = "your-sm-food";
const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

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

const offers = [
  {
    title: 'First Order', discount: '20% OFF', badge: '🔥 Hot Deal', emoji: '🎉',
    desc: 'New customers get flat 20% off on their first order.', bgColor: 'gold-bg'
  },
  {
    title: 'Weekend Special', discount: '15% OFF', badge: '⏰ Limited', emoji: '🍕',
    desc: 'Every Saturday & Sunday — enjoy 15% off on all pizza orders.', bgColor: 'red-bg'
  },
  {
    title: 'Cake + Sweets', discount: 'Combo', badge: '🎂 Celebrate', emoji: '🍬',
    desc: 'Order any cake with sweets and get free home delivery.', bgColor: 'dark-bg'
  }
];

function toFirestoreType(val) {
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'number') return { integerValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  return { stringValue: String(val) };
}

async function uploadCollection(collectionName, dataArray) {
  for (const item of dataArray) {
    const fields = {};
    for (const [key, value] of Object.entries(item)) {
      fields[key] = toFirestoreType(value);
    }
    // Add missing default fields
    if(collectionName === 'products') {
      fields['imageUrl'] = { stringValue: '' };
      fields['isNew'] = { booleanValue: false };
    }
    // Set dummy timestamp
    fields['timestamp'] = { timestampValue: new Date().toISOString() };

    const body = JSON.stringify({ fields });
    
    try {
      const res = await fetch(`${baseUrl}/${collectionName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      if(!res.ok) {
        console.log(`Failed to upload ${item.name || item.title}`, await res.text());
      } else {
        console.log(`Uploaded ${item.name || item.title}`);
      }
    } catch(e) {
      console.log('Error', e);
    }
  }
}

async function main() {
  console.log('Starting upload...');
  await uploadCollection('products', oldProducts);
  await uploadCollection('offers', offers);
  console.log('Done!');
}
main();
