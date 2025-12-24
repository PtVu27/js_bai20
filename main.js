
const API_URL = 'http://localhost:3000/products';

const productTable = document.getElementById("productTable");
const btnAdd = document.getElementById("btnAdd");
const nameInput = document.getElementById("productName");
const priceInput = document.getElementById("productPrice");

// Lấy danh sách sản phẩm từ server
async function fetchProducts() {
	const res = await fetch(API_URL);
	return await res.json();
}

// Hiển thị danh sách sản phẩm
async function renderProducts() {
	const products = await fetchProducts();
	productTable.innerHTML = "";
	products.forEach((p) => {
		const row = document.createElement("tr");
		row.className = "border-b hover:bg-slate-100";
		row.innerHTML = `
			<td class="p-3 border border-slate-300">${p.id}</td>
			<td class="p-3 border border-slate-300">${p.name}</td>
			<td class="p-3 border border-slate-300">${p.price.toLocaleString()}</td>
			<td class="p-3 border border-slate-300 text-center">
				<button class="btnEdit bg-yellow-400 hover:bg-yellow-500 text-white font-medium px-4 py-1 rounded mr-2 transition">Sửa</button>
				<button class="btnDelete bg-red-500 hover:bg-red-600 text-white font-medium px-4 py-1 rounded transition">Xóa</button>
			</td>
		`;
		productTable.appendChild(row);
	});
}

// Thêm sản phẩm
async function addProduct() {
	const name = nameInput.value.trim();
	const price = parseInt(priceInput.value);
	if (!name || isNaN(price) || price <= 0) {
		alert("Vui lòng nhập đầy đủ và đúng thông tin!");
		return;
	}
	btnAdd.disabled = true;
	// Lấy danh sách sản phẩm hiện tại để xác định id lớn nhất
	const products = await fetchProducts();
	let maxId = 0;
	products.forEach(p => {
		const pid = typeof p.id === 'string' ? parseInt(p.id) : p.id;
		if (!isNaN(pid) && pid > maxId) maxId = pid;
	});
	const newId = String(maxId + 1);
	await fetch(API_URL, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ id: newId, name, price })
	});
	nameInput.value = "";
	priceInput.value = "";
	await renderProducts();
	btnAdd.disabled = false;
}

// Sửa sản phẩm
async function updateProduct(button) {
	const row = button.closest("tr");
	const id = row.children[0].textContent;
	const oldName = row.children[1].textContent;
	const oldPrice = row.children[2].textContent.replace(/\D/g, "");
	const newName = prompt("Nhập tên mới:", oldName);
	const newPrice = parseInt(prompt("Nhập giá mới:", oldPrice));
	if (newName && !isNaN(newPrice)) {
		await fetch(`${API_URL}/${id}`, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: newName, price: newPrice })
		});
		renderProducts();
	}
}

// Xóa sản phẩm
async function deleteProduct(button) {
	const row = button.closest("tr");
	const id = row.children[0].textContent;
	if (confirm("Bạn có chắc muốn xóa sản phẩm này?")) {
		await fetch(`${API_URL}/${id}`, { method: "DELETE" });
		renderProducts();
	}
}

btnAdd.addEventListener("click", addProduct);

productTable.addEventListener("click", (e) => {
	if (e.target.classList.contains("btnEdit")) {
		updateProduct(e.target);
	} else if (e.target.classList.contains("btnDelete")) {
		deleteProduct(e.target);
	}
});

// Hiển thị danh sách ban đầu
renderProducts();
