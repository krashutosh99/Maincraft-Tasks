import axios from "axios";
import ProductCard from "./ProductCard";
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_BACKEND_URL;
const emptyForm = {
  product_id: "", title: "", description: "", category: "", price: "", discountPerentage: "", rating: "", 
  stock: "", tags: "", images: ""
};

const Products = () => {
  
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // [1.] Function to fetch all products data from DB
  const fetchProductsFromDB = async () => {
    try {
      const response = await axios.get(`${API_URL}/products`); // GET -> '/products'  
      //console.log("All Products From DB :", response.data);
      setProducts(response.data.products);
      setLoading(false);
    } 
    catch(err) {
      //console.log("Error Encountered :", err.message);
      setError(err.response?.data?.message || err.message);
    }
  }

  useEffect(() => { fetchProductsFromDB() }, []);

  // [2.] Function to change formValues whenever required
  const changeForm = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  // [3.] Function to open new form while creating a product
  const openNewForm = () => {
    setEditingProduct(null); 
    setForm(emptyForm); setError(""); 
    setShowForm(true);
  };

  // [4.] Function to show edit form while editing a product
  const openEditForm = (product) => {
    setEditingProduct(product);
    setForm({
      product_id: product.product_id ?? "",
      title: product.title ?? "",
      description: product.description ?? "",
      category: product.category ?? "",
      price: product.price ?? "",
      discountPerentage: product.discountPerentage ?? product.discountPercentage ?? "",
      rating: product.rating ?? "",
      stock: product.stock ?? "",
      tags: product.tags?.join(", ") ?? "",
      images: product.images?.join("\n") ?? "",
    });
    setError("");
    setShowForm(true);
  };

  // [5.] Function to save product details after editing
  const saveProduct = async (event) => {
    event.preventDefault();
    setError("");
    const productData = {
      product_id: Number(form.product_id),
      title: form.title,
      description: form.description,
      category: form.category,
      price: Number(form.price),
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      images: form.images.split(/[\n,]/).map((image) => image.trim()).filter(Boolean),
    };

    // Leaving optional fields out when blank so MongoDB can use its defaults.
    ["discountPerentage", "rating", "stock"].forEach((field) => {
      if (form[field] !== "") productData[field] = Number(form[field]);
    });

    try {
      if (editingProduct) {
        const response = await axios.put(`${API_URL}/products/${editingProduct._id}`, productData); // PUT -> '/products/:id' [Update]
        setProducts(products.map((product) =>
          product._id === editingProduct._id ? response.data.product : product,
        ));
      } 
      else {
        const response = await axios.post(`${API_URL}/products`, productData); // POST -> '/products' [Create]
        setProducts([...products, response.data.product]);
      }
      setShowForm(false);
    } 
    catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  // [6.] Function to show all details of a single product
  const viewProduct = async (id) => {
    setError("");
    try {
      const response = await axios.get(`${API_URL}/products/${id}`); // GET -> '/products/:id' [Read]
      setSelectedProduct(response.data.product);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  // [7.] Function to delete a single product from DB
  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.title}"?`)) 
      return;
    setError("");
    try {
      await axios.delete(`${API_URL}/products/${product._id}`); // DELETE -> '/products/:id' [Delete]
      setProducts(products.filter((item) => item._id !== product._id));
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  {error && <p role="alert" className="mb-4 text-red-700"> {error} </p>}
  {loading && <p className="text-4xl text-center"> Loading products...</p> }
  {!loading && products.length === 0 && <p className="text-4xl text-center"> No products found ! </p>}

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-4xl font-bold"> All Products </h1>
          <button type="button" onClick={openNewForm} className="rounded-lg bg-black px-4 py-2 text-white">
            Add product
          </button>
        </div>

        <div className="flex flex-wrap gap-4">
          {products.map((product) => (
            <article key={product._id} className="flex basis-96 gap-4 rounded-lg bg-white p-4 shadow">
              {product.images?.[0] && (
                <img src={product.images[0]} alt={product.title} className="h-28 w-28 rounded-md object-cover"/>
              )}

              <div className="space-y-2">
                <h2 className="text-lg font-bold"> {product.title} </h2>
                <p> Product ID : {product.product_id} </p>
                <p> Category : {product.category} </p>
                <div className="flex gap-x-2">
                  <button type="button" onClick={() => viewProduct(product._id)} 
                    className="text-sm rounded bg-black px-2 py-1 text-white cursor-pointer">
                    More Info
                  </button> 
                  <button type="button" onClick={() => openEditForm(product)} 
                    className="text-sm rounded bg-black px-3 py-1 text-white cursor-pointer">
                    Edit
                  </button> 
                  <button type="button" onClick={() => deleteProduct(product)} 
                    className="text-sm rounded bg-black px-3 py-1 text-white cursor-pointer">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <form onSubmit={saveProduct} className="my-auto grid max-h-[95vh] w-full max-w-2xl gap-3 overflow-y-auto 
            rounded-xl bg-white p-6 sm:grid-cols-2">
            <h2 className="text-2xl font-bold sm:col-span-2"> {editingProduct ? "Edit product" : "Add product"} </h2>
            {[
              ["product_id", "Product ID", "number"], ["title", "Title", "text"], ["description", "Description", "text"],
              ["category", "Category", "text"], ["price", "Price", "number"], 
              ["discountPerentage", "Discount percentage", "number"], ["rating", "Rating", "number"], 
              ["stock", "Stock", "number"],
            ].map(([name, label, type]) => (
              <label key={name} className="grid gap-1">
                {label}
                <input name={name} type={type} value={form[name]} onChange={changeForm} className="rounded border p-2"
                  required={["product_id", "title", "description", "category", "price"].includes(name)} 
                />
              </label>
            ))}

            <label className="grid gap-1 sm:col-span-2"> Tags (separate with commas)
              <textarea name="tags" value={form.tags} onChange={changeForm} className="rounded border p-2" />
            </label>

            <label className="grid gap-1 sm:col-span-2"> Image URLs (one per line)
              <textarea name="images" value={form.images} onChange={changeForm} className="rounded border p-2" />
            </label>

            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer"> Cancel </button>
              <button type="submit" className="rounded bg-black px-4 py-2 text-white cursor-pointer"> Save </button>
            </div>
          </form>
        </div>
      )}

      {selectedProduct && ( <ProductCard product={selectedProduct} onClose={() => setSelectedProduct(null)}/> )}

    </main>
  )
}

export default Products;