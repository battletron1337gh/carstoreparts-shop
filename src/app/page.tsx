import HomeContent from './home-content';
import { getCategories } from '@/lib/data/products';

export default async function HomePage() {
  const categories = await getCategories();
  return <HomeContent categories={categories} />;
}
