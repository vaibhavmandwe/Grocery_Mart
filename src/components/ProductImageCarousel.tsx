import React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

interface ProductImageCarouselProps {
  images: string[] | null | undefined;
  productName: string;
  showControls?: boolean;
  className?: string;
}

const ProductImageCarousel: React.FC<ProductImageCarouselProps> = ({
  images,
  productName,
  showControls = true,
  className = '',
}) => {
  // Ensure images is always an array
  const imageArray = Array.isArray(images) && images.length > 0 
    ? images 
    : ['/placeholder.svg'];

  // If only one image, show it without carousel controls
  if (imageArray.length === 1) {
    return (
      <div className={`w-full h-full ${className}`}>
        <img
          src={imageArray[0]}
          alt={productName}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <Carousel className={`w-full h-full ${className}`}>
      <CarouselContent>
        {imageArray.map((image, index) => (
          <CarouselItem key={index}>
            <div className="w-full h-full">
              <img
                src={image}
                alt={`${productName} - Image ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {showControls && imageArray.length > 1 && (
        <>
          <CarouselPrevious className="left-2" />
          <CarouselNext className="right-2" />
        </>
      )}
    </Carousel>
  );
};

export default ProductImageCarousel;
