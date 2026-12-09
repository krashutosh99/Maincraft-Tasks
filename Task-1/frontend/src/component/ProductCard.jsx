
const ProductCard = ( { product, onClose } ) => {

  const discountPercentage = product.discountPercentage ?? product.discountPerentage;
  
  // Extracting product details from 'product' prop passed into ProductCard
  const details = [
    ["Product ID", product.product_id],
    ["Category", product.category],
    ["Price", product.price == null ? "—" : `$${product.price}`],
    ["Discount", discountPercentage == null ? "—" : `${discountPercentage}%`],
    ["Rating", product.rating ?? "—"],
    ["Stock", product.stock ?? "—"],
    ["Tags", product.tags?.join(", ") || "—"]
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <section role="dialog" className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl" 
        onClick={(event) => event.stopPropagation()}>
        {/* [1.] Product Title + Close Button */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="product-details-title" className="text-2xl font-bold"> {product.title} </h2>
          <button type="button" onClick={onClose} className="rounded border px-3 py-1 cursor-pointer hover:bg-gray-100"> 
            Close 
          </button>
        </div>

        {/* [2.] Product Description */}
        <p className="mb-2 font-semibold"> {product.description || "No description available "} </p>

        {/* [3.] Product Image */}
        {product.images?.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-3">
            {product.images.map((image, index) => (
              <img key={`${product._id}-${index}`} src={image} alt="Product_Image" className="h-32 w-32 rounded-md object-cover"/>
            ))}
          </div>
        )}

        {/* [4.] Product Details - Product Id, Category, Price, Discount, Rating, Stock, Tags */}
        <div className="grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <p className="font-semibold"> {label} : {value ?? "-"} </p>
            </div>
          ))}
        </div>

      </section>
    </div>
  )
}

export default ProductCard;