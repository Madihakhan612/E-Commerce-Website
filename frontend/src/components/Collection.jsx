import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

import { useLoad, State } from '../shared.jsx';
import Card from './Card.jsx';

const Collection = ({ title, url, link }) => {
  const out = useLoad('/products?' + url);
  const { key: stateKey, ...stateProps } = out || {};

  return (
    <section className="collection">
      <div className="sectionhead">
        <h2>{title}</h2>

        <Link to={link || '/products?' + url}>
          View collection
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <State key={stateKey} {...stateProps}>
        {(d) =>
          d.items && d.items.length > 0 ? (
            <div className="grid">
              {d.items.slice(0, 4).map((p) => (
                <Card key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <p>No products in this collection yet.</p>
          )
        }
      </State>
    </section>
  );
};

export default Collection;