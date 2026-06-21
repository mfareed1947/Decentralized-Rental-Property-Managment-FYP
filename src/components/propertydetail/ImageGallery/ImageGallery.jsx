const ImageGallery = ({ images, mainImage, setMainImage }) => {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-8 py-8">

        {/* TITLE + ADDRESS (IMAGE SE UPAR) */}
        <div className="mb-6">
          <p className="uppercase tracking-widest text-md text-brand">
            Our Property
          </p>
          <h1 className="text-6xl mt-4">
            560 Steve Melbroun, Australia
          </h1>
        </div>

        {/* GALLERY LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">

          {/* MAIN IMAGE */}
          <div className="lg:col-span-3">
            {mainImage ? (
              <img
                src={mainImage}
                alt="Property main view"
                className="w-full h-[500px] object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-[500px] bg-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">No image available</p>
              </div>
            )}
          </div>

          {/* THUMBNAILS */}
          <div className="grid grid-cols-4 lg:grid-cols-1 gap-4">
            {images && images.length > 0 ? (
              images.map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`Property view ${idx + 1}`}
                  onClick={() => setMainImage(img)}
                  className={`w-full h-30 object-cover cursor-pointer rounded
                    ${mainImage === img ? "ring-2 text-brand" : "opacity-80 hover:opacity-100"}
                  `}
                />
              ))
            ) : (
              <div className="text-gray-500 text-sm">No images available</div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ImageGallery;
