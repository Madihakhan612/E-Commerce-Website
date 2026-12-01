import React, { useState, useEffect, createContext } from 'react';
import axios from 'axios';
import './style.css';

// API setup
export const api = axios.create({
  baseURL: '/api',
  timeout: 15000
});

// Error message
export const msg = (e) => {
  return e.response?.data?.error || e.message || 'Could not connect. Please try again.';
};

// Currency
export const money = (n) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(Number(n) / 100);
};

// Date
export const date = (d) => {
  return new Date(d).toLocaleDateString();
};

// Context
export const ctx = createContext(null);

// Load API data
export function useLoad(url, tick = 0) {
  const [out, setOut] = useState({});

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();

    api.get(url, {
      signal: controller.signal
    })
      .then((response) => {
        setOut({
          data: response.data,
          url,
          tick
        });
      })
      .catch((error) => {
        if (!axios.isCancel(error)) {
          setOut({
            error: msg(error),
            url,
            tick
          });
        }
      });

    return () => controller.abort();
  }, [url, tick]);

  if (out.url !== url || out.tick !== tick) {
    return {};
  }

  return out;
}

// Loading component
export function State({ data, error, children }) {
  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }

  if (data === undefined || data === null) {
    return (
      <p className="muted" role="status">
        Loading...
      </p>
    );
  }

  if (typeof children === 'function') {
    return children(data);
  }

  return <>{children}</>;
}

// Heading
export function Heading({ tag, title, sub }) {
  return (
    <header className="heading">
      <span className="eyebrow">{tag}</span>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </header>
  );
}

// Form field
export function Field({
  name,
  label,
  type = 'text',
  value,
  optional = false,
  ...props
}) {
  return (
    <label>
      {label || name}

      {type === 'textarea' ? (
        <textarea
          name={name}
          defaultValue={value}
          required={!optional}
          {...props}
        />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={value}
          required={!optional}
          {...props}
        />
      )}
    </label>
  );
}

// Form data
export const formData = (e) => {
  return Object.fromEntries(
    new FormData(e.currentTarget)
  );
};

// Action hook
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (fn) => {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await fn();
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    error,
    run
  };
}

// Error
export function ErrorLine({ error }) {
  if (!error) return null;

  return (
    <p className="error" role="alert">
      {error}
    </p>
  );
}