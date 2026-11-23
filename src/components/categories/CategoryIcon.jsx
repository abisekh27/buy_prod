import {
  Smartphone,
  Laptop,
  Headphones,
  Tv,
  Watch,
  Package,
  BookOpen,
  Home,
  Dumbbell,
  Shirt,
} from 'lucide-react';

export const CategoryIcon = ({ slug, className = 'w-5 h-5' }) => {
  switch (slug?.toLowerCase()) {
    case 'mobiles':
      return <Smartphone className={className} />;
    case 'laptops':
      return <Laptop className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    case 'televisions':
    case 'tv':
      return <Tv className={className} />;
    case 'accessories':
      return <Watch className={className} />;
    case 'electronics':
      return <Laptop className={className} />;
    case 'clothing':
      return <Shirt className={className} />;
    case 'books':
      return <BookOpen className={className} />;
    case 'home-garden':
      return <Home className={className} />;
    case 'sports':
      return <Dumbbell className={className} />;
    default:
      return <Package className={className} />;
  }
};
