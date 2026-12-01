import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { money } from '../shared.jsx';
import axios from 'axios';

const Card = ({ p }) => {
  return (
    <Link className="card" to={'/products/' + p.id}>

      <div className="photo">
        <img
          loading="lazy"
          src={p.image}
          alt={p.name}
        />

        {p.offer && (
          <span className="badge">
            Special offer
          </span>
        )}

        <span className="cardarrow">
          <ArrowUpRight size={18} />
        </span>
      </div>

      <div className="cardmeta">
        <span>{p.category}</span>

        <span className="rating">
          <Star size={13} />
          {p.rating}
        </span>
      </div>

      <div className="cardtitle">
        <strong>{p.name}</strong>
        <b>{money(p.price_cents)}</b>
      </div>

    </Link>
  );
}

export default Card;