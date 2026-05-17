import React from 'react';
import { Shirt, ShoppingBag, HardHat, Layers, Wind, Package } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

const CATEGORY_ICONS: Record<string, React.ComponentType<LucideProps>> = {
  jersey:      Shirt,
  tshirt:      Shirt,
  hoodie:      Wind,
  cap:         HardHat,
  jacket:      Layers,
  accessories: Package,
};

export function CategoryIcon({ icon, ...props }: { icon: string } & LucideProps) {
  const Icon = CATEGORY_ICONS[icon] ?? ShoppingBag;
  return <Icon {...props} />;
}
