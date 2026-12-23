import type { CSSProperties } from 'react';
import { productPrice, useProducts } from '../../content/liveProducts';
import './Products.css';

/** Los productos del salón, tal como el dueño los tiene en Connek. Se compran en el local. */
export function Products() {
  const products = useProducts();
  if (products.length === 0) return null;

  return (
    <section className="products" id="produits" aria-labelledby="products-title">
      <div className="wrap">
        <header className="products-head">
          <p className="kicker" data-reveal="">Produits</p>
          <h2 className="title" id="products-title" data-reveal="">
            Le salon, <em>chez vous.</em>
          </h2>
          <p className="lead" data-reveal="">Disponibles à l’achat directement au salon.</p>
        </header>

        <ul className="shelf">
          {products.map((p, i) => (
            <li key={p.id} className="product" data-reveal="" style={{ '--delay': `${(i % 4) * 80}ms` } as CSSProperties}>
              <div className="product-photo">
                {p.image ? (
                  <img src={p.image} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="product-initial" aria-hidden="true">{p.name.charAt(0)}</span>
                )}
              </div>
              <div className="product-line">
                <h3 className="product-name">{p.name}</h3>
                {p.price != null && <p className="product-price">{productPrice(p.price)}</p>}
              </div>
              {p.description && <p className="product-text">{p.description}</p>}
              {!p.inStock && <p className="product-out">Épuisé pour le moment</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
